import { css, unsafeCSS, type CSSResult } from "lit";
import { partPresence, partPresenceTokens } from "./part-presence.css.js";

/** Tokens for {@link uncover}; includes the part-presence tokens. */
export const uncoverTokens = css`
  ${partPresenceTokens}
  :host {
    /* How far the content drops into place; longer in expressive themes. */
    --uncover-drop: calc(var(--vu-space-1) * (1 + var(--vu-motion-amount, 0)));
  }
`;

/**
 * Panel that opens by uncovering its content: the row grows and clips while the content drops into
 * place. `panel` wraps one child; toggle `data-visible` on it.
 */
export function uncover(panel: string): CSSResult {
  const p = `:is(${panel})`;
  return css`
    ${partPresence(panel, { axis: "block" })}
    ${unsafeCSS(`${p} > *`)} {
      translate: 0 calc(-1 * var(--uncover-drop));
      transition: translate var(--presence-exit) var(--presence-ease-out);
    }
    ${unsafeCSS(`${p}[data-visible] > *`)} {
      translate: 0 0;
      transition: translate var(--presence-enter) var(--presence-ease-in);
    }
    @media (prefers-reduced-motion: reduce) {
      ${unsafeCSS(`${p} > *, ${p}[data-visible] > *`)} {
        translate: none;
        transition: none;
      }
    }
  `;
}
