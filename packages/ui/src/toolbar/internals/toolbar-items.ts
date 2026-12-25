import { collectFocusableIn } from "../../internals/utils/focus-trap.js";

/** One stop of the arrow keys: `host` sits in the page and carries the tabindex, `target` takes focus. */
export type ToolbarItem = { host: HTMLElement; target: HTMLElement };

type MaybeLit = HTMLElement & {
  hasUpdated?: boolean;
  updateComplete?: Promise<unknown>;
  disabled?: boolean;
};

const NATIVE_SELECTOR =
  "button, a[href], input:not([type=hidden]), select, textarea, summary, [tabindex], [contenteditable]:not([contenteditable=false])";

const BUTTON_INPUT_TYPES = new Set([
  "button",
  "checkbox",
  "color",
  "file",
  "image",
  "reset",
  "submit",
]);

/** Controls that use arrow keys themselves; they keep their own Tab stop. */
const ARROW_OWNER_SELECTOR = [
  "select",
  "textarea",
  "iframe",
  "audio",
  "video",
  "[contenteditable]:not([contenteditable=false])",
  ..."textbox searchbox combobox listbox option slider spinbutton scrollbar radio tab gridcell treeitem menuitem menuitemcheckbox menuitemradio"
    .split(" ")
    .map((role) => `[role=${role}]`),
].join(",");

/** Subtrees with a keyboard model of their own, and content that is not part of the bar. */
const SKIP_SELECTOR =
  "[hidden], [inert], [aria-hidden=true], [popover], dialog, [role=toolbar], [role=menu], [role=menubar], [role=grid], [role=tree], [slot=overflow], [slot=tooltip], vu-toolbar, vu-popover";

function ownsArrows(el: Element): boolean {
  if (el instanceof HTMLInputElement && !el.hasAttribute("role")) {
    return !BUTTON_INPUT_TYPES.has(el.type);
  }
  return el.matches(ARROW_OWNER_SELECTOR);
}

function isDisabled(el: MaybeLit): boolean {
  return (
    el.disabled === true || el.matches(":disabled") || el.getAttribute("aria-disabled") === "true"
  );
}

function isRendered(el: HTMLElement): boolean {
  return (
    typeof el.checkVisibility !== "function" || el.checkVisibility({ visibilityProperty: true })
  );
}

/**
 * The controls among `roots`, in page order. `claimed` are hosts whose `tabindex="-1"` the toolbar
 * wrote. Elements that have not rendered yet go to `pending`.
 */
export function collectToolbarItems(
  roots: Iterable<Element>,
  claimed: ReadonlyMap<HTMLElement, string | null>,
  pending: Set<HTMLElement>,
): ToolbarItem[] {
  const items: ToolbarItem[] = [];

  /** True when `el` or something inside it is a control, whoever looks after it. */
  const visit = (el: Element): boolean => {
    if (!(el instanceof HTMLElement) || el.matches(SKIP_SELECTOR)) return false;
    /* The app took it out of the Tab order. */
    if (el.getAttribute("tabindex") === "-1" && !claimed.has(el)) return true;

    const custom = el.localName.includes("-");
    if (!custom && (el.matches(NATIVE_SELECTOR) || claimed.has(el))) {
      if (!ownsArrows(el) && !isDisabled(el) && isRendered(el))
        items.push({ host: el, target: el });
      return true;
    }

    /* A menu button: the rows belong to its menu. */
    const triggers = [...el.children].filter((child) => child.slot === "trigger");
    let found = false;
    for (const child of triggers.length ? triggers : el.children) found = visit(child) || found;
    if (found || !custom) return found;

    const lit = el as MaybeLit;
    if (!el.matches(":defined") || lit.hasUpdated === false) {
      pending.add(el);
      return true;
    }
    if (!el.shadowRoot || isDisabled(lit)) return false;
    const stops = collectFocusableIn(el.shadowRoot);
    /* More than one stop is a control with parts, such as a date picker: it stays as it is. */
    if (stops.length === 1 && !ownsArrows(stops[0]!)) items.push({ host: el, target: stops[0]! });
    return stops.length > 0;
  };

  for (const root of roots) visit(root);
  return items;
}

/** Resolves once `el` is defined and has rendered. */
export async function whenRendered(el: HTMLElement): Promise<void> {
  await customElements.whenDefined(el.localName);
  await (el as MaybeLit).updateComplete;
}
