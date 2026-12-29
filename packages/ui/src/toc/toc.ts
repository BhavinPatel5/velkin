import { html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, query, state } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { styleMap } from "lit/directives/style-map.js";
import { when } from "lit/directives/when.js";
import { HoverIntentController } from "../internals/controllers/hover-intent.js";
import { PopoverController } from "../internals/controllers/popover-controller.js";
import { OVERLAY_PRESET_DEFAULTS } from "../internals/controllers/popover-presets.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { canUseRaf } from "../internals/utils/env.js";
import { getDeepActiveElement, isComposedWithin } from "../internals/utils/focus.js";
import { msg } from "../internals/utils/localize.js";
import { MENU_HOVER_CLOSE_MS, MENU_HOVER_OPEN_MS } from "../internals/utils/menu.js";
import { prefersReducedMotion } from "../internals/utils/motion.js";
import { MovingMark } from "../internals/utils/moving-mark.js";
import { getNearestScrollParent } from "../internals/utils/scroll-parent.js";
import {
  entriesFromHeadings,
  entriesFromItems,
  toTree,
  type TocEntry,
  type TocNode,
} from "./internals/toc-entries.js";
import { tocStyles } from "./toc.style.js";
import type {
  VuTocActivateDetail,
  VuTocChangeDetail,
  VuTocItem,
  VuTocTarget,
  VuTocVariant,
} from "./toc.types.js";

export type {
  VuTocActivateDetail,
  VuTocChangeDetail,
  VuTocItem,
  VuTocTarget,
  VuTocVariant,
} from "./toc.types.js";

/** Quiet time after which a scroll started by a click counts as finished. */
const SCROLL_IDLE_MS = 150;

/**
 * @element vu-toc
 *
 * @summary A table of contents component that follows the reader, as a list or as small floating bars.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/toc
 * @dependency popover-controller
 *
 * @property {VuTocItem[]} items - Entries as `{ id, label, level }`, in page order. Takes precedence over `target`.
 * @property {VuTocTarget} target - Container whose headings are listed, as a selector or an element. Headings without an `id` are listed too, but the page is not changed: they scroll into view without an address to link to. Default: `""`.
 * @property {string} selector - Which headings of `target` to list. Default: `"h2, h3, h4"`.
 * @property {VuTocVariant} variant - `inline` is a plain list; `floating` shows small bars at the window edge that open into the list on hover, keyboard focus or tap. Default: `"inline"`.
 * @property {string} label - Title above the list and name of the navigation landmark; empty shows no title and names it "On this page". Default: `""`.
 * @property {string} value - `id` of the section the reader is in; follows the scroll position. Default: `""`.
 *
 * @method refresh - Reads the headings and the scroll container again, e.g. when `target` was added later.
 *
 * @fires {CustomEvent<VuTocChangeDetail>} vu-change - The reader moved to another section.
 * @fires {CustomEvent<VuTocActivateDetail>} vu-activate - An entry was picked. Cancelable: `preventDefault()` stops the scroll, focus move and address change.
 *
 * @csspart nav - Navigation landmark.
 * @csspart label - Title.
 * @csspart list - Outer list.
 * @csspart link - An entry.
 * @csspart bars - Button with the small bars (`floating`).
 * @csspart surface - Positioned layer of the open list (`floating`).
 * @csspart panel - Painted panel of the open list (`floating`).
 *
 * @cssproperty --toc-indent - Extra indent per level.
 * @cssproperty --toc-inset - Distance of the floating bars from the window edge.
 * @cssproperty --toc-panel-width - Largest width of the floating list.
 */
@customElement("vu-toc")
@localized()
@withComponentPresets
export class VuToc extends LitElement {
  static override styles = tocStyles;

  /** Entries in page order. */
  @property({ attribute: false }) items: VuTocItem[] = [];
  /** Container whose headings are listed. */
  @property() target: VuTocTarget = "";
  /** Which headings of `target` to list. */
  @property({ type: String }) selector = "h2, h3, h4";
  /** Plain list, or bars that open into it. */
  @property({ type: String, reflect: true }) variant: VuTocVariant = "inline";
  /** Title above the list and name of the landmark. */
  @property({ type: String }) label = "";
  /** `id` of the section the reader is in. */
  @property({ type: String }) value = "";

  @state() private _entries: TocEntry[] = [];
  @state() private _open = false;

  @query('[part="bars"]') private _bars?: HTMLElement;
  @query('[part="surface"]') private _surface?: HTMLElement;

