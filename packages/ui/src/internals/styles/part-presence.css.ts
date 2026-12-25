import { css, unsafeCSS, type CSSResult } from "lit";

/**
 * Presence for parts that appear / disappear INSIDE a component (field clear button, validation
 * message, helper text, loading spinner, counters, badges). They never "pop": the part
 * stays mounted, a state attribute flips, and CSS animates it in and out.
 *
 * Contract (see docs/design/interaction-rules.md §3):
 *  - The node stays in the DOM. Toggle `data-visible` (`?data-visible=${cond}`), do not `when()` it.
 *  - Hidden = `visibility: hidden` after the exit finishes → out of the a11y tree, tab order and
 *    hit-testing, with no `display: none` flash and no JS timers.
 *  - Enter uses the enter duration, exit uses the (shorter) exit duration.
 *  - Layout never jumps: `inline` animates `max-inline-size`, `block` animates a `0fr → 1fr` grid row.
 *  - Reduced motion → opacity cross-fade only (no scale, no size travel).
 *  - Live regions must stay mounted; animate their *wrapper*, keep `role="alert"` / `aria-live` on a
 *    stable ancestor so assistive tech still hears the change.
 */
export const partPresenceTokens = css`
  :host {
    --presence-enter: var(--vu-duration-normal);
    --presence-exit: var(--vu-duration-exit);
    --presence-ease-in: var(--vu-ease-out-fluid);
    --presence-ease-out: var(--vu-ease-in-out-cubic);
    /* Scale the part grows from while appearing (1 = no scale). */
    --presence-scale: 0.82;
    /* Ceiling for the inline-size travel; must be ≥ the part's natural width. */
    --presence-inline-max: 2.5rem;
  }
`;

export type PartPresenceAxis = "none" | "inline" | "block";

export interface PartPresenceOptions {
  /**
   * `none`   – opacity + scale only (overlaid parts).
   * `inline` – also animates `max-inline-size` so siblings glide instead of jumping.
   * `block`  – selector is a *wrapper* whose single child holds the content; the row grows 0fr → 1fr.
   * Default `none`.
   */
  axis?: PartPresenceAxis;
  /** Attribute that marks the visible state. Default `data-visible`. */
  attr?: string;
}

/** Presence rules for `part` (static author selector, e.g. `[part="clear-button"]`). */
export function partPresence(part: string, options: PartPresenceOptions = {}): CSSResult {
  const axis = options.axis ?? "none";
  const attr = options.attr ?? "data-visible";
  const base = unsafeCSS(`:is(${part})`);
  const shown = unsafeCSS(`:is(${part})[${attr}]`);
  const child = unsafeCSS(`:is(${part}) > *`);

  if (axis === "block") {
    return css`
      ${base} {
        display: grid;
        grid-template-rows: 0fr;
        opacity: 0;
        visibility: hidden;
        transition:
          grid-template-rows var(--presence-exit) var(--presence-ease-out),
          opacity var(--presence-exit) var(--presence-ease-out),
          visibility var(--vu-duration-instant) var(--vu-ease-linear) var(--presence-exit);
      }

      ${shown} {
        grid-template-rows: 1fr;
        opacity: 1;
        visibility: visible;
        transition:
          grid-template-rows var(--presence-enter) var(--presence-ease-in),
          opacity var(--presence-enter) var(--presence-ease-in),
          visibility var(--vu-duration-instant);
      }

      ${child} {
        min-block-size: 0;
        overflow: hidden;
      }

      /* Size changes are instant (not in the transition list); only a short opacity cross-fade remains. */
      @media (prefers-reduced-motion: reduce) {
        ${base}, ${shown} {
          transition:
            opacity var(--presence-exit) var(--vu-ease-linear),
            visibility var(--vu-duration-instant) var(--vu-ease-linear) var(--presence-exit);
        }
      }
    `;
  }

  const inlineHidden =
    axis === "inline"
      ? css`
          max-inline-size: 0;
          min-inline-size: 0;
          margin-inline: 0;
          padding-inline: 0;
          overflow: hidden;
        `
      : css``;
  const inlineShown =
    axis === "inline"
      ? css`
          max-inline-size: var(--presence-inline-max);
        `
      : css``;
  const inlineTransition =
    axis === "inline"
      ? css`
          max-inline-size var(--presence-exit) var(--presence-ease-out),
        `
      : css``;
  const inlineTransitionIn =
    axis === "inline"
      ? css`
          max-inline-size var(--presence-enter) var(--presence-ease-in),
        `
      : css``;

  return css`
    ${base} {
      opacity: 0;
      scale: var(--presence-scale);
      visibility: hidden;
      pointer-events: none;
      ${inlineHidden}
      transition:
        ${inlineTransition}
        opacity var(--presence-exit) var(--presence-ease-out),
        scale var(--presence-exit) var(--presence-ease-out),
        visibility var(--vu-duration-instant) var(--vu-ease-linear) var(--presence-exit);
    }

    ${shown} {
      opacity: 1;
      scale: 1;
      visibility: visible;
      pointer-events: auto;
      ${inlineShown}
      transition:
        ${inlineTransitionIn}
        opacity var(--presence-enter) var(--presence-ease-in),
        scale var(--presence-enter) var(--presence-ease-in),
        visibility var(--vu-duration-instant);
    }

    @media (prefers-reduced-motion: reduce) {
      ${base}, ${shown} {
        scale: none;
        transition:
          opacity var(--presence-exit) var(--vu-ease-linear),
          visibility var(--vu-duration-instant) var(--vu-ease-linear) var(--presence-exit);
      }
    }
  `;
}
