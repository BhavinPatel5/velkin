/**
 * Who changed `open`:
 * - `"item"` — the item itself (header click / Enter / Space, or `expand()` / `collapse()` / `toggle()`).
 * - `"group"` — the parent `<vu-accordion>` (single-mode sibling close, or its `expandAll` / `collapseAll` /
 *   `openItem` / `closeItem` / `toggleItem` methods).
 */
export type VuAccordionItemOpenChangeSource = "item" | "group";

/** `vu-open-change` event detail emitted by `<vu-accordion-item>`. */
export type VuAccordionItemOpenChangeDetail = {
  open: boolean;
  source: VuAccordionItemOpenChangeSource;
};

/** Cancelable `vu-before-open-change` detail: `open` is the requested next state. */
export type VuAccordionItemBeforeOpenChangeDetail = { open: boolean };

/** Heading level (`aria-level`) of the header wrapper. */
export type VuAccordionItemHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
