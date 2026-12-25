import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { mergeJsonServers, mergeTomlServers } from "./config-edit.js";

const HERE = dirname(fileURLToPath(import.meta.url));
/** Dist → package root (contains templates/). */
const PACKAGE_ROOT = join(HERE, "..");
const TEMPLATES = join(PACKAGE_ROOT, "templates");

export type McpInitClient =
  | "cursor"
  | "vscode"
  | "claude"
  | "windsurf"
  | "cline"
  | "antigravity"
  | "gemini"
  | "codex"
  | "zed"
  | "all";

export type McpInitTransport = "remote" | "stdio" | "both";

const CLIENTS: McpInitClient[] = [
  "cursor",
  "vscode",
  "claude",
  "windsurf",
  "cline",
  "antigravity",
  "gemini",
  "codex",
  "zed",
  "all",
];

const CLIENT_LIST = CLIENTS.join(" | ");

/** Where each client looks for its servers, and the key they are under. */
const CLIENT_FILES: Record<Exclude<McpInitClient, "all">, { path: string; root: string }> = {
  cursor: { path: ".cursor/mcp.json", root: "mcpServers" },
  vscode: { path: ".vscode/mcp.json", root: "servers" },
  claude: { path: ".mcp.json", root: "mcpServers" },
  windsurf: { path: ".windsurf/mcp.json", root: "mcpServers" },
  cline: { path: ".cline/mcp.json", root: "mcpServers" },
  antigravity: { path: ".agents/mcp_config.json", root: "mcpServers" },
  gemini: { path: ".gemini/settings.json", root: "mcpServers" },
  codex: { path: ".codex/config.toml", root: "mcpServers" },
  zed: { path: ".zed/settings.json", root: "context_servers" },
};

const SKILL_PATHS: Partial<Record<McpInitClient, string>> = {
  cursor: ".cursor/skills/velkin/SKILL.md",
  antigravity: ".agents/skills/velkin/SKILL.md",
};

/** Clients that read their servers from a file of the user, not of the project. */
const MANUAL_STEPS: Partial<Record<McpInitClient, string>> = {
  cline: "Cline: copy the entry from .cline/mcp.json into Cline Configure MCP Servers",
  windsurf: "Windsurf: copy the entry from .windsurf/mcp.json into Windsurf MCP settings",
};

export function parseInitArgs(args: string[]): {
  client: McpInitClient;
  transport: McpInitTransport;
  cwd: string;
  force: boolean;
} | null {
  if (!args.includes("init")) return null;
  let client: McpInitClient = "cursor";
  let transport: McpInitTransport = "both";
  let force = false;
  const rest = args.filter((arg, i) => i !== args.indexOf("init"));
  while (rest.length) {
    const [name, inlineValue] = rest.shift()!.split(/=(.*)/s) as [string, string | undefined];
    const value = () => {
      const next = inlineValue ?? rest.shift();
      if (!next || next.startsWith("-")) throw new Error(`${name} needs a value.`);
      return next;
    };
    if (name === "--transport") {
      const next = value() as McpInitTransport;
      if (!["remote", "stdio", "both"].includes(next)) {
        throw new Error(`Unknown --transport ${next}. Use: remote | stdio | both`);
      }
      transport = next;
    } else if (name === "--client") {
      const next = value() as McpInitClient;
      if (!CLIENTS.includes(next)) {
        throw new Error(`Unknown --client ${next}. Use: ${CLIENT_LIST}`);
      }
      client = next;
    } else if (inlineValue === undefined && name === "--force") force = true;
    else if (inlineValue === undefined && name === "--stdio") transport = "stdio";
    else if (inlineValue === undefined && name === "--remote") transport = "remote";
    else throw new Error(`Unknown option ${name} for init. Run with --help to see the options.`);
  }
  return { client, transport, cwd: process.cwd(), force };
}

function ensureTemplate(name: string): string {
  const path = join(TEMPLATES, name);
  if (!existsSync(path)) {
    throw new Error(`Missing template ${name} in @velkin/mcp (expected ${path})`);
  }
  return path;
}

function writeFile(path: string, content: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

function copySafe(src: string, dest: string, force: boolean): "wrote" | "skipped" {
  if (existsSync(dest) && !force) return "skipped";
  mkdirSync(dirname(dest), { recursive: true });
  cpSync(src, dest);
  return "wrote";
}

/** AGENTS.md often holds the user's own rules, so Velkin's part is added below them. */
function writeAgents(dest: string, force: boolean): string {
  const template = readFileSync(ensureTemplate("AGENTS.md"), "utf8");
  if (!existsSync(dest)) {
    writeFile(dest, template);
    return "wrote";
  }
  if (!force) return "skipped (exists; --force adds the Velkin part)";
  const current = readFileSync(dest, "utf8");
  const marker = "coding agents using Velkin UI";
  if (current.includes(marker)) return "skipped (has the Velkin part)";
  writeFile(dest, `${current.trimEnd()}\n\n${template}`);
  return "added the Velkin part";
}

function readServers(
  client: Exclude<McpInitClient, "all">,
  transport: McpInitTransport,
): Record<string, Record<string, unknown> | undefined> {
  const template = JSON.parse(readFileSync(ensureTemplate(`mcp.${client}.json`), "utf8"));
  const { velkin, "velkin-stdio": stdio } = template[CLIENT_FILES[client].root];
  if (transport === "both") return { velkin, "velkin-stdio": stdio };
  return { velkin: transport === "remote" ? velkin : stdio, "velkin-stdio": undefined };
}

function writeConfig(
  client: Exclude<McpInitClient, "all">,
  transport: McpInitTransport,
  cwd: string,
  force: boolean,
): string {
  const { path, root } = CLIENT_FILES[client];
  const dest = join(cwd, path);
  const exists = existsSync(dest);
  if (exists && !force) return "skipped (exists; --force adds Velkin and keeps the rest)";
  const current = exists ? readFileSync(dest, "utf8") : "";
  const servers = readServers(client, transport);
  let next: string;
  try {
    next =
      client === "codex"
        ? mergeTomlServers(current, servers)
        : mergeJsonServers(current, root, servers);
  } catch (err) {
    return `not changed (${err instanceof Error ? err.message : String(err)})`;
  }
  writeFile(dest, next);
  return exists ? "added Velkin" : "wrote";
}

/** Scaffold MCP config + AGENTS.md (+ agent skills) into an existing app. */
export function runVelkinMcpInit(opts: {
  client: McpInitClient;
  transport?: McpInitTransport;
  cwd: string;
  force: boolean;
}): string[] {
  const { client, transport = "both", cwd, force } = opts;
  const log = [`AGENTS.md: ${writeAgents(join(cwd, "AGENTS.md"), force)}`];
  const targets = CLIENTS.filter(
    (c): c is Exclude<McpInitClient, "all"> => c !== "all" && (client === "all" || c === client),
  );

  for (const target of targets) {
    log.push(`${CLIENT_FILES[target].path}: ${writeConfig(target, transport, cwd, force)}`);
    const skill = SKILL_PATHS[target];
    if (skill)
      log.push(`${skill}: ${copySafe(ensureTemplate("SKILL.md"), join(cwd, skill), force)}`);
    const manualStep = MANUAL_STEPS[target];
    if (manualStep) log.push(manualStep);
  }

  // Echo endpoint and stdio command info
  log.push(`Remote MCP URL: https://mcp.velkinui.com/mcp`);
  log.push(`Local stdio command: npx -y @velkin/mcp`);

  return log;
}
