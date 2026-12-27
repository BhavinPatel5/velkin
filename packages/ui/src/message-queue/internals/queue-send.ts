import {
  bindAnimationFinish,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";

/** Call before the sent row goes; the result sends a copy of it up, out of the queue. */
export function captureSent(row: HTMLElement, root: ShadowRoot): () => void {
  if (typeof row.animate !== "function") return () => {};
  const host = root.host;
  const origin = host.getBoundingClientRect();
  const box = row.getBoundingClientRect();
  const copy = row.cloneNode(true) as HTMLElement;
  copy.removeAttribute("data-id");
  copy.removeAttribute("part");
  copy.classList.add("sent");
  copy.setAttribute("aria-hidden", "true");
  copy.inert = true;
  Object.assign(copy.style, {
    top: `${box.top - origin.top}px`,
    left: `${box.left - origin.left}px`,
    inlineSize: `${box.width}px`,
    blockSize: `${box.height}px`,
  });
  return () => {
    root.prepend(copy);
    /* Past the top of the queue, wherever the row was. */
    const rise = box.top - origin.top + box.height;
    const duration = readMotionDurationMs(host, "moment");
    const animation = copy.animate(
      [
        { transform: "none", opacity: 1, easing: readMotionEasing(host, "snap") },
        { opacity: 1, offset: 0.4 },
        { transform: `translateY(${-rise}px)`, opacity: 0 },
      ],
      { duration, fill: "forwards" },
    );
    bindAnimationFinish(animation, duration, () => copy.remove());
  };
}
