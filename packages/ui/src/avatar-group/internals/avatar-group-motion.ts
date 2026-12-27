import { readMotionDurationMs, readMotionEasing } from "../../internals/utils/motion.js";
import { waveDelays } from "../../internals/utils/stagger.js";

const SPRING_ID = "vu-avatar-spring";
/** Room between two open discs: the width of the ring that cuts them out of each other (px). */
const GAP = 2;

/**
 * Opens an overlapping row inside the width it already has: every disc gets a little smaller and
 * moves next to its neighbour. `translate` and `scale` only, so nothing around the group moves.
 */
export function fanOpen(items: readonly HTMLElement[]): void {
  const boxes = items.map((el) => ({ at: el.offsetLeft, width: el.offsetWidth }));
  const start = Math.min(...boxes.map((b) => b.at));
  const room = Math.max(...boxes.map((b) => b.at + b.width)) - start;
  const needed = boxes.reduce((sum, b) => sum + b.width, 0);
  const scale = (room - GAP * (items.length - 1)) / needed;
  if (items.length < 2 || !(scale > 0 && scale < 1)) return fanClose(items);
  /* From left to right, whichever way the row runs. */
  const order = boxes.map((_, i) => i).sort((a, b) => boxes[a]!.at - boxes[b]!.at);
  let edge = start;
  for (const i of order) {
    const { at, width } = boxes[i]!;
    const middle = edge + (width * scale) / 2;
    items[i]!.style.translate = `${(middle - at - width / 2).toFixed(2)}px`;
    items[i]!.style.scale = scale.toFixed(4);
    edge += width * scale + GAP;
  }
}

/** Puts the row back. */
export function fanClose(items: Iterable<HTMLElement>): void {
  for (const el of items) {
    el.style.translate = "";
    el.style.scale = "";
  }
}

function moveFrom(el: HTMLElement, from: DOMRect, frame: Keyframe, delay: number): void {
  if (typeof el.animate !== "function") return;
  for (const a of el.getAnimations?.() ?? []) if (a.id === SPRING_ID) a.cancel();
  const to = el.getBoundingClientRect();
  const x = from.left + from.width / 2 - (to.left + to.width / 2);
  el.animate([{ ...frame, transform: `translateX(${x}px) ${frame["transform"] ?? ""}` }, {}], {
    id: SPRING_ID,
    duration: readMotionDurationMs(el, "slow"),
    delay,
    fill: "backwards",
    easing: readMotionEasing(el, "pop"),
  });
}

/** People who were behind the `+N` tile spring out of the place where it was; the tile glides on. */
export function springOut(people: HTMLElement[], tile: HTMLElement | null, from: DOMRect): void {
  const delays = waveDelays(people.length, "start", {
    durationMs: readMotionDurationMs(people[0], "slow"),
  });
  people.forEach((el, i) =>
    moveFrom(el, from, { transform: "scale(0.6)", opacity: 0 }, delays[i] ?? 0),
  );
  if (tile) moveFrom(tile, from, {}, 0);
}
