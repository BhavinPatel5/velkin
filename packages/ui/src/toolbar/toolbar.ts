import { html, LitElement, nothing, type PropertyValues } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { devTag, devWarnOnceForHost } from "../internals/utils/dev-warn.js";
import { resolveIsRtl } from "../internals/utils/dir.js";
import { canUseResizeObserver } from "../internals/utils/env.js";
import type { VuButton } from "../button/button.js";
import { PressedGlide } from "../button-group/internals/pressed-glide.js";
import { VuDivider } from "../divider/divider.js";
import { collectToolbarItems, whenRendered, type ToolbarItem } from "./internals/toolbar-items.js";
import { toolbarStyles } from "./toolbar.style.js";
import type { VuToolbarOrientation, VuToolbarVariant } from "./toolbar.types.js";

export type { VuToolbarOrientation, VuToolbarVariant } from "./toolbar.types.js";

/** What changes which controls take part. */
const WATCHED_ATTRIBUTES = [
  "disabled",
  "aria-disabled",
  "hidden",
  "inert",
  "slot",
  "role",
  "selectionmode",
];

/**
 * @element vu-toolbar
 *
 * @summary A toolbar component that groups controls into one Tab stop with arrow-key movement.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/toolbar
 * @dependency vu-divider
 *
 * @slot - Controls, and `vu-divider` between groups of them.
 *
 * @property {string} label - Accessible name, e.g. "Text formatting".
 * @property {VuToolbarOrientation} orientation - Direction of the row and its arrow keys. Default: `"horizontal"`.
 * @property {VuToolbarVariant} variant - Surface, as on `vu-card`; `ghost` has none and no padding. Default: `"ghost"`.
 *
 * @csspart base - The toolbar and its surface.
 *
 * @cssproperty --toolbar-gap - Space between the controls.
 * @cssproperty --toolbar-pad - Inner padding.
 * @cssproperty --toolbar-radius - Corner radius of the surface.
 */
