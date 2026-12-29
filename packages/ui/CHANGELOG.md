# Changelog

What changed in `@velkin/ui` and `@velkin/ui-pro`, which share one version number. Components marked
(Pro) are in `@velkin/ui-pro`. The React and Vue packages follow the same names.

## 0.4.0 - 2026-12-29

### Breaking changes

- Theme: the default look follows HeroUI. Controls are 32 / 36 / 40px high (28 / 34 / 44px before), cards and overlays have rounder corners, borders and shadows are lighter, and menus and dialogs are solid. `glass` on `vu-theme-provider` is now off by default.
- `vu-accordion`: the default `variant` is `light` (was `solid`).
- `vu-link`: the default `underline` is `hover` (was `always`).
- `vu-navbar`: the default `indicator` is `none` (was `pill`).
- `vu-table`: `hover` is on by default.
- `vu-tab`: the track is 36 / 40 / 44px high (was 28 / 34 / 44px).
- Charts (Pro): the default `yAxisPosition` is `leading` (was `trailing`).
- `vu-rating`: without `emptyIcon`, empty stars are the filled icon in grey instead of an outline.
- `vu-drawer`: the corners are square unless the drawer is `detached` (use `--drawer-radius`).
- `vu-dialog`: an `alert` keeps its title and text at the start and its actions at the end, instead of centred.
- Removed: the `ticks` and `tick` parts of `vu-spinner` (use `arc`), the `nav-spacer` part of `vu-date-calendar` (Pro) and the token `--vu-ease-ticks`.

The [migration guide](./MIGRATION.md) shows how to keep the previous values.

### Features

- `vu-dialog`: the `icon` slot shows an icon on a soft disc above the title; `--dialog-icon-color` sets its colour.

### Fixes

- Form fields: the error icon sits level with its message.
- `vu-dialog`, `vu-drawer`, `vu-notification`: the close button is centred on the title at every size.
- `vu-chat-composer`, `vu-composer-menu`: names and details in the menus share one baseline, and rows with two lines have even space.
- `vu-icon`: an icon inside a line of text sits level with the capitals.
- `vu-steps`, `vu-chat-message`, `vu-agent-progress`, `vu-chat-question`, `vu-turn-error`, `vu-file-changes` and other chat components: icons, numbers and avatars are centred on the first line of their text.
- `vu-data-table` (Pro): with cell selection off, a click no longer leaves a cell marked or blocks the next click, and buttons and links inside a cell keep their own click.

## 0.3.0 - 2026-12-27

### Changed

- Theme: components now play expressive motion by default, such as stars that fill in a wave, drawn ticks, sliding highlights and lists that settle after a move. Set `motion: "calm"` in the theme for the quieter motion of 0.2. Reduced motion still turns it off.
- Charts draw themselves in when they first appear: lines draw, bars and slices grow, links flow. `withoutAnimation` turns off the entrance as well as the change to new data.
- `vu-code-diff`: with `reviewable`, a decided change folds to its header, which opens it again.

### Features

- `vu-theme-provider`: `theme.motion` is `"expressive"` or `"calm"`.
- `vu-button`: `status` shows the outcome of an action as a drawn tick or cross.
- `vu-input`, `vu-otp`, `vu-serial`: `status="success"` draws a tick with a message once the app accepted the value.
- `vu-number-pad`: `reject()` empties the value and shakes the dots after a wrong PIN.
- `vu-spinner`: `result` ends the loading as a tick or cross.
- `vu-progress`: `showValue` shows the percentage, and a full bar or ring ends with a tick.
- `vu-dialog`, `vu-popover`: `growFromTrigger` opens the surface out of the control that was pressed.
- `vu-icon`: `animated` changes one icon into the next.
- `vu-kbd`: `listen` dips the key cap while that key is held.
- `vu-file-picker` (Pro): `uploads` shows the progress of each file.
- `vu-range`, `vu-slider`: the value shows over the thumb while it is dragged.

## 0.2.1 - 2026-12-25

### Features

- All components are stable now, also the 113 that were experimental, such as the charts, the scheduler, the chat and AI components, `vu-table` and `vu-map`.

### Fixes

