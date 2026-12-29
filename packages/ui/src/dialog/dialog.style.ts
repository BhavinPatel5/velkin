import { css } from "lit";
import { collapseWhenSlotMissing } from "../internals/styles/slot-collapse.css.js";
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

export const dialogStyles = css`
  ${overlaySurfaceGuard}
  ${glassOverlayHost}
  ${glassReducedTransparency}
  ${controlSizeMetricsTokens}
  ${overlaySurfaceTokens}
  ${iconButtonTokens}

  :host {
    display: contents;
    font-family: var(--vu-font-sans);

    --dialog-panel-bg: var(--vu-color-overlay);
    --dialog-panel-fg: var(--vu-color-overlay-foreground);
    /* Panel corners: one system constant for every overlay. */
    --dialog-radius: var(--vu-radius-overlay);
    /* Resolved surface pair (overlay material). */
    --dialog-surface-bg: var(--dialog-panel-bg);
    --dialog-surface-fg: var(--dialog-panel-fg);
    --dialog-fill: 100%;

    --dialog-pad-sm: var(--vu-space-4);
    --dialog-pad-md: var(--vu-space-6);
    --dialog-pad-lg: var(--vu-space-8);

    --dialog-header-pad: var(--dialog-pad-md);
    --dialog-body-pad: var(--dialog-pad-md);
    --dialog-footer-pad: var(--dialog-pad-md);
    --dialog-max-width: 28rem;
    /* Must be a real length: "auto" is not a valid max-height and would remove the cap. */
    --dialog-max-height: calc(100dvh - var(--vu-space-8));
    --dialog-backdrop-color: var(--vu-color-backdrop);
    /* Dense overlay dismiss — below Role A sm hit targets so chrome doesn't dominate the panel. */
    --dialog-close-size: var(--vu-space-6);
    --dialog-close-icon-size: var(--vu-font-size-md);
    /* First line of the title; the dismiss button is centred on it at every size. */
    --dialog-title-line: calc(var(--vu-font-size-md) * var(--vu-line-height-normal));
    --dialog-close-top: calc(
      var(--dialog-header-pad) + (var(--dialog-title-line) - var(--dialog-close-size)) / 2
    );

    /* Role C′ overlay surface (shared module), one elevation step up for modals. */
    ${overlaySurfaceModal}
    --overlay-surface-bg: color-mix(
      in oklab,
      var(--dialog-surface-bg) var(--dialog-fill),
      transparent
    );
    --overlay-surface-fg: var(--dialog-surface-fg);
    --overlay-surface-radius: var(--dialog-radius);
    --overlay-surface-pad: 0;
    --overlay-surface-backdrop-filter: blur(var(--vu-blur-lg)) saturate(1.8);

    --icon-button-size: var(--dialog-close-size);
    --icon-button-icon-size: var(--dialog-close-icon-size);
    /* Panel-relative muted glyph. */
    --icon-button-fg: color-mix(in oklab, currentColor 65%, transparent);
  }

  :host([size="sm"]) {
    --dialog-header-pad: var(--dialog-pad-sm);
    --dialog-body-pad: var(--dialog-pad-sm);
    --dialog-footer-pad: var(--dialog-pad-sm);
    --dialog-close-size: var(--vu-space-5);
    --dialog-close-icon-size: var(--vu-font-size-sm);
  }

  :host([size="md"]) {
    --dialog-header-pad: var(--dialog-pad-md);
    --dialog-body-pad: var(--dialog-pad-md);
    --dialog-footer-pad: var(--dialog-pad-md);
    --dialog-close-size: var(--vu-space-6);
    --dialog-close-icon-size: var(--vu-font-size-md);
  }

  :host([size="lg"]) {
    --dialog-header-pad: var(--dialog-pad-lg);
    --dialog-body-pad: var(--dialog-pad-lg);
    --dialog-footer-pad: var(--dialog-pad-lg);
    --dialog-close-size: var(--vu-space-7);
    --dialog-close-icon-size: var(--vu-font-size-md);
  }

  ${overlaySurface("dialog")}

  /* With popover: only while the exit motion plays (see _endModality). */
  dialog[open],
  dialog[popover] {
    display: flex;
    flex-direction: column;
    position: fixed;
    margin: auto;
    width: 100%;
    /* Never up to the edges of a small screen. */
    max-inline-size: min(var(--dialog-max-width), calc(100% - 2 * var(--vu-space-4)));
    /* max-content so body-only dialogs keep intrinsic height; max-height still caps. */
    height: max-content;
    max-height: var(--dialog-max-height);
    /* Body scrolls; keep panel visible so close-button focus ring is not cropped. */
    overflow: visible;
    text-align: start;

    opacity: 1;
    transform: none;
    transform-origin: center center;
    transition: none;
  }

  /* The page takes focus again during the exit, but not the pointer: a tap that closed the dialog
     must not also press what is behind it. */
  dialog[popover]::before {
    content: "";
    position: fixed;
    /* Still covers the screen when the panel shrinks into its opener. */
    inset: -600vmax;
    z-index: -1;
    pointer-events: auto;
  }

  /* Scrim: faded by WAAPI (scrim.ts) on open / close; never a CSS transition. */
  dialog::backdrop {
    background-color: var(--dialog-backdrop-color);
  }

  /* Panel is a focus fallback for empty dialogs — never paint a control focus ring on the sheet. */
  dialog:focus,
  dialog:focus-visible {
    outline: none;
  }

  .header,
  .footer {
    flex-shrink: 0;
  }

  .header {
    display: block;
    padding: var(--dialog-header-pad);
    padding-block-end: 0;
    font-size: var(--vu-font-size-md);
    line-height: var(--vu-line-height-normal);
    box-sizing: border-box;
  }

  :host([closable]) .header {
    padding-inline-end: calc(
      var(--dialog-close-size) + var(--dialog-header-pad) + var(--vu-space-2)
    );
    /* Keep dismiss fully inside the header row (not over body). */
    min-block-size: calc(
      max(var(--dialog-close-size), var(--dialog-title-line)) + var(--dialog-header-pad)
    );
  }

  /* The title row keeps clear of a divider below it. */
  .header:has(+ [part="header-divider"]:not([hidden])) {
    padding-block-end: var(--vu-space-4);
  }

  .header[hidden] {
    display: none;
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
    padding: var(--dialog-body-pad);
    color: var(--vu-color-muted);
    font-size: var(--vu-font-size-sm);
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
    padding: var(--dialog-footer-pad);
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
    inset-block-start: var(--dialog-close-top);
    inset-inline-end: var(--dialog-header-pad);
    z-index: 1;
    line-height: 0;
    -webkit-tap-highlight-color: transparent;
  }

  /* ── Alert: a compact panel that asks one question ── */
  :host([alert]) {
    --dialog-max-width: 25rem;
  }

  :host([alert]) .body {
    color: var(--vu-color-muted);
  }

  /* Icon above the title, on a soft disc of its own colour. */
  [part="icon"] {
    display: flex;
    align-items: center;
    justify-content: center;
    inline-size: var(--vu-space-10);
    block-size: var(--vu-space-10);
    margin-block-end: var(--vu-space-3);
    border-radius: var(--vu-radius-full);
    background: color-mix(in oklab, currentColor 15%, transparent);
    color: var(--dialog-icon-color, var(--vu-color-danger-text));
    font-size: var(--vu-font-size-xl);
  }
  ${collapseWhenSlotMissing("icon", '[part="icon"]')}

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
    dialog:focus-visible,
    .close-button:focus-visible {
      box-shadow: none;
      outline: calc(var(--vu-border-width-emphasis) * 2) solid currentColor;
      outline-offset: var(--vu-space-half);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    /* glassReducedTransparency already forces the fill to 100%; keep the panel colour
       (the module's fallback paints the plain overlay colour). */
    dialog[open],
    dialog[popover] {
      background-color: var(--overlay-surface-bg);
    }

    dialog::backdrop {
      background-color: color-mix(in oklab, var(--dialog-backdrop-color) 95%, CanvasText 5%);
    }
  }

  @media (forced-colors: active) {
    dialog[open],
    dialog[popover] {
      border: var(--vu-border-width-emphasis) solid CanvasText;
      box-shadow: none;
    }

    dialog::backdrop {
      forced-color-adjust: none;
      background: Canvas;
      opacity: 0.85;
    }

    .body:focus-visible {
      outline: var(--vu-border-width-emphasis) solid Highlight;
      outline-offset: calc(-1 * var(--vu-border-width-emphasis));
    }

    dialog:focus-visible {
      outline: var(--vu-border-width-emphasis) solid CanvasText;
      outline-offset: var(--vu-space-half);
      box-shadow: none;
    }
  }
`;
