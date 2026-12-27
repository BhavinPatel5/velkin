import {
  isExpressiveMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";
import { waveDelays } from "../../internals/utils/stagger.js";

const ID = "vu-context-meter";

function grow(el: Element, host: HTMLElement, from: Keyframe, delay = 0): void {
  if (typeof el.animate !== "function") return;
  for (const a of el.getAnimations?.() ?? []) if (a.id === ID) a.cancel();
  el.animate([from, {}], {
    id: ID,
    duration: readMotionDurationMs(host, "moment"),
    delay,
    fill: "backwards",
    easing: readMotionEasing(host, "interactive"),
  });
}

/** Fills the ring from empty, as `vu-meter` fills its track. Expressive themes only. */
export function playMeterRing(host: HTMLElement): void {
  const ring = host.shadowRoot?.querySelector(".value");
  if (ring && isExpressiveMotion(host)) grow(ring, host, { strokeDashoffset: "100" });
}

/** Grows the bars of the breakdown one after the other. Expressive themes only. */
export function playMeterParts(host: HTMLElement): void {
  if (!isExpressiveMotion(host)) return;
  const bars = [...(host.shadowRoot?.querySelectorAll(".bar > span") ?? [])];
  const from = getComputedStyle(host).direction === "rtl" ? "100% 0" : "-100% 0";
  const stepMs = readMotionDurationMs(host, "step");
  const delays = waveDelays(bars.length, "start", { stepMs });
  bars.forEach((bar, i) => grow(bar, host, { translate: from }, delays[i]));
}
