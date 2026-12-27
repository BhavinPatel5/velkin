import { css, type CSSResult } from "lit";
import { glidingHighlight, placeGlidingHighlight } from "./gliding-highlight.css.js";

/** On the track while the moving highlight stands in for the rows' own hover paint. */
export const GLIDING_ATTR = "data-gliding";

/**
 * The `.row-glide` box of a menu panel. The track and its rows must be positioned, and the box comes
 * first in the track so that rows paint over it.
 */
export const menuGlide: CSSResult = css`
  ${glidingHighlight(".row-glide")}
  .row-glide {
    margin: 0;
    padding: 0;
    list-style: none;
    border-radius: var(--menu-item-radius, var(--vu-radius-md));
    background-color: var(--glide-fill, transparent);
    transition:
      opacity var(--vu-duration-fast) var(--vu-ease-out-cubic),
      background-color var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }
  /* Text on a strong fill changes colour in one step: at once in the row left behind, and after
     this delay in the row ahead. Every shade in between is hard to read, and so is light text
     that the highlight has left or not reached yet. */
  [data-gliding] {
    --glide-flip-in: calc(var(--vu-duration-fast) * 0.3);
  }
  @media (prefers-reduced-motion: reduce) {
    [data-gliding] {
      --glide-flip-in: var(--vu-duration-instant);
    }
    .row-glide {
      transition-duration: var(--vu-duration-instant);
    }
  }
`;

const boxOf = (track: Element | null | undefined) =>
  track?.querySelector<HTMLElement>(":scope > .row-glide") ?? null;

const rowOf = new WeakMap<HTMLElement, Element>();

/**
 * Moves the panel's highlight to `row`, in the colour of the row's `fill` custom property. For the
 * mouse only: rows reached with the keyboard paint themselves. `from` is the row that was lit
 * without the moving highlight, for lists that always have one.
 */
export function glideRowHighlight(
  track: HTMLElement,
  row: HTMLElement,
  fill: string,
  from?: HTMLElement | null,
): void {
  const box = boxOf(track);
  if (!box) return;
  const shown = track.hasAttribute(GLIDING_ATTR);
  if (shown && rowOf.get(box) === row) return;
  rowOf.set(box, row);
  track.setAttribute(GLIDING_ATTR, "");
  const paint = (el: HTMLElement) =>
    box.style.setProperty("--glide-fill", getComputedStyle(el).getPropertyValue(fill).trim());
  if (!shown && from) {
    paint(from);
    placeGlidingHighlight(track, box, from, { instant: true });
    settle(box);
  }
  paint(row);
  placeGlidingHighlight(track, box, row);
  /* Hidden until now: the colour of the row it left long ago must not show. */
  if (!shown && !from) settle(box, "background-color");
}

/** Hides the highlight and gives the rows their own paint back; `instant` when the rows changed. */
export function hideRowHighlight(track: HTMLElement | null | undefined, instant = false): void {
  const box = boxOf(track);
  if (!track?.hasAttribute(GLIDING_ATTR) || !box) return;
  track.removeAttribute(GLIDING_ATTR);
  placeGlidingHighlight(track, box, null);
  if (instant) settle(box);
}

/** Ends the running transitions of the box, or only that of `property`. */
function settle(box: HTMLElement, property?: string): void {
  for (const a of box.getAnimations?.() ?? []) {
    if (!property || (a as CSSTransition).transitionProperty === property) a.finish();
  }
}
