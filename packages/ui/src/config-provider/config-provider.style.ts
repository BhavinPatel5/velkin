import { css } from "lit";

/* Logic host only: no box of its own, so it never breaks a flex / grid parent (matches vu-theme-provider). */
export const configProviderStyles = css`
  :host {
    display: contents;
  }
`;
