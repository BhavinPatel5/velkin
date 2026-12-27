import {
  bindAnimationFinish,
  readExitDurationMs,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";
import { playMoment } from "../../internals/utils/moment.js";

const FLIGHT = ".flight";

export function clearFlight(box: Element | null): void {
  box?.querySelector(FLIGHT)?.remove();
}

/**
 * The arrow flies off the send button that was just pressed. A copy of the button covers the real
 * one, which already shows Stop and takes clicks, and fades while the arrow leaves.
 */
export function flySend(box: HTMLElement): void {
  const button = box.querySelector<HTMLElement>('[part="send"]');
  if (!button || typeof box.animate !== "function") return;
  clearFlight(box);
  const flight = box.ownerDocument.createElement("span");
  flight.className = "flight";
  flight.setAttribute("aria-hidden", "true");
  flight.inert = true;
  const copy = button.cloneNode(true) as HTMLElement;
  copy.removeAttribute("title");
  flight.append(copy);
  /* First in the box: Lit clears what follows when the button changes. */
  box.prepend(flight);
  const fly = readMotionDurationMs(box, "normal");
  const fadeAt = fly * 0.6;
  const fade = readExitDurationMs(box);
  const x = getComputedStyle(box).direction === "rtl" ? -1 : 1;
  copy
    .querySelector(".send-glyph")
    ?.animate(
      [
        { translate: "0 0", easing: readMotionEasing(box, "interactive") },
        { translate: `${x * -18}% 0`, offset: 0.2, easing: readMotionEasing(box, "leave") },
        { translate: `${x * 220}% 0` },
      ],
      { duration: fly, fill: "forwards" },
    );
  const leave = flight.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: fade,
    delay: fadeAt,
    fill: "forwards",
  });
  bindAnimationFinish(leave, fadeAt + fade, () => flight.remove());
}

/** Send and Stop trade places without a flight: the new icon grows in. */
export function growGlyph(box: HTMLElement | null): void {
  const glyph = box?.querySelector<HTMLElement>('[part="send"] vu-icon');
  if (!glyph || box!.querySelector(FLIGHT)) return;
  playMoment(
    glyph,
    [
      { transform: "scale(0.7)", opacity: 0, easing: readMotionEasing(glyph, "interactive") },
      { transform: "none", opacity: 1 },
    ],
    { durationMs: readMotionDurationMs(glyph, "normal") },
  );
}
