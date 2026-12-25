import { css } from "lit";
import { overlaySurfaceGuard } from "../internals/styles/overlay-surface-guard.css.js";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { pressFeedback, pressFeedbackTokens } from "../internals/styles/press-feedback.css.js";

export const speeddialStyles = css`
  ${overlaySurfaceGuard}
  ${controlSizeMetricsTokens}
  ${pressFeedbackTokens}

  :host {
    position: relative;
    display: inline-block;
    font-family: var(--vu-font-sans);
    -webkit-tap-highlight-color: transparent;

    /* FAB and actions share the Role A height (32 / 40 / 48), so a FAB matches an icon-only
       vu-button of the same size. */
    --speeddial-fab-size: var(--vu-csm-action-min-block-size);
    --speeddial-action-size: var(--vu-csm-action-min-block-size);
    --speeddial-icon-size: var(--vu-csm-action-icon-size);
    --speeddial-gap: var(--vu-space-2-5);
    --speeddial-offset: var(--vu-space-2-5);
    --speeddial-fab-bg: var(--vu-color-accent);
    --speeddial-fab-fg: var(--vu-color-accent-foreground);
    --speeddial-fab-hover: color-mix(
      in oklab,
      var(--vu-color-accent) 92%,
      var(--vu-color-foreground) 8%
    );
    --speeddial-fab-shadow: var(--vu-shadow-overlay);
    --speeddial-action-bg: var(--vu-color-surface);
    --speeddial-action-fg: var(--vu-color-surface-foreground);
    --speeddial-action-hover-bg: var(--vu-color-surface-hover);
    --speeddial-action-hover-fg: var(--vu-color-accent-text);
    --speeddial-action-shadow: var(--vu-shadow-raised);
    --speeddial-icon-transition:
      rotate var(--vu-duration-normal) var(--vu-ease-out-cubic),
      opacity var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  :host([size="sm"]) {
    --speeddial-gap: var(--vu-space-2);
    --speeddial-offset: var(--vu-space-2);
  }

  :host([size="lg"]) {
    --speeddial-gap: var(--vu-space-3);
    --speeddial-offset: var(--vu-space-3);
  }

  /* Neutral FAB: one step stronger than surface-secondary (matches vu-button solid default). */
  [part="root"] {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* FAB — the most prominent action in the cluster, so it carries the higher elevation. */
  [part="fab"] {
    box-sizing: border-box;
    inline-size: var(--speeddial-fab-size);
    block-size: var(--speeddial-fab-size);
    border-radius: var(--vu-radius-full);
    background: var(--speeddial-fab-bg);
    color: var(--speeddial-fab-fg);
    border: var(--vu-border-width) solid transparent;
    display: inline-grid;
    place-items: center;
    cursor: pointer;
    box-shadow: var(--speeddial-fab-shadow);
    transition:
      background-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic),
      var(--press-transition);
    font: inherit;
    padding: 0;
  }

  @media (hover: hover) {
    [part="fab"]:hover {
      background: var(--speeddial-fab-hover);
    }
  }

  ${pressFeedback('[part="fab"]', { mode: "scale", transition: false })}

  /* Focus layers the ring over the elevation instead of replacing it. */
  [part="fab"]:focus-visible {
    outline: none;
    box-shadow: var(--speeddial-fab-shadow), var(--vu-focus-ring);
  }

  vu-icon {
    display: inline-flex;
    font-size: var(--speeddial-icon-size);
    inline-size: 1em;
    block-size: 1em;
  }

  /* FAB icon morph: closed and open glyphs share one grid cell and cross-rotate.
     Without a distinct open icon the closed glyph turns 45deg (plus -> close). */
  [part="fab"] .fab-icon {
    grid-area: 1 / 1;
    transition: var(--speeddial-icon-transition);
  }
  [part="fab"] .fab-icon-open {
    opacity: 0;
    rotate: -45deg;
  }
  :host([open]) [part="fab"] .fab-icon-closed {
    rotate: 45deg;
  }
  :host([open]) [part="fab"] .fab-icon-closed.has-open {
    opacity: 0;
  }
  :host([open]) [part="fab"] .fab-icon-open {
    opacity: 1;
    rotate: 0deg;
  }

  [part="actions"] {
    position: fixed;
    /* Override UA [popover] centering (inset:0 + margin:auto) so left/top stick. */
    inset: auto;
    left: var(--speeddial-menu-left, 0px);
    top: var(--speeddial-menu-top, 0px);
    display: flex;
    align-items: center;
    gap: var(--speeddial-gap);
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    box-shadow: none;
    outline: none;
    inline-size: max-content;
    block-size: max-content;
    z-index: var(--vu-z-popover);
    /* Room so the action shadows and focus rings are not clipped by the top layer box. */
    overflow: visible;
  }

  :host([data-expand="top"]) [part="actions"] {
    flex-direction: column;
  }

  :host([data-expand="bottom"]) [part="actions"] {
    flex-direction: column;
  }

  :host([data-expand="left"]) [part="actions"],
  :host([data-expand="right"]) [part="actions"] {
    flex-direction: row;
  }

  /* Native action buttons — round, bordered, raised one step below the FAB. */
  ::slotted(button) {
    box-sizing: border-box;
    inline-size: var(--speeddial-action-size);
    block-size: var(--speeddial-action-size);
    border-radius: var(--vu-radius-full);
    background: var(--speeddial-action-bg);
    color: var(--speeddial-action-fg);
    font-size: var(--speeddial-icon-size);
    font-weight: var(--vu-font-weight-semibold);
    border: var(--vu-border-width) solid var(--vu-color-border);
    outline: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: var(--speeddial-action-shadow);
    transition:
      background-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      color var(--vu-duration-fast) var(--vu-ease-out-cubic),
      box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic),
      var(--press-transition);
  }

  @media (hover: hover) {
    ::slotted(button:hover:not(:disabled)) {
      background: var(--speeddial-action-hover-bg);
      color: var(--speeddial-action-hover-fg);
    }
  }

  /* Press (rule 71) — pressFeedback can't wrap ::slotted() in :is(), so the same tokens apply here. */
  ::slotted(button:active:not(:disabled)) {
    scale: var(--press-scale);
  }

  ::slotted(button:focus-visible) {
    outline: none;
    box-shadow: var(--speeddial-action-shadow), var(--vu-focus-ring);
  }

  /* Disabled native action — dimmed, no hover tint, no press. */
  ::slotted(button:disabled) {
    opacity: var(--vu-opacity-disabled-control);
    cursor: not-allowed;
  }

  /* vu-button actions — speeddial relays size + radius="full" (see speeddial-actions.ts); the host
     carries the same elevation as native actions. Its own styles handle hover / press / disabled. */
  ::slotted(vu-button) {
    display: inline-flex;
    vertical-align: middle;
    border-radius: var(--vu-radius-full);
    box-shadow: var(--speeddial-action-shadow);
  }

  @media (prefers-reduced-motion: reduce) {
    [part="fab"],
    [part="fab"] .fab-icon,
    ::slotted(button) {
      transition-duration: var(--vu-duration-instant);
    }

    ::slotted(button:active) {
      scale: none;
    }
  }

  @media (prefers-contrast: more) {
    [part="fab"],
    ::slotted(button) {
      border-width: var(--vu-border-width-emphasis);
    }
  }

  @media (forced-colors: active) {
    [part="fab"],
    ::slotted(button) {
      forced-color-adjust: none;
      border-color: ButtonText;
      background: ButtonFace;
      color: ButtonText;
      box-shadow: none;
    }

    [part="fab"]:focus-visible,
    ::slotted(button:focus-visible) {
      outline: var(--vu-border-width-emphasis) solid Highlight;
      outline-offset: var(--vu-border-width);
    }

    ::slotted(button:disabled) {
      border-color: GrayText;
      color: GrayText;
    }
  }
`;
