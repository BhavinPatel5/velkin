import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { when } from "lit/directives/when.js";
import { stepStatusText } from "../internals/ai/step-mark.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";
import { ICONS } from "../internals/icon.js";
import { playMoment } from "../internals/utils/moment.js";
import { readMotionDurationMs, readMotionEasing } from "../internals/utils/motion.js";
import { hasLightChildrenInSlot } from "../internals/utils/slot.js";
import { VuIcon } from "../icon/icon.js";
import { timelineItemStyles } from "./timeline-item.style.js";
import type {
  VuTimelineItemStatus,
  VuTimelineLayout,
  VuTimelineSize,
} from "./timeline-item.types.js";

export type {
  VuTimelineItemStatus,
  VuTimelineLayout,
  VuTimelineSize,
} from "./timeline-item.types.js";

/** Marks drawn when a state has no `icon` of its own. */
const STATUS_ICONS: Partial<Record<VuTimelineItemStatus, string>> = {
  complete: ICONS.check,
  error: ICONS.close,
};

/**
 * @element vu-timeline-item
 *
 * @summary A timeline item component with a marker, state, time, and details.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/timeline
 * @dependency vu-icon
 *
 * @slot - Details under the description.
 * @slot marker - Replaces the marker, e.g. with a `vu-avatar`.
 * @slot time - Rich time, e.g. a `<time>` element; takes precedence over string `time`.
 *
 * @property {VuTimelineItemStatus} status - `pending`, `active`, `complete` or `error`; empty draws a plain dot. Default: `""`.
 * @property {string} heading - What happened.
 * @property {string} description - Supporting text under the heading.
 * @property {string} time - When it happened, as shown, e.g. "2:41 PM".
 * @property {string} icon - Marker icon name (`prefix:name`); empty uses the mark for `status`.
 * @property {VuTimelineLayout} layout - Set by the parent `vu-timeline`. Default: `"start"`.
 * @property {VuTimelineSize} size - Set by the parent `vu-timeline`. Default: `"md"`.
 *
 * @csspart base - Rail and body.
 * @csspart rail - Marker and connector column.
 * @csspart marker - The marker.
 * @csspart connector - Line to the next item.
 * @csspart body - Text column.
 * @csspart header - Heading and time.
 * @csspart heading - Heading.
 * @csspart time - Time.
 * @csspart description - Description.
 *
 * @cssproperty --timeline-marker-size - Marker size; like the others, can be set once on `vu-timeline`.
 * @cssproperty --timeline-gap - Space between the rail and the text.
 * @cssproperty --timeline-item-gap - Space under each item.
 * @cssproperty --timeline-connector - Connector colour.
 */
@customElement("vu-timeline-item")
@localized()
@withComponentPresets
export class VuTimelineItem extends LitElement {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  static override styles = timelineItemStyles;

  static dependencies: Record<string, CustomElementConstructor> = { "vu-icon": VuIcon };

  /** State of the event; empty draws a plain dot. */
  @property({ type: String, reflect: true }) status: VuTimelineItemStatus = "";
  /** What happened. */
  @property({ type: String }) heading = "";
  /** Supporting text under the heading. */
  @property({ type: String }) description = "";
  /** When it happened, as shown. */
  @property({ type: String }) time = "";
  /** Marker icon name; empty uses the mark for `status`. */
  @property({ type: String }) icon = "";
  /** Set by the parent `vu-timeline`. */
  @property({ type: String, reflect: true }) layout: VuTimelineLayout = "start";
  /** Set by the parent `vu-timeline`. */
  @property({ type: String, reflect: true }) size: VuTimelineSize = "md";

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute("role")) this.setAttribute("role", "listitem");
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (!changed.has("status")) return;
    if (this.status === "active") this.setAttribute("aria-current", "step");
    else if (changed.get("status") === "active") this.removeAttribute("aria-current");
    /* Not on the first render, nor when the event goes back to waiting. */
    if (changed.get("status") === undefined || !this.status || this.status === "pending") return;
    const marker = this.renderRoot.querySelector<HTMLElement>('[part="marker"]');
    if (!marker) return;
    playMoment(
      marker,
      [{ transform: "scale(0.6)", easing: readMotionEasing(marker, "pop") }, { transform: "none" }],
      { durationMs: readMotionDurationMs(marker, "slow") },
    );
  }

  override render() {
    const icon = this.icon.trim() || STATUS_ICONS[this.status];
    const custom = hasLightChildrenInSlot(this, "marker");
    const statusText = this.status ? stepStatusText(this.status) : "";
    return html`
      <div part="base">
        <span part="rail">
          <span
            part="marker"
            class=${classMap({ filled: !!icon && !custom })}
            aria-hidden=${custom ? nothing : "true"}
          >
            <slot name="marker" @slotchange=${() => this.requestUpdate()}
              >${
                icon ? html`<vu-icon icon=${icon}></vu-icon>` : html`<span class="dot"></span>`
              }</slot
            >
          </span>
          <span part="connector" aria-hidden="true"></span>
        </span>
        <div part="body">
          <div part="header">
            ${when(statusText, () => html`<span class="visually-hidden">${statusText}: </span>`)}
            ${when(this.heading.trim(), () => html`<span part="heading">${this.heading}</span>`)}
            <span part="time" class=${classMap({ "has-text": !!this.time.trim() })}
              ><slot name="time">${this.time}</slot></span
            >
          </div>
          ${when(
            this.description.trim(),
            () => html`<div part="description">${this.description}</div>`,
          )}
          <slot></slot>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-timeline-item": VuTimelineItem;
  }
}
