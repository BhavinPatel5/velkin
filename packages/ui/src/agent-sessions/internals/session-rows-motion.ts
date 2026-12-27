import { SESSION_MARK } from "../../internals/ai/session-mark.js";
import { settleWorkMark, workMarkAngle } from "../../internals/ai/work-mark.js";
import {
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";
import type { VuAgentSession } from "../agent-sessions.types.js";

const GLIDE_ID = "vu-session-glide";
/** Longer lists change at once. */
const MAX_ROWS = 50;
/** A row that comes from further away starts here and fades in, so it crosses no other text. */
const MAX_TRAVEL_ROWS = 1.5;

const rowsById = (host: HTMLElement) =>
  new Map(
    [...(host.shadowRoot?.querySelectorAll<HTMLElement>('[part="session"]') ?? [])].map((row) => [
      row.dataset["id"]!,
      row,
    ]),
  );

/**
 * Call before the list renders `after`, and the returned function once it has: rows glide to their
 * new places, a new one fades in and marks change where they are.
 */
export function captureSessionRows(
  host: HTMLElement,
  before: readonly VuAgentSession[],
  after: readonly VuAgentSession[],
): (() => void) | null {
  if (!before.length || !after.length || after.length > MAX_ROWS || prefersReducedMotion()) {
    return null;
  }
  const rows = rowsById(host);
  const was = new Map(before.map((s) => [s.id, s.status]));
  const marks = after.flatMap(({ id, status }) => {
    const old = was.get(id);
    if (!old || SESSION_MARK[old] === SESSION_MARK[status]) return [];
    const angle = workMarkAngle(rows.get(id)?.querySelector(".mark"));
    return [{ id, from: SESSION_MARK[old], angle }];
  });
  const moved =
    before.length !== after.length || before.some((session, i) => session.id !== after[i]!.id);
  /* Another set of sessions (a search, another project) is new content, not a new order. */
  const glide = moved && after.some(({ id }) => was.has(id));
  if (!marks.length && !glide) return null;
  const tops = new Map<string, number>();
  if (glide) for (const [id, row] of rows) tops.set(id, row.getBoundingClientRect().top);

  return () => {
    const now = rowsById(host);
    for (const { id, from, angle } of marks) {
      settleWorkMark(now.get(id)?.querySelector<HTMLElement>(".mark"), from, angle);
    }
    if (glide) glideRows(host, now, tops);
  };
}

function glideRows(host: HTMLElement, rows: Map<string, HTMLElement>, tops: Map<string, number>) {
  const timing = {
    id: GLIDE_ID,
    duration: readMotionDurationMs(host, "normal"),
    easing: readMotionEasing(host, "interactive"),
  };
  const all = [...rows.values()].filter((row) => typeof row.animate === "function");
  /* A row that is still on its way was measured there, so it carries on from that place. */
  for (const row of all) {
    for (const a of row.getAnimations?.() ?? []) if (a.id === GLIDE_ID) a.cancel();
  }
  const boxes = new Map(all.map((row) => [row, row.getBoundingClientRect()]));
  for (const [row, box] of boxes) {
    const from = tops.get(row.dataset["id"]!);
    if (from === undefined) {
      row.animate([{ opacity: 0 }, {}], timing);
      continue;
    }
    const way = from - box.top;
    if (Math.abs(way) < 0.5) continue;
    const most = box.height * MAX_TRAVEL_ROWS;
    const start = Math.max(-most, Math.min(most, way));
    const frame: Keyframe = { translate: `0 ${start}px` };
    if (start !== way) frame.opacity = 0;
    row.animate([frame, {}], timing);
  }
}
