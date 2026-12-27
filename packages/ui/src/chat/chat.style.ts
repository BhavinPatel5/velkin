import { css } from "lit";
import { chatSurfaceHost } from "../internals/ai/chat-surface.css.js";

export const chatStyles = css`
  ${chatSurfaceHost}

  :host {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
    font-size: var(--chat-surface-font);
    color: var(--chat-surface-fg);
    min-block-size: 20rem;
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    position: relative;
    display: flex;
    flex-direction: column;
    flex: 1;
    min-block-size: 0;
    background: color-mix(
      in oklab,
      var(--chat-surface-bg) var(--vu-surface-fill, 100%),
      transparent
    );
    color: var(--chat-surface-fg);
    border: var(--vu-border-width) solid transparent;
    border-radius: var(--chat-surface-radius);
    box-shadow: var(--chat-surface-shadow);
    overflow: hidden;
    backdrop-filter: var(--vu-surface-backdrop-filter);
    -webkit-backdrop-filter: var(--vu-surface-backdrop-filter);
  }

  [part="header"],
  [part="footer"],
  [part="composer"] {
    flex: none;
    padding: var(--chat-surface-chrome-pad);
  }

  /* Header and composer bars share the log's surface; a hairline separates them. */
  [part="header"] {
    border-block-end: var(--vu-border-width) solid var(--chat-surface-separator);
  }

  :host:not(:has([slot="header"])) [part="header"],
  :host:not(:has([slot="footer"])) [part="footer"],
  :host:not(:has([slot="composer"])) [part="composer"],
  :host:not(:has([slot="empty"])) [part="empty"] {
    display: none;
  }
  /* Server-rendered markup only: on a bare :host, Chromium matches :has() against the shadow root's
     own children, so this always hides the region. Once connected, data-vu-slots decides. */
  :host(:not([data-vu-slots])):has(> :not([slot])) [part="empty"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="header"])) [part="header"],
  :host([data-vu-slots]:not([data-vu-slots~="footer"])) [part="footer"],
  :host([data-vu-slots]:not([data-vu-slots~="composer"])) [part="composer"],
  :host([data-vu-slots]:not([data-vu-slots~="empty"])) [part="empty"],
  :host([data-vu-slots][data-vu-slots~="default"]) [part="empty"] {
    display: none;
  }

  [part="footer"],
  [part="composer"] {
    border-block-start: var(--vu-border-width) solid var(--chat-surface-separator);
  }

  [part="log"] {
    position: relative;
    flex: 1;
    min-block-size: 0;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    gap: var(--chat-surface-gap);
    padding: var(--chat-surface-pad);
  }

  [part="messages"] {
    position: relative;
    flex: 1;
    min-block-size: 0;
    min-inline-size: 0;
    overflow-x: hidden;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: var(--chat-surface-gap);
    scroll-behavior: smooth;
    scrollbar-width: thin;
    scrollbar-color: color-mix(in oklab, var(--chat-surface-fg) 28%, transparent) transparent;
  }

  /* Inside the edge: the log clips anything drawn around the list. */
  [part="messages"]:focus-visible {
    outline: none;
    border-radius: var(--vu-radius-sm);
    box-shadow: var(--vu-focus-ring-inset);
  }

  @media (forced-colors: active) {
    [part="messages"]:focus-visible {
      outline: var(--vu-border-width-emphasis) solid Highlight;
      outline-offset: calc(-1 * var(--vu-border-width-emphasis));
    }
  }

  :host:not(:has(> :not([slot]))) [part="messages"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="default"])) [part="messages"] {
    display: none;
  }

  :host([virtualize]) ::slotted([hidden]) {
    display: none !important;
  }

  [part="messages"]::-webkit-scrollbar {
    inline-size: 0.5rem;
  }

  [part="messages"]::-webkit-scrollbar-thumb {
    background: color-mix(in oklab, var(--chat-surface-fg) 28%, transparent);
    border-radius: var(--vu-radius-full);
  }

  @media (prefers-reduced-motion: reduce) {
    [part="messages"] {
      scroll-behavior: auto;
    }
  }

  [part="empty"] {
    margin: auto;
    text-align: center;
    padding: var(--vu-space-6) var(--vu-space-4);
    max-inline-size: 36rem;
  }

  /* Quiet text action, like a list's "Load earlier messages"; hidden while the log is empty. */
  [part="load-older"] {
    align-self: center;
    margin-block-end: var(--vu-space-1);
    --btn-soft-fg: var(--vu-color-muted);
  }

  [part="load-older"]::part(base) {
    font-weight: var(--vu-font-weight-normal);
  }

  :host(:not(:has(> :not([slot])))) [part="load-older"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="default"])) [part="load-older"] {
    display: none;
  }

  /* The end of the log: the button must not cover the composer below. */
  .jump-spot {
    position: relative;
    z-index: calc(var(--vu-z-raised) + 1);
    flex: none;
  }

  [part="jump"] {
    position: absolute;
    inset-block-end: var(--vu-space-3);
    inset-inline-end: var(--vu-space-3);
    box-shadow: var(--vu-shadow-surface);
    animation: jump-in var(--vu-duration-normal) var(--vu-ease-out-fluid);
  }

  @keyframes jump-in {
    from {
      opacity: 0;
      translate: 0 var(--vu-space-3);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    [part="jump"] {
      animation: none;
    }
  }

  [hidden] {
    display: none !important;
  }
`;
