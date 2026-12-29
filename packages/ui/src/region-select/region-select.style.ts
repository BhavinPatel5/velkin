import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { pressFeedback, pressFeedbackTokens } from "../internals/styles/press-feedback.css.js";

export const regionSelectStyles = css`
  ${pressFeedbackTokens}

  :host {
    position: relative;
    display: block;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-font-size-sm);
  }

  :host([hidden]) {
    display: none !important;
  }

  .content {
    block-size: 100%;
  }

  [part="overlay"] {
    position: absolute;
    inset: 0;
    z-index: var(--vu-z-raised);
    pointer-events: none;
  }

  [part="overlay"].drawing {
    pointer-events: auto;
    cursor: crosshair;
    touch-action: none;
    background: color-mix(in oklab, var(--vu-color-accent) 4%, transparent);
  }

  [part="region"] {
    position: absolute;
    box-sizing: border-box;
    border: 2px solid var(--vu-color-accent);
    border-radius: var(--vu-radius-xs);
    background: color-mix(in oklab, var(--vu-color-accent) 12%, transparent);
  }

  [part="prompt"] {
    --prompt-size: min(22rem, 90%);
    position: absolute;
    /* Physical, like the region: starts at the marked area, but never passes the right edge. */
    left: min(var(--region-x, 0%), 100% - var(--prompt-size));
    z-index: var(--vu-z-raised);
    display: flex;
    align-items: center;
    gap: var(--vu-space-1-5);
    box-sizing: border-box;
    inline-size: var(--prompt-size);
    padding: var(--vu-space-1) var(--vu-space-1) var(--vu-space-1) var(--vu-space-2-5);
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-surface);
    box-shadow: var(--vu-shadow-2);
    color: var(--vu-color-foreground);
  }

  [part="prompt"] > vu-icon {
    flex: 0 0 auto;
    color: var(--vu-color-accent-text);
  }

  [part="prompt"] input {
    flex: 1 1 auto;
    min-inline-size: 0;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
  }

  [part="prompt"] input:focus-visible {
    outline: none;
  }

  [part="prompt"]:focus-within {
    border-color: var(--vu-color-accent);
  }

  .send {
    display: inline-grid;
    flex: 0 0 auto;
    place-items: center;
    inline-size: 1.625rem;
    block-size: 1.625rem;
    padding: 0;
    border: 0;
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-accent);
    color: var(--vu-color-accent-foreground);
    cursor: pointer;
  }

  .send:disabled {
    opacity: 0.4;
    cursor: default;
  }

  @media (hover: hover) {
    .send:not(:disabled):hover {
      background: var(--vu-color-accent-hover);
    }
  }

  ${pressFeedback(".send:not(:disabled)")}

  .send:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing(".send:focus-visible")}
`;
