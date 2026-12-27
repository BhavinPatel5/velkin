import {
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";

/** Draws a mark along its lines, an arrow from its tail to its head; a label fades in. */
export function drawShape(scope: Element, shape: Element): void {
  if (prefersReducedMotion()) return;
  const lines = [shape, ...shape.children].filter(
    (el): el is SVGGeometryElement =>
      typeof (el as SVGGeometryElement).getTotalLength === "function",
  );
  const easing = readMotionEasing(scope, "interactive");
  if (!lines.length) {
    shape.animate?.([{ opacity: 0 }, {}], {
      duration: readMotionDurationMs(scope, "normal"),
      easing,
    });
  }
  const duration = readMotionDurationMs(scope, "slow");
  lines.forEach((line, i) => {
    const length = line.getTotalLength();
    line.animate?.(
      [
        { strokeDasharray: length, strokeDashoffset: length },
        { strokeDasharray: length, strokeDashoffset: 0 },
      ],
      { duration, easing, delay: i * duration * 0.75, fill: "backwards" },
    );
  });
}
