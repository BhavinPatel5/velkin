import { isComposingKey } from "./composition.js";

/** Entry in the global overlay dismiss stack (dialog, drawer, popover, popup controllers, …). */
export type DismissibleEntry = {
  /** Identity of the entry: the overlay host element, or any stable token (e.g. a controller). */
  host: object;
  /** Called when this entry is the topmost claiming entry and Escape requests dismiss. */
  onDismiss: () => void;
  /** When false, Escape is ignored for this entry (e.g. persistent dialog) and not consumed. */
  canDismiss?: () => boolean;
  /**
   * Optional per-event claim. When it returns false the entry does not want this Escape (e.g. a
   * popup that only closes while focus is inside it) and the stack offers the event to the entry
   * below. Entries without `claims` always claim (modal overlays).
   */
  claims?: (event: KeyboardEvent) => boolean;
};

const stack: DismissibleEntry[] = [];
let listening = false;
/** Entry whose `onDismiss` is running (see {@link isTopDismissible}). */
let dismissing: object | null = null;
/** The same event reaches both the document and window listeners; handle it once. */
const seen = new WeakSet<Event>();

/**
 * Bubble-phase Escape router. Inner widgets get the key first: one that consumes Escape
 * (clearing a search field, cancelling a cell edit, closing its own nested menu) calls
 * `preventDefault()` or `stopPropagation()` and no overlay is dismissed. IME composition is ignored.
 */
function onEscapeKeyDown(event: KeyboardEvent): void {
  if (event.key !== "Escape" || stack.length === 0) return;
  if (seen.has(event)) return;
  seen.add(event);
  if (event.defaultPrevented || isComposingKey(event)) return;

  for (let i = stack.length - 1; i >= 0; i--) {
    const entry = stack[i];
    if (entry.claims && !entry.claims(event)) continue;
    if (entry.canDismiss && !entry.canDismiss()) return;
    event.preventDefault();
    event.stopPropagation();
    dismissing = entry.host;
    try {
      entry.onDismiss();
    } finally {
      dismissing = null;
    }
    return;
  }
}

function ensureListener(): void {
  if (listening || typeof document === "undefined") return;
  document.addEventListener("keydown", onEscapeKeyDown);
  if (typeof window !== "undefined") window.addEventListener("keydown", onEscapeKeyDown);
  listening = true;
}

function removeListenerIfEmpty(): void {
  if (stack.length > 0 || !listening || typeof document === "undefined") return;
  document.removeEventListener("keydown", onEscapeKeyDown);
  if (typeof window !== "undefined") window.removeEventListener("keydown", onEscapeKeyDown);
  listening = false;
}

/** Push an overlay onto the dismiss stack (re-registering moves it to the top). */
export function registerDismissible(entry: DismissibleEntry): void {
  const idx = stack.findIndex((e) => e.host === entry.host);
  if (idx >= 0) stack.splice(idx, 1);
  stack.push(entry);
  ensureListener();
}

/** Remove an overlay from the dismiss stack. */
export function unregisterDismissible(host: object): void {
  const idx = stack.findIndex((e) => e.host === host);
  if (idx >= 0) stack.splice(idx, 1);
  removeListenerIfEmpty();
}

/**
 * True when `host` is the topmost registered dismissible overlay, or is the entry the stack is
 * dismissing right now (entries above it declined the Escape through `claims`).
 */
export function isTopDismissible(host: object): boolean {
  if (dismissing !== null && dismissing === host) return true;
  if (stack.length === 0) return false;
  return stack[stack.length - 1].host === host;
}

/** @internal Test-only stack reset. */
export function resetDismissibleStackForTests(): void {
  stack.length = 0;
  removeListenerIfEmpty();
}
