import {
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";

const GAP_ID = "vu-tab-gap";

/** Tab boxes by document: a render reuses the elements for other documents. */
function boxes(list: HTMLElement): Map<string, { box: HTMLElement; left: number }> {
  return new Map(
    [...list.querySelectorAll<HTMLElement>(".tab")].map((tab) => {
      const box = tab.parentElement!;
      return [tab.dataset.value!, { box, left: box.getBoundingClientRect().left }];
    }),
  );
}

/**
 * Call before a render that removes tabs, and the result after it: the tabs that are left slide
 * from where they were on screen to their new place.
 */
export function captureTabs(list: HTMLElement): () => void {
  if (prefersReducedMotion() || typeof list.animate !== "function") return () => {};
  const before = boxes(list);
  return () => {
    /* An element that shows another document now must not fade to its colours. */
    list.setAttribute("data-closing", "");
    for (const { box } of before.values()) {
      for (const a of box.getAnimations?.() ?? []) if (a.id === GAP_ID) a.cancel();
    }
    const after = boxes(list);
    list.removeAttribute("data-closing");
    const timing = {
      id: GAP_ID,
      duration: readMotionDurationMs(list, "normal"),
      easing: readMotionEasing(list, "interactive"),
    };
    for (const [value, { box, left }] of after) {
      const from = before.get(value);
      const x = from ? from.left - left : 0;
      if (Math.abs(x) >= 1) box.animate([{ translate: `${x}px` }, { translate: "0px" }], timing);
    }
  };
}
