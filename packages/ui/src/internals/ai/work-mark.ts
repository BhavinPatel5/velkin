import {
  css,
  html,
  nothing,
  type ReactiveController,
  type ReactiveControllerHost,
  type TemplateResult,
} from "lit";
import {
  drawMark,
  drawnMarkStyles,
  renderDrawnMark,
  type DrawnMarkKind,
} from "../styles/drawn-mark.css.js";
import {
  isExpressiveMotion,
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../utils/motion.js";
import { stepMarkStyles, type VuStepMark } from "./step-mark.js";

const SETTLE_ID = "vu-work-mark";
const ARC = "::after";
const DELAY = "--work-mark-delay";
const ANGLE = "--work-mark-angle";

const DRAWN: Partial<Record<VuStepMark, DrawnMarkKind>> = {
  complete: "check",
  error: "cross",
  skipped: "dash",
};

/** `renderStepMark` with a tick, cross or dash that can draw itself; see {@link settleWorkMark}. */
export function renderWorkMark(mark: VuStepMark): TemplateResult {
  const kind = DRAWN[mark];
  return html`<span class="mark" data-mark=${mark} aria-hidden="true"
    >${kind ? renderDrawnMark(kind, true) : nothing}</span
  >`;
}

/** Where the running arc is in its turn (degrees). Read it before the mark changes. */
export function workMarkAngle(mark: Element | null | undefined): number {
  for (const a of mark?.getAnimations?.({ subtree: true }) ?? []) {
    if ((a as CSSAnimation).animationName !== "vu-spin") continue;
    return Number(a.effect?.getComputedTiming().progress ?? 0) * 360;
  }
  return 0;
}

/**
 * Plays the change of a mark that is already on screen; call it after the new one is rendered. Work
 * that ends closes its ring and then draws the tick or cross (expressive themes); calm ones only
 * draw the tick. `angle` comes from {@link workMarkAngle}.
 */
export function settleWorkMark(
  mark: HTMLElement | null | undefined,
  from: VuStepMark,
  angle = 0,
): void {
  if (!mark) return;
  for (const a of mark.getAnimations?.({ subtree: true }) ?? []) if (a.id === SETTLE_ID) a.cancel();
  mark.style.removeProperty(DELAY);
  mark.style.removeProperty(ANGLE);
  const to = mark.dataset["mark"] as VuStepMark;
  if (typeof mark.animate !== "function" || prefersReducedMotion()) return;

  if (to === "requires-action") {
    mark.animate([{ scale: 0 }, { scale: 1 }], {
      id: SETTLE_ID,
      pseudoElement: "::before",
      duration: readMotionDurationMs(mark, "normal"),
      easing: readMotionEasing(mark, "pop"),
    });
    return;
  }
  if (to !== "complete" && to !== "error") return;
  if (!isExpressiveMotion(mark)) {
    if (to === "complete") drawMark(mark);
    return;
  }
  if (from === "active") closeRing(mark, to, angle);
  drawMark(mark);
}

/** The arc grows clockwise into a full ring from where it was, then the disc fills in under the drawn mark. */
function closeRing(mark: HTMLElement, to: "complete" | "error", angle: number): void {
  const close = readMotionDurationMs(mark, "normal");
  const fill = readMotionDurationMs(mark, "fast");
  const duration = close + fill;
  const closed = close / duration;
  const start = "var(--vu-color-accent)";
  const end = to === "error" ? "var(--vu-color-danger)" : start;
  /* The faint track of the running ring stays under the part that is still open. */
  const track = "color-mix(in oklab, var(--vu-color-accent) 22%, transparent)";
  /* Border sides in the order in which the ring passes them. */
  const sides = (color: string, n: number) =>
    ["Top", "Right", "Bottom", "Left"].map((side, i) => [
      `border${side}Color`,
      i < n ? color : track,
    ]);
  const ring = (color: string, n: number, offset?: number): Keyframe => ({
    ...Object.fromEntries(sides(color, n)),
    ...(offset === undefined ? {} : { offset }),
  });
  /* The angle is set, not animated: Chrome can paint a turning ring of its own as a solid square. */
  mark.style.setProperty(ANGLE, `${angle}deg`);
  mark.animate(
    [
      ring(start, 1),
      ring(start, 2, closed * 0.4),
      ring(end, 3, closed * 0.7),
      ring(end, 4, closed),
      ring(end, 4),
    ],
    { id: SETTLE_ID, pseudoElement: ARC, duration },
  );
  const empty = { backgroundColor: "transparent" };
  mark.animate([empty, { ...empty, offset: closed }, {}], { id: SETTLE_ID, duration });
  mark.style.setProperty(DELAY, `${close}ms`);
}

/** The status mark of a host that shows one: renders it and plays its changes. */
export class WorkMark implements ReactiveController {
  private _shown: VuStepMark | null = null;
  private _from: VuStepMark | null = null;
  private _angle = 0;

  constructor(private readonly host: ReactiveControllerHost & HTMLElement) {
    host.addController(this);
  }

  private get _el(): HTMLElement | null | undefined {
    return this.host.shadowRoot?.querySelector<HTMLElement>(".mark");
  }

  render(mark: VuStepMark): TemplateResult {
    if (this._shown !== null && this._shown !== mark) {
      this._from = this._shown;
      this._angle = this._from === "active" ? workMarkAngle(this._el) : 0;
    }
    this._shown = mark;
    return renderWorkMark(mark);
  }

  hostUpdated(): void {
    const from = this._from;
    this._from = null;
    if (from !== null) settleWorkMark(this._el, from, this._angle);
  }
}

/** Use in place of `stepMarkStyles`. */
export const workMarkStyles = css`
  ${stepMarkStyles}
  ${drawnMarkStyles}

  .mark .drawn-mark {
    font-size: calc(var(--step-mark-size) * 0.78);
    stroke-width: 3.25;
  }

  .mark .drawn-mark[data-drawn] path {
    transition-delay: var(--work-mark-delay, var(--vu-duration-instant));
  }

  .mark .drawn-mark[data-drawn] path + path {
    transition-delay: calc(
      var(--work-mark-delay, var(--vu-duration-instant)) + var(--vu-duration-fast)
    );
  }

  /* The closing ring; seen only while it plays. */
  .mark::after {
    content: "";
    position: absolute;
    inset: 0;
    box-sizing: border-box;
    border: 1.5px solid transparent;
    border-radius: inherit;
    rotate: var(--work-mark-angle, 0deg);
    pointer-events: none;
  }
`;
