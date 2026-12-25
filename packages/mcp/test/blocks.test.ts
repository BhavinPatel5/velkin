import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { describe, expect, test } from "vitest";
import { getDefaultThemeStylesheet } from "../../../src/components/theme-provider/internals/theme-core.js";
import { listAllComponentDocs } from "../src/docs.js";
import { getRecipe, RECIPES } from "../src/recipes.js";
import { handleGetRecipes } from "../src/recipes-tool.js";

const root = join(import.meta.dirname, "..");
const folder = join(root, "blocks");
const onDisk = readdirSync(folder);
const read = (file: string) => readFileSync(join(folder, file), "utf8");
const pages = RECIPES.filter((recipe) => recipe.files);

/** `{ from, names }` of every import with names in `source`. */
const importsOf = (source: string) =>
  [...source.matchAll(/^import (?:type )?(?:\{([^}]*)\} from )?"([^"]+)";$/gm)].map((match) => ({
    from: match[2]!,
    names: (match[1] ?? "")
      .split(",")
      .map((name) => name.trim().replace(/^type /, ""))
      .filter(Boolean),
  }));

test("every file belongs to a recipe", () => {
  const used = pages.flatMap((page) => page.files!.map((file) => file.path));
  expect([...new Set(used)].sort()).toEqual([...onDisk].sort());
});

test("the tool returns the code of every file", () => {
  for (const { id, files } of pages) {
    const answer = JSON.parse(handleGetRecipes({ operation: "get", id }).content[0]!.text) as {
      recipe: NonNullable<ReturnType<typeof getRecipe>>;
    };
    expect(answer.recipe.files!.map((file) => [file.path, file.code])).toEqual(
      files!.map((file) => [file.path, read(file.path)]),
    );
  }
});

describe.each(pages.map((page) => [page.id, page] as const))("%s", (_, page) => {
  const own = page.files!.map((file) => file.path);
  const sources = page
    .files!.filter((file) => file.path.endsWith(".tsx"))
    .map((file) => ({ ...file, code: read(file.path) }));
  const imports = [page.react, ...sources.map((file) => file.code)].flatMap(importsOf);

  test("has every file and name that it imports", () => {
    for (const { from, names } of imports) {
      if (!from.startsWith("./")) continue;
      const file = from.endsWith(".css") ? from.slice(2) : `${from.slice(2)}.tsx`;
      expect(own).toContain(file);
      for (const name of names) {
        expect(read(file)).toMatch(new RegExp(`^export (function|const|type) ${name}\\b`, "m"));
      }
    }
  });

  test("names the packages to install", () => {
    const others = imports
      .map(({ from }) => from)
      .filter((from) => !/^(\.\/|@velkin\/|react$)/.test(from));
    expect([...new Set(others)].join(" ")).toBe(page.install ?? "");
  });

  test("marks what needs a Pro license", () => {
    for (const { code, tier, path } of sources) {
      expect(/@velkin\/(react|ui)-pro/.test(code), path).toBe(tier === "pro");
    }
    expect(page.react).not.toContain("-pro/");
  });

  test("lists its components", () => {
    const used = sources
      .filter((file) => file.tier !== "pro")
      .flatMap((file) => [...file.code.matchAll(/"@velkin\/react\/([\w-]+)"/g)])
      .map((match) => match[1]!.replace("notification", "notification-provider"));
    const parts = /^(\w+-item|icon|button)$/;
    for (const slug of used) if (!parts.test(slug)) expect(page.components).toContain(slug);
    for (const slug of page.components) expect(used).toContain(slug);
  });
});

const theme = getDefaultThemeStylesheet();
test.each(onDisk.filter((file) => file.endsWith(".css")))("%s uses the theme", (file) => {
  const css = read(file);
  for (const [, token] of css.matchAll(/var\((--vu-[\w-]+)/g)) {
    expect(theme, token).toContain(`${token}:`);
  }
  expect(css).not.toMatch(/#[\da-f]{3,8}\b|\b(rgb|hsl|oklch)a?\(/i);
});

test("every class has a style", () => {
  const css = onDisk
    .filter((file) => file.endsWith(".css"))
    .map(read)
    .join("\n");
  const classes = onDisk
    .filter((file) => file.endsWith(".tsx"))
    .flatMap((file) => [...read(file).matchAll(/className="([^"]+)"/g)])
    .flatMap((match) => match[1]!.split(" "));
  for (const name of new Set(classes)) expect(css).toMatch(new RegExp(`\\.${name}\\b`));
});

/* Needs the built wrappers: `npm run build:react && npm run build:react-pro`. */
const built = ["react/dist/button", "react-pro/dist/line-chart"].every((path) =>
  existsSync(join(root, "..", path)),
);
test.skipIf(!built)(
  "the files and the examples of their use have correct types",
  () => {
    const config = ts.getParsedCommandLineOfConfigFile(
      join(root, "tsconfig.blocks.json"),
      undefined,
      {
        ...ts.sys,
        onUnRecoverableConfigFileDiagnostic: (problem) => {
          throw new Error(String(problem.messageText));
        },
      },
    )!;
    /* An older build can lack a new component. */
    const isBuilt = ({ reactImport }: { reactImport: string | null }) =>
      existsSync(join(root, "..", reactImport!.replace("@velkin/", "").replace("/", "/dist/")));
    const snippets = listAllComponentDocs().filter((doc) => doc.snippets?.react && isBuilt(doc));
    expect(snippets.length).toBeGreaterThan(150);
    const examples = new Map(
      [
        ...pages.map((page) => [`use-${page.id}`, page.react] as const),
        ...snippets.map(({ slug, snippets }) => [`example-${slug}`, snippets!.react!] as const),
      ].map(([name, code]) => [
        ts.sys.resolvePath(join(folder, `${name}.tsx`)).replaceAll("\\", "/"),
        code,
      ]),
    );
    const host = ts.createCompilerHost(config.options);
    const { fileExists, readFile } = host;
    host.fileExists = (path) => examples.has(path) || fileExists(path);
    host.readFile = (path) => examples.get(path) ?? readFile(path);
    const program = ts.createProgram(
      [...config.fileNames, ...examples.keys()],
      config.options,
      host,
    );
    const problems = ts
      .getPreEmitDiagnostics(program)
      .map(
        ({ file, messageText }) =>
          `${file?.fileName.split("/").at(-1)}: ${ts.flattenDiagnosticMessageText(messageText, "\n")}`,
      );
    expect(problems).toEqual([]);
    expect(program.getSourceFiles().filter((file) => examples.has(file.fileName))).toHaveLength(
      pages.length + snippets.length,
    );
  },
  60_000,
);
