import { css } from "lit";

export const chatConversationsStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
    block-size: 100%;
  }

  [part="base"] {
    display: flex;
    flex-direction: column;
    background: color-mix(
      in oklab,
      var(--vu-color-surface) var(--vu-surface-fill, 100%),
      transparent
    );
    border: var(--vu-border-width) solid var(--vu-color-border);
    border-radius: var(--vu-radius-surface);
    box-shadow: var(--vu-shadow-surface);
    min-block-size: 100%;
    overflow: hidden;
  }

  [part="header"] {
    padding: var(--vu-space-3) var(--vu-space-3-5);
    border-block-end: var(--vu-border-width) solid var(--vu-color-separator);
    font-weight: var(--vu-font-weight-semibold, 600);
    background: color-mix(in oklab, var(--vu-color-surface) 92%, var(--vu-color-foreground) 8%);
  }

  :host:not(:has([slot="header"])) [part="header"] {
    display: none;
  }
  :host([data-vu-slots]:not([data-vu-slots~="header"])) [part="header"] {
    display: none;
  }

  [part="list"] {
    flex: 1;
    overflow: auto;
    display: flex;
    flex-direction: column;
    padding: var(--vu-space-1);
    gap: var(--vu-space-half);
  }

  ::slotted([selected]),
  ::slotted([aria-current="true"]) {
    background: var(--vu-color-accent-soft);
    color: var(--vu-color-accent-soft-foreground);
    border-radius: var(--vu-radius-md);
  }

  [hidden] {
    display: none !important;
  }
`;
