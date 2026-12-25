import { canUseDocument } from "./env.js";

/**
 * Floating drag preview shared by data-table, data-iterator, tree and kanban.
 *
 * The ghost is `position: fixed` at the containing block origin and moves with `translate` only
 * (compositor; never `top` / `left`). Its look comes from tokens (`--vu-shadow-drag`,
 * `--vu-z-max`, `--vu-radius-surface`), applied inline so it renders the same in
 * `document.body` (outside any shadow root) and inside a component (where `.vu-drag-ghost`
 * from `drag-drop.css.ts` also applies).
 */

export interface DragGhostOptions {
  /** Element the ghost previews; measured for size and grab offset. */
  source: HTMLElement;
  /** Pointer position at drag start. */
  clientX: number;
  clientY: number;
  /** Ghost content. Default: a deep clone of `source`. */
  content?: Node;
  /** Where to mount. Default `document.body`. Pass a shadow root to inherit component styles. */
  container?: Element | ShadowRoot;
  /** Extra class names on the ghost element. */
  className?: string;
  /** Tilt in degrees (kanban uses a small tilt). Default `0`. */
  rotateDeg?: number;
  /** Optional clamp rect (client coordinates) — the ghost never leaves it. */
  bounds?: () => DOMRectReadOnly | null;
}

export interface DragGhost {
  readonly element: HTMLElement;
  /** Move to follow the pointer (client coordinates). */
  move(clientX: number, clientY: number): void;
  /** Remove the ghost. Safe to call twice. */
  destroy(): void;
}

export interface GhostPositionInput {
  clientX: number;
  clientY: number;
  /** Pointer offset inside the source at drag start. */
  grabX: number;
  grabY: number;
  /** Containing block origin of the fixed ghost (non-zero under a transformed ancestor). */
  originX: number;
  originY: number;
  width: number;
  height: number;
  bounds?: Pick<DOMRectReadOnly, "left" | "top" | "width" | "height"> | null;
}

/** Pure ghost placement: translate offsets in px. */
export function ghostTranslate(input: GhostPositionInput): { x: number; y: number } {
  let left = input.clientX - input.grabX;
  let top = input.clientY - input.grabY;
  const b = input.bounds;
  if (b) {
    left = Math.min(Math.max(b.left, left), b.left + Math.max(0, b.width - input.width));
    top = Math.min(Math.max(b.top, top), b.top + Math.max(0, b.height - input.height));
  }
  return { x: left - input.originX, y: top - input.originY };
}

const GHOST_STYLE: Record<string, string> = {
  position: "fixed",
  inset: "0 auto auto 0",
  margin: "0",
  boxSizing: "border-box",
  zIndex: "var(--vu-z-max)",
  pointerEvents: "none",
  boxShadow: "var(--vu-shadow-drag)",
  borderRadius: "var(--vu-radius-surface)",
  cursor: "grabbing",
  willChange: "translate",
  contain: "layout style paint",
};

/** Builds and mounts a ghost. Returns `null` outside the browser. */
export function createDragGhost(options: DragGhostOptions): DragGhost | null {
  if (!canUseDocument()) return null;
  const { source } = options;
  const rect = source.getBoundingClientRect();
  const grabX = options.clientX - rect.left;
  const grabY = options.clientY - rect.top;

  const ghost = document.createElement("div");
  ghost.className = ["vu-drag-ghost", options.className].filter(Boolean).join(" ");
  ghost.setAttribute("aria-hidden", "true");
  ghost.setAttribute("inert", "");
  Object.assign(ghost.style, GHOST_STYLE);
  ghost.style.inlineSize = `${rect.width}px`;
  ghost.style.minBlockSize = `${rect.height}px`;
  if (options.rotateDeg) ghost.style.rotate = `${options.rotateDeg}deg`;
  ghost.append(options.content ?? source.cloneNode(true));

  const container = options.container ?? document.body;
  container.append(ghost);

  /* A transformed / contained ancestor becomes the fixed containing block: measure its origin. */
  const placed = ghost.getBoundingClientRect();
  const originX = placed.left;
  const originY = placed.top;

  let destroyed = false;
  const move = (clientX: number, clientY: number): void => {
    if (destroyed) return;
    const { x, y } = ghostTranslate({
      clientX,
      clientY,
      grabX,
      grabY,
      originX,
      originY,
      width: rect.width,
      height: rect.height,
      bounds: options.bounds?.() ?? null,
    });
    ghost.style.translate = `${x}px ${y}px`;
  };
  move(options.clientX, options.clientY);

  return {
    element: ghost,
    move,
    destroy(): void {
      if (destroyed) return;
      destroyed = true;
      ghost.remove();
    },
  };
}

/** Copies public Lit properties onto a fresh clone; `cloneNode` keeps attributes only. */
function copyReactiveProps(from: Element, to: Element): void {
  const { elementProperties } = from.constructor as {
    elementProperties?: Map<PropertyKey, { state?: boolean }>;
  };
  if (!elementProperties || from.constructor !== to.constructor) return;
  for (const [name, options] of elementProperties) {
    if (options.state) continue;
    const value: unknown = Reflect.get(from, name);
    /* Reflect.set: a getter-only accessor is skipped instead of throwing. */
    if (!Object.is(value, Reflect.get(to, name))) Reflect.set(to, name, value);
  }
}

/** Copies Lit properties of every descendant of `source` onto its deep clone. */
export function copyDescendantProps(source: Element, clone: Element): void {
  const targets = clone.children;
  Array.from(source.children).forEach((from, index) => {
    const to = targets[index];
    if (!to || to.localName !== from.localName) return;
    copyReactiveProps(from, to);
    copyDescendantProps(from, to);
  });
}

const BLANK_GIF = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

let blankImage: HTMLImageElement | null = null;

function getBlankImage(): HTMLImageElement {
  if (!blankImage) {
    blankImage = new Image(1, 1);
    blankImage.src = BLANK_GIF;
  }
  return blankImage;
}

/* Created at import: an image still loading at dragstart is ignored and the native one shows. */
if (canUseDocument()) getBlankImage();

/** Replaces the native drag image with a transparent 1×1 GIF so it does not double the ghost. */
export function hideNativeDragImage(event: DragEvent): void {
  const dt = event.dataTransfer;
  if (!dt || !canUseDocument()) return;
  try {
    /* An `<img>` may stay detached; a detached canvas has no rendered box to snapshot. */
    dt.setDragImage(getBlankImage(), 0, 0);
  } catch {
    /* An engine that rejects the image shows its native one, which is harmless. */
  }
}
