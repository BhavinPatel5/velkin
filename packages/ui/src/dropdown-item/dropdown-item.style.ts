import { css, unsafeCSS } from "lit";
import {
  menuOverlayCohesionHost,
  menuOverlayCohesionSize,
} from "../internals/styles/menu-overlay-cohesion.css.js";
import { rowStates, rowStateTokens } from "../internals/styles/row-states.css.js";
import { directionHost, mirrorInRtl } from "../internals/styles/direction.css.js";
import { drawnMarkStyles } from "../internals/styles/drawn-mark.css.js";

/*
 * Menu row: hover / press / selected / focus / disabled come from the shared rowStates module
 * (the same contract as vu-context-menu rows), with an inset focus ring that never clips inside
 * the scrolling panel. Intent (`color`) tints the text and fills, never the focus ring.
 */
/** Highlight recipe for a row selector (static author string). */
function highlight(row: string, fill = "--di-hl-bg") {
  const r = unsafeCSS(row);
  const bg = unsafeCSS(fill);
  return css`
    ${r} {
      background-color: var(${bg});
      color: var(--di-hl-fg);
    }

    ${r} :is([part="hint"], [part="shortcut"]) {
      color: color-mix(in oklab, var(--di-hl-fg) 78%, transparent);
      background: transparent;
    }

    ${r} [part="badge"] {
      background: color-mix(in oklab, var(--di-hl-fg) 18%, transparent);
      color: var(--di-hl-fg);
    }
  `;
}