- `vu-button`: a loading button keeps its name for screen readers.
- `vu-table`: a click on the checkbox of an `interactive` row selects the row; it opened the row instead.
- `vu-card`, `vu-table`: using a slider or another form control inside no longer opens the card or row.
- `vu-kanban`, `vu-data-iterator` (Pro): moving a slider or selecting text inside a card no longer drags the card.
- `vu-video`: a click on the picture plays the video, also with `controls`.
- `vu-file-changes`: the `scopes` tab no longer runs past the edge of the panel, and in a narrow panel the buttons move below the title.
- `vu-combobox`: a value that does not fit ends with "…" instead of running over the arrow.
- `vu-advanced-filter` (Pro): the fields of a condition sit below each other on a phone.
- `vu-code-block`: the header actions wrap in a narrow block, and a long path keeps its file name.
- `vu-integration-list`: in a narrow list the actions move below the text.
- `vu-scheduler` (Pro): the add button stays visible in a narrow calendar, and long words in a narrow event wrap.
- `vu-steps`: the step row no longer scrolls sideways by a few pixels.
- Security: new React apps start without the known `parse5` problem in the server rendering of Lit.

## 0.2.0 - 2026-12-25

### Breaking changes

- Theme: the default look is new. System blue accent, grouped grey page with white content, true-black dark mode, smaller controls (28 / 34 / 44px).
- Theme config: `radius` takes `sharp`, `default` or `round`; `density` replaces `spacing`; `tint` has no `vivid`; `neutral` takes a CSS colour only.
- Theme config: status colours, `light` / `dark` seeds, `vars` and `vibrantpalette` are removed, as are `mergeTheme`, `themeTokensToVars`, `zincTheme`, `kineticTheme`, `PartialTheme`, `VuThemeSeeds` and `VuThemeVars`.
- `removable` is now `closable`: `vu-alert`, `vu-chip`, `vu-notification`, `vu-notification-provider` and the `notify()` options.
- `closeOnEsc` is now `closeOnEscape`: `vu-dialog`, `vu-drawer`, `vu-overlay`, `vu-speeddial`.
- `vu-tab`: `stretch` is now `block`; `gap` is removed (use `--tab-gap`); the default `color` is `default`.
- `vu-chip`: `iconStart` / `iconEnd` are now `startIcon` / `endIcon`; `radius` is removed; `size` is `sm`, `md` or `lg`.
- `vu-divider`: `direction` is now `orientation`; `size` is removed.
- `vu-steps`: `layout` is now `orientation`, `hideNumbers` is now `showNumbers`.
- `vu-step-item`: `subtitle` is now `hint`.
- `vu-speeddial`: `direction` is now `placement`, also in the detail of `vu-open-change`.
- `vu-color-picker`: `placement="bottom-start"` is now `placement="bottom" align="start"`.
- `vu-color-swatch-picker`: `variant` is now `shape`.
- `vu-badge`: `placement` is now `position`; `offset` and `bordered` are removed.
- `vu-card`: `divider="footer"` is now the boolean `divider`; `radius` is removed.
- `vu-notification`: `withPauseOnHover`, `withPauseWhenHidden`, `withExpandOnClick` and `withSwipeDismiss` lose their `with`; `variant`, `offset` and `gap` are removed.
- `vu-tree` (Pro): `withIcons` / `withLines` are now `showIcons` / `showLines`, `withFolderFirstSort` is now `foldersFirst`.
- `vu-flow` (Pro): `withControls` / `withMiniMap` are now `showControls` / `showMiniMap`.
- `vu-model-viewer` (Pro): `withFullscreenButton` / `withPmiToggleButton` are now `showFullscreenButton` / `showPmiToggleButton`, `showPmiLabel` / `hidePmiLabel` are now `pmiShowLabel` / `pmiHideLabel`.
- `tone` is removed from every component, and `compact` from form fields and `vu-steps` (use `size="sm"`).
- `variant` and `radius` are removed from form fields, `color` from checkboxes, radios, `vu-switch`, `vu-spinner`, `vu-speeddial`, `vu-nav-panel` and date components.
- `variant` is removed from `vu-dialog`, `vu-drawer`, `vu-dropdown`, `vu-tooltip`, `vu-tutorial` (Pro), `vu-context-menu` (Pro), `vu-menubar` (Pro), `vu-appbar` and `vu-adaptive-bar`.
- `vu-dialog`: `maxWidth` / `maxHeight` are removed (use `--dialog-max-width` / `--dialog-max-height`).
- `vu-dialog`: at most 32rem wide by default, and never up to the edges of a small screen (use `--dialog-max-width`).
- `vu-open`, `vu-close`, `vu-afteropen`, `vu-afterclose` and `vu-open-change` of a component inside another one that opens, such as a tooltip in a drawer, stop at the outer one and no longer reach its listeners. Listen on the inner component.
- `vu-dropdown`: `itemColor`, `maxHeight` and `offset` are removed; the default `align` is `start`.
- `vu-icon`: `width`, `height`, `color`, `hFlip` and `vFlip` are removed (use `font-size`, CSS `color` and `flip`).
- `vu-button`: `variant="link"` is removed (use `ghost`), `color` is `default`, `primary` or `danger`, the default `radius` is `full`.
- `vu-radio-group`: the default `orientation` is `vertical`.
- `vu-notification`: danger messages stay until they are closed, unless they have a `duration`.
- `vu-data-table` (Pro): `keyboardNavigation` is on by default.
- Form fields show the invalid style only with `showerrors`, together with the message.

