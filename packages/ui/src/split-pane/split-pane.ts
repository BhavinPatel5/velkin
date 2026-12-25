import { html, LitElement, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, query, state } from "lit/decorators.js";
import { msg } from "../internals/utils/localize.js";
import type {
  VuSplitPaneCollapseDetail,
  VuSplitPaneOrientation,
  VuSplitPanePrimary,
  VuSplitPaneResizeDetail,
  VuSplitPaneUnit,
} from "./split-pane.types.js";
import { splitPaneStyles } from "./split-pane.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuSplitPaneCollapseDetail,
  VuSplitPaneOrientation,
  VuSplitPanePrimary,
  VuSplitPaneResizeDetail,
  VuSplitPaneUnit,
} from "./split-pane.types.js";

/**
 * @element vu-split-pane
 * @summary A split pane component with a draggable, keyboard-operable divider between two panes.
 * @status experimental
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/split-pane
 * @slot start - First pane (inline-start, or top when vertical).
 * @slot end - Second pane.
 * @property {VuSplitPaneOrientation} orientation - `horizontal` (side by side) or `vertical` (stacked). Default: `"horizontal"`.
 * @property {number} size - Primary pane size, in `unit`. Default: `50`.
 * @property {number} min - Smallest primary pane size, in `unit`. Default: `10`.
 * @property {number} max - Largest primary pane size, in `unit`. Default: `90`.
 * @property {VuSplitPaneUnit} unit - `percent` of the container, or `px`: the primary pane then keeps its size when the container changes. Default: `"percent"`.
 * @property {VuSplitPanePrimary} primary - Pane that `size` measures and that collapses. Default: `"start"`.
 * @property {boolean} collapsible - The primary pane can collapse (Enter on the divider, or a double click). Default: `false`.
 * @property {boolean} collapsed - The primary pane is collapsed. Default: `false`.
 * @property {string} label - Accessible name of the divider. Default: localized "Resize panes".
 * @property {boolean} disabled - Locks the divider. Default: `false`.
 * @fires {CustomEvent<VuSplitPaneResizeDetail>} vu-resize - The size changed (drag ends, or each key step).
 * @fires {CustomEvent<VuSplitPaneCollapseDetail>} vu-collapse-change - The primary pane collapsed or expanded.
 * @csspart base - Grid container.
 * @csspart start - Start pane.
 * @csspart divider - Draggable divider (`role="separator"`).
 * @csspart end - End pane.
 * @cssproperty --split-pane-divider-color - Divider hairline colour.
 */
@customElement("vu-split-pane")
@localized()
@withComponentPresets
export class VuSplitPane extends LitElement {
  static override styles = splitPaneStyles;

  /** `horizontal` or `vertical`. */
  @property({ type: String, reflect: true }) orientation: VuSplitPaneOrientation = "horizontal";
  /** Primary pane size, in `unit`. */
  @property({ type: Number }) size = 50;
  /** Smallest primary pane size, in `unit`. */
  @property({ type: Number }) min = 10;
  /** Largest primary pane size, in `unit`. */
  @property({ type: Number }) max = 90;
  /** Percent of the container, or pixels. */
  @property({ type: String }) unit: VuSplitPaneUnit = "percent";
  /** Pane that `size` measures and that collapses. */
  @property({ type: String }) primary: VuSplitPanePrimary = "start";
  /** The primary pane can collapse. */
  @property({ type: Boolean }) collapsible = false;
  /** The primary pane is collapsed. */
  @property({ type: Boolean, reflect: true }) collapsed = false;
  /** Accessible name of the divider. */
  @property({ type: String }) label = "";
  /** Locks the divider. */
  @property({ type: Boolean, reflect: true }) disabled = false;

  @state() private _dragging = false;
  /** Container length in pixels, for `unit="px"`; `0` until it is known. */
  @state() private _room = 0;
  private _resizeObserver: ResizeObserver | null = null;
  @query('[part="base"]') private _base!: HTMLElement;

  private _clamp(v: number): number {
    const lo = Math.max(0, Math.min(this.min, this.max));
    const top = Math.max(this.min, this.max);
    if (this.unit === "px") return Math.round(Math.min(Math.max(v, lo), top));
    return Math.round(Math.min(Math.max(v, lo), Math.min(100, top)) * 10) / 10;
  }

  /** Container length along the split axis. */
  private _total(): number {
    const rect = this._base.getBoundingClientRect();
    return this.orientation === "vertical" ? rect.height : rect.width;
  }

  /** `_clamp` for user input: a pixel pane is never shown larger than its container. */
  private _clampToView(v: number): number {
    const size = this._clamp(v);
    if (this.unit !== "px") return size;
    return Math.min(size, Math.round(this._total()) || size);
  }

  private readonly _measure = (): void => {
    this._room = Math.round(this._total());
  };

