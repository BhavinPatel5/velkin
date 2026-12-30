import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";
import { waveBars } from "../internals/audio/wave-bars.js";
import { pressFeedback, pressFeedbackTokens } from "../internals/styles/press-feedback.css.js";

export const voiceInputStyles = css`
  ${pressFeedbackTokens}

  :host {
    display: inline-flex;
    vertical-align: middle;
    max-inline-size: 100%;
    font-family: var(--vu-font-sans);
    font-size: var(--vu-font-size-xs);
  }

  :host([status="listening"]),
  :host([status="processing"]) {
    display: flex;
    flex: 1 1 auto;
    min-inline-size: 0;
  }

  :host([hidden]) {
    display: none !important;
  }

  .wrap {
    position: relative;
    isolation: isolate;
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-2);
  }

  .mic,
  .round {
    display: inline-grid;
    flex: 0 0 auto;
    place-items: center;
    padding: 0;
    border: 0;
    border-radius: var(--vu-radius-full);
    cursor: pointer;
  }

  .mic {
    inline-size: calc(var(--vu-spacing) * 8);
    block-size: calc(var(--vu-spacing) * 8);
    background: transparent;
    color: var(--vu-color-muted);
    font-size: 1.05rem;
  }

  @media (hover: hover) {
    .mic:hover {
      background: var(--vu-color-fill-secondary);
      color: var(--vu-color-foreground);
    }
  }

  .error {
    color: var(--vu-color-danger-text);
  }

  .bar {
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    gap: var(--vu-space-2);
    min-inline-size: 0;
    /* As tall as the microphone button it replaces. */
    block-size: calc(var(--vu-spacing) * 8);
    padding-inline: var(--vu-space-half);
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-fill-secondary);
  }

  /* The bar on its way back into the button. */
  .ghost {
    position: absolute;
    z-index: -1;
    background: var(--vu-color-fill-secondary);
    pointer-events: none;
  }

  .processing {
    padding-inline: var(--vu-space-3);
    color: var(--vu-color-muted);
  }

  .round {
    inline-size: calc(var(--vu-spacing) * 7);
    block-size: calc(var(--vu-spacing) * 7);
    font-size: 0.95rem;
  }

  .cancel {
    background: transparent;
    color: var(--vu-color-muted);
  }

  .stop {
    background: var(--vu-color-accent);
    color: var(--vu-color-accent-foreground);
  }

  @media (hover: hover) {
    .cancel:hover {
      background: var(--vu-color-fill);
      color: var(--vu-color-foreground);
    }

    .stop:hover {
      background: var(--vu-color-accent-hover);
    }
  }

  ${pressFeedback(".mic, .round")}

  .mic:focus-visible,
  .round:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing(".mic:focus-visible, .round:focus-visible")}

  /* The newest words stay in view: an over-long transcript overflows at the start. */
  .middle {
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    justify-content: flex-end;
    min-inline-size: 0;
    overflow: hidden;
  }

  ${waveBars('[part="wave"]')}

  [part="wave"] {
    flex: 1 1 auto;
    block-size: 1.5rem;
  }

  [part="wave"] > span {
    block-size: 100%;
    transform: scaleY(var(--l));
    transition: transform var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  [part="transcript"] {
    flex: 0 0 auto;
    color: var(--vu-color-foreground);
    font-size: var(--vu-font-size-sm);
    white-space: nowrap;
  }

  .time {
    flex: 0 0 auto;
    color: var(--vu-color-muted);
    font-variant-numeric: tabular-nums;
  }

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  @media (prefers-reduced-motion: reduce) {
    [part="wave"] > span {
      transition: none;
    }
  }
`;
