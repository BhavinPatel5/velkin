import { html, LitElement, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { VuTimelineItem } from "../timeline-item/timeline-item.js";
import { timelineStyles } from "./timeline.style.js";
import type { VuTimelineLayout, VuTimelineSize } from "./timeline.types.js";

export type { VuTimelineLayout, VuTimelineSize } from "./timeline.types.js";

/**
 * @element vu-timeline
 *
 * @summary A timeline component with a marker rail, item states, and one-sided or alternating layout.
 *
 * @status experimental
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

  protected override updated(): void {
    this._syncItems();
  }

  private _syncItems = (): void => {
    for (const item of this.querySelectorAll<VuTimelineItem>(":scope > vu-timeline-item")) {
      item.layout = this.layout;
      item.size = this.size;
    }
  };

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
