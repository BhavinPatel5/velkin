import {
  bindAnimationFinish,
  isExpressiveMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "./motion.js";

export interface SparkBurstOptions {
  /** Wait before the burst (ms). */
  delayMs?: number;
  /** Any CSS colour. Default `currentColor` of the host element. */
  color?: string;
  /** Dots around the ring; an even number, so near and far ones alternate. Default 8. */
  count?: 6 | 8;
}

const BURST_ATTR = "data-spark-burst";
const RING_SCALE = 1.9;
/** Dots fly this far from the centre, in host widths; every second one stays closer. */
const REACH = [1, 0.74] as const;

function layer(doc: Document, css: Partial<CSSStyleDeclaration>): HTMLElement {
  const el = doc.createElement("span");
  Object.assign(el.style, { position: "absolute", pointerEvents: "none", ...css });
  return el;
}

/** Removes a burst that is still playing in `host`. */
export function clearSparkBurst(host: Element): void {
  for (const el of host.querySelectorAll(`:scope > [${BURST_ATTR}]`)) el.remove();
}

/**
 * One ring and a few dots around `host` (a positioned element that does not move itself), gone
 * within one moment. The nodes exist only while it plays. Expressive themes only; a repeat replaces the burst before it.
 */
export function sparkBurst(host: HTMLElement, options: SparkBurstOptions = {}): void {
  clearSparkBurst(host);
  if (typeof host.animate !== "function" || !isExpressiveMotion(host)) return;
  const size = host.offsetWidth;
  if (size === 0) return;

  const doc = host.ownerDocument;
  const color = options.color ?? "currentColor";
  const count = options.count ?? 8;
  const duration = readMotionDurationMs(host, "moment");
  const delay = options.delayMs ?? 0;
  const timing = { duration, delay, fill: "both" } as const;
  /* On the first keyframe, so it shapes the travel while the fades keep even time. */
  const easing = readMotionEasing(host, "interactive");

  /* Square, so the ring stays round on a host that is not. */
  const root = layer(doc, {
    width: `${size}px`,
    height: `${size}px`,
    top: `calc(50% - ${size / 2}px)`,
    left: `calc(50% - ${size / 2}px)`,
    color,
  });
  root.setAttribute(BURST_ATTR, "");
  root.setAttribute("aria-hidden", "true");
  const ring = layer(doc, {
    inset: "0",
    boxSizing: "border-box",
    border: `${Math.max(1, size * 0.05)}px solid currentColor`,
    borderRadius: "50%",
  });
  const dot = Math.max(3, Math.round(size * 0.16));
  const dots = Array.from({ length: count }, () =>
    layer(doc, {
      width: `${dot}px`,
      height: `${dot}px`,
      top: `calc(50% - ${dot / 2}px)`,
      left: `calc(50% - ${dot / 2}px)`,
      background: "currentColor",
      borderRadius: "50%",
    }),
  );
  root.append(ring, ...dots);
  host.append(root);

  const played = ring.animate(
    [
      { opacity: 0, transform: "scale(0.3)", easing },
      { opacity: 0.5, offset: 0.2 },
      { opacity: 0, transform: `scale(${RING_SCALE})` },
    ],
    timing,
  );
  dots.forEach((el, i) => {
    const angle = (i / count) * 2 * Math.PI - Math.PI / 2;
    const reach = size * REACH[i % 2 === 0 ? 0 : 1];
    const x = Math.cos(angle) * reach;
    const y = Math.sin(angle) * reach;
    el.animate(
      [
        {
          opacity: 0,
          transform: `translate(${x * 0.35}px, ${y * 0.35}px) scale(0.4)`,
          easing,
        },
        { opacity: 1, offset: 0.25 },
        { opacity: 1, offset: 0.55 },
        { opacity: 0, transform: `translate(${x}px, ${y}px) scale(0.5)` },
      ],
      timing,
    );
  });
  bindAnimationFinish(played, duration + delay, () => root.remove());
}
