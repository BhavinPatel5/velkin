import {
  measureSelectionIndicator,
  placeSelectionIndicator,
} from "../../internals/styles/selection-indicator.css.js";
import type { VuNavbarIndicator } from "../navbar.types.js";

/**
 * Places the single sliding current-page indicator (`.bar-items > .indicator`) under the
 * route-active top-level link. Writes the `selectionIndicator` vars directly on the element,
 * so moving it never triggers another Lit update.
 *
 * The `pill` spans the whole item. `instant` jumps without sliding (first placement, resize,
 * indicator change).
 */
export function syncNavbarIndicator(
  root: HTMLElement | DocumentFragment,
  indicator: VuNavbarIndicator,
  instant = false,
): void {
  const track = root.querySelector<HTMLElement>(".bar-items");
  const el = track?.querySelector<HTMLElement>(".indicator");
  if (!track || !el) return;
  const active = indicator === "none" ? null : track.querySelector<HTMLElement>(".btn.active");
  const geometry = active ? measureSelectionIndicator(track, active) : null;
  const wasHidden = el.style.getPropertyValue("--indicator-opacity") !== "1";
  placeSelectionIndicator(track, el, geometry, {
    instant: instant || wasHidden,
    pill: true,
  });
}