  /** A pixel size can be larger than the container; the divider announces the size on screen. */
  private _watchRoom(): void {
    const watch = this.isConnected && this.unit === "px";
    if (watch === !!this._resizeObserver || typeof ResizeObserver === "undefined") return;
    this._resizeObserver?.disconnect();
    this._resizeObserver = watch ? new ResizeObserver(this._measure) : null;
    this._resizeObserver?.observe(this._base);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this._watchRoom();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._watchRoom();
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has("unit") || changed.has("orientation")) {
      this._watchRoom();
      if (this._resizeObserver) this._measure();
    }
  }

  private _isRtl(): boolean {
    return getComputedStyle(this).direction === "rtl";
  }

  private _emitResize() {
    this.dispatchEvent(
      new CustomEvent<VuSplitPaneResizeDetail>("vu-resize", {
        detail: { size: this.size },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _setCollapsed(collapsed: boolean) {
    if (!this.collapsible || collapsed === this.collapsed) return;
    this.collapsed = collapsed;
    this.dispatchEvent(
      new CustomEvent<VuSplitPaneCollapseDetail>("vu-collapse-change", {
        detail: { collapsed },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _sizeFromPointer(e: PointerEvent): number {
    const rect = this._base.getBoundingClientRect();
    const vertical = this.orientation === "vertical";
    const total = this._total();
    let size = e.clientY - rect.top;
    if (!vertical) size = this._isRtl() ? rect.right - e.clientX : e.clientX - rect.left;
    if (this.primary === "end") size = total - size;
    return this.unit === "px" ? size : (size / total) * 100;
  }

  private _onPointerDown = (e: PointerEvent) => {
    if (this.disabled || e.button !== 0) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    (e.currentTarget as HTMLElement).focus();
    this._dragging = true;
  };

  private _onPointerMove = (e: PointerEvent) => {
    if (!this._dragging) return;
    if (this.collapsed) this._setCollapsed(false);
    this.size = this._clampToView(this._sizeFromPointer(e));
  };

  private _onPointerUp = (e: PointerEvent) => {
    if (!this._dragging) return;
    this._dragging = false;
    (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
    this._emitResize();
  };

  private _onKeydown = (e: KeyboardEvent) => {
    if (this.disabled) return;
    const step = (e.shiftKey ? 10 : 1) * (this.unit === "px" ? 10 : 1);
    const rtl = this._isRtl() && this.orientation === "horizontal";
    const forward =
      this.orientation === "vertical" ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
    const back = this.orientation === "vertical" ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
    const [grow, shrink] = this.primary === "end" ? [back, forward] : [forward, back];
    /* Step from the size on screen: `size` can be larger than a narrow container. */
    const current = this._clampToView(this.size);
    let next: number | null = null;
    if (e.key === grow) next = current + step;
    else if (e.key === shrink) next = current - step;
    else if (e.key === "Home") next = this.min;
    else if (e.key === "End") next = this.max;
    else if (e.key === "Enter" && this.collapsible) {
      e.preventDefault();
      this._setCollapsed(!this.collapsed);
      return;
    }
    if (next === null) return;
    e.preventDefault();
    if (this.collapsed) this._setCollapsed(false);
    const clamped = this._clampToView(next);
    if (clamped !== current) {
      this.size = clamped;
      this._emitResize();
    }
  };

  override render() {
    const size = this.collapsed ? 0 : this._clamp(this.size);
    const vertical = this.orientation === "vertical";
    const end = this.primary === "end";
    /* A pixel size never outgrows a narrow container. */
    let style = `--split-start: ${this.unit === "px" ? `min(${size}px, 100%)` : `${size}%`}`;
    if (end) {
      style += `; grid-template-${vertical ? "rows" : "columns"}: minmax(0, 1fr) 0 var(--split-start)`;
    }
    const label = this.label || msg("Resize panes", { desc: "Split pane divider name." });
    return html`
      <div part="base" class=${this._dragging ? "dragging" : ""} style=${style}>
        <div part="start" ?inert=${this.collapsed && !end}><slot name="start"></slot></div>
        <div
          part="divider"
          role="separator"
          tabindex=${this.disabled ? "-1" : "0"}
          aria-label=${label}
          aria-orientation=${vertical ? "horizontal" : "vertical"}
          aria-valuenow=${this.unit === "px" && this._room ? Math.min(size, this._room) : size}
          aria-valuemin=${this.collapsible ? 0 : this.min}
          aria-valuemax=${this.max}
          aria-disabled=${this.disabled ? "true" : "false"}
          @pointerdown=${this._onPointerDown}
          @pointermove=${this._onPointerMove}
          @pointerup=${this._onPointerUp}
          @pointercancel=${this._onPointerUp}
          @keydown=${this._onKeydown}
          @dblclick=${() => this._setCollapsed(!this.collapsed)}
        ></div>
        <div part="end" ?inert=${this.collapsed && end}><slot name="end"></slot></div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-split-pane": VuSplitPane;
  }
}
