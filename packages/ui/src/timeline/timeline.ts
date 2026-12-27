import { html, LitElement, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { ArriveOnce } from "../internals/controllers/arrive-once.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { isExpressiveMotion } from "../internals/utils/motion.js";
import { staggerEnter } from "../internals/utils/stagger.js";
import { VuTimelineItem } from "../timeline-item/timeline-item.js";
import { timelineStyles } from "./timeline.style.js";
import type { VuTimelineLayout, VuTimelineSize } from "./timeline.types.js";

export type { VuTimelineLayout, VuTimelineSize } from "./timeline.types.js";

/** Later items are there from the start: they are out of view while the first ones arrive. */
const MAX_ARRIVING = 30;

/**
 * @element vu-timeline
 *
 * @summary A timeline component with a marker rail, item states, and one-sided or alternating layout.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/timeline
 * @dependency vu-timeline-item
 *
 * @slot - `vu-timeline-item` elements, in order.
 *
 * @property {VuTimelineLayout} layout - `start` keeps the rail at the start edge; `alternate` centres it and switches sides per item, back to one side when narrow. Default: `"start"`.
 * @property {VuTimelineSize} size - Density, applied to every item; `sm` is compact. Default: `"md"`.
 * @property {string} label - Accessible name for the list. Default: `""`.
 *
 * @csspart base - The list.
 */
@customElement("vu-timeline")
@withComponentPresets
export class VuTimeline extends LitElement {
  static override styles = timelineStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-timeline-item": VuTimelineItem,
  };

  /** Rail position. */
  @property({ type: String, reflect: true }) layout: VuTimelineLayout = "start";
  /** Density, applied to every item. */
  @property({ type: String, reflect: true }) size: VuTimelineSize = "md";
  /** Accessible name for the list. */
  @property({ type: String }) label = "";

  private readonly _entrance = new ArriveOnce(this, () => this._arrive());

  protected override updated(): void {
    this._syncItems();
  }

  private get _items(): VuTimelineItem[] {
    return [...this.querySelectorAll<VuTimelineItem>(":scope > vu-timeline-item")];
  }

  private _syncItems = (): void => {
    const items = this._items;
    for (const item of items) {
      item.layout = this.layout;
      item.size = this.size;
    }
    if (!items.length || this._entrance.done) return;
    void Promise.all(items.map((item) => item.updateComplete)).then(() => this._entrance.ready());
  };

  /** Items settle in one after the other, and each draws its line on to the next. */
  private _arrive(): void {
    const items = this._items.slice(0, MAX_ARRIVING);
    const lines = items.map((item) => item.renderRoot.querySelector('[part="connector"]')!);
    const y = isExpressiveMotion(this) ? 8 : 4;
    staggerEnter(items, { scope: this, scale: 1, offset: { y } });
    staggerEnter(lines, { scope: this, hiddenFrame: { opacity: 1, transform: "scaleY(0)" } });
  }

  override render() {
    return html`<div part="base" role="list" aria-label=${this.label.trim() || nothing}>
      <slot @slotchange=${this._syncItems}></slot>
    </div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-timeline": VuTimeline;
  }
}
