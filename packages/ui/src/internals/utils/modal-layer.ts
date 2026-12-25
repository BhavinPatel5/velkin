import { getDeepActiveElement } from "./focus.js";

/**
 * Open native modal dialogs (`<dialog>` shown with `showModal()`), topmost last.
 *
 * The browser makes everything outside the topmost modal dialog inert, other top-layer popovers
 * included: they still paint above it but take no click and no focus. A surface that has to stay
 * usable (the toast panel) follows this list and lives inside the top dialog meanwhile.
 */
const layers: HTMLDialogElement[] = [];
const listeners = new Set<() => void>();
/** Dialogs of the components: they report themselves, also when their exit motion starts. */
const reporting = new WeakSet<HTMLDialogElement>();

function notify(): void {
  for (const listener of [...listeners]) listener();
}

function isModal(dialog: HTMLDialogElement): boolean {
  try {
    return dialog.open && dialog.matches(":modal");
  } catch {
    return false; // The test runtime does not know `:modal`.
  }
}

function push(dialog: HTMLDialogElement): void {
  if (layers.includes(dialog)) return;
  layers.push(dialog);
  notify();
}

/** Adds a dialog of the app, until it closes or is removed (which sends no event). */
function followDialog(dialog: HTMLDialogElement): void {
  if (!isModal(dialog) || reporting.has(dialog) || layers.includes(dialog)) return;
  push(dialog);
  const check = () => {
    if (!dialog.isConnected || !isModal(dialog)) leaveModalLayer(dialog);
    if (layers.includes(dialog)) return;
    removal.disconnect();
    dialog.removeEventListener("close", check);
    dialog.removeEventListener("toggle", check);
  };
  dialog.addEventListener("close", check);
  dialog.addEventListener("toggle", check);
  /* An observer does not see into shadow roots: watch every tree that the dialog is in. */
  const removal = new MutationObserver(check);
  for (let root = dialog.getRootNode(); ; root = (root as ShadowRoot).host.getRootNode()) {
    removal.observe(root, { childList: true, subtree: true });
    if (!(root instanceof ShadowRoot)) break;
  }
}

/** The app's own `<dialog>` elements in the page; `toggle` does not leave a shadow root. */
function onDialogToggle(event: Event): void {
  if (event.target instanceof HTMLDialogElement) followDialog(event.target);
}

/** Those in a shadow root: `showModal()` moves the focus into the dialog, and that is seen here. */
function onFocusIn(event: FocusEvent): void {
  const dialogs = event
    .composedPath()
    .filter((node): node is HTMLDialogElement => node instanceof HTMLDialogElement)
    .reverse();
  if (!dialogs.length) return;
  /* The dialogs of the components report themselves right after `showModal()`. */
  queueMicrotask(() => dialogs.forEach(followDialog));
}

/** Dialogs that were opened before anybody followed them; the one with the focus is on top. */
function findOpenDialogs(): void {
  const focused: HTMLDialogElement[] = [];
  let node: Node | null = getDeepActiveElement();
  for (; node; node = node instanceof ShadowRoot ? node.host : node.parentNode) {
    if (node instanceof HTMLDialogElement) focused.unshift(node);
  }
  const others = [...document.querySelectorAll<HTMLDialogElement>("dialog[open]")];
  [...others.filter((dialog) => !focused.includes(dialog)), ...focused].forEach(followDialog);
}

/** Call after `showModal()` and the initial focus move. */
export function enterModalLayer(dialog: HTMLDialogElement): void {
  reporting.add(dialog);
  push(dialog);
}

/** Call before the dialog closes, so that guests can move out while they still render. */
export function leaveModalLayer(dialog: HTMLDialogElement): void {
  const index = layers.indexOf(dialog);
  if (index < 0) return;
  layers.splice(index, 1);
  notify();
}

/** The modal dialog that blocks the rest of the page, or `null`. */
export function topModalLayer(): HTMLDialogElement | null {
  return layers.at(-1) ?? null;
}

/** Runs `listener` whenever a modal dialog opens or closes; returns the unsubscribe function. */
export function onModalLayerChange(listener: () => void): () => void {
  if (!listeners.size) {
    document.addEventListener("toggle", onDialogToggle, true);
    document.addEventListener("focusin", onFocusIn, true);
    findOpenDialogs();
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    document.removeEventListener("toggle", onDialogToggle, true);
    document.removeEventListener("focusin", onFocusIn, true);
  };
}