The [migration guide](./MIGRATION.md) lists every renamed and removed prop, token and value. It is in the
package: `node_modules/@velkin/ui/MIGRATION.md`.

### Features

- Chat and agent components, from `vu-ai-chat`, `vu-chat-composer` and `vu-chat-message` to `vu-chat-tool`, `vu-agent-progress` and `vu-voice-input`.
- Developer tool components: `vu-code-editor`, `vu-code-diff`, `vu-terminal-panel`, `vu-source-control`, `vu-file-changes`, `vu-search-panel`, `vu-problems-list`, `vu-document-tabs`.
- Layout and navigation: `vu-app-layout`, `vu-activity-bar`, `vu-split-pane`, `vu-status-bar`, `vu-toolbar`, `vu-action-bar`, `vu-toc`, `vu-link`, `vu-scroll-shadow`.
- Form fields: `vu-phone-input`, `vu-color-field`, `vu-emoji-picker`, `vu-number-pad`, `vu-rating`, `vu-wheel-picker`, `vu-chip-group`, `vu-fieldset`.
- Display: `vu-table`, `vu-timeline`, `vu-stat`, `vu-meter`, `vu-number-value`, `vu-kbd`, `vu-empty-state`, `vu-hover-card`, `vu-command-palette`, `vu-audio-player`.
- Charts (Pro): line, bar, combo, pie, radial, radar, scatter, heatmap, treemap, sunburst, tree, sankey, funnel, gauge, boxplot, candlestick and sparkline.
- `vu-scheduler` (Pro) with month, week, day, year, agenda and timeline views, recurring events and print.
- `vu-rich-text-editor` and `vu-map` (Pro).
- `vu-dialog`: `alert` for short questions; `vu-drawer`: `side="bottom"` with drag to close.
- `vu-phone-input` and `vu-color-field`: `clear()` empties the field, also when its text is no value yet.
- German, Spanish and French translations for the text inside components.

### Fixes

- Security: HTML and links from data are cleaned before they are shown or printed, and dependencies with known problems are updated.
- Data: tables, labels, the scheduler and forms no longer lose or change values in the cases found by the audits of December 2026.
- `vu-dialog` and `vu-drawer`: the buttons in the footer keep a gap, also when a framework drops the white space between them.
- `vu-form`: a required field that the app empties in `vu-submit` shows no error until the next attempt.
- `vu-radio-group` and `vu-checkbox-group`: cards and columns fill the row in `vu-form` and `vu-fieldset`.
- Next.js: the server's HTML of a component is no longer shown twice.
- `vu-data-iterator` (Pro): items fill the row again after a switch from a grid to a list.
- Focus: `vu-dialog`, `vu-drawer` and `vu-command-palette` give the page its focus back as soon as they close.
- `vu-notification`: messages can be read and closed over any open modal dialog, also one inside the app's own component.
- Keyboard: Tab goes on from an open `vu-combobox`, `vu-dropdown`, `vu-pagination`, `vu-breadcrumb`, `vu-navbar`, `vu-menubar` (Pro) or `vu-context-menu` (Pro), and no longer gets lost in the closing list.
- Safari: typing after a click replaces the text of a cell or a time in `vu-otp`, `vu-serial` and `vu-date-field` (Pro), and a text in `vu-draw` (Pro) can be edited at once.
- Safari: a resting mouse no longer changes the highlighted row in `vu-phone-input`, `vu-emoji-picker`, `vu-command-palette`, `vu-chat-composer`, `vu-advanced-filter` (Pro) and `vu-rich-text-editor` (Pro).
- Right-to-left: times, titles, menus, sliders and tables keep the right order and side.

## 0.1.3 - 2026-11-02

### Fixes

- `vu-drawer`: its timers stop when the drawer is removed from the page.
- `vu-tutorial` (Pro): no error when the page closes while a step is placed.
- `vu-advanced-filter` (Pro): no error when layout variables are missing.

## 0.1.2 - 2026-10-30

### Fixes

- Packages: the release is built from a clean, checked state.

## 0.1.1 - 2026-10-11

### Features

- MCP server: `velkin-mcp init` writes the set-up files for your editor, and component documentation comes with the server.

## 0.1.0 - 2026-09-27

### Features

- First public release.
