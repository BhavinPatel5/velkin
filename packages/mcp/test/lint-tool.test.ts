// @vitest-environment node
import { strict as assert } from "node:assert";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { onTestFinished, test } from "vitest";
import { getVelkinComponentDocs } from "../src/docs.js";
import { loadVelkinComponentsCached } from "../src/catalog.js";
import { handleVelkinLint } from "../src/lint-tool.js";

const SOURCE = 'import { VuButton } from "@velkin/react";\n';

test("lints files only inside its folder", () => {
  const base = mkdtempSync(join(tmpdir(), "velkin-lint-"));
  try {
    const root = join(base, "app");
    mkdirSync(root);
    writeFileSync(join(root, "..page.tsx"), SOURCE);
    writeFileSync(join(base, "secret.tsx"), SOURCE);
    mkdirSync(join(base, "other"));
    writeFileSync(join(base, "other", "secret.tsx"), SOURCE);
    symlinkSync(join(base, "other"), join(root, "link"), "junction");
    const lint = (filePath: string, folder?: string) =>
      handleVelkinLint({ filePath }, folder).content[0]!.text;

    assert(lint("..page.tsx", root).includes("no-root-barrel-imports"));
    assert(lint(join(root, "..page.tsx"), root).includes("no-root-barrel-imports"));
    for (const path of ["../secret.tsx", join(base, "secret.tsx"), "link/secret.tsx"]) {
      assert(lint(path, root).includes("must be inside the folder"), path);
    }
    /* A missing file outside gives the same answer as one that exists. */
    assert(lint("../missing.tsx", root).includes("must be inside the folder"));
    assert(lint(join(root, "..page.tsx")).includes("not available on a remote server"));
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

type Finding = { ruleId: string; line: number; message: string; fixSuggestion: string };
const findings = (code: string): Finding[] =>
  JSON.parse(handleVelkinLint({ code }).content[0]!.text).findings;
const rules = (code: string) => findings(code).map((finding) => finding.ruleId);

test("finds problems that span several lines", () => {
  const found = findings(`import {
  VuInput,
} from "@velkin/react";

<VuInput
  label="Name (a > b)"
  value={items.filter((i) => i > 1)}
  onChange={(e) => save(e)}
/>;
<VuInput
  label="Mail"
  onVuChange={(event) => {
    if (event) set({ mail: event.target.value });
  }}
/>;
`);
  assert.deepEqual(
    found.map((f) => [f.ruleId, f.line]),
    [
      ["no-root-barrel-imports", 1],
      ["use-vu-events-react", 8],
      ["use-event-detail-value", 13],
    ],
  );
});

test("gives advice that exists for Vue and HTML events", () => {
  for (const code of ['<vu-input @change="save"></vu-input>', '<vu-input onchange="save()">']) {
    const [finding] = findings(code);
    assert.equal(finding!.ruleId, "use-vu-events-vue-html");
    assert(!JSON.stringify(finding).includes("onnu"));
    assert(finding!.fixSuggestion.includes("vu-change"));
  }
});

test("asks for a label only where one is missing", () => {
  for (const code of [
    '<VuInput label="Name" />',
    '<VuInput :label="name" />',
    '<VuInput ariaLabel="Name" />',
    '<VuInput type="hidden" name="id" />',
    "<VuInput {...field} />",
    '<VuCheckbox><span slot="label">Terms</span></VuCheckbox>',
    "const ref = useRef<VuInput>(null);",
  ]) {
    assert.deepEqual(rules(code), [], code);
  }
  assert.deepEqual(rules("<VuInput />"), ["no-missing-required-props"]);
  /* A checkbox has no default slot, so text between its tags is not shown. */
  const [finding] = findings("<VuCheckbox>Remember me</VuCheckbox>");
  assert(finding!.fixSuggestion.includes('label="Remember me"'));
});

test("accepts custom properties in an inline style", () => {
  assert.deepEqual(rules('<VuButton style={{ "--vu-button-radius": "4px" }}>A</VuButton>'), []);
  assert.deepEqual(rules('<VuButton style={{ color: "red" }}>A</VuButton>'), [
    "no-inline-style-override",
  ]);
});

test("finds prop values and appearance props that do not exist", () => {
  const found = findings(
    'export const Go = () => <VuButton variant="text" tone="accent">Go</VuButton>;',
  );
  assert.deepEqual(
    found.map((f) => f.ruleId),
    ["no-invalid-prop-value", "no-unknown-appearance-prop"],
  );
  assert(found[0]!.fixSuggestion.includes('"soft"'));
  assert(found[1]!.fixSuggestion.includes("variant, color, size, radius"));

  for (const code of [
    "<VuButton variant={'text'}>A</VuButton>",
    "<VuButton :variant=\"'text'\">A</VuButton>",
    '<vu-button variant="text">A</vu-button>',
    'html`<vu-button .variant=${"text"}>A</vu-button>`',
  ]) {
    assert.deepEqual(rules(code), ["no-invalid-prop-value"], code);
  }
  for (const code of [
    '<VuButton variant="soft" size="sm">A</VuButton>',
    "<VuButton variant={kind} size={big ? 'lg' : 'md'}>A</VuButton>",
    '<VuButton :variant="kind">A</VuButton>',
    'html`<vu-button variant="${kind}">A</vu-button>`',
    '<vu-color-swatch color="#ff0000"></vu-color-swatch>',
    '<VuUnknown variant="text" tone="accent" />',
  ]) {
    assert.deepEqual(rules(code), [], code);
  }
});

test("mentions an experimental component once, until a comment accepts it", () => {
  /* All components are stable today, so two of them play the part. */
  const played = ["stat", "chat-message"].map((slug) => getVelkinComponentDocs(slug)!);
  onTestFinished(() => played.forEach((docs) => (docs.status = "stable")));
  played.forEach((docs) => (docs.status = "experimental"));
  const code = '<div><VuStat label="A" /><VuStat label="B" /></div>';
  assert.deepEqual(rules(code), ["no-experimental-component"]);
  const [finding] = findings(code);
  const comment = /"(@experimental-ok: [^"]+)"/.exec(finding!.fixSuggestion)![1];
  assert.deepEqual(rules(`// ${comment}\n${code}`), []);
  assert.deepEqual(rules(`// @experimental-ok: vu-status-bar\n${code}`), [
    "no-experimental-component",
  ]);
  /* `vu-chat` is another component than `vu-chat-message`. */
  assert.equal(findings("<vu-chat-message></vu-chat-message>").length, 1);
});

test("stays fast on hostile input", () => {
  const start = performance.now();
  for (const part of ["<VuA ", "<VuInput>", "<VuA a={", "import {", "<VuA a=`${"]) {
    handleVelkinLint({ code: part.repeat(20_000) });
  }
  assert(performance.now() - start < 5_000);
});

test("has nothing to say about the starter apps", () => {
  const templates = join(import.meta.dirname, "../../create-velkin-app/templates");
  for (const file of ["next/app/page.tsx", "vite-react/src/App.tsx", "vite-vue/src/App.vue"]) {
    assert.deepEqual(findings(readFileSync(join(templates, file), "utf8")), [], file);
  }
});

test("the starter snippets pass the linter and put no text where it does not show", () => {
  const snippets = (slug: string) => getVelkinComponentDocs(slug)!.snippets!;
  for (const { slug } of loadVelkinComponentsCached()) {
    for (const [framework, snippet] of Object.entries(snippets(slug))) {
      if (!snippet) continue;
      const own = findings(snippet).filter(
        (finding) => finding.ruleId !== "no-experimental-component",
      );
      assert.deepEqual(own, [], `${slug} (${framework})`);
    }
  }
  assert(snippets("checkbox").vue!.includes('<VuCheckbox label="Checkbox" />'));
  assert(snippets("switch").react!.includes('<VuSwitch label="Switch" />'));
  assert(snippets("mic-selector").lit!.includes('label="Mic Selector"></vu-mic-selector>'));
  assert(snippets("emoji-picker").lit!.includes("<vu-emoji-picker></vu-emoji-picker>"));
  assert(snippets("chip").react!.includes("<VuChip>Chip</VuChip>"));
});
