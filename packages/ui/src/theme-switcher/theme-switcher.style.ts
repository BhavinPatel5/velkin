import { css, type CSSResult } from "lit";

/*
 * Disabled styling lives on the inner vu-button / vu-tab (they receive `disabled`), so the host
 * neither dims again (0.6 × 0.6) nor drops pointer events (keeps the not-allowed cursor).
 */
export const themeSwitcherStyles: CSSResult = css`
  :host {
    display: inline-block;
  }

  [part="container"] {
    display: inline-flex;
    align-items: center;
  }

  vu-icon {
    display: inline-flex;
  }
`;
