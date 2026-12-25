# Agent workflow for Velkin

Use this decision tree before writing UI code.

## 0. Plan the page

Read `get_docs` (`path: "design-guidelines.md"`) before the first page: which component for which need, page patterns, spacing, type and color.

Is there a complete page close to it? Describe the page to `suggest_component`: `startFrom` names it. Then start from its files (section 3) instead of an empty one.

## 1. Discover

- **Describe a page or a need:** `suggest_component` with `description`, in plain words (“billing dashboard”, “on/off setting”). When it is unsure it returns `choices`: pick from those
- **List all components:** `velkin_components` with `operation: "list"`
- **Find by name or in plain words:** `velkin_components` with `operation: "search"` and `query`
- **Find by API keyword:** `velkin_components` with `operation: "search_by_api"` (for example `onVuChange`, `slot:header`)

## 2. Understand the API (authoritative)

Call `get_velkin_component_docs` with `name` or `names`. Default `enrich: true` merges live snippets from velkinui.com when online.

- **Props / events / slots:** read `api.props`, `api.events`, `api.slots`
- **Design rules:** follow `designRules`; for these alone pass `surface: "design"`
- **Never invent** props, events, or slots that are not in `api.*`
- **Need more?** Each prop, slot and event is one line, `type = default. Text`; `detail: "full"` returns the tables, `surface` one of them
- **Fields of a list or object prop** (`items`, `columns`, `series`) and of `e.detail`: read the type in `api.typeDefs`
- **Pro tier:** check `tier === "pro"` — requires `@velkin/ui-pro` and a license

## 3. Starters

| Need                 | Tool                                                 |
| -------------------- | ---------------------------------------------------- |
| Minimal import + JSX | `get_component_usage` (`framework: react\|vue\|lit`) |
| Snippet from docs    | `get_velkin_component_docs` → `snippets`             |
| Complete page        | `get_recipes` (`operation: "get"`, `id`) → `files`   |
| Pattern in a page    | `get_recipes` (`operation: "get"`, `id`) → `react`   |

Complete pages: `dashboard`, `settings`, `pricing`, and `dashboard-shell` for the frame around every page of an app. Write the files as they are, then replace the names, texts, links and example data. Keep the structure, the spacing and the loading, empty and error states. When `install` is set, install that package too.

Patterns: `app-shell`, `form-field`, `confirm-dialog`, `auth-form`, `drawer-nav`, `settings-tabs`, `toast-notifications`

## 4. Project setup

| Stack                              | Tool                                                     |
| ---------------------------------- | -------------------------------------------------------- |
| Install / bundler                  | `get_project_guide` (`framework: react\|vue\|lit\|next`) |
| Theme / dark mode                  | `get_theme`                                              |
| Brand palette (OKLCH, AA contrast) | `get_docs` (`path: "theme-guidelines.md"`)               |
| Long-form guide                    | `get_docs` (`path: "react-integration.md"`)              |

## Remote MCP

```json
{ "mcpServers": { "velkin": { "url": "https://mcp.velkinui.com/mcp" } } }
```

## Import rules

```ts
// Subpath imports
import { VuButton } from "@velkin/react/button";
import VuButton from "@velkin/vue/button";
import "@velkin/ui/button";

// Do not use package root barrels
import { VuButton } from "@velkin/react";
```

## React event naming

Lit `vu-*` events become `onVu*` in React: `vu-change` → `onVuChange`. Detail is on `e.detail`.

## Truth layers

Responses include `_velkinMcp.truthLayer`:

- **authoritative** — shipped guides, recipes, live-enriched docs
- **snapshot** — `data/docs-snapshot.json` (available offline)
- **heuristic** — generated usage snippets; verify against the API

When live enrichment is unavailable, snapshot API tables remain authoritative.
