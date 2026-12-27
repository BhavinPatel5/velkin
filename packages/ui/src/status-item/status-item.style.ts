import { css } from "lit";
import { forcedColorsFocusRing } from "../internals/styles/forced-colors.css.js";

export const statusItemStyles = css`
  :host {
    display: inline-flex;
    /* Room for the icon and its padding once the label has given way. */
    min-inline-size: 1.75rem;
    font-family: var(--vu-font-sans);
  }

  :host([hidden]) {
    display: none !important;
  }

  :host([data-short]) {
    flex-shrink: 0;
  }

  [part="base"] {
    display: inline-flex;
    align-items: center;
    gap: var(--vu-space-1);
    min-inline-size: 0;
    padding-inline: var(--vu-space-1-5);
    border: 0;
    border-radius: var(--vu-radius-xs);
    background: transparent;
    color: inherit;
    font: inherit;
    font-size: inherit;
    white-space: nowrap;
  }

  button[part="base"] {
    cursor: pointer;
  }

  button[part="base"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring-inset);
  }

  ${forcedColorsFocusRing('button[part="base"]:focus-visible', "calc(-1 * var(--vu-border-width-emphasis))")}

  @media (hover: hover) {
    button[part="base"]:hover {
      background: var(--status-bar-hover, var(--vu-color-fill-secondary));
    }
  }

  .icon,
  .label {
    position: relative;
  }

  .icon {
    display: inline-flex;
    flex: 0 0 auto;
    font-size: 0.875rem;
  }

  .label {
    min-inline-size: 0;
    overflow: hidden;
  }

  .label > span {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    unicode-bidi: plaintext;
  }

  :host([tone="accent"]) [part="base"] {
    color: var(--status-bar-tone-accent, var(--vu-color-accent-text));
  }

  :host([tone="warning"]) [part="base"] {
    color: var(--status-bar-tone-warning, var(--vu-color-warning-text));
  }

  :host([tone="danger"]) [part="base"] {
    color: var(--status-bar-tone-danger, var(--vu-color-danger-text));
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
