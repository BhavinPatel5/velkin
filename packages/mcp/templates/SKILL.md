---
name: velkin
description: Build UI with Velkin design system components. Use when creating or editing Velkin components, props, events, slots, and design tokens via MCP.
---

# Skill: Build with Velkin

Use this skill whenever generating or editing UI that uses `@velkin/*` or `vu-*` tags across any AI editor or agent (Cursor, Antigravity, Claude, VS Code, Windsurf, Cline).

## Hard rules

1. Never invent props, events, slots, or CSS tokens. Call MCP first. That includes the fields of `items`, `columns`, `series` and `e.detail`: they are in `api.typeDefs`.
2. Read `api` from `get_velkin_component_docs` for every component you use. When you need only one part of a large API, pass `surface` (`props`, `events`, `slots`, `methods`, `parts` or `types`).
3. Imports are subpaths only (`@velkin/react/button`). Package root barrels are forbidden.
4. React events are `onVu*` and values live on `e.detail`. Never `e.target.value`.
5. Wrap the app in `VuThemeProvider` with `persist`. Next.js: `defineVelkin`, `VuThemeHead` + `htmlThemeProps`, `"use client"` on any file with `onVu*` or hooks. Vite: `import "@velkin/ui/theme-provider/default.css"` plus the init script in `index.html`. Webpack/rollup: `velkin()` from `@velkin/ui/{vite,webpack,rollup}` plus `velkinReact()` / `velkinVue()`.
6. Icons: `VuIcon` with `"ion:…"` names from `search_icons`. Do not inline SVG.
7. Pro components (`tier === "pro"`) use `@velkin/react-pro` or `@velkin/ui-pro` and a `// @velkin-pro` comment. See https://velkinui.com/license.
8. Appearance: use only the props and values listed under [Appearance props](#appearance-props); they differ per component. A capsule is `radius="full"` (there is no `pill`). `color` is intent, not decoration. Inputs and cards have neither `color` nor `tone`: show a status with a `VuAlert` or `VuChip` inside, and brand colors with `VuThemeProvider`.
9. Design: read `design-guidelines.md` with `get_docs` before the first page, and follow `designRules` of every component you use.

## Design essentials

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

## Decision tree

0. First page of an app, or a page that should look better → `get_docs` (`path: "design-guidelines.md"`)
1. User describes a page or a UI need without a component name → `suggest_component`; `startFrom` names a complete page or pattern to begin with
2. Migrating between Velkin versions or component APIs → `diff_component_migration`
3. Named component → `velkin_components` then `get_component_dependencies`
4. API truth and design rules → `get_velkin_component_docs` (`name`)
5. Whole page (dashboard, settings, pricing) or the frame of an app → `get_recipes`, then adapt its files; one component → `get_component_usage`
6. Props you are about to set → `validate_component_usage` (`component`, `props`)
7. Before shipping → `velkin_lint` (`code`) → `get_a11y_guide` (`component`)

## Optimal full workflow

```
get_docs design-guidelines.md
  → get_recipes (is there a page to start from?)
  → suggest_component
  → get_component_dependencies
  → get_velkin_component_docs
  → validate_component_usage
  → get_component_usage
  → velkin_lint
  → get_a11y_guide
```

## Appearance props

A component that is not listed for a prop does not have it.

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

## Checklist

- [ ] Theme provider at root
- [ ] Next.js App Router: `"use client"` on interactive Velkin files
- [ ] Subpath imports only (`@velkin/react/button`)
- [ ] Props and their values match `api.props`
- [ ] Events `onVu*` + `e.detail`
- [ ] Slots via `slot="name"`
- [ ] Child dependencies imported (for example accordion-item)
- [ ] Labels / aria-label on icon-only controls
- [ ] One primary action per section, spacing and type from tokens
- [ ] Loading, empty and error states designed
- [ ] Looked at it at 375px and 1280px, in light and dark mode
- [ ] Pro: `// @velkin-pro` + https://velkinui.com/license
