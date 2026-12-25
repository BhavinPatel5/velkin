import { css } from "lit";

export const chatSuggestionsStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    display: flex;
    flex-wrap: wrap;
    gap: var(--vu-space-2);
    align-items: center;
  }

  ::slotted(*) {
    cursor: pointer;
  }
`;
