import { getDeepActiveElement } from "./focus.js";

const FOCUSABLE_SELECTOR =
  'button, a[href], area[href], input:not([type="hidden"]), select, textarea, details > summary:first-of-type, iframe, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"]), [tabindex]:not([disabled])';

/** Active traps, innermost last. Only the topmost handles Tab (nested dialogs). */
const trapStack: object[] = [];

/**
 * Never the default initial focus: dismiss chrome (APG: skip cancel/close), and a text region that
 * is only a stop because it scrolls.
 */
const NOT_INITIAL_SELECTOR = '[part="close-button"], .close-button, [data-scroll-region]';

export type FocusTrapOptions = {
  /** Element to focus when the trap activates; defaults to first non-dismiss focusable (or `root`). */
  initialFocus?: HTMLElement | null;
  /** Restored when the trap deactivates (in addition to any caller restore). */
  returnFocus?: HTMLElement | null;
};

export type FocusTrapDeactivateOptions = {
  /** When false, skip restoring `returnFocus` (caller already moved focus). Default true. */
  restoreFocus?: boolean;
};

export type FocusTrapHandle = {
  deactivate: (options?: FocusTrapDeactivateOptions) => void;
};

function isShown(el: HTMLElement): boolean {
  if (el.closest("[hidden], [inert]")) return false;
  if (el.closest('[aria-hidden="true"]')) return false;
  return true;
}

/** False for elements CSS-hidden (`display:none`, `visibility:hidden`) where the engine can tell. */
function isRendered(el: HTMLElement): boolean {
  const check = (
    el as HTMLElement & {
      checkVisibility?: (opts?: Record<string, boolean>) => boolean;
    }
  ).checkVisibility;
  if (typeof check !== "function") return true;
  return check.call(el, { visibilityProperty: true, checkVisibilityCSS: true });
}

/** Reads the attribute: the tabIndex getter is -1 for editable text and media, which are tab stops. */
function hasNegativeTabindex(el: HTMLElement): boolean {
  return Number.parseInt(el.getAttribute("tabindex") ?? "", 10) < 0;
}

/**
 * Tab skips the unchecked radios of a group that has a checked one. From inside a group it leaves
 * the whole group, also when nothing is checked.
 */
function isSkippedRadio(el: HTMLElement, active: Node | undefined): boolean {
  if (!(el instanceof HTMLInputElement) || el.type !== "radio" || !el.name) return false;
  if (
    active !== el &&
    active instanceof HTMLInputElement &&
    active.type === "radio" &&
    active.name === el.name &&
    active.form === el.form &&
    active.getRootNode() === el.getRootNode()
  ) {
    return true;
  }
  if (el.checked) return false;
  const scope = el.form ?? (el.getRootNode() as ParentNode);
  return [...scope.querySelectorAll<HTMLInputElement>('input[type="radio"]:checked')].some(
    (radio) => radio.name === el.name && radio.form === el.form,
  );
}

function isFocusable(el: HTMLElement, active: Node | undefined): boolean {
  return (
    el.matches(FOCUSABLE_SELECTOR) &&
    !el.matches(":disabled") &&
    !hasNegativeTabindex(el) &&
    !isSkippedRadio(el, active) &&
    isShown(el) &&
    isRendered(el)
  );
}

/** Tab stops in composed tree order (shadow + slotted), skipping hidden subtrees. */
export function collectFocusableIn(root: ParentNode): HTMLElement[] {
  return collectTabStops(root).items;
}

/** `node` and its composed ancestors (slot assignment, parents, shadow hosts). */
function composedPathOf(node: Node | null): Set<Node> {
  const path = new Set<Node>();
  let current = node;
  while (current) {
    path.add(current);
    current =
      (current as Element).assignedSlot ??
      current.parentNode ??
      (current instanceof ShadowRoot ? current.host : null);
  }
  return path;
}

