// @vitest-environment node
import { strict as assert } from "node:assert";
import { mkdirSync, mkdtempSync, readFileSync, existsSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "vitest";
import {
  parseInitArgs,
  runVelkinMcpInit,
  type McpInitClient,
  type McpInitTransport,
} from "../src/mcp-init.js";

const paths = {
  cursor: ".cursor/mcp.json",
  vscode: ".vscode/mcp.json",
  claude: ".mcp.json",
  windsurf: ".windsurf/mcp.json",
  cline: ".cline/mcp.json",
  antigravity: ".agents/mcp_config.json",
  gemini: ".gemini/settings.json",
  codex: ".codex/config.toml",
  zed: ".zed/settings.json",
};

for (const transport of ["remote", "stdio", "both"] as McpInitTransport[]) {
  test(`generates all clients with only the requested ${transport} transports`, () => {
    const cwd = mkdtempSync(join(tmpdir(), "velkin-init-"));
    try {
      const log = runVelkinMcpInit({ client: "all", transport, cwd, force: false });
      assert(existsSync(join(cwd, "AGENTS.md")));
      for (const [client, path] of Object.entries(paths)) {
        const content = readFileSync(join(cwd, path), "utf8");
        if (client === "codex") {
          assert(content.includes("[mcp_servers."));
          assert.equal(content.includes("url ="), transport !== "stdio");
          assert.equal(content.includes("command ="), transport !== "remote");
          continue;
        }
        const config = JSON.parse(content);
        const servers = config.servers ?? config.mcpServers ?? config.context_servers;
        const entries = Object.values(servers) as Record<string, unknown>[];
        assert.equal(entries.length, transport === "both" ? 2 : 1, client);
        assert.equal(
          entries.some((entry) => entry.command),
          transport !== "remote",
          client,
        );
        assert.equal(
          entries.some((entry) => entry.url || entry.httpUrl || entry.serverUrl),
          transport !== "stdio",
          client,
        );
        if (client === "gemini" && transport !== "stdio") assert(servers.velkin.httpUrl);
        if ((client === "vscode" || client === "claude") && transport !== "stdio")
          assert.equal(servers.velkin.type, "http");
      }
      assert(log.some((line) => line.includes("Cline Configure MCP Servers")));
      assert(log.some((line) => line.includes("Windsurf MCP settings")));
    } finally {
      rmSync(cwd, { recursive: true, force: true });
    }
  });
}

test("preserves existing config files unless force is explicit", () => {
  const cwd = mkdtempSync(join(tmpdir(), "velkin-init-"));
  try {
    runVelkinMcpInit({ client: "codex", transport: "remote", cwd, force: false });
    const path = join(cwd, paths.codex);
    writeFileSync(path, "existing config");
    runVelkinMcpInit({ client: "codex", transport: "stdio", cwd, force: false });
    assert.equal(readFileSync(path, "utf8"), "existing config");
    runVelkinMcpInit({ client: "codex", transport: "stdio", cwd, force: true });
    assert(readFileSync(path, "utf8").includes("command ="));
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});

test("parses transport flags and rejects missing or invalid arguments", () => {
  assert.equal(parseInitArgs(["init", "--remote"])?.transport, "remote");
  assert.equal(parseInitArgs(["init", "--stdio"])?.transport, "stdio");
  assert.equal(parseInitArgs(["init", "--transport", "both"])?.transport, "both");
  for (const args of [
    ["--transport"],
    ["--client"],
    ["--client", "--force"],
    ["--transport", "invalid"],
    ["--client", "invalid"],
    ["--client="],
    ["--client=invalid"],
    ["--clients", "zed"],
    ["zed"],
  ]) {
    assert.throws(() => parseInitArgs(["init", ...args]));
  }
  assert.equal(parseInitArgs(["init", "--client=zed"])?.client, "zed");
  assert.equal(parseInitArgs(["init", "--transport=stdio"])?.transport, "stdio");
  assert.equal(parseInitArgs(["--health"]), null);
});

/** Run `init` for a client in a folder that already has this config file, and return the result. */
function initOver(client: keyof typeof paths, existing: string, transport: McpInitTransport) {
  const cwd = mkdtempSync(join(tmpdir(), "velkin-init-"));
  try {
    const path = join(cwd, paths[client]);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, existing);
    const log = runVelkinMcpInit({ client, transport, cwd, force: true });
    return { content: readFileSync(path, "utf8"), log: log.join("\n") };
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

test("force keeps the user's settings, comments and other servers", () => {
  const zed = `// Folder-specific settings
{
  "tab_size": 2, // two
  "context_servers": {
    "other": { "command": "x", "args": ["}"] },
    "velkin": { "url": "https://old.example" },
  },
  "languages": {},
}
`;
  const { content } = initOver("zed", zed, "stdio");
  assert(content.startsWith('// Folder-specific settings\n{\n  "tab_size": 2, // two'));
  assert(content.includes('"other": { "command": "x", "args": ["}"] }'));
  assert(content.includes('"languages": {}'));
  assert(content.includes('"command": "npx"'));
  assert(!content.includes("old.example"));

  const gemini = initOver("gemini", '{"theme":"Dark"}', "both").content;
  const parsed = JSON.parse(gemini);
  assert.equal(parsed.theme, "Dark");
  assert.deepEqual(Object.keys(parsed.mcpServers), ["velkin", "velkin-stdio"]);
  /* Asking for one transport removes the entry of the other. */
  assert.deepEqual(
    Object.keys(JSON.parse(initOver("gemini", gemini, "remote").content).mcpServers),
    ["velkin"],
  );
});

test("force keeps the user's Codex settings", () => {
  const toml = `model = "x"

[mcp_servers.velkin]
url = "https://old.example"

[mcp_servers.velkin.env]
A = "1"

[mcp_servers.other]
command = "y"
`;
  const { content } = initOver("codex", toml, "remote");
  assert(content.includes('model = "x"'));
  assert(content.includes('[mcp_servers.other]\ncommand = "y"'));
  assert(!content.includes("old.example") && !content.includes('A = "1"'));
  assert.equal(content.match(/\[mcp_servers\.velkin\]/g)?.length, 1);
});

test("leaves a Codex server that is written as an inline table alone", () => {
  for (const key of ["velkin", '"velkin"', "velkin.url"]) {
    const toml = `[mcp_servers]\nother = { command = "y" }\n${key} = { url = "x" }\n`;
    const { content, log } = initOver("codex", toml, "remote");
    assert.equal(content, toml);
    assert(log.includes(".codex/config.toml: not changed"));
  }
  const other = '[mcp_servers]\nother = { command = "y" }\n\n[tools]\nvelkin = true\n';
  assert(initOver("codex", other, "remote").content.includes("[mcp_servers.velkin]"));
});

test("leaves a file it cannot read as it is and says so", () => {
  for (const broken of ["not json", '{"a": 1', "[]"]) {
    const { content, log } = initOver("cursor", broken, "both");
    assert.equal(content, broken);
    assert(log.includes(".cursor/mcp.json: not changed"));
  }
});

test("adds the Velkin part to an existing AGENTS.md once", () => {
  const cwd = mkdtempSync(join(tmpdir(), "velkin-init-"));
  try {
    const path = join(cwd, "AGENTS.md");
    writeFileSync(path, "# My rules\n");
    runVelkinMcpInit({ client: "claude", cwd, force: false });
    assert.equal(readFileSync(path, "utf8"), "# My rules\n");
    runVelkinMcpInit({ client: "claude", cwd, force: true });
    const added = readFileSync(path, "utf8");
    assert(added.startsWith("# My rules\n") && added.includes("Velkin UI"));
    runVelkinMcpInit({ client: "claude", cwd, force: true });
    assert.equal(readFileSync(path, "utf8"), added);
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
});
