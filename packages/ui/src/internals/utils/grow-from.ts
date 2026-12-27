/** Smallest start size: a far smaller one only flickers. */
const MIN_SCALE = 0.2;

/** Puts `surface` over the middle of `trigger` at about its size; null when that cannot be seen. */
function overTrigger(surface: HTMLElement, trigger: HTMLElement): Keyframe | null {
  const from = trigger.getBoundingClientRect();
  /* Layout size and place, so a running animation does not count. */
  const { offsetWidth: width, offsetHeight: height, offsetLeft: left, offsetTop: top } = surface;
  if (!trigger.isConnected || !from.width || !from.height || !width || !height) return null;
  if (trigger.checkVisibility && !trigger.checkVisibility({ visibilityProperty: true }))
    return null;
  const x = from.left + from.width / 2;
  const y = from.top + from.height / 2;
  if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) return null;
  const scale = Math.max(from.width / width, from.height / height);
  if (scale >= 1) return null;
  return {
    translate: `${x - left - width / 2}px ${y - top - height / 2}px`,
    scale: String(Math.max(MIN_SCALE, scale)),
    opacity: 0,
  };
}

/**
 * Frames that grow a fixed `surface` out of `trigger`, or send it back there. A running animation
 * is taken over from its live look: call this before you cancel it. Null when `trigger` is missing,
 * off the screen or larger than the surface; play the usual motion then.
 *
 * The surface lets clicks through while it covers the trigger, so a second click reaches it.
 */
export function growFrames(
  surface: HTMLElement,
  trigger: HTMLElement | null | undefined,
  phase: "open" | "close",
): Keyframe[] | null {
  const small = trigger ? overTrigger(surface, trigger) : null;
  if (!small) return null;
  const base = { transformOrigin: "50% 50%", pointerEvents: "none" };
  const rest = { ...base, translate: "0px 0px", scale: "1", opacity: 1 };
  const moving = surface.getAnimations?.().some((a) => a.playState === "running");
  const style = moving ? getComputedStyle(surface) : null;
  const live = style && {
    ...base,
    translate: style.translate,
    scale: style.scale,
    opacity: style.opacity,
  };
  if (phase === "close") return [live ?? rest, { ...base, ...small }];
  return [
    live ?? { ...base, ...small },
    { opacity: 1, offset: 0.4 },
    { pointerEvents: "none", offset: 0.8 },
    { ...rest, pointerEvents: "auto" },
  ];
}
