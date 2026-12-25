# @velkin/mcp

MCP server for [Velkin](https://velkinui.com). Provides component catalog, API documentation, framework snippets, recipes, and theme guidance for coding agents.

## Install

```bash
npm install @velkin/mcp @velkin/ui
```

## Remote (Streamable HTTP)

Production endpoint: `https://mcp.velkinui.com/mcp`

```json
{
  "mcpServers": {
    "velkin": {
      "url": "https://mcp.velkinui.com/mcp"
    }
  }
}
```

Local HTTP server:

```bash
npm run build -w @velkin/mcp
npm run start:http -w @velkin/mcp
# → http://localhost:3100/mcp
```

The server only accepts connections from this computer. Set `VELKIN_MCP_HTTP_HOST=0.0.0.0` to open it to others, for example in a container. Over HTTP, `velkin_lint` takes the source as `code`; `filePath` works only with the stdio server, for files in the folder it runs in.

## Local stdio (Cursor, Claude, VS Code, Antigravity, Windsurf, Cline)

```json
{
  "mcpServers": {
    "velkin": {
      "command": "npx",
      "args": ["-y", "@velkin/mcp"]
    }
  }
}
```

Monorepo development:

```json
{
  "mcpServers": {
    "velkin": {
      "command": "node",
      "args": ["packages/mcp/dist/mcp-stdio-entry.js"],
      "cwd": "/path/to/velkin"
    }
  }
}
```

## Health check

```bash
npx -y @velkin/mcp --health
```

## Tools

| Tool                        | When to use                                                                                            |
| --------------------------- | ------------------------------------------------------------------------------------------------------ |
| `get_project_guide`         | Install and bundler setup (lit, react, vue, next)                                                      |
| `suggest_component`         | A page or need in plain words → page to start from and ranked components                               |
| `velkin_components`         | List, search, or API-keyword discovery                                                                 |
| `get_velkin_component_docs` | Authoritative props, slots, and events, with design rules                                              |
| `get_component_usage`       | Lit / React / Vue starter snippets                                                                     |
| `get_recipes`               | Complete pages as files (dashboard, settings, pricing) and multi-component patterns                    |
| `get_theme`                 | Theme provider, dark mode, SSR                                                                         |
| `get_docs`                  | Shipped guides (`design-guidelines.md`, `agent-workflow.md`, `theme-guidelines.md`, `ai-checklist.md`) |

## Recommended workflow

1. `get_docs` → `agent-workflow.md` and `design-guidelines.md`
2. `get_velkin_component_docs` before using an unfamiliar component
3. `get_recipes` for a complete page to start from, or an application-level pattern
4. `get_docs` → `ai-checklist.md` before finishing

## Environment

| Variable                     | Default                    | Purpose                 |
| ---------------------------- | -------------------------- | ----------------------- |
| `VELKIN_DOCS_SITE_BASE_URL`  | `https://mcp.velkinui.com` | Live snippet enrichment |
| `VELKIN_DOCS_SITE_DISABLE=1` | —                          | Offline snapshot only   |
| `VELKIN_UI_PACKAGE_ROOT`     | —                          | Pin `@velkin/ui` path   |

## CLI

```bash
npx -y @velkin/mcp --help
npx -y @velkin/mcp --health
npx -y @velkin/mcp init --client cursor   # also: vscode | claude | windsurf | cline | antigravity | gemini | codex | zed | all
```

`init` leaves files that already exist as they are. With `--force` it adds Velkin to them and keeps your other settings. `--remote` or `--stdio` writes only that kind of connection.

Docs: https://velkinui.com/docs/mcp-servers

## Resources

- `velkin://catalog/components` — catalog snapshot
- `velkin://manifest/custom-elements.json` — custom elements manifest from `@velkin/ui`
- `velkin://data/docs-snapshot.json` — API tables snapshot

## Development

```bash
npm run build -w @velkin/mcp
npm run start -w @velkin/mcp
```

MIT components are documented in full. Pro components are listed and marked as Pro.