export const dropdownItemStyles = css`
  ${directionHost}
  ${rowStateTokens}
  ${drawnMarkStyles}

  :host {
    display: block;
    width: 100%;
    font-family: var(--vu-font-sans);
    ${menuOverlayCohesionHost}
    --di-gap: var(--vu-space-2-5);
    --di-pad-y: var(--menu-overlay-row-pad-block);
    /* Menu rows take their height from the overlay size tokens (36px), not the list-row default. */
    --row-height: var(--menu-overlay-row-min-block-size);
    --di-pad-x: var(--menu-overlay-row-pad-inline);
    --di-fs: var(--menu-overlay-row-font-size);
    --di-line: var(--vu-line-height-sm);
    --di-hint-fs: var(--vu-font-size-xs);
    --di-hint-line: var(--vu-line-height-xs);
    --di-icon-size: var(--vu-font-size-md);
    --di-radius: var(--vu-radius-sm);
    --di-fg: var(--vu-color-overlay-foreground);
    --di-hover-bg: var(--menu-overlay-hover);
    --di-selected-bg: transparent;
    --di-selected-fg: var(--di-fg);
    /* Menu highlight: hover takes the neutral fill; the label keeps its colour. */
    --di-hl-bg: var(--vu-color-default);
    --di-hl-fg: var(--di-fg);
    --di-focus-bg: transparent;
    /* A menu whose own highlight moves under the rows makes the fill transparent and lets the
       secondary text change with it. */
    --di-hover-fill: var(--di-hl-bg);
    --di-flip: var(--vu-duration-instant);

    --row-fg: var(--di-fg);
    --row-hover-bg: var(--di-hover-bg);
    --row-press-scale: 0.98;
    --row-selected-bg: var(--di-selected-bg);
    --row-selected-fg: var(--di-selected-fg);
    --row-selected-hover-bg: color-mix(
      in oklab,
      var(--di-selected-bg) 88%,
      var(--di-selected-fg) 12%
    );
  }

  ${menuOverlayCohesionSize}

  :host([size="sm"]) {
    --di-gap: var(--vu-space-2);
    --di-line: var(--vu-line-height-xs);
    --di-hint-fs: var(--vu-font-size-2xs);
    --di-hint-line: var(--vu-line-height-2xs);
    --di-icon-size: var(--vu-font-size-sm);
  }

  :host([size="lg"]) {
    --di-gap: var(--vu-space-3);
    --di-line: var(--vu-line-height-md);
    --di-hint-fs: var(--vu-font-size-sm);
    --di-hint-line: var(--vu-line-height-sm);
    --di-icon-size: var(--vu-font-size-lg);
  }

  /* Intent text uses the -text tokens (>= 4.5:1 on the overlay in both modes). */
  :host([color="danger"]) {
    --di-fg: var(--vu-color-danger-text);
    --di-selected-bg: var(--vu-color-danger-soft);
    --di-selected-fg: var(--vu-color-danger-soft-foreground);
  }

  ${rowStates({
    row: '[part="base"]',
    selected: ':host([selected]) [part="base"]',
    indicator: false,
  })}

  /* Menu highlight: the row under the pointer takes the neutral fill, whatever its colour;
     the row with keyboard focus takes the ring alone. */
  ${highlight(
    ':host(:not([disabled])) [part="base"]:not([aria-disabled="true"]):not(.peer-hover):focus-visible',
    "--di-focus-bg",
  )}

  /* One highlight per menu: while the pointer is over another row of this panel, the
     keyboard-focused row drops its fill and ring; both come back when the pointer leaves. */
  [part="base"].peer-hover:focus-visible {
    --row-focus-shadow: 0 0 0 0 transparent;
  }

  @media (hover: hover) {
    ${highlight(
      ':host(:not([disabled])) [part="base"]:not([aria-disabled="true"]):hover',
      "--di-hover-fill",
    )}
    /* Also when the row holds keyboard focus: that rule weighs more. */
    :host(:not([disabled])) [part="base"]:not([aria-disabled="true"]):hover:focus-visible {
      background-color: var(--di-hover-fill);
    }
  }

  /* The way into an open submenu stays marked. */
  ${highlight(
    ':host(:not([disabled])) [part="base"][aria-expanded="true"]:not(.peer-hover)',
    "--di-hover-fill",
  )}

  [part="hint"],
  [part="shortcut"],
  [part="badge"] {
    transition:
      color var(--vu-duration-instant) var(--vu-ease-linear) var(--di-flip),
      background-color var(--vu-duration-instant) var(--vu-ease-linear) var(--di-flip);
  }

  /* The gap above a row in a menu belongs to the row, so the pointer never falls between two. */
  [part="base"]::before {
    content: "";
    position: absolute;
    inset: calc(-1 * var(--menu-stack-gap, 0px)) 0 100%;
  }

  [part="base"] {
    display: flex;
    align-items: center;
    gap: var(--di-gap);
    padding: var(--di-pad-y) var(--di-pad-x);
    width: 100%;
    position: relative;
    font-family: inherit;
    font-size: var(--di-fs);
    line-height: var(--di-line);
    text-align: start;
    text-decoration: none;
    border: 0;
    border-radius: var(--di-radius);
    cursor: pointer;
  }

  /* Two lines fill the row, so they need the space above and below that one line gets from it. */
  [part="base"]:has([part="hint"].has-text) {
    padding-block: max(var(--di-pad-y), var(--vu-space-1-5));
  }

  :host([selected]) [part="hint"] {
    color: color-mix(in oklab, var(--di-selected-fg) 82%, transparent);
  }

  :host([selected]) [part="shortcut"] {
    color: color-mix(in oklab, var(--di-selected-fg) 78%, transparent);
  }

  :host([selected]) [part="badge"] {
    background: color-mix(in oklab, var(--di-selected-fg) 16%, transparent);
    color: var(--di-selected-fg);
  }

  :host([selected]) [part="badge"].tone-danger {
    background: color-mix(in oklab, var(--di-selected-fg) 16%, transparent);
    color: var(--di-selected-fg);
  }

  [part="check"] {
    inline-size: var(--di-icon-size);
    block-size: var(--di-icon-size);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: 0 0 var(--di-icon-size);
    font-size: var(--di-icon-size);
    color: inherit;
  }

  [part="start"],
  [part="end"] {
    display: inline-flex;
    inline-size: var(--di-icon-size);
    block-size: var(--di-icon-size);
    align-items: center;
    justify-content: center;
    flex: 0 0 var(--di-icon-size);
    font-size: var(--di-icon-size);
    color: inherit;
  }

  /* A quiet disclosure mark, as the shortcut text in the same column. */
  .submenu-chevron {
    color: var(--vu-color-muted);
    font-size: 0.875em;
  }

  /* Submenu chevron points toward the inline end. */
  ${mirrorInRtl(".submenu-chevron")}

  [part="start"][hidden],
  [part="end"][hidden] {
    display: none;
  }

  :host:not(:has([slot="start"])) [part="start"]:not(.has-fallback) {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="start"])) [part="start"]:not(.has-fallback) {
    display: none;
  }

  :host:not(:has([slot="end"])):not(:has([slot="submenu"])) [part="end"]:not(.has-fallback),
  :host([data-vu-slots]:not([data-vu-slots~="end"]):not([data-vu-slots~="submenu"]))
    [part="end"]:not(.has-fallback) {
    display: none;
  }

  [part="stack"] {
    flex: 1;
    min-inline-size: 0;
    display: grid;
    grid-auto-rows: min-content;
    row-gap: var(--vu-space-half);
  }

  [part="label"] {
    /* Own text direction: "Open…" keeps its ellipsis at the end in an RTL menu; aligned by the
       menu's direction. */
    unicode-bidi: plaintext;
    text-align: left;
    font-weight: var(--vu-font-weight-normal);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  :host(:dir(rtl)) [part="label"] {
    text-align: right;
  }

  [part="hint"] {
    display: block;
    color: var(--vu-color-muted);
    font-size: var(--di-hint-fs);
    line-height: var(--di-hint-line);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  [part="hint"][hidden] {
    display: none;
  }

  :host:not(:has([slot="hint"])) [part="hint"]:not(.has-text) {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="hint"])) [part="hint"]:not(.has-text) {
    display: none;
  }

  [part="shortcut"] {
    color: var(--vu-color-muted);
    font-variant-numeric: tabular-nums;
    font-size: var(--vu-font-size-xs);
    /* Key equivalents are plain secondary text, not keycaps. */
    /* Key equivalents read left to right in every locale (RTL would render ⌘N as N⌘). */
    direction: ltr;
    unicode-bidi: isolate;
    padding: 0;
    background: transparent;
    border: 0;
  }

  [part="badge"] {
    display: inline-flex;
    align-items: center;
    padding: 0 var(--vu-space-2);
    border-radius: var(--vu-radius-full);
    font-size: var(--vu-font-size-xs);
    background: var(--vu-color-default);
    color: var(--vu-color-default-foreground);
    border: 0;
  }

  [part="badge"].tone-danger {
    background: var(--vu-color-danger-soft);
    color: var(--vu-color-danger-soft-foreground);
  }

  [part="trailing"] {
    margin-inline-start: auto;
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-2);
    white-space: nowrap;
  }

  .submenu-host {
    position: absolute;
    inline-size: 0;
    block-size: 0;
    overflow: visible;
    clip: rect(0 0 0 0);
    clip-path: inset(50%);
  }

  slot:not([name])::slotted(vu-dropdown) {
    display: none;
  }

  @media (prefers-contrast: more) {
    :host([selected]) [part="base"] {
      --row-indicator-shadow: inset 0 0 0 var(--vu-border-width) var(--di-selected-fg);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    [part="base"][aria-disabled="true"] {
      opacity: 1;
      filter: grayscale(1);
    }

    :host([selected]) [part="hint"],
    :host([selected]) [part="shortcut"] {
      color: var(--di-selected-fg);
    }
  }

  @media (forced-colors: active) {
    [part="base"][aria-disabled="true"] {
      opacity: 1;
    }
  }

  slot[name="submenu"]::slotted(*) {
    overflow: visible;
  }

  /* Built-in glyphs: 16px check, 18px leading / trailing / submenu icons (vu-icon is a 1em box). */
  [part="check"] .drawn-mark {
    font-size: var(--vu-space-4);
  }
  [part="start"] > slot > vu-icon,
  [part="end"] > slot > vu-icon {
    font-size: var(--vu-space-4-5);
  }
`;
