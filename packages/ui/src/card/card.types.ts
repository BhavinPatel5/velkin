/** Public type aliases for `<vu-card>`. Re-exported from the component file. */

/** Visual archetype — three neutral-surface recipes: `elevated` (hairline + shadow), `soft` (secondary grouped fill), `ghost` (no fill). Use `vu-alert` for semantic status color; translucency comes from the theme `glass` flag. */
export type VuCardVariant = "elevated" | "soft" | "ghost";

/** Padding scale — drives '--card-pad' (single inset on the content shell) and '--card-gap' (space between header, body, footer). Avoids stacking full padding on every section. */
export type VuCardSize = "sm" | "md" | "lg";

/** Layout axis. `vertical` (default) stacks media on top, content below. `horizontal` puts media on the start edge with content next to it — the canonical thumbnail-list-card pattern. */
export type VuCardOrientation = "vertical" | "horizontal";

/** Detail payload for the `vu-activate` event fired when an `interactive` card is clicked or keyboard-activated. */
export type VuCardActivateDetail = {
  /** The original UI event (`MouseEvent` for clicks, `KeyboardEvent` for Enter / Space). Useful for `event.shiftKey`, modifier keys, etc. */
  source: Event;
};