@customElement("vu-toolbar")
@withComponentPresets
export class VuToolbar extends LitElement {
  static override styles = toolbarStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-divider": VuDivider,
  };

  /** Accessible name. */
  @property({ type: String }) label = "";
  /** Direction of the row and its arrow keys. */
  @property({ type: String, reflect: true }) orientation: VuToolbarOrientation = "horizontal";
  /** Surface, as on `vu-card`; `ghost` has none and no padding. */
  @property({ type: String, reflect: true }) variant: VuToolbarVariant = "ghost";

  @query("slot") private _slot!: HTMLSlotElement | null;

  private _items: ToolbarItem[] = [];
  /** The control that holds the Tab stop. */
  private _current: HTMLElement | null = null;
  /** Until someone uses the toolbar, the Tab stop is its first control, however late that renders. */
  private _used = false;
  /** Controls taken out of the Tab order, with the `tabindex` they had. */
  private readonly _claimed = new Map<HTMLElement, string | null>();
  private readonly _awaited = new WeakSet<HTMLElement>();
  private _mutations: MutationObserver | null = null;
  private _resize: ResizeObserver | null = null;

  /** Capture, so a menu button does not open on the arrow key that leaves it. */
  private readonly _keydown = {
    handleEvent: (e: KeyboardEvent): void => this._onKeydown(e),
    capture: true,
  };

  /** Capture: the app's own click handler changes which button is pressed. */
  private readonly _click = {
    handleEvent: (e: MouseEvent): void => this._onClick(e),
    capture: true,
  };

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this._start();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._mutations?.disconnect();
    this._resize?.disconnect();
    this._mutations = this._resize = null;
    for (const host of [...this._claimed.keys()]) this._release(host);
    this._items = [];
  }

  protected override firstUpdated(): void {
    if (this.isConnected) this._start();
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has("orientation")) this._syncDividers();
    if (!this.label.trim()) {
      devWarnOnceForHost(this, "toolbar-label", `${devTag(this)} needs a \`label\`.`);
    }
  }

  private _start(): void {
    if (typeof MutationObserver !== "undefined") {
      this._mutations = new MutationObserver(this._sync);
      this._mutations.observe(this, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: WATCHED_ATTRIBUTES,
      });
    }
    /* A media or container query can hide the control that holds the Tab stop. */
    if (canUseResizeObserver()) {
      this._resize = new ResizeObserver(this._sync);
      this._resize.observe(this);
    }
    this._sync();
  }

  /** Finds the controls again and leaves exactly one of them in the Tab order. */
  private readonly _sync = (): void => {
    if (!this.isConnected || !this._slot) return;
    this._syncDividers();
    const pending = new Set<HTMLElement>();
    const before = this._items.findIndex(({ host }) => host === this._current);
    const roots = this._slot.assignedElements({ flatten: true });
    this._items = collectToolbarItems(roots, this._claimed, pending);
    if (!this._used) {
      this._current = this._items[0]?.host ?? null;
    } else if (!this._items.some(({ host }) => host === this._current)) {
      /* The control left: its neighbour takes over the Tab stop. */
      const next = Math.min(Math.max(0, before), this._items.length - 1);
      this._current = this._items[next]?.host ?? null;
    }
    this._applyTabStop();
    for (const el of pending) {
      if (this._awaited.has(el)) continue;
      this._awaited.add(el);
      void whenRendered(el).then(this._sync);
    }
  };

  private _applyTabStop(): void {
    const rest = new Set(this._items.map(({ host }) => host));
    if (this._current) rest.delete(this._current);
    const root = this.getRootNode() as Document | ShadowRoot;
    for (const host of [...this._claimed.keys()]) {
      /* Chrome drops the focus inside an element whose tabindex goes away: wait for focusout. */
      if (!rest.has(host) && !host.contains(root.activeElement)) this._release(host);
    }
    for (const host of rest) {
      if (this._claimed.has(host)) continue;
      this._claimed.set(host, host.getAttribute("tabindex"));
      host.tabIndex = -1;
    }
  }

  private _release(host: HTMLElement): void {
    const own = this._claimed.get(host);
    this._claimed.delete(host);
    if (own == null) host.removeAttribute("tabindex");
    else host.tabIndex = Number(own);
  }

  /** Lines between the controls run across the bar. */
  private _syncDividers(): void {
    const across = this.orientation === "vertical" ? "horizontal" : "vertical";
    for (const el of this._slot?.assignedElements({ flatten: true }) ?? []) {
      if (el instanceof VuDivider) el.orientation = across;
    }
  }

  private readonly _glide = new PressedGlide();

  /**
   * When a click presses one button and the app releases another between the same dividers, the
   * pressed background moves over. Buttons that toggle on their own change in place.
   */
  private readonly _onClick = (e: MouseEvent): void => {
    /* A key press on a button also sends a click, without a count. */
    if (!e.detail) return;
    const path = e.composedPath();
    let group: VuButton[] = [];
    let next: VuButton | undefined;
    for (const el of this._slot?.assignedElements({ flatten: true }) ?? []) {
      if (el instanceof VuDivider) {
        if (next) break;
        group = [];
      } else if (el.localName === "vu-button") {
        group.push(el as VuButton);
        if (path.includes(el)) next = el as VuButton;
      }
    }
    if (!next || next.pressed) return;
    const button = next;
    const vertical = this.orientation === "vertical";
    const line = (b: VuButton) => b.getBoundingClientRect()[vertical ? "left" : "top"];
    const row = group.filter((b) => b.variant === button.variant && line(b) === line(button));
    const [previous, another] = row.filter((b) => b.pressed);
    if (!previous || another) return;
    const play = this._glide.capture(row, previous, button, vertical);
    /* The app has changed both by the next frame, before anything is painted. */
    requestAnimationFrame(() => {
      if (button.isConnected && button.pressed && !previous.pressed) play();
    });
  };

  private readonly _onFocusIn = (e: FocusEvent): void => {
    const path = e.composedPath();
    const item = this._items.find(({ host }) => path.includes(host));
    if (item) this._moveTabStop(item.host);
  };

  private readonly _onFocusOut = (): void => this._applyTabStop();

  private _moveTabStop(host: HTMLElement): void {
    this._used = true;
    this._current = host;
    this._applyTabStop();
  }

  private _onKeydown(e: KeyboardEvent): void {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const vertical = this.orientation === "vertical";
    const rtl = !vertical && resolveIsRtl(this);
    const next = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
    const previous = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
    if (![next, previous, "Home", "End"].includes(e.key)) return;

    this._sync();
    const path = e.composedPath();
    const count = this._items.length;
    const index = this._items.findIndex(({ host }) => path.includes(host));
    if (index < 0 || count < 2) return;
    /* An open menu uses the arrows itself. */
    const inBar = path.slice(0, path.indexOf(this));
    if (
      inBar.some((n) => n instanceof Element && n.matches('[aria-haspopup][aria-expanded="true"]'))
    )
      return;

    const to =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? count - 1
          : (index + (e.key === next ? 1 : -1) + count) % count;
    e.preventDefault();
    e.stopPropagation();
    const { host, target } = this._items[to]!;
    this._moveTabStop(host);
    target.focus();
  }

  override render() {
    return html`<div
      part="base"
      role="toolbar"
      aria-label=${this.label.trim() || nothing}
      aria-orientation=${this.orientation === "vertical" ? "vertical" : "horizontal"}
      @keydown=${this._keydown}
      @click=${this._click}
      @focusin=${this._onFocusIn}
      @focusout=${this._onFocusOut}
    >
      <slot @slotchange=${this._sync}></slot>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-toolbar": VuToolbar;
  }
}
