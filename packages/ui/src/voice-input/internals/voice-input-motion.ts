import {
  bindAnimationFinish,
  isExpressiveMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";

const ID = "vu-voice-stretch";

/** The button or the bar as it looks right now, also in the middle of a stretch. */
interface VoiceShape {
  isBar: boolean;
  rect: DOMRect;
  clip: string | null;
}

/** `box` clipped to the round shape of `inner`. */
function clipTo(box: DOMRect, inner: DOMRect): string {
  const sides = [
    inner.top - box.top,
    box.right - inner.right,
    box.bottom - inner.bottom,
    inner.left - box.left,
  ].map((side) => `${Math.max(0, side)}px`);
  return `inset(${sides.join(" ")} round ${box.height / 2}px)`;
}

function shapeOf(root: ParentNode): VoiceShape | null {
  const el = root.querySelector<HTMLElement>(".ghost") ?? root.querySelector('[part="base"]');
  if (!el) return null;
  const { clipPath } = getComputedStyle(el);
  return {
    isBar: !el.matches(".mic"),
    rect: el.getBoundingClientRect(),
    clip: clipPath?.startsWith("inset") ? clipPath : null,
  };
}

/** An empty bar shrinks back into the button, which already works underneath. */
function shrink(host: HTMLElement, wrap: HTMLElement, mic: HTMLElement, before: VoiceShape): void {
  const { rect, clip } = before;
  const origin = wrap.getBoundingClientRect();
  const ghost = wrap.ownerDocument.createElement("span");
  ghost.className = "ghost";
  ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, {
    left: `${rect.left - origin.left}px`,
    top: `${rect.top - origin.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
  });
  /* Inside the button's wrapper: it goes away with it when recording starts again. */
  wrap.prepend(ghost);
  const duration = readMotionDurationMs(host, "normal");
  const shrinking = ghost.animate(
    [
      { clipPath: clip ?? clipTo(rect, rect), opacity: 1 },
      { opacity: 1, offset: 0.7 },
      { clipPath: clipTo(rect, mic.getBoundingClientRect()), opacity: 0 },
    ],
    { duration, easing: readMotionEasing(host, "interactive"), fill: "forwards" },
  );
  bindAnimationFinish(shrinking, duration, () => ghost.remove());
}

/**
 * The button stretches into the recording bar and back. Call it before the change and the returned
 * function after it. The layout and the controls are final at once: only the paint is clipped.
 */
export function captureVoiceShape(host: HTMLElement): () => void {
  const root = host.shadowRoot;
  const before = root && isExpressiveMotion(host) ? shapeOf(root) : null;
  if (!before || !before.rect.width) return () => {};
  return () => {
    const base = root!.querySelector<HTMLElement>('[part="base"]');
    if (typeof base?.animate !== "function") return;
    if (base.matches(".mic")) {
      if (before.isBar) shrink(host, base.parentElement!, base, before);
      return;
    }
    /* From one bar to the next: only a stretch that is still running goes on. */
    if (before.isBar && !before.clip) return;
    const rect = base.getBoundingClientRect();
    base.animate(
      [{ clipPath: before.clip ?? clipTo(rect, before.rect) }, { clipPath: clipTo(rect, rect) }],
      {
        id: ID,
        duration: readMotionDurationMs(host, "slow"),
        easing: readMotionEasing(host, "enter"),
      },
    );
  };
}
