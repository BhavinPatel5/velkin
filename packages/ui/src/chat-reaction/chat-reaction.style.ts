import { css } from "lit";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import {
  forcedColorsFocusRing,
  forcedColorsSelected,
} from "../internals/styles/forced-colors.css.js";
import { pressFeedback, pressFeedbackTokens } from "../internals/styles/press-feedback.css.js";
import { digitStyles } from "../internals/styles/rolling-digits.css.js";

export const chatReactionStyles = css`
  ${controlSizeMetricsTokens}
  ${pressFeedbackTokens}
  ${digitStyles}

  :host {
    display: inline-block;
    box-sizing: border-box;
    vertical-align: middle;
    font-family: var(--vu-font-sans);
    --chat-reaction-size: var(--vu-csm-compact-min-block-size);
    --chat-reaction-font-size: var(--vu-font-size-xs);
    --chat-reaction-emoji-size: var(--vu-font-size-sm);
  }

  :host([hidden]) {
    display: none !important;
  }

  :host([size="md"]) {
    --chat-reaction-font-size: var(--vu-font-size-sm);
    --chat-reaction-emoji-size: var(--vu-font-size-md);
  }
  :host([size="lg"]) {
    --chat-reaction-font-size: var(--vu-font-size-md);
    --chat-reaction-emoji-size: var(--vu-font-size-lg);
  }

  [part="base"] {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--vu-space-1);
    box-sizing: border-box;
    block-size: var(--chat-reaction-size);
    min-inline-size: calc(var(--chat-reaction-size) * 1.35);
    margin: 0;
    padding-block: 0;
    padding-inline: var(--vu-space-2);
    border: var(--vu-border-width) solid transparent;
    border-radius: var(--vu-radius-full);
    background: var(--vu-color-fill);
    color: var(--vu-color-foreground);
    font: inherit;
    font-size: var(--chat-reaction-font-size);
    font-weight: var(--vu-font-weight-medium);
    line-height: 1;
    white-space: nowrap;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition:
      background-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      border-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic),
      var(--press-transition);
  }

  button[part="base"] {
    cursor: var(--vu-cursor-interactive);
  }

  .spot {
    position: relative;
    display: inline-flex;
  }
  [part="emoji"] {
    display: inline-block;
    font-size: var(--chat-reaction-emoji-size);
    transition: scale var(--vu-duration-normal) var(--vu-ease-out-fluid);
  }

  [part="count"] {
    font-variant-numeric: tabular-nums;
  }

  /* The user's own reaction: tint, edge and a heavier count, so it never rests on colour alone. */
  :host([selected]) [part="base"] {
    border-color: var(--vu-color-accent);
    background: var(--vu-color-accent-soft);
    color: var(--vu-color-accent-soft-foreground);
    font-weight: var(--vu-font-weight-bold);
  }

  @media (hover: hover) {
    button[part="base"]:not(:disabled):hover {
      background: color-mix(in oklab, var(--vu-color-foreground) 16%, transparent);
    }
    :host([selected]) button[part="base"]:not(:disabled):hover {
      background: var(--vu-color-accent-soft-hover);
    }
  }

  button[part="base"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  button[part="base"]:disabled {
    cursor: var(--vu-cursor-disabled);
    opacity: var(--vu-opacity-disabled-control);
  }

  /* The capsule gives way under the press while the emoji pops. */
  ${pressFeedback('button[part="base"]', {
    transition: false,
    active: 'button[part="base"]:not(:disabled):active',
  })}
  button[part="base"]:not(:disabled):active [part="emoji"] {
    scale: 1.2;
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
    [part="emoji"] {
      transition-duration: var(--vu-duration-instant);
    }
    button[part="base"]:not(:disabled):active [part="emoji"] {
      scale: none;
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    button[part="base"]:disabled {
      opacity: 1;
      filter: grayscale(1);
    }
  }

  @media (forced-colors: active) {
    [part="base"] {
      border-color: CanvasText;
    }
    button[part="base"]:disabled {
      border-color: GrayText;
      color: GrayText;
      opacity: 1;
    }
  }
  ${forcedColorsSelected(':host([selected]) [part="base"]')}
  ${forcedColorsFocusRing('button[part="base"]:focus-visible')}
`;
