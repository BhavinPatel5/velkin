import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";

export const chatReasoningStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
    --reasoning-font-size: var(--vu-font-size-sm);
    --reasoning-line-height: 1.25rem;
  }

  :host([size="sm"]) {
    --reasoning-font-size: var(--vu-font-size-xs);
    --reasoning-line-height: 1rem;
  }

  :host([size="lg"]) {
    --reasoning-font-size: var(--vu-font-size-md);
    --reasoning-line-height: 1.5rem;
  }

  :host([hidden]) {
    display: none !important;
  }

  /* The label reads as secondary text with a trailing chevron; no surface of its own. */
  [part="trigger"] {
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-1);
    max-inline-size: 100%;
    margin-inline-start: calc(var(--vu-space-1-5) * -1);
    padding: var(--vu-space-1) var(--vu-space-1-5);
    border: 0;
    border-radius: var(--vu-radius-sm);
    background: transparent;
    color: var(--vu-color-muted);
    font: inherit;
    font-size: var(--reasoning-font-size);
    line-height: var(--reasoning-line-height);
    font-weight: var(--vu-font-weight-normal);
    text-align: start;
    cursor: pointer;
    transition:
      color var(--vu-duration-fast) var(--vu-ease-out-cubic),
      background-color var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  @media (hover: hover) {
    [part="trigger"]:hover {
      color: var(--vu-color-foreground);
      background: var(--vu-color-fill-secondary);
    }
  }

  [part="trigger"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing('[part="trigger"]:focus-visible')}

  [part="label"] {
    min-inline-size: 0;
  }

  [part="chevron"] {
    flex: 0 0 auto;
    font-size: 0.875em;
    transition: transform var(--vu-duration-normal) var(--vu-ease-out-fluid);
  }

  :host([open]) [part="chevron"] {
    transform: rotate(90deg);
  }

  /* Body: a quiet column set off by a hairline on the leading edge. */
  [part="panel"] {
    margin-block-start: var(--vu-space-1-5);
    padding-inline-start: var(--vu-space-3);
    border-inline-start: 2px solid var(--vu-color-separator);
    animation: reasoning-reveal var(--vu-duration-enter) var(--vu-ease-out-cubic) both;
  }

  [part="body"] {
    font-size: var(--reasoning-font-size);
    line-height: var(--reasoning-line-height);
    color: var(--vu-color-muted);
    unicode-bidi: plaintext;
    text-align: left;
  }

  :host(:dir(rtl)) [part="body"] {
    text-align: right;
  }

  /* Plain content text keeps its line breaks. */
  .text {
    white-space: pre-wrap;
  }

  [hidden] {
    display: none !important;
  }

  @keyframes reasoning-reveal {
    from {
      opacity: 0;
      transform: translateY(-2px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    [part="chevron"] {
      transition: none;
    }

    [part="panel"] {
      animation-name: reasoning-fade;
    }

    @keyframes reasoning-fade {
      from {
        opacity: 0;
      }
    }
  }
`;