  private _observer: MutationObserver | null = null;
  private _scroller: HTMLElement | null = null;
  private _scrollSource: EventTarget | null = null;
  private _refreshRaf = 0;
  private _trackRaf = 0;
  /** Set while a click scrolls the page, so the sections it passes are not reported. */
  private _settleTimer: ReturnType<typeof setTimeout> | null = null;

  private readonly _mark = new MovingMark(this, {
    track: '[part="list"]',
    marked: "[aria-current]",
    className: "mark",
  });

  private readonly _intent = new HoverIntentController(this, {
    isOpen: () => this._open,
    open: () => this._popover.openPopover(),
    close: () => void this._popover.closePopover("api"),
    openDelay: () => MENU_HOVER_OPEN_MS,
    closeDelay: () => MENU_HOVER_CLOSE_MS,
    getSurface: () => this._surface ?? null,
  });

  private readonly _popover: PopoverController = new PopoverController(this, {
    getAnchor: () => this._bars ?? null,
    getPopover: () => this._surface ?? null,
    cssVarLeft: "--toc-panel-left",
    cssVarTop: "--toc-panel-top",
    cssVarWidth: "--toc-panel-anchor-width",
    /* Opens away from the edge the bars sit at. */
    getPlacement: () => {
      const rect = this._bars?.getBoundingClientRect();
      return rect && rect.left + rect.width / 2 < window.innerWidth / 2 ? "right" : "left";
    },
    align: "center",
    gap: 8,
    matchAnchorWidth: false,
    animateReposition: false,
    preset: OVERLAY_PRESET_DEFAULTS.menu,
    escapeRequiresFocus: false,
    closeOnOutside: true,
    restoreFocusOnClose: false,
    onOpenChange: (open) => {
      this._intent.cancel();
      this._open = open;
      /* Focus must not disappear together with the list. */
      if (!open && this._surface && isComposedWithin(this._surface, getDeepActiveElement())) {
        this._intent.focusQuietly(this._bars);
      }
    },
  });

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this._scheduleRefresh();
  }

  override disconnectedCallback(): void {
    if (this._popover.open) void this._popover.closePopover("api");
    super.disconnectedCallback();
    this._observer?.disconnect();
    this._observer = null;
    this._listen(null);
    if (this._refreshRaf) cancelAnimationFrame(this._refreshRaf);
    if (this._trackRaf) cancelAnimationFrame(this._trackRaf);
    this._refreshRaf = this._trackRaf = 0;
    if (this._settleTimer !== null) clearTimeout(this._settleTimer);
    this._settleTimer = null;
  }

  override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("items")) this._entries = entriesFromItems(this.items ?? []);
    if (changed.has("variant") && this._popover.open) void this._popover.closePopover("api");
  }

  override updated(changed: PropertyValues): void {
    if (changed.has("items") || changed.has("target") || changed.has("selector")) {
      this._scheduleRefresh();
    }
    if (changed.has("value") || changed.has("variant")) this._revealCurrent();
    if (changed.has("value") || changed.has("_entries")) this._mark.settle();
  }

  /** Reads the headings and the scroll container again. */
  refresh(): void {
    if (!this.isConnected || typeof document === "undefined") return;
    const target = this._resolveTarget();
    this._observer?.disconnect();
    if (!this.items?.length) {
      this._entries = target ? entriesFromHeadings(target, this.selector) : [];
      if (target && typeof MutationObserver !== "undefined") {
        this._observer ??= new MutationObserver(this._scheduleRefresh);
        this._observer.observe(target, {
          childList: true,
          characterData: true,
          subtree: true,
          attributeFilter: ["id", "hidden"],
        });
      }
    }
    const first = this._entries.map((entry) => this._elementOf(entry)).find(Boolean);
    this._scroller = first ? this._scrollerOf(first) : null;
    this._listen(first ? (this._scroller ?? window) : null);
    if (this._settleTimer === null) this._track();
  }

  /* A frame later: frameworks add the headings and this element in the same pass. */
  private _scheduleRefresh = (): void => {
    if (this._refreshRaf || !canUseRaf()) return;
    this._refreshRaf = requestAnimationFrame(() => {
      this._refreshRaf = 0;
      this.refresh();
    });
  };

  private _resolveTarget(): HTMLElement | null {
    const { target } = this;
    if (!target) return null;
    if (typeof target !== "string") return target;
    const root = this.getRootNode() as Document | ShadowRoot;
    try {
      return root.querySelector<HTMLElement>(target) ?? document.querySelector<HTMLElement>(target);
    } catch {
      return null;
    }
  }

  private _elementOf(entry: TocEntry): Element | null {
    if (entry.element?.isConnected) return entry.element;
    if (!entry.linked) return null;
    const root = this.getRootNode() as Document | ShadowRoot;
    entry.element =
      root.getElementById?.(entry.id) ??
      this._resolveTarget()?.querySelector(`#${CSS.escape(entry.id)}`) ??
      document.getElementById(entry.id);
    return entry.element;
  }

  /** Nearest ancestor that really scrolls; `null` is the window. */
  private _scrollerOf(element: Element): HTMLElement | null {
    let scroller = getNearestScrollParent(element);
    while (scroller && scroller.scrollHeight <= scroller.clientHeight) {
      scroller = getNearestScrollParent(scroller);
    }
    return scroller === document.body ? null : scroller;
  }

  private _listen(source: EventTarget | null): void {
    if (source === this._scrollSource) return;
    this._scrollSource?.removeEventListener("scroll", this._onScroll);
    if (!source) window.removeEventListener("resize", this._scheduleRefresh);
    else if (!this._scrollSource) {
      window.addEventListener("resize", this._scheduleRefresh, { passive: true });
    }
    source?.addEventListener("scroll", this._onScroll, { passive: true });
    this._scrollSource = source;
  }

  private _onScroll = (): void => {
    if (this._settleTimer !== null) {
      this._settle();
      return;
    }
    if (this._trackRaf || !canUseRaf()) return;
    this._trackRaf = requestAnimationFrame(() => {
      this._trackRaf = 0;
      this._track();
    });
  };

  private _settle(): void {
    if (this._settleTimer !== null) clearTimeout(this._settleTimer);
    this._settleTimer = setTimeout(() => (this._settleTimer = null), SCROLL_IDLE_MS);
  }

  /** Distance of `element` from where a jump to it would stop (scroll margin and padding count). */
  private _distance(element: Element): number {
    const box = this._scroller ?? document.documentElement;
    const start = this._scroller
      ? this._scroller.getBoundingClientRect().top + this._scroller.clientTop
      : 0;
    const lead =
      (Number.parseFloat(getComputedStyle(element).scrollMarginTop) || 0) +
      (Number.parseFloat(getComputedStyle(box).scrollPaddingTop) || 0);
    return element.getBoundingClientRect().top - start - lead;
  }

  /** Scrolling to the next or previous section glides; a longer jump shows at once. */
  private _isNextTo(id: string): boolean {
    const at = (value: string) => this._entries.findIndex((entry) => entry.id === value);
    const [from, to] = [at(this.value), at(id)];
    return from >= 0 && Math.abs(from - to) === 1;
  }

  /** The current section is the last one whose heading has reached the top. */
  private _track(): void {
    /* A heading without a box (hidden tab, closed `<details>`) measures 0, as if it were at the top. */
    const placed = this._entries.filter((entry) => {
      const element = this._elementOf(entry);
      return element && (element.checkVisibility?.() ?? true);
    });
    if (!placed.length) return;
    const box = this._scroller ?? document.scrollingElement ?? document.documentElement;
    const room = box.scrollHeight - box.clientHeight;
    let current = placed[0]!;
    if (room > 1 && box.scrollTop >= room - 1) {
      /* The last sections may be too short to ever reach the top. */
      current = placed[placed.length - 1]!;
    } else {
      for (const entry of placed) {
        if (this._distance(entry.element!) > 2) break;
        current = entry;
      }
    }
    if (this._isNextTo(current.id)) this._mark.capture();
    this._setValue(current.id);
  }

  private _setValue(value: string): void {
    const previous = this.value;
    if (value === previous) return;
    this.value = value;
    /* Finding the starting section is not a move. */
    if (!previous) return;
    this.dispatchEvent(
      new CustomEvent<VuTocChangeDetail>("vu-change", {
        detail: { value, previous },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** Keeps the current entry visible in a list that scrolls itself, without moving the page. */
  private _revealCurrent(): void {
    const link = this.renderRoot.querySelector<HTMLElement>("[aria-current]");
    const box = link?.closest<HTMLElement>('[part="panel"], nav');
    if (!link || !box || box.scrollHeight <= box.clientHeight) return;
    const a = link.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    if (a.top < b.top || a.bottom > b.bottom) {
      box.scrollTop += a.top - b.top - (b.height - a.height) / 2;
    }
  }

  private _onPick(event: MouseEvent, entry: TocEntry): void {
    /* New tab, new window, download: the browser's job. */
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    const { id, label, level } = entry;
    const proceed = this.dispatchEvent(
      new CustomEvent<VuTocActivateDetail>("vu-activate", {
        detail: { item: { id, label, level } },
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    const element = this._elementOf(entry);
    if (!proceed || element) event.preventDefault();
    if (proceed && element) {
      if (entry.id !== this.value) this._mark.capture(event);
      this._goTo(entry, element);
    }
    if (this._open && !this._intent.hovered) void this._popover.closePopover("api");
  }

  private _goTo(entry: TocEntry, element: Element): void {
    this._settle();
    this._setValue(entry.id);
    const box = this._scroller ?? window;
    const from = this._scroller?.scrollTop ?? window.scrollY;
    box.scrollTo?.({
      top: from + this._distance(element),
      behavior: prefersReducedMotion() ? "instant" : "smooth",
    });
    if (entry.linked) this._setAddress(entry.id);
    if (element instanceof HTMLElement) this._focusHeading(element);
  }

  /** What following the link would have done, unless the address belongs to a hash router. */
  private _setAddress(id: string): void {
    const hash = `#${encodeURIComponent(id)}`;
    if (location.hash === hash || /^#[/!]/.test(location.hash)) return;
    try {
      history.pushState(history.state, "", hash);
    } catch {
      /* Not allowed here, e.g. in a sandboxed frame. */
    }
  }

  /** Keyboard and screen reader users continue from the heading; the tab index is temporary. */
  private _focusHeading(heading: HTMLElement): void {
    if (!heading.hasAttribute("tabindex")) {
      heading.tabIndex = -1;
      heading.addEventListener("blur", () => heading.removeAttribute("tabindex"), { once: true });
    }
    heading.focus({ preventScroll: true });
  }

  private _onBarsClick = (): void => {
    /* A click while hovering must not close what the hover just opened. */
    if (this._open && !this._intent.hovered) void this._popover.closePopover("api");
    else if (!this._open) this._popover.openPopover();
  };

  private _renderNodes(nodes: TocNode[], depth = 0): TemplateResult {
    return html`<ul part=${depth ? nothing : "list"}>
      ${nodes.map(({ entry, children }) => {
        const current = entry.id === this.value ? "location" : nothing;
        const style = styleMap({ "--_depth": String(depth) });
        const pick = (event: MouseEvent) => this._onPick(event, entry);
        return html`<li>
          ${
            entry.linked
              ? html`<a
                  part="link"
                  href=${`#${encodeURIComponent(entry.id)}`}
                  style=${style}
                  aria-current=${current}
                  @click=${pick}
                  >${entry.label}</a
                >`
              : html`<button
                  type="button"
                  part="link"
                  style=${style}
                  aria-current=${current}
                  @click=${pick}
                >
                  ${entry.label}
                </button>`
          }
          ${children.length ? this._renderNodes(children, depth + 1) : nothing}
        </li>`;
      })}
    </ul>`;
  }

  private _renderBars(nodes: TocNode[], depth = 0): TemplateResult[] {
    return nodes.flatMap(({ entry, children }) => [
      html`<span
        class=${classMap({ bar: true, current: entry.id === this.value })}
        style=${styleMap({ "--_depth": String(depth) })}
      ></span>`,
      ...this._renderBars(children, depth + 1),
    ]);
  }

  override render() {
    const title = this.label.trim();
    const name = title || msg("On this page", { desc: "Accessible name of a table of contents." });
    const tree = toTree(this._entries);
    const list = html`${when(title, () => html`<p part="label">${title}</p>`)}
    ${this._renderNodes(tree)}`;
    const empty = !this._entries.length;
    if (this.variant !== "floating") {
      return html`<nav part="nav" aria-label=${name} ?hidden=${empty}>${list}</nav>`;
    }
    return html`<nav
      part="nav"
      aria-label=${name}
      ?hidden=${empty}
      @pointerenter=${this._intent.onPointerEnter}
      @pointerleave=${this._intent.onPointerLeave}
      @focusin=${this._intent.onFocusIn}
      @focusout=${this._intent.onFocusOut}
    >
      <button
        type="button"
        part="bars"
        aria-label=${name}
        aria-expanded=${this._open ? "true" : "false"}
        aria-controls="panel"
        @click=${this._onBarsClick}
      >
        ${this._renderBars(tree)}
      </button>
      <div part="surface" id="panel" popover="manual" @toggle=${this._popover.onToggle}>
        <div part="panel">${list}</div>
      </div>
    </nav>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-toc": VuToc;
  }
}
