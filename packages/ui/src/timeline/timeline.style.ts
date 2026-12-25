import { css } from "lit";

export const timelineStyles = css`
  :host {
    display: block;
    box-sizing: border-box;
    font-family: var(--vu-font-sans);
    color: var(--vu-color-foreground);
  }

  :host([hidden]) {
    display: none !important;
  }

  /* Items read this width: a narrow alternating timeline falls back to one side. */
  :host([layout="alternate"]) {
    container-type: inline-size;
  }
`;
