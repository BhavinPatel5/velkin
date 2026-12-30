import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { pressFeedback, pressFeedbackTokens } from "../internals/styles/press-feedback.css.js";

export const artifactPanelStyles = css`
  ${pressFeedbackTokens}

  :host {
    display: block;
    min-block-size: 0;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-font-size-sm);
    color: var(--vu-color-foreground);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    container-type: inline-size;
    /* Width of a panel in a row or an inline box, where nothing else gives it one. */
    contain-intrinsic-inline-size: 40rem;
    display: flex;
    flex-direction: column;
    block-size: 100%;
    min-block-size: 0;
    overflow: hidden;
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-radius: var(--vu-radius-xl);
    background: var(--vu-color-surface);
  }

  [part="header"] {
    display: flex;
    align-items: center;
    gap: var(--vu-space-2);
    padding: var(--vu-space-1-5) var(--vu-space-1-5) var(--vu-space-1-5) var(--vu-space-3);
    border-block-end: var(--vu-border-width) solid var(--vu-color-separator);
  }

  .versions,
  .tools,
  .icon-btn {
    flex: none;
  }

  .tools {
    display: flex;
    align-items: center;
    gap: var(--vu-space-2);
  }

  .views {
    margin-inline-start: auto;
  }

  /* Without room for one row, the tools get their own; the close button stays at the title. */
  @container (max-width: 36rem) {
    [part="header"] {
      flex-wrap: wrap;
    }

    .tools {
      order: 1;
      flex: 1 1 100%;
      flex-wrap: wrap;
    }
  }

  /* The views go below the other tools: all start at the same edge. */
  @container (max-width: 24rem) {
    .views {
      margin-inline-start: 0;
    }
  }

  @container (max-width: 46rem) {
    [part="header"]:has(.devices, .annotate) {
      flex-wrap: wrap;
    }

    [part="header"]:has(.devices, .annotate) .tools {
      order: 1;
      flex: 1 1 100%;
      flex-wrap: wrap;
    }
  }

  .title {
    flex: 1 1 6rem;
    min-inline-size: 0;
    overflow: hidden;
    font-weight: var(--vu-font-weight-semibold);
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .versions {
    display: inline-flex;
    align-items: center;
    gap: 2px;
    color: var(--vu-color-muted);
    font-size: var(--vu-font-size-xs);
    font-variant-numeric: tabular-nums;
  }

  .version {
    padding-inline: var(--vu-space-1);
    white-space: nowrap;
  }

  .icon-btn {
    display: inline-grid;
    place-items: center;
    inline-size: 1.75rem;
    block-size: 1.75rem;
    padding: 0;
    border: 0;
    border-radius: var(--vu-radius-full);
    background: transparent;
    color: var(--vu-color-muted);
    cursor: pointer;
  }

  .icon-btn:disabled {
    opacity: 0.35;
    cursor: default;
  }

  :host(:dir(rtl)) .versions .icon-btn vu-icon {
    transform: scaleX(-1);
  }

  @media (hover: hover) {
    .icon-btn:not(:disabled):hover {
      background: var(--vu-color-fill-secondary);
      color: var(--vu-color-foreground);
    }
  }

  .icon-btn:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${pressFeedback(".icon-btn:not(:disabled)")}

  ${forcedColorsFocusRing(".icon-btn:focus-visible")}

  [part="banner"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--vu-space-2);
    padding: var(--vu-space-2) var(--vu-space-3);
    border-block-end: var(--vu-border-width) solid var(--vu-color-separator);
    background: var(--vu-color-warning-soft);
    color: var(--vu-color-foreground);
    font-size: var(--vu-font-size-xs);
  }

  [part="banner"] > span {
    flex: 1 1 12rem;
  }

  .note {
    color: var(--vu-color-muted);
  }

  .latest-note {
    padding: var(--vu-space-1-5) var(--vu-space-3);
    border-block-end: var(--vu-border-width) solid var(--vu-color-separator);
    color: var(--vu-color-muted);
    font-size: var(--vu-font-size-xs);
  }

  [part="body"] {
    position: relative;
    flex: 1 1 auto;
    min-block-size: 0;
    overflow: auto;
  }

  :host([view="compare"]) [part="body"],
  .leaving[data-view="compare"] {
    padding: var(--vu-space-2);
  }

  .layer {
    display: contents;
  }

  /* The old view over the new one, as much of it as was in sight. */
  .leaving {
    position: absolute;
    inset: 0;
    inset-block-start: var(--artifact-scroll, 0);
    display: block;
    box-sizing: border-box;
    block-size: 100%;
    overflow: hidden;
    pointer-events: none;
  }

  .empty {
    margin: 0;
    padding: var(--vu-space-4);
    color: var(--vu-color-muted);
  }

  .icon-btn[aria-pressed="true"] {
    background: var(--vu-color-fill-secondary);
    color: var(--vu-color-foreground);
  }

  .screen {
    box-sizing: border-box;
    min-block-size: 100%;
    margin-inline: auto;
  }

  :host([device="tablet"]) .screen,
  :host([device="mobile"]) .screen {
    margin-block: var(--vu-space-3);
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-radius: var(--vu-radius-md);
    overflow: hidden;
    box-shadow: var(--vu-shadow-1);
  }

  :host([device="tablet"]) .screen {
    inline-size: min(48rem, calc(100% - var(--vu-space-6)));
  }

  :host([device="mobile"]) .screen {
    inline-size: min(24.375rem, calc(100% - var(--vu-space-6)));
  }

  :host([device="tablet"]) [part="body"],
  :host([device="mobile"]) [part="body"] {
    background: var(--vu-color-background);
  }
`;
