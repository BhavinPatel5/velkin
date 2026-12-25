type FullscreenCapableElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void>;
};

type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void>;
  webkitFullscreenEnabled?: boolean;
};

/** Mobile WebKit: `<video>`-only native fullscreen (no Element fullscreen on phones). */
export type WebkitVideoElement = HTMLVideoElement & {
  webkitEnterFullscreen?: () => void;
  webkitExitFullscreen?: () => void;
  webkitDisplayingFullscreen?: boolean;
};

/**
 * How the player can go fullscreen:
 * - `element` — Fullscreen API on the host (standard or WebKit-prefixed), and allowed here
 *   (`document.fullscreenEnabled` is false inside an iframe without `allow="fullscreen"`).
 * - `video` — only the WebKit `<video>.webkitEnterFullscreen()` native player.
 * - `none` — no fullscreen; the toggle is hidden.
 */
export type VideoFullscreenMode = "element" | "video" | "none";

/** Detects the available fullscreen mechanism for `vu-video`. */
export function detectVideoFullscreenMode(): VideoFullscreenMode {
  if (typeof document === "undefined" || typeof HTMLElement === "undefined") return "none";
  const doc = document as FullscreenDocument;
  const proto = HTMLElement.prototype as FullscreenCapableElement;
  const hasElementApi =
    typeof proto.requestFullscreen === "function" ||
    typeof proto.webkitRequestFullscreen === "function";
  const enabled = doc.fullscreenEnabled ?? doc.webkitFullscreenEnabled ?? true;
  if (hasElementApi && enabled) return "element";
  if (
    typeof HTMLVideoElement !== "undefined" &&
    typeof (HTMLVideoElement.prototype as WebkitVideoElement).webkitEnterFullscreen === "function"
  ) {
    return "video";
  }
  return "none";
}

/** The fullscreen element as seen from `root`; `document` only reports the outermost shadow host. */
export function getFullscreenElement(root: Node = document): Element | null {
  const scope = root as Partial<FullscreenDocument>;
  return scope.fullscreenElement ?? scope.webkitFullscreenElement ?? null;
}

/** Fallback for engines whose shadow roots have no `fullscreenElement`. */
function matchesFullscreen(el: Element): boolean {
  return [":fullscreen", ":-webkit-full-screen"].some((selector) => {
    try {
      return el.matches(selector);
    } catch {
      return false;
    }
  });
}

/** True when `candidate` (or its shadow subtree) owns the active fullscreen element. */
export function isElementFullscreen(
  candidate: Element,
  fsEl: Element | null = getFullscreenElement(candidate.getRootNode()),
): boolean {
  if (!fsEl) return matchesFullscreen(candidate);
  if (fsEl === candidate) return true;

  const shadow = candidate.shadowRoot;
  if (shadow?.contains(fsEl)) return true;

  return candidate.contains(fsEl);
}

/** Enters fullscreen on `el` (standard + WebKit). */
export async function requestElementFullscreen(el: FullscreenCapableElement): Promise<void> {
  if (typeof el.requestFullscreen === "function") {
    await el.requestFullscreen();
    return;
  }
  if (typeof el.webkitRequestFullscreen === "function") {
    await el.webkitRequestFullscreen();
  }
}

/** Exits browser fullscreen (standard + WebKit). */
export async function exitDocumentFullscreen(): Promise<void> {
  const doc = document as FullscreenDocument;
  if (doc.fullscreenElement && typeof doc.exitFullscreen === "function") {
    await doc.exitFullscreen();
    return;
  }
  if (doc.webkitFullscreenElement && typeof doc.webkitExitFullscreen === "function") {
    await doc.webkitExitFullscreen();
  }
}

/** Document event names for fullscreen transitions. */
export const FULLSCREEN_CHANGE_EVENTS = ["fullscreenchange", "webkitfullscreenchange"] as const;
