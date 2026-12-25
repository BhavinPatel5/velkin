import { css } from "lit";

export const chatReactionsStyles = css`
  :host {
    display: inline-block;
    box-sizing: border-box;
  }

  [part="base"] {
    display: inline-flex;
    flex-wrap: wrap;
    gap: var(--vu-space-1);
    align-items: center;
  }
`;
