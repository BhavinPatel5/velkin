import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";

export const chatPromptsStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
    --prompt-gap: var(--vu-space-2);
    --prompt-pad: var(--vu-space-2) var(--vu-space-3);
    --prompt-radius: var(--vu-radius-md);
    --prompt-bg: var(--vu-color-surface);
    --prompt-fg: var(--vu-color-surface-foreground);
    --prompt-edge: var(--vu-color-border);
  }

  :host([hidden]) {
    display: none !important;
  }

  :host([size="sm"]) {
    --prompt-gap: var(--vu-space-1-5);
    --prompt-pad: var(--vu-space-1-5) var(--vu-space-2-5);
  }

  :host([size="lg"]) {
    --prompt-gap: var(--vu-space-2-5);
    --prompt-pad: var(--vu-space-3) var(--vu-space-4);
  }

  [part="base"] {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(12.5rem, 1fr));
    gap: var(--prompt-gap);
  }

  ::slotted(button) {
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0;
    inline-size: 100%;
    min-block-size: 100%;
    margin: 0;
    padding: var(--prompt-pad);
    text-align: start;
    font: inherit;
    font-size: var(--vu-font-size-sm);
    line-height: var(--vu-line-height-snug);
    color: var(--prompt-fg);
    background: color-mix(in oklab, var(--prompt-bg) var(--vu-surface-fill, 100%), transparent);
    border: var(--vu-border-width) solid var(--prompt-edge);
    border-radius: var(--prompt-radius);
    cursor: pointer;
    transition:
      border-color var(--vu-duration-fast) var(--vu-ease-out-cubic),
      box-shadow var(--vu-duration-fast) var(--vu-ease-out-cubic),
      background var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  ::slotted(button:hover) {
    border-color: color-mix(in oklab, var(--vu-color-accent) 45%, var(--prompt-edge));
    background: color-mix(in oklab, var(--prompt-bg) 92%, var(--vu-color-accent) 8%);
  }

  ::slotted(button:focus-visible) {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  ${forcedColorsFocusRing("::slotted(button:focus-visible)")}

  @media (prefers-reduced-motion: reduce) {
    ::slotted(button) {
      transition: none;
    }
  }
`;
