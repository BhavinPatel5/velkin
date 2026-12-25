import { css } from "lit";

export const chatThoughtChainStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
  }

  :host([hidden]) {
    display: none !important;
  }

  [part="base"] {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
  }
`;
