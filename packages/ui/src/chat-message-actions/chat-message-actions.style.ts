import { css } from "lit";
import { softToolbar } from "../internals/styles/soft-toolbar.css.js";

export const chatMessageActionsStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
  }

  [part="base"] {
    display: inline-flex;
    flex-wrap: wrap;
    gap: var(--vu-space-1);
    align-items: center;
  }

  ${softToolbar('[part="base"]')}

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
