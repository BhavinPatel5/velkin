import {
  prefersReducedMotion,
  readEnterDurationMs,
  readExitDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";
import { resolveIsRtl } from "../../internals/utils/dir.js";
import type { VuTooltip } from "../../tooltip/tooltip.js";

const GHOST = "leaving-label";
const TEXTS =
  '[part="label"], [part="description"], [part="badge"], [part="header"], [part="heading"] > span';
/** What the icon rail leaves out. */
const WIDE_ONLY =
  '[part="stack"], [part="badge"], [part="header"], [part="heading"], [part="divider"]';

type RailHost = HTMLElement & { readonly collapsed: boolean; readonly renderRoot: ParentNode };

/** Icon middles by row, from the inline start of the panel, since only its other edge moves. */
function iconPlaces(host: RailHost, body: HTMLElement, rtl: boolean) {
  const edge = body.getBoundingClientRect();
  const places = new Map<string, { icon: HTMLElement; x: number; y: number }>();
  for (const icon of host.renderRoot.querySelectorAll<HTMLElement>(
    '[part="row"] > :is([part="icon"]:not([data-position]), [part="state"])',
  )) {
    const box = icon.getBoundingClientRect();
    if (box.bottom < edge.top || box.top > edge.bottom) continue;
    const middle = box.left + box.width / 2;
    places.set(icon.parentElement!.dataset.itemValue!, {
      icon,
      x: rtl ? middle - edge.right : middle - edge.left,
      y: box.top + box.height / 2 - edge.top,
    });
  }
  return places;
}

/** Copies of the texts on screen: the real ones are gone as soon as the rail renders. */
function copyLabels(host: RailHost, body: HTMLElement, rtl: boolean): HTMLElement[] {
  const edge = body.getBoundingClientRect();
  return [...host.renderRoot.querySelectorAll<HTMLElement>(TEXTS)].flatMap((text) => {
    const box = text.getBoundingClientRect();
    if (!box.width || box.top < edge.top || box.bottom > edge.bottom) return [];
    if (text.closest("[data-collapsed]")) return [];
    const { font, color, padding } = getComputedStyle(text);
    const copy = document.createElement("span");
    copy.className = GHOST;
    copy.setAttribute("aria-hidden", "true");
    copy.textContent = text.textContent!.trim();
    Object.assign(copy.style, {
      font,
      color,
      padding,
      inlineSize: `${box.width}px`,
      [rtl ? "right" : "left"]: `${rtl ? edge.right - box.right : box.left - edge.left}px`,
      top: `${box.top - edge.top}px`,
      ...(rtl && { left: "auto" }),
    });
    return [copy];
  });
}

/** Removes texts that are still fading. */
export function clearNavPanelLabels(root: ParentNode): void {
  root?.querySelectorAll(`.${GHOST}`).forEach((copy) => copy.remove());
}

/**
 * Call before the render that changes `collapsed`, and the result after it. To the rail, the
 * texts fade where they were; back, they fade in. The icons slide to their new place.
 */
export function captureNavPanelRail(host: RailHost): () => Promise<void> {
  const find = (part: string) => host.renderRoot.querySelector<HTMLElement>(`[part="${part}"]`);
  const [panel, body] = [find("panel"), find("body")];
  clearNavPanelLabels(host.renderRoot);
  if (!panel || !body || prefersReducedMotion() || typeof body.animate !== "function") {
    return async () => {};
  }
  const rtl = resolveIsRtl(host);
  const labels = host.collapsed ? copyLabels(host, body, rtl) : [];
  const before = iconPlaces(host, body, rtl);
  return async () => {
    /* A row in a new tooltip has no box until that tooltip has rendered. */
    const tips = host.renderRoot.querySelectorAll<VuTooltip>("vu-tooltip");
    await Promise.all([...tips].map((tip) => tip.updateComplete));
    if (!host.isConnected) return;
    const enter = {
      duration: readEnterDurationMs(host),
      easing: readMotionEasing(host, "interactive"),
    };
    for (const [value, { icon, x, y }] of iconPlaces(host, body, rtl)) {
      const from = before.get(value);
      if (!from) continue;
      icon.animate([{ translate: `${from.x - x}px ${from.y - y}px` }, { translate: "0px" }], enter);
    }
    if (!host.collapsed) {
      for (const part of host.renderRoot.querySelectorAll<HTMLElement>(WIDE_ONLY)) {
        part.animate([{ opacity: 0 }, {}], enter);
      }
      return;
    }
    const duration = readExitDurationMs(host);
    for (const copy of labels) {
      panel.append(copy);
      copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration, fill: "forwards" }).onfinish =
        () => copy.remove();
    }
  };
}
