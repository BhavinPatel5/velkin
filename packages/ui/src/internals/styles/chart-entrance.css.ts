import { css, unsafeCSS, type CSSResult } from "lit";

/**
 * `grow`: bars from the baseline. `draw`: lines from one side. `sweep`: slices clockwise.
 * `pop`: dots and tiles from their middle. `fade`: labels, without movement.
 */
export type ChartEntrance = "grow" | "draw" | "sweep" | "pop" | "fade";

export interface ChartEntranceOptions {
  /** Side it starts from (`grow`: default `bottom`, `draw`: default `left`). */
  from?: "bottom" | "top" | "left" | "right";
  /** `grow`: a point of the plot instead (a custom property), so a stack grows from its baseline. */
  origin?: string;
  /** Waits this long, e.g. for labels that follow their bars. A wave sets its own. */
  delay?: string;
}

const AMOUNT = "var(--vu-motion-amount, 0)";

/** Corners of the box clockwise from 12 o'clock: the path the sweeping edge follows. */
const EDGE = [
  [50, 0],
  [100, 0],
  [100, 100],
  [0, 100],
  [0, 0],
  [50, 0],
] as const;
/** When the edge reaches each corner, so the angle turns at a steady speed. */
const EDGE_AT = [0, 12.5, 37.5, 62.5, 87.5, 100] as const;

/** One polygon per corner; every point waits at the edge. Amount 0 keeps the whole box shown. */
function sweepFrames(): string {
  return EDGE_AT.map((at, step) => {
    const points = EDGE.map(([x, y], i) => {
      const [ex, ey] = EDGE[Math.min(i, step)]!;
      return `calc(${x}% + ${AMOUNT} * ${ex - x}%) calc(${y}% + ${AMOUNT} * ${ey - y}%)`;
    });
    return `${at}% { clip-path: polygon(50% 50%, ${points.join(", ")}); }`;
  }).join("\n");
}

const DRAW_INSET = {
  left: `0 calc(${AMOUNT} * 100%) 0 0`,
  right: `0 0 0 calc(${AMOUNT} * 100%)`,
  top: `0 0 calc(${AMOUNT} * 100%) 0`,
  bottom: `calc(${AMOUNT} * 100%) 0 0 0`,
} as const;

/**
 * One-time entrance for chart marks. It always fades; the movement plays in expressive themes only.
 * Scope `marks` to `[data-entering]` (`="wave"` or `="whole"`) from `ChartEnterController`.
 * `marks` is a static selector; `name` keeps the keyframes unique in the component.
 */
export function chartEntrance(
  name: string,
  marks: string,
  kind: ChartEntrance,
  options: ChartEntranceOptions = {},
): CSSResult {
  const m = unsafeCSS(marks);
  const move = unsafeCSS(`${name}-move`);
  const fade = unsafeCSS(`${name}-fade`);
  const side = options.from ?? (kind === "grow" ? "bottom" : "left");
  const axis = side === "left" || side === "right" ? "scaleX" : "scaleY";
  const frames =
    kind === "grow"
      ? `from { transform: ${axis}(calc(1 - ${AMOUNT})); }`
      : kind === "pop"
        ? `from { transform: scale(calc(1 - ${AMOUNT} * 0.6)); }`
        : kind === "draw"
          ? `from { clip-path: inset(${DRAW_INSET[side]}); } to { clip-path: inset(0 0 0 0); }`
          : kind === "sweep"
            ? sweepFrames()
            : "";
  const ease =
    kind === "sweep"
      ? "var(--vu-ease-linear)"
      : kind === "pop"
        ? "var(--vu-ease-pop)"
        : "var(--vu-ease-snap)";
  /* A fade leaves `transform-origin` alone: it would throw rotated labels out of place. */
  const place = `transform-box: ${options.origin ? "view-box" : "fill-box"};
      transform-origin: ${options.origin ?? (kind === "pop" ? "center" : side)};`;
  return css`
    ${m} {
      ${unsafeCSS(kind === "fade" ? "" : place)}
      animation:
        ${fade} var(--vu-duration-enter) var(--vu-ease-out-cubic) backwards,
        ${move} var(--vu-duration-moment) ${unsafeCSS(ease)} backwards;
      animation-delay: ${unsafeCSS(options.delay ?? "0s")};
    }
    @keyframes ${fade} {
      from {
        opacity: 0;
      }
    }
    @keyframes ${move} {
      ${unsafeCSS(frames)}
    }
    @media (prefers-reduced-motion: reduce) {
      ${m} {
        animation: none;
      }
    }
  `;
}
