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

  /* All icons share one place; the ones out of use wait turned away. */
  .icons {
    display: inline-grid;
    font-size: var(--btn-icon-size, 1em);
  }
  .icons > vu-icon {
    grid-area: 1 / 1;
  }
  .icons > vu-icon:not([data-is="now"]) {
    opacity: 0;
    rotate: -90deg;
    scale: 0.4;
  }
  .icons > vu-icon[data-is="before"] {
    rotate: 90deg;
  }
  /* Not duration-normal: the provider sets that to 0 while the theme changes. */
  .icons[data-turning] > vu-icon {
    transition:
      opacity calc(var(--vu-duration-moment) / 3) var(--vu-ease-out-cubic),
      rotate var(--vu-duration-moment) var(--vu-ease-pop),
      scale var(--vu-duration-moment) var(--vu-ease-pop);
  }

  @media (prefers-reduced-motion: reduce) {
    .icons[data-turning] > vu-icon {
      transition: none;
    }
  }
`;
