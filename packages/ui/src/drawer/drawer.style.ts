import { css } from "lit";
import { overlaySurfaceGuard } from "../internals/styles/overlay-surface-guard.css.js";
import {
  glassOverlayHost,
  glassReducedTransparency,
} from "../internals/styles/glass-surface.css.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import {
  overlaySurface,
  overlaySurfaceModal,
  overlaySurfaceTokens,
} from "../internals/styles/overlay-surface.css.js";
import { iconButton, iconButtonTokens } from "../internals/styles/icon-button.css.js";

export const drawerStyles = css`
  ${overlaySurfaceGuard}
  ${glassOverlayHost}
  ${glassReducedTransparency}
  ${controlSizeMetricsTokens}
  ${overlaySurfaceTokens}
  ${iconButtonTokens}

  :host {
    display: block;
    pointer-events: none;
    font-family: var(--vu-font-sans);
    position: fixed;
    inset: 0;
    /* Scrim layer (the panel itself sits in the top layer). */
    z-index: var(--vu-z-modal);

    --drawer-panel-bg: var(--vu-color-overlay);
    --drawer-panel-fg: var(--vu-color-overlay-foreground);
    /* Content-side corners: one system constant for every overlay. */
    --drawer-radius: 0px;
    /* Resolved surface pair (overlay material). */
    --drawer-surface-bg: var(--drawer-panel-bg);
    --drawer-surface-fg: var(--drawer-panel-fg);
    /* Material: nearly opaque, so the dark scrim never greys the panel. It ignores the lower
       glass fill on purpose; reduced transparency goes fully opaque (module). */
    --drawer-fill: 100%;

    --drawer-pad-sm: var(--vu-space-4);
    --drawer-pad-md: var(--vu-space-6);
    --drawer-pad-lg: var(--vu-space-8);

    --drawer-header-pad: var(--drawer-pad-md);
    --drawer-body-pad: var(--drawer-pad-md);
    --drawer-footer-pad: var(--drawer-pad-md);
    --drawer-width: 24rem;
    --drawer-height: 100%;
    --drawer-backdrop-color: var(--vu-color-backdrop);
    /* Dense overlay dismiss — below Role A sm hit targets so chrome doesn't dominate the panel. */
    --drawer-close-size: var(--vu-space-6);
    --drawer-close-icon-size: var(--vu-font-size-md);
    /* First line of the title; the dismiss button is centred on it at every size. */
    --drawer-title-line: calc(var(--vu-font-size-md) * var(--vu-line-height-normal));
    --drawer-close-top: calc(
      var(--drawer-header-pad) + (var(--drawer-title-line) - var(--drawer-close-size)) / 2
    );
    --drawer-inset: var(--vu-space-3);
    --drawer-panel-left: 0px;
    --drawer-panel-top: 0px;

    /* Role C′ overlay surface (shared module), one elevation step up for modals. */
    ${overlaySurfaceModal}
    --overlay-surface-bg: color-mix(
      in oklab,
      var(--drawer-surface-bg) var(--drawer-fill),
      transparent
    );
    --overlay-surface-fg: var(--drawer-surface-fg);
    /* Edge-attached corners stay square; the side rules round the content-side corners. */
    --overlay-surface-radius: 0;
    --overlay-surface-pad: 0;
    --overlay-surface-backdrop-filter: blur(var(--vu-blur-lg)) saturate(1.8);

    --icon-button-size: var(--drawer-close-size);
    --icon-button-icon-size: var(--drawer-close-icon-size);
    /* Panel-relative muted glyph. */
    --icon-button-fg: color-mix(in oklab, currentColor 65%, transparent);
  }

  .edge-anchor {
    position: fixed;
    top: 0;
    block-size: 100vh;
    block-size: 100dvh;
    inline-size: 0;
    pointer-events: none;
    visibility: hidden;
  }

  /* side is logical: left = inline-start, right = inline-end (mirrors in RTL). */
  :host([side="left"]) .edge-anchor {
    inset-inline-start: 0;
  }

  :host([side="right"]) .edge-anchor {
    inset-inline-end: 0;
  }

  :host([size="sm"]) {
    --drawer-header-pad: var(--drawer-pad-sm);
    --drawer-body-pad: var(--drawer-pad-sm);
    --drawer-footer-pad: var(--drawer-pad-sm);
    --drawer-close-size: var(--vu-space-5);
    --drawer-close-icon-size: var(--vu-font-size-sm);
  }

  :host([size="md"]) {
    --drawer-header-pad: var(--drawer-pad-md);
    --drawer-body-pad: var(--drawer-pad-md);
    --drawer-footer-pad: var(--drawer-pad-md);
    --drawer-close-size: var(--vu-space-6);
    --drawer-close-icon-size: var(--vu-font-size-md);
  }

  :host([size="lg"]) {
    --drawer-header-pad: var(--drawer-pad-lg);
    --drawer-body-pad: var(--drawer-pad-lg);
    --drawer-footer-pad: var(--drawer-pad-lg);
    --drawer-close-size: var(--vu-space-7);
    --drawer-close-icon-size: var(--vu-font-size-md);
  }

  /* Scrim: opacity faded by WAAPI (scrim.ts) on open / close; never a CSS transition. */
  .overlay {
    position: absolute;
    inset: 0;
    z-index: 1;
    background: var(--drawer-backdrop-color);
    opacity: 0;
    pointer-events: none;
  }

  :host([open]) .overlay {
    opacity: 1;
    pointer-events: auto;
  }

  ${overlaySurface(".panel")}

  .panel {
    position: fixed;
    inset-block-start: var(--drawer-panel-top, 0);
    inset-inline-start: var(--drawer-panel-left, 0);
    display: flex;
    flex-direction: column;
    inline-size: var(--drawer-width);
    block-size: 100vh;
    block-size: 100dvh;
    max-block-size: 100vh;
    max-block-size: 100dvh;
    margin: 0;
    /* Body scrolls; keep panel visible so close-button focus ring is not cropped. */
    overflow: visible;
    pointer-events: none;
  }

  :host([open]) .panel {
    pointer-events: auto;
  }

  ::slotted(*) {
    pointer-events: auto;
  }

  .panel vu-icon {
    pointer-events: none;
  }

  :host([side="left"]) .panel {
    inset-block-start: 0;
    inset-inline-start: 0;
    /* Release the popover UA style's 0: in an RTL section of an LTR page it would win. */
    inset-inline-end: auto;
    border-start-end-radius: var(--drawer-radius);
    border-end-end-radius: var(--drawer-radius);
  }

  :host([side="right"]) .panel {
    inset-block-start: 0;
    inset-inline-end: 0;
    inset-inline-start: auto;
    border-start-start-radius: var(--drawer-radius);
    border-end-start-radius: var(--drawer-radius);
  }

  /* ── Bottom sheet: viewport-wide anchor, centred panel, rounded top, grabber ── */
  :host([side="bottom"]) .edge-anchor {
    inset-block: auto 0;
    inset-inline: 0;
    block-size: 0;
    inline-size: auto;
  }

  :host([side="bottom"]) .panel {
    /* The popover UA style sets every inset to 0; with top also set an auto-height panel would
       stretch to fill the gap. Release the far edges so it hugs its content. */
    inset-block-end: auto;
    inset-inline-end: auto;
    inline-size: min(100vw, var(--drawer-sheet-width, 36rem));
    block-size: auto;
    max-block-size: min(88vh, var(--drawer-sheet-max-height, 40rem));
    max-block-size: min(88dvh, var(--drawer-sheet-max-height, 40rem));
    border-start-start-radius: var(--drawer-sheet-radius, var(--vu-radius-2xl));
    border-start-end-radius: var(--drawer-sheet-radius, var(--vu-radius-2xl));
  }

  /* Snap points: the sheet stands on the bottom edge and only its height changes. */
  :host([side="bottom"]) .panel.snaps {
    inset-block: auto 0;
    block-size: var(--drawer-snap-size);
    max-block-size: 100vh;
    max-block-size: 100dvh;
  }

  /* Detached: inset from the window edges, every corner rounded. */
  :host([detached]) {
    --drawer-radius: var(--vu-radius-overlay);
  }
  :host([detached][side]) .panel {
    border-radius: var(--drawer-radius);
    /* Its translate is animated by script; nothing may transition it as well. */
    transition: none;
  }

  :host([detached]:is([side="left"], [side="right"])) .panel {
    inset-block-start: var(--drawer-inset);
    block-size: calc(100vh - 2 * var(--drawer-inset));
    block-size: calc(100dvh - 2 * var(--drawer-inset));
    max-inline-size: calc(100vw - 2 * var(--drawer-inset));
  }

  :host([detached][side="left"]) .panel {
    inset-inline-start: var(--drawer-inset);
  }

  :host([detached][side="right"]) .panel {
    inset-inline-end: var(--drawer-inset);
  }

  :host([detached][side="bottom"]) .panel {
    inset-block: auto var(--drawer-inset);
    inline-size: min(100vw - 2 * var(--drawer-inset), var(--drawer-sheet-width, 36rem));
    border-radius: var(--drawer-sheet-radius, var(--vu-radius-2xl));
  }

  :host([detached][side="bottom"]) .panel.snaps {
    max-block-size: calc(100vh - 2 * var(--drawer-inset));
    max-block-size: calc(100dvh - 2 * var(--drawer-inset));
  }

  .grabber-zone {
    display: none;
  }

  :host([side="bottom"]) .grabber-zone {
    display: flex;
    flex-shrink: 0;
    align-items: flex-start;
    justify-content: center;
    /* Short strip: the header below is a drag handle too, so the title can sit close to the grabber. */
    block-size: var(--vu-space-3);
    padding-block-start: var(--vu-space-2);
    position: relative;
    z-index: 1;
    pointer-events: auto;
    /* Vertical drag belongs to the sheet, not to page scroll. */
    touch-action: none;
    cursor: grab;
    -webkit-tap-highlight-color: transparent;
  }

  :host([side="bottom"]) .grabber-zone:active {
    cursor: grabbing;
  }

  .grabber {
    inline-size: var(--vu-space-9);
    block-size: var(--vu-space-1-25);
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-default-strong);
  }

  /* A handle to resize with: full target size, taken from the header padding below it. */
  :host([side="bottom"]) .snaps .grabber-zone {
    align-items: center;
    block-size: var(--vu-target-min);
    padding: 0;
  }

  :host([side="bottom"]) .snaps .header {
    padding-block-start: var(--vu-space-1);
  }

  .snaps .grabber {
    transition: background-color var(--vu-duration-normal) var(--vu-ease-out-cubic);
  }

  .snaps .grabber-zone:focus-visible {
    outline: none;
  }

  .snaps .grabber-zone:focus-visible .grabber {
    background: var(--vu-color-accent-text);
    box-shadow: var(--vu-focus-ring);
  }

  @media (hover: hover) {
    .snaps .grabber-zone:hover .grabber {
      background: color-mix(in oklab, var(--vu-color-foreground) 50%, transparent);
    }
  }

  :host([side="bottom"]:not([handleonly])) .header {
    touch-action: none;
  }

  /* Panel is a focus fallback for empty drawers — never paint a control focus ring on the sheet. */
  .panel:focus,
  .panel:focus-visible {
    outline: none;
  }

  .header,
  .footer {
    flex-shrink: 0;
  }

  .header {
    display: block;
    padding: var(--drawer-header-pad);
    padding-block-end: 0;
    font-size: var(--vu-font-size-md);
    line-height: var(--vu-line-height-normal);
    position: relative;
    z-index: 0;
    pointer-events: none;
    box-sizing: border-box;
  }

  /* The title row keeps clear of a divider below it. */
  .header:has(+ [part="header-divider"]:not([hidden])) {
    padding-block-end: var(--vu-space-4);
  }

  .header[hidden] {
    display: none;
  }

  :host([closable]) .header {
    padding-inline-end: calc(
      var(--drawer-close-size) + var(--drawer-header-pad) + var(--vu-space-2)
    );
    /* Keep dismiss fully inside the header row (not over body). */
    min-block-size: calc(
      max(var(--drawer-close-size), var(--drawer-title-line)) + var(--drawer-header-pad)
    );
  }

  /* Hide empty header only when there is no dismiss chrome to host. */
  :host:not(:has([slot="header"])):not([closable]) .header {
    display: none;
  }
  /* Hide empty header only when there is no dismiss chrome to host. */
  :host([data-vu-slots]:not([data-vu-slots~="header"]):not([closable])) .header {
    display: none;
  }

  .body {
    display: block;
    flex: 1 1 auto;
    min-block-size: 0;
    padding: var(--drawer-body-pad);
    color: var(--vu-color-muted);
    overflow-y: auto;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
  }

  /* Inside the edge: the panel clips anything drawn around the body. */
  .body:focus-visible {
    outline: none;
    border-radius: var(--vu-radius-sm);
    box-shadow: var(--vu-focus-ring-inset);
  }

  .body[hidden] {
    display: none;
  }

  :host:not(:has([slot="body"])) .body {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="body"])) .body {
    display: none;
  }

  .footer {
    display: block;
    padding: var(--drawer-footer-pad);
  }

  /* One inset around the panel: 8px from title to body and 20px down to the actions, unless a
     divider separates them. */
  .header:not([hidden]) + [hidden] + .body {
    padding-block-start: var(--vu-space-2);
  }
  .body + [hidden] + .footer {
    padding-block-start: var(--vu-space-5);
  }
  :host([data-vu-slots~="footer"]) .body:has(+ [hidden]) {
    padding-block-end: 0;
  }

  /* Actions keep a gap, alone or in a wrapper: JSX drops the white space between two buttons. */
  .footer slot,
  .footer ::slotted(div) {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: var(--vu-space-2);
  }
  .footer ::slotted(:not(vu-button)) {
    flex: 1 1 auto;
  }

  .footer[hidden] {
    display: none;
  }

  :host:not(:has([slot="footer"])) .footer {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="footer"])) .footer {
    display: none;
  }

  [part="header-divider"][hidden],
  [part="footer-divider"][hidden] {
    display: none !important;
  }

  ${iconButton(".close-button")}

  /* Dismiss: a small filled circle in the neutral fill scale with a muted glyph. */
  .close-button {
    background: var(--vu-color-default);
    --icon-button-hover-bg: var(--vu-color-default-strong-hover);
    position: absolute;
    inset-block-start: var(--drawer-close-top);
    inset-inline-end: var(--drawer-header-pad);
    /* Above the header row (z-index 0), which spans the same corner. */
    z-index: 1;
    pointer-events: auto;
    line-height: 0;
    -webkit-tap-highlight-color: transparent;
  }

  /* Bottom sheet: the grabber strip sits above the header, so the dismiss drops by its height (12 + 8) to
     share the title row instead of floating in the grabber strip. */
  :host([side="bottom"]) .close-button {
    inset-block-start: calc(var(--vu-space-5) + var(--drawer-close-top));
  }

  :host([side="bottom"]) .snaps .close-button {
    inset-block-start: calc(
      var(--vu-target-min) + var(--vu-space-1) +
        (var(--drawer-title-line) - var(--drawer-close-size)) / 2
    );
  }

  ::slotted([slot="header"]) {
    font-size: var(--vu-font-size-md);
    line-height: var(--vu-line-height-normal);
    font-weight: var(--vu-font-weight-medium);
    color: inherit;
    box-sizing: border-box;
  }

  vu-icon {
    display: inline-block;
    width: 1em;
    height: 1em;
  }

  @media (prefers-contrast: more) {
    .close-button:focus-visible {
      box-shadow: none;
      outline: calc(var(--vu-border-width-emphasis) * 2) solid currentColor;
      outline-offset: var(--vu-space-half);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    /* glassReducedTransparency forces the fill to 100%; keep the panel colour. */
    .panel {
      background-color: var(--overlay-surface-bg);
    }

    .overlay {
      background-color: color-mix(in oklab, var(--drawer-backdrop-color) 95%, CanvasText 5%);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .snaps .grabber {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (forced-colors: active) {
    .grabber {
      background: CanvasText;
    }

    .snaps .grabber-zone:focus-visible .grabber {
      background: Highlight;
      outline: var(--vu-border-width-emphasis) solid Highlight;
      outline-offset: var(--vu-border-width-emphasis);
    }

    .body:focus-visible {
      outline: var(--vu-border-width-emphasis) solid Highlight;
      outline-offset: calc(-1 * var(--vu-border-width-emphasis));
    }

    .panel {
      border: var(--vu-border-width-emphasis) solid CanvasText;
      box-shadow: none;
    }

    :host([open]) .overlay {
      forced-color-adjust: none;
      background: Canvas;
      opacity: 0.85;
    }
  }
`;
