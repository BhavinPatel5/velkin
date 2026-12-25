import {
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
  type MotionDurationToken,
  type MotionEasingRole,
} from "./motion.js";

export type FlipLayoutOptions = {
  /** Element used to resolve theme motion tokens. */
  scope?: Element | null;
  /** Duration token. Default: `"normal"`. */
  duration?: MotionDurationToken;
  /** Easing role. Default: `"enter"` (`--vu-ease-out-fluid`). */
  easing?: MotionEasingRole;
};

const FLIP_ANIMATION_ID = "vu-flip-layout";

function connectedHtmlElements(elements: Iterable<Element>): HTMLElement[] {
  return [...elements].filter(
    (el): el is HTMLElement => el instanceof HTMLElement && el.isConnected,
  );
}

function measure(list: Iterable<HTMLElement>): Map<HTMLElement, DOMRect> {
  const rects = new Map<HTMLElement, DOMRect>();
  for (const el of list) rects.set(el, el.getBoundingClientRect());
  return rects;
}

/**
 * Plays the FLIP invert for elements measured in `first` (keyed by identity). Elements without a
 * first rect (newly inserted) are skipped; they own their enter animation. Transform only.
 */
type FlipTiming = { duration: number; easing: string };

/** Reads theme timing before the mutation (a removed scope would no longer resolve tokens). */
function resolveTiming(options: FlipLayoutOptions): FlipTiming {
  return {
    duration: readMotionDurationMs(options.scope, options.duration ?? "normal"),
    easing: readMotionEasing(options.scope, options.easing ?? "enter"),
  };
}

function playFlip(
  first: Map<HTMLElement, DOMRect>,
  after: Iterable<HTMLElement>,
  { duration, easing }: FlipTiming,
): void {
  if (duration <= 0) return;

  for (const el of after) {
    if (!el.isConnected || typeof el.animate !== "function") continue;
    const from = first.get(el);
    if (!from) continue;
    // Cancel an in-flight FLIP before measuring the target, so rapid changes (dragover,
    // repeated dismissals) continue from the visual position instead of jumping.
    el.getAnimations?.().forEach((a) => {
      if (a.id === FLIP_ANIMATION_ID) a.cancel();
    });
    const to = el.getBoundingClientRect();
    const dx = from.left - to.left;
    const dy = from.top - to.top;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
    const anim = el.animate(
      [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "translate(0, 0)" }],
      { duration, easing },
    );
    anim.id = FLIP_ANIMATION_ID;
  }
}

/**
 * FLIP-animates layout shifts: measure → mutate → play invert on `transform`.
 * Skips when reduced motion is preferred.
 */
export function flipLayout(
  elements: Iterable<Element>,
  mutate: () => void,
  options: FlipLayoutOptions = {},
): void {
  if (prefersReducedMotion()) {
    mutate();
    return;
  }
  const list = connectedHtmlElements(elements);
  const first = measure(list);
  const timing = resolveTiming(options);
  mutate();
  playFlip(first, list, timing);
}

/**
 * FLIP for lists that re-render asynchronously (Lit `repeat`, toast stacks): measures
 * `getElements()` before, awaits `mutate()` (e.g. `host.updateComplete`), then animates every
 * element that existed before and moved. Inserted items are skipped (they run their own enter);
 * removed items are gone, so their siblings glide into the gap.
 *
 * ```ts
 * await flipChildren(() => this.renderRoot.querySelectorAll("[part=toast]"), async () => {
 *   this.items = next;
 *   await this.updateComplete;
 * }, { scope: this });
 * ```
 */
export async function flipChildren(
  getElements: () => Iterable<Element>,
  mutate: () => unknown,
  options: FlipLayoutOptions = {},
): Promise<void> {
  if (prefersReducedMotion()) {
    await mutate();
    return;
  }
  const first = measure(connectedHtmlElements(getElements()));
  const timing = resolveTiming(options);
  await mutate();
  playFlip(first, connectedHtmlElements(getElements()), timing);
}

/** Options for {@link flipRemove}. */
export type FlipRemoveOptions = FlipLayoutOptions & {
  /** Elements that close the gap. Default: the element's sibling elements. */
  siblings?: Iterable<Element>;
  /** Performs the removal. Default: `element.remove()`. */
  remove?: () => void;
};

/**
 * Removes `element` and FLIP-animates its siblings closing the gap (chip dismissal, list item
 * delete). Run the element's own exit animation first, then call this to remove it. Transform
 * only; reduced motion removes without animating.
 *
 * ```ts
 * exitAnimation.finished.then(() => flipRemove(this, { scope: this }));
 * ```
 */
export function flipRemove(element: Element, options: FlipRemoveOptions = {}): void {
  const parent = element.parentNode as ParentNode | null;
  const siblings =
    options.siblings ?? (parent ? [...parent.children].filter((child) => child !== element) : []);
  const remove = options.remove ?? (() => element.remove());
  flipLayout(siblings, remove, {
    scope: options.scope ?? element,
    duration: options.duration ?? "normal",
    easing: options.easing ?? "interactive",
  });
}