/** Tab stops under `root`, and how many of them come before the node that ends `activePath`. */
function collectTabStops(
  root: ParentNode,
  activePath: ReadonlySet<Node> = new Set(),
): { items: HTMLElement[]; before: number } {
  const out: HTMLElement[] = [];
  let before = 0;
  const [active] = activePath;

  const visit = (node: Node): void => {
    if (node instanceof HTMLSlotElement) {
      for (const assigned of node.assignedNodes({ flatten: true })) visit(assigned);
      return;
    }
    if (node instanceof ShadowRoot) {
      for (const child of node.children) visit(child);
      return;
    }
    if (!(node instanceof HTMLElement)) return;
    if (node.hidden || node.inert || node.getAttribute("aria-hidden") === "true") return;
    if (activePath.has(node)) before = out.length;
    if (isFocusable(node, active)) out.push(node);
    if (node.shadowRoot) {
      // The browser skips the whole shadow tree of a host with a negative tabindex.
      if (hasNegativeTabindex(node)) return;
      visit(node.shadowRoot);
      return;
    }
    for (const child of node.children) visit(child);
  };

  if (root instanceof Element && root.shadowRoot) {
    visit(root.shadowRoot);
    return { items: out, before };
  }
  const kids =
    root instanceof Element || root instanceof DocumentFragment || root instanceof ShadowRoot
      ? root.children
      : [];
  for (const child of kids) visit(child);
  return { items: out, before };
}

/** First composed focusable, or `null`. */
export function queryFocusableIn(root: ParentNode): HTMLElement | null {
  return collectFocusableIn(root)[0] ?? null;
}

/** Initial overlay focus: `[autofocus]`, else first non-dismiss control, else `null`. */
export function queryOverlayInitialFocus(root: ParentNode): HTMLElement | null {
  const items = collectFocusableIn(root);
  const autofocus = items.find((el) => el.hasAttribute("autofocus"));
  if (autofocus) return autofocus;
  return items.find((el) => !el.matches(NOT_INITIAL_SELECTOR)) ?? null;
}

/** Traps Tab / Shift+Tab within `root` until `deactivate()` is called. */
export function activateFocusTrap(
  root: HTMLElement,
  options: FocusTrapOptions = {},
): FocusTrapHandle {
  const token = {};

  const onKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== "Tab") return;
    // A nested (inner) trap already handled this Tab, or a newer trap is on top.
    if (event.defaultPrevented) return;
    if (trapStack[trapStack.length - 1] !== token) return;
    // `document.activeElement` is retargeted to the outermost shadow host, so it never
    // equals a focusable inside a shadow root; compare against the deepest active node.
    const active = getDeepActiveElement();
    const activePath = composedPathOf(active);
    const { items, before } = collectTabStops(root, activePath);
    if (items.length === 0) {
      event.preventDefault();
      root.focus();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const inside = active !== root && activePath.has(root);
    // Focus can sit on a non-stop inside the trap (a roving `tabindex="-1"` item, clicked text).
    const next = items[before] === active ? before + 1 : before;

    if (event.shiftKey) {
      if (!inside || before === 0) {
        event.preventDefault();
        last.focus();
      }
      return;
    }

    if (!inside || next === items.length) {
      event.preventDefault();
      first.focus();
    }
  };

  root.addEventListener("keydown", onKeyDown);
  trapStack.push(token);

  const initial = options.initialFocus ?? queryOverlayInitialFocus(root) ?? root;
  initial.focus();

  let active = true;
  return {
    deactivate: (opts?: FocusTrapDeactivateOptions) => {
      if (!active) return;
      active = false;
      root.removeEventListener("keydown", onKeyDown);
      const index = trapStack.indexOf(token);
      if (index !== -1) trapStack.splice(index, 1);
      if (opts?.restoreFocus === false) return;
      const target = options.returnFocus;
      if (target?.isConnected) target.focus();
    },
  };
}
