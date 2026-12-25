# AGENTS.md

Universal contract for coding agents using Velkin UI across all environments (Cursor, VS Code, Claude, Windsurf, Cline, Antigravity, Gemini CLI, Codex CLI, JetBrains, Zed).

## Stack

- Lit custom elements (`vu-*`) with official React and Vue wrappers
- Theme via `VuThemeProvider` (`persist` in applications)
- Vite: `velkin()` from `@velkin/ui/vite` plus `velkinReact()` / `velkinVue()`. Webpack/Rollup: same factories from `/webpack` or `/rollup`
- Next.js: `defineVelkin` from `@velkin/react/next`, `import "@velkin/react/ssr/client"` in `instrumentation-client.ts`, `VuThemeHead` + `htmlThemeProps` on `<html>`
- Next.js App Router: any file with `onVu*` handlers or React state plus Velkin must start with `"use client"`

## Imports

- Use subpath imports only: `import { VuButton } from "@velkin/react/button"`
- Do not import from `@velkin/react`, `@velkin/vue`, or `@velkin/ui` package roots
- Icons: `<VuIcon icon="ion:heart-outline" />` — Iconify `ion:` ids only; do not inline SVG
- Pro: `@velkin/react-pro/<slug>` or `@velkin/ui-pro/<slug>` plus `// @velkin-pro` — see https://velkinui.com/license

## Design

The full guide, with page patterns and which component to use for what: `get_docs` (`path: "design-guidelines.md"`).

<!-- Design essentials: start -->

1. **One primary action** per page section, card or dialog: a single `VuButton` with `color="primary"`. Everything else is `soft`, `outline` or `ghost`.
2. **Space comes from the scale.** `--vu-space-2` between related controls, `--vu-space-4` between fields and cards, `--vu-space-8` between sections. Never a value off the scale.
3. **Type comes from the roles.** `font: var(--vu-text-title-xl)` once per page, `title-lg` for sections, `title-md` for cards, `body-md` or `body-sm` for text. Secondary text uses `--vu-color-muted`. No own font sizes.
4. **Color has a meaning.** Only theme tokens: no hex values, gradients or own shadows. Status colors only for a status, always with a word or icon. A state in a table or list is a soft `VuChip`.
5. **Group with space first**, then a `VuDivider`, then a `VuCard`. Never a card in a card, and not every section in a card.
6. **Say exactly what happens.** “Save Changes”, “Add Customer”; never “OK”, “Submit” or “Click Here”. Title Case for buttons, menu items and tabs, sentence case for all other text.
7. **Confirm what cannot be undone** with a `VuDialog` with `alert` that names what is lost. Deleting is `color="danger"`, never the suggested choice.
8. **Design all four states**: loading (`VuSkeleton` in the shape of the content), empty (`VuEmptyState` with one action), error (`VuAlert` with a way to go on) and filled.
9. **Keep it readable**: text at most 65 characters wide, forms in one column of at most 40rem with `block` on every field, one clear start edge for all content.
10. **It works at 375px**, without scrolling sideways, and in light and dark mode. Where people mostly use a phone, the main buttons and fields are `size="lg"` (44px); on other pages the default size is right.
11. **One icon style**, all outlined or all filled, never emoji. An icon-only control has a label and a `VuTooltip`.

<!-- Design essentials: end -->

## Appearance

- Capsule shape is `radius="full"` (there is no `pill` prop). `size` does not change corner radius.
- `color` is intent, not decoration. Inputs and cards have neither `color` nor `tone`: show a status with a `VuAlert` or `VuChip` inside, and brand colors with `VuThemeProvider`.
- Use only the props and values below; they differ per component. A component that is not listed for a prop does not have it.

<!-- Generated from the component API: start -->

- `variant`
  - `soft` | `elevated` | `ghost`: audio-player, card, fieldset, stat, table, toolbar
  - `card` | `plain`: agent-progress, checkbox, checkbox-group, radio, radio-group
  - `outline` | `ghost`: combobox, emoji-picker, empty-state
  - `solid` | `soft` | `outline` | `ghost`: button, button-group
  - `solid` | `light` | `split`: accordion
  - `soft` | `outline`: alert
  - `solid` | `soft`: chip
  - `default` | `flat`: flow-node
  - `transparent` | `flat`: navbar
  - `pie` | `donut`: pie-chart
  - `default` | `ring`: progress
  - `rectangular` | `circular` | `text`: skeleton
  - `default` | `dots` | `progress`: steps
  - `inline` | `floating`: toc
  - `explorer` | `panel`: tree
- `color`
  - `default` | `primary` | `success` | `warning` | `danger`: alert, avatar, badge, chip, link, progress, rating, voice-visualizer
  - a CSS color: color-swatch, flow-node, image-markup, kanban-column
  - `default` | `primary` | `danger`: button, button-group
  - `default` | `danger`: dropdown-item
  - `auto` | `default` | `primary` | `success` | `warning` | `danger`: meter
- `tone`
  - `default` | `danger` | `accent`: status-bar
  - `default` | `warning` | `danger` | `accent`: status-item
- `size`
  - `sm` | `md`: agent-progress, agent-progress-task, context-meter, kbd, model-selector, scheduler-editor
  - `number`: scroll-shadow, split-pane
  - `sm` | `md` | `lg`: every other component that has it
- `radius`
  - `md` | `full`: avatar, avatar-group, button, button-group, pagination, tab

<!-- Generated from the component API: end -->

## Events

- React: Lit `vu-change` → `onVuChange`; payload is `e.detail`, never `e.target.value`
- Vue: `@vu-change` (not `@change`)
- Dialog and drawer close: `onVuClose` to set `open={false}`
- `vu-change` bubbles like the native `change`: around fields (`VuCarousel`, `VuSteps`, `VuSplitPane`) only act on it when `e.target === e.currentTarget`

## Before writing UI

1. Read `design-guidelines.md` with `get_docs` before the first page, and start a dashboard, settings or pricing page from the files of `get_recipes`
2. Describe the page or the need to `suggest_component` in plain words, or call `velkin_components` if the component is unknown
3. Call `get_velkin_component_docs`, take the fields of `items`, `columns`, `series` and `e.detail` from `api.typeDefs`, and follow its `designRules` (or `diff_component_migration` when migrating between APIs)
4. Copy `get_component_usage` or `get_recipes` — do not invent props, slots, or events
5. Check the props you set with `validate_component_usage` (`component`, `props`)
6. Run `velkin_lint` (`code`) on the result
7. Check `get_a11y_guide` for interactive components
8. Look at the page at 375px and 1280px, in light and dark mode

## Slots

- Use `slot="name"` on child elements (for example dialog `header` | `body` | `footer`)
- Compose children (`VuAccordion` + `VuAccordionItem`) — do not invent an `items` prop unless the API lists it

## Agent skills & playbooks

- Cursor: `.cursor/skills/velkin/SKILL.md`
- Antigravity: `.agents/skills/velkin/SKILL.md`
- Claude / Cline / Windsurf: referenced directly from `AGENTS.md` and prompt context

## Commands

- `npx -y @velkin/mcp init --client <cursor|vscode|claude|windsurf|cline|antigravity|gemini|codex|zed|all>` — wire MCP config, AGENTS.md, and agent skills
- `npx create-velkin-app` — scaffold Next.js, Vite React, or Vite Vue with multi-agent readiness

## Docs & endpoints

- Remote MCP: https://mcp.velkinui.com/mcp
- Docs: https://velkinui.com/docs/quick-start
- Components: https://velkinui.com/docs/components
- AI Discovery: https://velkinui.com/llms.txt
