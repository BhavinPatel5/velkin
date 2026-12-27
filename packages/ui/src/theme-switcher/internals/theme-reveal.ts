import {
  isExpressiveMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";

/* The page is one picture, whatever view-transition names it uses. */
const PICTURE_CSS = ":root { view-transition-name: root !important; }";
/*
 * Only the old page is a picture, with a growing hole in it. The new page below is the real one, so
 * it takes clicks at once: a page that is itself in the transition does not.
 */
const REVEAL_CSS = `
  * { view-transition-name: none !important; }
  ::view-transition { pointer-events: none; }
  ::view-transition-group(root),
  ::view-transition-image-pair(root),
  ::view-transition-old(root) { animation: none; opacity: 1; mix-blend-mode: normal; }
`;

/** Everything but a circle. Both shapes have the same commands, so one can turn into the other. */
function hole(x: number, y: number, r: number): string {
  const arcs = `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  return `path(evenodd, "M-9999 -9999H29999V29999H-9999Z ${arcs}")`;
}

let running = false;
/** Applies a change that still waits for the browser to take its picture of the old page. */
let applyWaiting: (() => void) | null = null;

function canReveal(scope: Element): boolean {
  const doc = document as Document & { activeViewTransition?: unknown };
  return (
    !running &&
    typeof doc.startViewTransition === "function" &&
    "adoptedStyleSheets" in doc &&
    /* Someone else's transition would be cut off. */
    !doc.activeViewTransition &&
    isExpressiveMotion(scope)
  );
}

/**
 * Runs `apply`, which changes the page's colours, and shows the result in a circle that grows out of
 * `origin`. Without an origin, in calm themes, under reduced motion and in older browsers it just
 * runs `apply`. So does a press while a circle still grows: the page inside it is the real one.
 */
export function revealTheme(
  scope: Element,
  origin: Element | null,
  apply: () => void,
  settled: () => Promise<unknown>,
): void {
  applyWaiting?.();
  if (!origin || !canReveal(scope)) {
    apply();
    return;
  }
  const box = origin.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const timing = {
    duration: readMotionDurationMs(scope, "moment"),
    easing: readMotionEasing(scope, "exit"),
  };
  const applyOnce = (): void => {
    if (applyWaiting !== applyOnce) return;
    applyWaiting = null;
    apply();
  };
  applyWaiting = applyOnce;
  running = true;
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(REVEAL_CSS + PICTURE_CSS);
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
  const end = (): void => {
    running = false;
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter((s) => s !== sheet);
  };
  const transition = document.startViewTransition(async () => {
    applyOnce();
    await settled();
    sheet.replaceSync(REVEAL_CSS);
  });
  transition.ready.then(
    () => {
      document.documentElement.animate(
        /* Not from 0: Chrome cannot grow an arc without a size. */
        [{ clipPath: hole(x, y, 1) }, { clipPath: hole(x, y, radius) }],
        { ...timing, pseudoElement: "::view-transition-old(root)" },
      );
    },
    /* Skipped by the browser, e.g. in a hidden tab: the change itself has been made. */
    () => {},
  );
  transition.finished.then(end, end);
}
