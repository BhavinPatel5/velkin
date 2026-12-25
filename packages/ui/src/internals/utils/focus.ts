/** Deepest `activeElement`, walking open shadow roots. */
export function getDeepActiveElement(root: Document | ShadowRoot = document): Element | null {
  let active: Element | null = root.activeElement;
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement;
  }
  return active;
}

/** True when `node` is `container` or a descendant (light + shadow via composed path). */
export function isElementWithin(container: Element, node: Node | null): boolean {
  if (!node) return false;
  if (container === node) return true;
  if (node instanceof Element && container.contains(node)) return true;
  if (!(node instanceof Element)) return false;
  const path = typeof node.getRootNode === "function" ? node.getRootNode() : null;
  if (path instanceof ShadowRoot && path.host) {
    return isElementWithin(container, path.host);
  }
  return false;
}

/**
 * True when `node` is `container` or sits under it in the composed (flattened) tree:
 * follows slot assignment (`assignedSlot`), parent nodes, and shadow-root hosts.
 * Unlike {@link isElementWithin}, slotted light-DOM content counts as inside the slot's host tree.
 */
export function isComposedWithin(container: Node, node: Node | null): boolean {
  let current: Node | null = node;
  while (current) {
    if (current === container) return true;
    const slot = (current as Element | Text).assignedSlot ?? null;
    if (slot) {
      current = slot;
      continue;
    }
    if (current.parentNode) {
      current = current.parentNode;
      continue;
    }
    current = current instanceof ShadowRoot ? current.host : null;
  }
  return false;
}

/** Returns focus to `target` after `container` closed, unless focus already moved elsewhere. */
export function returnFocusFrom(container: Element, target: HTMLElement | null): void {
  if (!target?.isConnected) return;
  const active = getDeepActiveElement(document);
  const isNowhere = !active || active === document.body || active === document.documentElement;
  if (!isNowhere && !isComposedWithin(container, active)) return;
  target.focus();
}

/**
 * Runs `remove` for the list row of `button`, then focuses the button of the row that took its
 * place, else of the last row, else `fallback()`. Without this, focus is lost with the row.
 */
export async function removeRowKeepingFocus(
  host: { renderRoot: ParentNode; updateComplete: Promise<unknown> },
  button: HTMLElement,
  remove: () => void,
  fallback: () => HTMLElement | null,
): Promise<void> {
  const all = () => [...host.renderRoot.querySelectorAll<HTMLElement>(`.${button.className}`)];
  const index = all().indexOf(button);
  remove();
  await host.updateComplete;
  const left = all();
  (left[index] ?? left.at(-1) ?? fallback())?.focus();
}

/**
 * Moves focus out of `container` before the host paints `aria-hidden` / `inert`.
 * Prefer `returnTo` when connected; otherwise blur the focused descendant.
 */
export function releaseFocusWithin(
  container: Element | null | undefined,
  returnTo?: HTMLElement | null,
): boolean {
  if (!container) return false;
  // Start from the document: when the focused node is light DOM slotted into the
  // container's shadow root, `ShadowRoot.activeElement` is null for that root.
  const active = getDeepActiveElement(document);
  if (
    !(active instanceof HTMLElement) ||
    !(isElementWithin(container, active) || isComposedWithin(container, active))
  ) {
    return false;
  }
  if (returnTo?.isConnected) {
    returnTo.focus({ preventScroll: true });
    return true;
  }
  active.blur();
  return true;
}
