let keyed = false;
let watching = false;

/** Starts to notice keys and presses anywhere on the page; call it when connected. */
export function watchLastInput(): void {
  if (watching || typeof window === "undefined") return;
  watching = true;
  window.addEventListener("keydown", () => (keyed = true), { capture: true, passive: true });
  window.addEventListener("pointerdown", () => (keyed = false), { capture: true, passive: true });
}

/**
 * True when the user last pressed a key: what follows from it shows at once. For changes that come
 * back through the app, where the event itself is gone.
 */
export function lastInputWasKey(): boolean {
  return keyed;
}
