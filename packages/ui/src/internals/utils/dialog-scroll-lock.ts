/**
 * Shared scroll lock so nested/stacked dialogs restore chrome once.
 *
 * Locks are owner-tracked: pass the overlay host (or any stable object) as `owner`.
 * Locking twice with the same owner is idempotent, and unlocking an owner that holds
 * no lock is a no-op — so a never-opened overlay that disconnects cannot release another
 * overlay's lock. Calls without an owner fall back to an anonymous ref-count (legacy).
 */

const _owners = new Set<object>();
let _anonymousCount = 0;
let _savedScrollX = 0;
let _savedScrollY = 0;
let _bodyFixed = false;
let _savedBodyStyles: Record<BodyStyleKey, string> | null = null;

const BODY_STYLE_KEYS = ["position", "top", "left", "right"] as const;
type BodyStyleKey = (typeof BODY_STYLE_KEYS)[number];

function lockCount(): number {
  return _owners.size + _anonymousCount;
}

function applyLock(): void {
  const html = document.documentElement;
  const body = document.body;
  _savedScrollX = window.scrollX || 0;
  _savedScrollY = window.scrollY || 0;
  const widthBefore = html.clientWidth;
  const leftBefore = html.clientLeft;

  html.setAttribute("data-vu-dialog-open", "true");

  /* Keep the app's own inline body styles so unlock restores them instead of clearing. */
  _savedBodyStyles = {
    position: body.style.position,
    top: body.style.top,
    left: body.style.left,
    right: body.style.right,
  };

  /* Mobile WebKit / overflow:hidden gaps: pin body so the viewport stays visually put. */
  body.style.position = "fixed";
  body.style.top = `-${_savedScrollY}px`;
  body.style.left = `${-_savedScrollX}px`;
  body.style.right = `${_savedScrollX}px`;
  _bodyFixed = true;

  /* Measured after hiding the scrollbar: overlay scrollbars and a stable gutter leave no gap. */
  const gap = Math.max(0, html.clientWidth - widthBefore);
  if (gap === 0) return;
  /* `clientLeft` shrinks when the scrollbar sat on the left (right-to-left pages). */
  const gapLeft = Math.min(gap, Math.max(0, leftBefore - html.clientLeft));
  body.style.left = `${gapLeft - _savedScrollX}px`;
  body.style.right = `${gap - gapLeft + _savedScrollX}px`;
}

function releaseLock(): void {
  const html = document.documentElement;
  const body = document.body;
  html.removeAttribute("data-vu-dialog-open");

  if (_bodyFixed) {
    const saved = _savedBodyStyles;
    for (const key of BODY_STYLE_KEYS) {
      body.style[key] = saved?.[key] ?? "";
    }
    _bodyFixed = false;
    _savedBodyStyles = null;
    try {
      /* The app may set smooth scrolling, which would animate the page back from the top. */
      window.scrollTo({ left: _savedScrollX, top: _savedScrollY, behavior: "instant" });
    } catch {
      /* jsdom may define scrollTo but not implement it */
    }
  }

  _savedScrollX = 0;
  _savedScrollY = 0;
}

/**
 * Locks page scroll while at least one overlay is open — without jumping to top.
 * With `owner`, the call is idempotent per owner.
 */
export function lockDialogScroll(owner?: object): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  if (owner !== undefined && _owners.has(owner)) return;
  if (lockCount() === 0) applyLock();

  if (owner !== undefined) _owners.add(owner);
  else _anonymousCount++;
}

/**
 * Releases scroll lock when the last overlay closes.
 * With `owner`, only that owner's lock is released (no-op when it holds none).
 */
export function unlockDialogScroll(owner?: object): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  if (owner !== undefined) {
    if (!_owners.delete(owner)) return;
  } else {
    if (_anonymousCount === 0) return;
    _anonymousCount--;
  }

  if (lockCount() !== 0) return;
  releaseLock();
}

/** True when `owner` currently holds a scroll lock. */
export function holdsDialogScrollLock(owner: object): boolean {
  return _owners.has(owner);
}

/** @internal Test-only reset: drops every owner and restores the page chrome. */
export function resetDialogScrollLockForTests(): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  const wasLocked = lockCount() > 0;
  _owners.clear();
  _anonymousCount = 0;
  if (wasLocked) releaseLock();
}
