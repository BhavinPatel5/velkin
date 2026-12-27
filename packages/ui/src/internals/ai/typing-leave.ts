import {
  bindAnimationFinish,
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../utils/motion.js";

const ATTR = "data-typing-ghost";

export const isTyping = (node: Node): node is HTMLElement =>
  (node as Element).localName === "vu-chat-typing";

/** Drops a copy of the dots that is still fading. */
export function clearTyping(box: ParentNode | null | undefined): void {
  box?.querySelector(`:scope > [${ATTR}]`)?.remove();
}

/**
 * The reply has taken the place of the typing dots: a copy of them gathers and fades there. `box`
 * is a positioned element; without `top` the copy sits where the content of `box` begins. With it,
 * the copy moves on to the first line of the reply that begins there.
 */
export function leaveTyping(typing: HTMLElement, box: HTMLElement, top?: number): void {
  clearTyping(box);
  if (typeof box.animate !== "function" || prefersReducedMotion()) return;
  const ghost = box.ownerDocument.createElement("span");
  ghost.setAttribute(ATTR, "");
  ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, { position: "absolute", pointerEvents: "none" });
  if (top !== undefined) ghost.style.top = `${top}px`;
  const dots = typing.cloneNode(true) as HTMLElement;
  dots.removeAttribute("id");
  dots.setAttribute("data-leaving", "");
  ghost.append(dots);
  box.prepend(ghost);
  const duration = readMotionDurationMs(box, "normal");
  const line = top === undefined ? "0 0" : "0 0.625rem";
  const fade = ghost.animate(
    [
      { opacity: 1, translate: "0 0" },
      { opacity: 0, translate: line },
    ],
    { duration, easing: readMotionEasing(box, "interactive"), fill: "forwards" },
  );
  bindAnimationFinish(fade, duration, () => ghost.remove());
}
