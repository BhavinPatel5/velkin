import { css } from "lit";
import { drawnMarkStyles } from "../internals/styles/drawn-mark.css.js";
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

  ${drawnMarkStyles}

  /* The tick draws where the copy icon was. */
  .tick {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    pointer-events: none;
  }

  [part="copy"] vu-icon {
    transition:
      opacity var(--vu-duration-fast) var(--vu-ease-out-cubic),
      scale var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }

  [part="copy"] vu-icon[data-copied] {
    opacity: 0;
    scale: 0.7;
  }

  @media (prefers-reduced-motion: reduce) {
    [part="copy"] vu-icon {
      transition: none;
    }
  }

  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;
