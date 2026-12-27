import { html, LitElement, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { when } from "lit/directives/when.js";
import { ArriveOnce } from "../internals/controllers/arrive-once.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";
import { getDeepActiveElement } from "../internals/utils/focus.js";
import { isExpressiveMotion } from "../internals/utils/motion.js";
import { staggerEnter } from "../internals/utils/stagger.js";
import { VuIcon } from "../icon/icon.js";
import { emptyStateStyles } from "./empty-state.style.js";
import type {
  VuEmptyStateHeadingLevel,
  VuEmptyStateSize,
  VuEmptyStateVariant,
} from "./empty-state.types.js";

export type {
  VuEmptyStateHeadingLevel,
  VuEmptyStateSize,
  VuEmptyStateVariant,
} from "./empty-state.types.js";

/**
 * @element vu-empty-state
 *
 * @summary An empty state component with media, heading, description, and actions.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/empty-state
 * @dependency vu-icon
 *
 * @slot media - Image, avatar or illustration above the heading; replaces `icon`.
 * @slot - Extra content under the description.
 * @slot actions - Buttons or links that get the user started.
 *
 * @property {string} heading - What is empty, e.g. "No invoices yet".
 * @property {string} description - Why it is empty or what to do next.
 * @property {string} icon - Icon name (`prefix:name`) drawn in a tile when `media` is empty.
 * @property {VuEmptyStateVariant} variant - `ghost` paints nothing; `outline` draws a hairline panel. Default: `"ghost"`.
 * @property {VuEmptyStateSize} size - Padding, media and type scale. Default: `"md"`.
 * @property {VuEmptyStateHeadingLevel} headingLevel - `aria-level` of the heading (1–6; attribute `headinglevel`); `0` renders plain text, e.g. inside a grid. Default: `3`.
 *
 * @csspart base - The panel.
 * @csspart media - Icon tile or slotted media.
 * @csspart heading - Heading.
 * @csspart description - Description.
 * @csspart actions - Actions row.
 *
 * @cssproperty --empty-state-pad - Space above and below the content.
 * @cssproperty --empty-state-media-size - Size of the icon tile.
 */
@customElement("vu-empty-state")
@withComponentPresets
export class VuEmptyState extends LitElement {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  static override styles = emptyStateStyles;

  static dependencies: Record<string, CustomElementConstructor> = { "vu-icon": VuIcon };

  /** What is empty. */
  @property({ type: String }) heading = "";
  /** Why it is empty or what to do next. */
  @property({ type: String }) description = "";
  /** Icon name drawn in a tile when `media` is empty. */
  @property({ type: String }) icon = "";
  /** Surface paint. */
  @property({ type: String, reflect: true }) variant: VuEmptyStateVariant = "ghost";
  /** Padding, media and type scale. */
  @property({ type: String, reflect: true }) size: VuEmptyStateSize = "md";
  /** `aria-level` of the heading; `0` renders plain text. */
  @property({ type: Number }) headingLevel: VuEmptyStateHeadingLevel = 3;

  private readonly _entrance = new ArriveOnce(this, () => this._arrive());

  protected override updated(): void {
    this._entrance.ready();
  }

  /** Picture, texts and actions settle in one after the other. */
  private _arrive(): void {
    /* The search that is being typed found nothing: typing never plays anything. */
    if (getDeepActiveElement()?.matches("input, textarea, [contenteditable]")) return;
    const parts = [...this.renderRoot.querySelectorAll('[part="base"] > *')].flatMap((el) =>
      el instanceof HTMLSlotElement ? el.assignedElements({ flatten: true }) : [el],
    );
    staggerEnter(
      parts.filter((el) => el.getClientRects().length),
      { scope: this, scale: 1, offset: { y: isExpressiveMotion(this) ? 8 : 4 } },
    );
  }

  private get _level(): number {
    const level = Math.trunc(Number(this.headingLevel));
    return level >= 0 && level <= 6 ? level : 3;
  }

  override render() {
    const icon = this.icon.trim();
    return html`
      <div part="base">
        <div part="media" class=${classMap({ "has-icon": !!icon })}>
          <slot name="media"
            >${when(
              icon,
              () =>
                html`<span class="icon" aria-hidden="true"><vu-icon icon=${icon}></vu-icon></span>`,
            )}</slot
          >
        </div>
        ${when(
          this.heading.trim(),
          () =>
            html`<div
              part="heading"
              role=${this._level ? "heading" : nothing}
              aria-level=${this._level || nothing}
            >
              ${this.heading}
            </div>`,
        )}
        ${when(this.description.trim(), () => html`<p part="description">${this.description}</p>`)}
        <slot></slot>
        <div part="actions"><slot name="actions"></slot></div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-empty-state": VuEmptyState;
  }
}
