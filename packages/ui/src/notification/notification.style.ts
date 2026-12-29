import { css } from "lit";
import { overlaySurfaceGuard } from "../internals/styles/overlay-surface-guard.css.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { overlaySurface, overlaySurfaceTokens } from "../internals/styles/overlay-surface.css.js";
import { iconButton, iconButtonTokens } from "../internals/styles/icon-button.css.js";

export const notificationStyles = css`
  ${overlaySurfaceGuard}
  ${controlSizeMetricsTokens}
  ${overlaySurfaceTokens}
  ${iconButtonTokens}

  :host {
    display: block;
    position: fixed;
    z-index: var(--vu-z-toast);
    font-family: var(--vu-font-sans);
    pointer-events: none;
    --nt-item-width: min(28.75rem, calc(100vw - 2rem));
    --nt-stack-hover-gap: var(--vu-space-2);
    --nt-stack-fan-limit: 3;
    --nt-stack-peek: var(--vu-space-3);
    --nt-stack-scale-step: 0.05;
    --nt-stack-transition-ms: var(--vu-duration-slow);
    /* Enter on --vu-duration-slow; exits are faster (--vu-duration-exit). */
    --nt-motion-ms: var(--vu-duration-slow);
    --nt-exit-ms: var(--vu-duration-exit);
    --nt-stack-inset: calc(var(--vu-spacing) * 4.5);
    /* --nt-viewport-offset / --nt-list-gap are read with fallbacks (not declared here) so they
       inherit from ancestors such as vu-notification-provider. */
    /* Toast density — one step under Role D dismiss (sm CSM). */
    --nt-close-size: var(--vu-space-6);
    --nt-close-icon-size: var(--vu-font-size-sm);
    --icon-button-size: var(--nt-close-size);
    --icon-button-icon-size: var(--nt-close-icon-size);
  }

  [part="base"] {
    pointer-events: none;
  }

  [part="anchor"] {
    display: block;
    pointer-events: none;
  }

  /* Visually hidden, always-present live regions for toast announcements. */
  .live {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    padding: 0;
    border: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  [part="panel"] {
    box-sizing: border-box;
    inline-size: max-content;
    position: fixed;
    background: transparent;
    border: none;
    /* Physical viewport coordinates from PopoverController. */
    top: var(--nt-panel-top, 0px);
    left: var(--nt-panel-left, 0px);
    /* The UA popover style sets every inset to 0; with left + a max-content width an RTL
       document drops left (over-constrained) and pins the panel to the right edge. */
    right: auto;
    bottom: auto;
    overflow: visible;
    margin: 0;
    pointer-events: auto;
  }

  [part="list"] {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: var(--nt-list-gap, var(--vu-space-2));
  }

  /* Otherwise the browser takes the swipe for scrolling and cancels it. */
  :host([swipedismiss]) [part="item"] {
    touch-action: pinch-zoom;
  }

  :host([layout="list"]) [part="item"] {
    transition:
      transform var(--nt-motion-ms) var(--vu-ease-out-fluid),
      opacity var(--nt-motion-ms) var(--vu-ease-out-fluid),
      box-shadow var(--nt-motion-ms) var(--vu-ease-out-fluid);
  }

  :host([layout="stack"]) [part="list"] {
    position: relative;
    box-sizing: border-box;
    padding: var(--nt-stack-inset);
    inline-size: calc(var(--nt-item-width) + var(--nt-stack-inset) * 2);
    overflow: visible;
    /* Every stack child is absolutely positioned, so the gaps never affect layout: they carry the
       hover gap / peek metrics to JS as resolved px (getComputedStyle row-gap / column-gap). The
       list is sized once per layout (no size transition); items move with transform only. */
    row-gap: var(--nt-stack-hover-gap);
    column-gap: var(--nt-stack-peek);
  }

  :host([layout="stack"]) [part="list"]::after {
    content: "";
    position: absolute;
    inset-inline: var(--nt-stack-inset);
    block-size: var(--nt-stack-hit, 0px);
    pointer-events: auto;
  }

  :host([layout="stack"][position^="top"]) [part="list"]::after {
    inset-block-start: var(--nt-stack-inset);
  }

  :host([layout="stack"][position^="bottom"]) [part="list"]::after {
    inset-block-end: var(--nt-stack-inset);
  }

  /* Toasts float above everything: Role C′ overlay recipe (shared module), not the surface one. */
  ${overlaySurface('[part="item"]')}

  [part="item"] {
    --nt-strong: var(--vu-color-overlay);
    --nt-strong-fg: var(--vu-color-overlay-foreground);
    --nt-soft: var(--vu-color-surface-secondary);
    --nt-soft-fg: var(--vu-color-surface-secondary-foreground);
    --nt-edge: var(--vu-color-overlay-edge);
    --nt-accent: var(--vu-color-foreground);
    --nt-muted: var(--vu-color-muted);
    --nt-item-bg: var(--nt-strong);
    --nt-item-fg: var(--nt-strong-fg);
    --nt-item-edge: var(--nt-edge);
    --nt-item-accent: var(--nt-accent);
    --nt-item-muted: var(--nt-muted);
    --nt-item-border: var(--vu-border-width) solid var(--nt-item-edge);
    --nt-item-accent-bar: 0 solid transparent;
    /* Glass-aware fill; intent-solid toasts stay opaque (see below). */
    --nt-fill: var(--vu-overlay-fill);

    --overlay-surface-bg: color-mix(in oklab, var(--nt-item-bg) var(--nt-fill), transparent);
    --overlay-surface-fg: var(--nt-item-fg);
    --overlay-surface-border: var(--nt-item-border);
    --overlay-surface-pad: var(--vu-space-3) var(--vu-space-4);

    display: flex;
    flex-direction: column;
    gap: var(--vu-space-2);
    color: var(--nt-item-fg);
    position: relative;
    inline-size: var(--nt-item-width);
    font-size: var(--vu-font-size-sm);
    backface-visibility: hidden;
    isolation: isolate;
    /* Keep item overflow visible so close-button focus rings are not clipped. */
    overflow: visible;
  }

  [part="progress"] {
    position: absolute;
    inset-inline: 0;
    block-size: var(--vu-border-width-emphasis);
    background: var(--nt-item-accent);
    opacity: 0.55;
    transform-origin: 0% 50%;
    pointer-events: none;
    animation: nt-progress var(--nt-item-duration-ms, 4000ms) var(--vu-ease-linear) forwards;
  }

  :host(:dir(rtl)) [part="progress"] {
    transform-origin: 100% 50%;
  }

  :host([position^="bottom"]) [part="progress"] {
    inset-block-end: 0;
  }

  :host([position^="top"]) [part="progress"] {
    inset-block-start: 0;
  }

  :host([paused]) [part="progress"] {
    animation-play-state: paused;
  }

  @keyframes nt-progress {
    from {
      transform: scaleX(1);
    }
    to {
      transform: scaleX(0);
    }
  }

  [part="overflow"] {
    align-self: flex-end;
    font-size: var(--vu-font-size-xs);
    font-weight: var(--vu-font-weight-medium);
    color: var(--vu-color-muted);
    padding-block-end: var(--vu-space-1);
    pointer-events: none;
  }

  :host([layout="stack"]) [part="overflow"] {
    position: absolute;
    inset-block-end: 0;
    inset-inline-end: var(--nt-stack-inset);
    /* Above the stacked toasts (their inline z-index counts up from 1). */
    z-index: var(--vu-z-sticky);
    padding: 0;
  }

  [part="item"][color="primary"] {
    --nt-strong: var(--vu-color-accent);
    --nt-strong-fg: var(--vu-color-accent-foreground);
    --nt-soft: var(--vu-color-accent-soft);
    --nt-soft-fg: var(--vu-color-accent-soft-foreground);
    --nt-edge: var(--vu-color-accent);
    --nt-accent: var(--vu-color-accent);
  }

  [part="item"][color="success"] {
    --nt-strong: var(--vu-color-success);
    --nt-strong-fg: var(--vu-color-success-foreground);
    --nt-soft: var(--vu-color-success-soft);
    --nt-soft-fg: var(--vu-color-success-soft-foreground);
    --nt-edge: var(--vu-color-success);
    --nt-accent: var(--vu-color-success);
  }

  [part="item"][color="warning"] {
    --nt-strong: var(--vu-color-warning);
    --nt-strong-fg: var(--vu-color-warning-foreground);
    --nt-soft: var(--vu-color-warning-soft);
    --nt-soft-fg: var(--vu-color-warning-soft-foreground);
    --nt-edge: var(--vu-color-warning);
    --nt-accent: var(--vu-color-warning);
  }

  [part="item"][color="danger"] {
    --nt-strong: var(--vu-color-danger);
    --nt-strong-fg: var(--vu-color-danger-foreground);
    --nt-soft: var(--vu-color-danger-soft);
    --nt-soft-fg: var(--vu-color-danger-soft-foreground);
    --nt-edge: var(--vu-color-danger);
    --nt-accent: var(--vu-color-danger);
  }

  [part="item"] {
    /* Height of the first text line: the title, or the message when there is no title. */
    --nt-line: calc(var(--vu-font-size-sm) * var(--vu-line-height-snug));
    --nt-item-bg: var(--vu-color-overlay);
    --nt-item-fg: var(--vu-color-overlay-foreground);
    --nt-item-edge: var(--vu-color-overlay-edge);
    --nt-item-muted: var(--vu-color-muted);
    --nt-item-border: var(--vu-border-width) solid var(--nt-item-edge);
  }

  [part="item"]:has([part="message"]):not(:has([part="title"])) {
    --nt-line: calc(var(--vu-font-size-sm) * var(--vu-line-height-normal));
  }

  :host([layout="stack"]) [part="item"] {
    position: absolute;
    inset-inline: var(--nt-stack-inset);
    inline-size: auto;
    margin: 0;
    pointer-events: none;
    will-change: transform, opacity;
    /* Fixed edge inset; stack offsets (peek lift, expanded fan) are translate only. */
    transition:
      transform var(--nt-stack-transition-ms) var(--vu-ease-out-fluid),
      opacity var(--nt-stack-transition-ms) var(--vu-ease-out-fluid);
  }

  :host([layout="stack"][position^="bottom"]) [part="item"] {
    transform-origin: center bottom;
  }

  :host([layout="stack"][position^="top"]) [part="item"] {
    transform-origin: center top;
  }

  :host([layout="stack"][position^="bottom"]) [part="item"] {
    inset-block-end: var(--nt-stack-inset);
  }

  :host([layout="stack"][position^="top"]) [part="item"] {
    inset-block-start: var(--nt-stack-inset);
  }

  :host([layout="stack"]) [part="item"]:not(.is-front):not(.is-expanded) {
    --overlay-surface-shadow: none;
  }

  /* Collapsed stack: the cards behind the front one are blank layers (notification
     stacks), so their text and symbols don't show through the front card's glass. */
  :host([layout="stack"]) [part="item"]:not(.is-front):not(.is-expanded) > * {
    opacity: 0;
    transition: opacity var(--nt-stack-transition-ms) var(--vu-ease-out-fluid);
  }

  :host([layout="stack"]) [part="item"].is-front,
  :host([layout="stack"]) [part="item"].is-expanded {
    pointer-events: auto;
  }

  :host([layout="stack"]) [part="item"].is-hidden,
  :host([layout="stack"]) [part="item"].is-overflow-fading {
    pointer-events: none;
  }

  :host([layout="stack"]) [part="item"].is-expanded {
    --overlay-surface-shadow: var(--vu-shadow-overlay);
  }

  :host([layout="stack"]) [part="item"]:not(.is-removing) {
    animation: none;
  }

  @media (hover: hover) {
    :host([layout="list"]) [part="item"]:not(.is-removing):hover {
      --overlay-surface-shadow: var(--vu-shadow-modal);
    }
  }

  [part="media"] {
    max-inline-size: 100%;
    border-radius: var(--vu-radius-md);
  }

  [part="row"] {
    display: flex;
    align-items: flex-start;
    gap: var(--vu-space-2-5);
  }

  /* Spinner and icon trade places in here, centred on the first text line. */
  .status {
    position: relative;
    display: flex;
    align-items: center;
    block-size: var(--nt-line);
    flex: none;
  }

  [part="icon"] {
    flex-shrink: 0;
    font-size: var(--vu-font-size-md);
    line-height: 1;
    color: var(--nt-item-accent);
  }

  [part="spinner"] {
    flex-shrink: 0;
  }

  [part="copy"] {
    flex: 1;
    min-inline-size: 0;
    display: flex;
    flex-direction: column;
    gap: var(--vu-space-half);
    padding-inline-end: var(--vu-space-5);
  }

  [part="title"] {
    font-weight: var(--vu-font-weight-medium);
    font-size: var(--vu-font-size-sm);
    line-height: var(--vu-line-height-snug);
    display: flex;
    align-items: center;
    gap: var(--vu-space-1-5);
    color: var(--nt-soft-fg);
  }

  [part="message"] {
    font-size: var(--vu-font-size-sm);
    font-weight: var(--vu-font-weight-normal);
    line-height: var(--vu-line-height-normal);
    color: var(--nt-item-muted);
  }

  /* Action sits in the text column, under the message (banner button). */
  [part="action"] {
    align-self: flex-start;
    margin-block-start: var(--vu-space-1-5);
  }

  /* A message with no title is the whole notification: label colour, not secondary. */
  [part="copy"]:not(:has([part="title"])) [part="message"] {
    color: var(--nt-item-fg);
  }

  [part="body"] {
    flex: 1;
    min-inline-size: 0;
    padding-inline-end: var(--vu-space-5);
  }

  [part="item"].is-custom {
    gap: var(--vu-space-1);
  }

  [part="count"] {
    background: var(--vu-color-surface);
    border: var(--vu-border-width) solid var(--nt-item-edge);
    color: var(--nt-item-accent);
    font-size: var(--vu-font-size-xs);
    font-weight: var(--vu-font-weight-semibold);
    padding: var(--vu-space-half) var(--vu-space-1);
    border-radius: var(--vu-radius-md);
  }

  ${iconButton('[part="close"]')}

  [part="item"] {
    --icon-button-fg: var(--nt-item-muted);
  }

  [part="close"] {
    position: absolute;
    /* Centred on the first text line, which starts at the block padding of the card. */
    inset-block-start: calc(var(--vu-space-3) + (var(--nt-line) - var(--nt-close-size)) / 2);
    inset-inline-end: var(--vu-space-1-5);
    line-height: 0;
    -webkit-tap-highlight-color: transparent;
    /* Above the toast copy (the item is its own stacking context). */
    z-index: 1;
  }

  @media (hover: hover) {
    [part="close"]:hover {
      --icon-button-fg: var(--nt-item-fg);
    }
  }

  :host([layout="list"]) [part="item"].is-removing,
  :host([layout="stack"]) [part="item"].is-removing {
    pointer-events: none;
  }

  @media (prefers-reduced-motion: reduce) {
    [part="list"],
    [part="item"],
    :host([layout="list"]) [part="list"],
    :host([layout="list"]) [part="item"],
    :host([layout="stack"]) [part="item"] {
      transition-duration: var(--vu-duration-instant);
    }

    :host([layout="list"]) [part="item"]:not(.is-removing):hover {
      --overlay-surface-shadow: var(--vu-shadow-overlay);
    }
  }

  @media (prefers-contrast: more) {
    [part="item"] {
      --nt-item-border: var(--vu-border-width-emphasis) solid var(--nt-item-edge);
    }

    [part="close"]:focus-visible {
      outline: var(--vu-border-width-emphasis) solid CanvasText;
      box-shadow: none;
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    [part="panel"] {
      background: var(--vu-color-surface);
    }

    [part="item"] {
      background: var(--nt-item-bg);
      backdrop-filter: none;
      -webkit-backdrop-filter: none;
    }
  }

  @media (forced-colors: active) {
    [part="item"] {
      forced-color-adjust: none;
      border: var(--vu-border-width) solid CanvasText;
    }
  }
`;
