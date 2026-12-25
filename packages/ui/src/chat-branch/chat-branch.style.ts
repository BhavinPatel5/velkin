import { css } from "lit";
import { softToolbar } from "../internals/styles/soft-toolbar.css.js";

export const chatBranchStyles = css`
  :host {
    display: inline-block;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
  }

  [part="base"] {
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-1);
  }

  ${softToolbar('[part="base"]')}

  [part="meta"] {
    font-size: var(--vu-font-size-xs);
    min-inline-size: 3rem;
    text-align: center;
    color: var(--vu-color-muted);
    font-variant-numeric: tabular-nums;
  }
`;
