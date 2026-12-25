import { css } from "lit";

export const toolbarStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    max-inline-size: 100%;
    min-inline-size: 0;
    font-family: var(--vu-font-sans);
    color: var(--vu-color-foreground);
    --toolbar-gap: var(--vu-space-1);
    --toolbar-pad: var(--vu-space-1);
    --toolbar-radius: var(--vu-radius-surface);
  }

  :host([hidden]) {
    display: none !important;
  }

  /* As wide as its controls once it has a surface or runs down the page. */
  :host([orientation="vertical"]),
  :host(:not([variant="ghost"])) {
    inline-size: fit-content;
  }

  :host([variant="ghost"]) {
    --toolbar-pad: 0px;
  }

  [part="base"] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--toolbar-gap);
    box-sizing: border-box;
    padding: var(--toolbar-pad);
    border-radius: var(--toolbar-radius);
  }
  :host([orientation="vertical"]) [part="base"] {
    flex-flow: column nowrap;
  }
  :host([variant="elevated"]) [part="base"] {
    border: var(--vu-border-width) solid var(--vu-color-border);
    background: var(--vu-color-surface);
    color: var(--vu-color-surface-foreground);
    box-shadow: var(--vu-shadow-surface);
  }
  :host([variant="soft"]) [part="base"] {
    border: var(--vu-border-width) solid transparent;
    background: var(--vu-color-fill-secondary);
  }

  ::slotted(vu-divider) {
    align-self: stretch;
    margin-inline: var(--vu-space-1);
    margin-block: var(--vu-space-1-5);
  }
  :host([orientation="vertical"]) ::slotted(vu-divider) {
    margin-inline: var(--vu-space-1-5);
    margin-block: var(--vu-space-1);
  }

  /* An adaptive bar measures the room it gets. */
  ::slotted(vu-adaptive-bar) {
    flex: 1 1 0;
    min-inline-size: 0;
  }

  @media (forced-colors: active) {
    :host(:not([variant="ghost"])) [part="base"] {
      border-color: CanvasText;
    }
  }
`;
