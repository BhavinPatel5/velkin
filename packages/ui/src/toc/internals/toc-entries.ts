import type { VuTocItem } from "../toc.types.js";

/** An entry with the element it leads to. */
export type TocEntry = Required<VuTocItem> & {
  /** False for a heading without a usable `id`: it can be scrolled to, but has no address. */
  linked: boolean;
  element: Element | null;
};

export type TocNode = { entry: TocEntry; children: TocNode[] };

/** Keys for headings without an id, kept here so the page itself is never changed. */
const keys = new WeakMap<Element, string>();
let keyCount = 0;

function keyOf(heading: Element): string {
  let key = keys.get(heading);
  if (!key) keys.set(heading, (key = `vu-toc-${++keyCount}`));
  return key;
}

function headingLevel(heading: Element): number {
  const level = Number(
    heading.getAttribute("aria-level") ?? /^H([1-6])$/.exec(heading.tagName)?.[1],
  );
  return level > 0 ? level : 1;
}

/** Heading text without decoration such as a "#" permalink hidden from assistive technology. */
function headingText(heading: Element): string {
  let source = heading;
  if (heading.querySelector('[aria-hidden="true"]')) {
    source = heading.cloneNode(true) as Element;
    for (const node of source.querySelectorAll('[aria-hidden="true"]')) node.remove();
  }
  return (source.textContent ?? "").replace(/\s+/g, " ").trim();
}

export function entriesFromItems(items: readonly VuTocItem[]): TocEntry[] {
  return items
    .filter((item) => item?.id && item.label)
    .map((item) => ({
      id: item.id,
      label: item.label,
      level: Number(item.level) > 0 ? Number(item.level) : 1,
      linked: true,
      element: null,
    }));
}

export function entriesFromHeadings(target: ParentNode, selector: string): TocEntry[] {
  let headings: Element[];
  try {
    headings = [...target.querySelectorAll(selector)];
  } catch {
    return [];
  }
  const seen = new Set<string>();
  const entries: TocEntry[] = [];
  for (const element of headings) {
    const label = headingText(element);
    if (!label || element.closest("[hidden]")) continue;
    /* A repeated id would lead to the first heading that has it. */
    const linked = !!element.id && !seen.has(element.id);
    const id = linked ? element.id : keyOf(element);
    seen.add(id);
    entries.push({ id, label, level: headingLevel(element), linked, element });
  }
  return entries;
}

/** Nests each entry under the nearest shallower one before it; skipped levels do not leave gaps. */
export function toTree(entries: readonly TocEntry[]): TocNode[] {
  const roots: TocNode[] = [];
  const stack: TocNode[] = [];
  for (const entry of entries) {
    const node: TocNode = { entry, children: [] };
    while (stack.length && stack[stack.length - 1]!.entry.level >= entry.level) stack.pop();
    (stack[stack.length - 1]?.children ?? roots).push(node);
    stack.push(node);
  }
  return roots;
}
