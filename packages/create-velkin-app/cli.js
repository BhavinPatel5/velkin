#!/usr/bin/env node
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const templatesRoot = join(here, "templates");

function printHelp() {
  console.log(`Usage: create-velkin-app <dir> [--template next|vite|vue] [--pm npm|pnpm|yarn] [--force]

Scaffolds a Velkin UI app with VuThemeProvider, bundler plugins, example UI,
universal AGENTS.md, agent playbooks/skills, and multi-client MCP configs.
`);
}

/** Value of an option, from `--name=value` or the next argument. */
function optionValue(name, inline, next) {
  const value = inline ?? next;
  if (!value || (inline === undefined && value.startsWith("-"))) {
    throw new Error(`${name} needs a value.`);
  }
  return value;
}

/** npm accepts lower-case, URL-safe names that do not start with "." or "_". */
function packageName(folder, fallback) {
  const name = folder
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^[._-]+|-+$/g, "")
    .slice(0, 214);
  return !name || name === "node_modules" || name === "favicon.ico" ? fallback : name;
}

function parseArgs(argv) {
  const args = argv.slice(2);
  if (args.includes("--help") || args.includes("-h") || args.length === 0) {
    printHelp();
    process.exit(args.length === 0 ? 1 : 0);
  }
  let dir = null;
  let template = "next";
  let pm = "npm";
  let force = false;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--force") {
      force = true;
      continue;
    }
    const option = /^(--template|--pm)(?:=(.*))?$/s.exec(arg);
    if (option) {
      const [, name, inline] = option;
      const value = optionValue(name, inline, args[i + 1]);
      if (inline === undefined) i++;
      if (name === "--pm") pm = value;
      else template = value;
      continue;
    }
    if (arg.startsWith("-")) throw new Error(`Unknown flag: ${arg}`);
    if (dir) throw new Error(`Unexpected argument: ${arg}. Put quotes around a name with spaces.`);
    dir = arg;
  }
  if (!dir) throw new Error("Provide a target directory.");
  if (template === "vite-react") template = "vite";
  if (template === "vite-vue") template = "vue";
  if (template !== "next" && template !== "vite" && template !== "vue") {
    throw new Error(`Unknown template "${template}". Use next, vite, or vue.`);
  }
  if (!["npm", "pnpm", "yarn"].includes(pm)) {
    throw new Error(`Unknown package manager "${pm}". Use npm, pnpm, or yarn.`);
  }
  return { dir: resolve(dir), template, pm, force };
}

function copyDir(src, dest) {
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src)) {
    if (entry === ".gitkeep") continue;
    const from = join(src, entry);
    const to = join(dest, entry);
    if (statSync(from).isDirectory()) copyDir(from, to);
    else {
      mkdirSync(dirname(to), { recursive: true });
      cpSync(from, to);
    }
  }
}

function copySharedAgentFiles(dest) {
  const shared = join(templatesRoot, "shared");
  if (!existsSync(shared)) return;
  const agents = join(shared, "AGENTS.md");
  const skill = join(shared, "SKILL.md");
  const mcpCursor = join(shared, "mcp.cursor.json");
  const mcpVscode = join(shared, "mcp.vscode.json");
  const mcpClaude = join(shared, "mcp.claude.json");
  const mcpAntigravity = join(shared, "mcp.antigravity.json");
  const mcpWindsurf = join(shared, "mcp.windsurf.json");

  // Universal AGENTS.md contract
  if (existsSync(agents)) cpSync(agents, join(dest, "AGENTS.md"));

  // Cursor config & skill
  if (existsSync(skill)) {
    mkdirSync(join(dest, ".cursor/skills/velkin"), { recursive: true });
    cpSync(skill, join(dest, ".cursor/skills/velkin/SKILL.md"));
  }
  if (existsSync(mcpCursor)) {
    mkdirSync(join(dest, ".cursor"), { recursive: true });
    cpSync(mcpCursor, join(dest, ".cursor/mcp.json"));
  }

  // VS Code config
  if (existsSync(mcpVscode)) {
    mkdirSync(join(dest, ".vscode"), { recursive: true });
    cpSync(mcpVscode, join(dest, ".vscode/mcp.json"));
  }

  // Claude Code / Claude Desktop project config
  if (existsSync(mcpClaude)) {
    cpSync(mcpClaude, join(dest, ".mcp.json"));
  }

  // Antigravity & Gemini config + skill
  if (existsSync(mcpAntigravity)) {
    mkdirSync(join(dest, ".agents"), { recursive: true });
    cpSync(mcpAntigravity, join(dest, ".agents/mcp_config.json"));
  }
  if (existsSync(skill)) {
    mkdirSync(join(dest, ".agents/skills/velkin"), { recursive: true });
    cpSync(skill, join(dest, ".agents/skills/velkin/SKILL.md"));
  }

  // Windsurf config
  if (existsSync(mcpWindsurf)) {
    mkdirSync(join(dest, ".windsurf"), { recursive: true });
    cpSync(mcpWindsurf, join(dest, ".windsurf/mcp.json"));
  }
}

try {
  const { dir, template, pm, force } = parseArgs(process.argv);
  if (existsSync(dir) && readdirSync(dir).length > 0 && !force) {
    throw new Error(`${dir} is not empty. Pass --force to overwrite into it.`);
  }
  mkdirSync(dir, { recursive: true });
  const tmplDir = template === "vite" ? "vite-react" : template === "vue" ? "vite-vue" : "next";
  const tmpl = join(templatesRoot, tmplDir);
  if (!existsSync(tmpl)) throw new Error(`Missing template: ${tmpl}`);
  copyDir(tmpl, dir);
  copySharedAgentFiles(dir);
  // Stored without the dot, because npm leaves .gitignore files out of a package.
  const gitignore = join(dir, ".gitignore");
  if (!existsSync(gitignore)) cpSync(join(templatesRoot, "shared", "gitignore"), gitignore);

  const pkgPath = join(dir, "package.json");
  if (existsSync(pkgPath)) {
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
    pkg.name = packageName(basename(dir), pkg.name);
    writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");
  }

  const install = pm === "pnpm" ? "pnpm install" : pm === "yarn" ? "yarn" : "npm install";
  const dev = pm === "pnpm" ? "pnpm dev" : pm === "yarn" ? "yarn dev" : "npm run dev";
  console.log(`Created Velkin ${template} app at ${dir}

Next:
  cd ${/\s/.test(dir) ? `"${dir}"` : dir}
  ${install}
  ${dev}

MCP & AI readiness is pre-wired:
  - Universal contract: AGENTS.md
  - Cursor: .cursor/mcp.json & .cursor/skills/velkin/SKILL.md
  - VS Code: .vscode/mcp.json
  - Claude: .mcp.json
  - Antigravity / Gemini: .agents/mcp_config.json & .agents/skills/velkin/SKILL.md
  - Windsurf: .windsurf/mcp.json
`);
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
}
