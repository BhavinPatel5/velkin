import { placeGlidingHighlight } from "../../internals/styles/gliding-highlight.css.js";
import { popIn } from "../../internals/utils/pop-in.js";

/** Set while the moving highlight stands in for the rows' own hover paint. */
const ATTR = "data-gliding";

/** The highlight follows the pointer from row to row; keyboard rows paint themselves at once. */
export function onListPointerOver(e: PointerEvent): void {
  const list = e.currentTarget as HTMLElement;
  const highlight = list.querySelector<HTMLElement>(":scope > .row-glide");
  if (!highlight || e.pointerType === "touch") return;
  const row = (e.target as Element).closest<HTMLElement>('.dropdown-item[part="option"]');
  /* Select All stays above the scrolled rows and so above the highlight. */
  if (!row) return resetListHighlight(list);
  list.setAttribute(ATTR, "");
  placeGlidingHighlight(list, highlight, row);
}

/** The pointer left, or the rows below it are other ones now. */
export function resetListHighlight(list: HTMLElement | null | undefined): void {
  const highlight = list?.querySelector<HTMLElement>(":scope > .row-glide");
  if (!list || !highlight) return;
  list.removeAttribute(ATTR);
  placeGlidingHighlight(list, highlight, null);
}

/** Chips that are new since the last call pop in. */
export class ChipArrivals {
  private _known = new Set<Element>();

  update(root: ParentNode, play: boolean): void {
    const chips = [...root.querySelectorAll<HTMLElement>('[part="chip"]')];
    if (play) for (const chip of chips) if (!this._known.has(chip)) popIn(chip, 0.8);
    this._known = new Set(chips);
  }
}
