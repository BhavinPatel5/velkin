import { html, LitElement } from "lit";
import { customElement, property } from "lit/decorators.js";
import { when } from "lit/directives/when.js";
import type { VuChatSize } from "../internals/ai/chat-types.js";
import { chatWelcomeStyles } from "./chat-welcome.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";
import { ArriveOnce } from "../internals/controllers/arrive-once.js";
import { optionTravel } from "../internals/ai/option-wave.js";
import { staggerEnter } from "../internals/utils/stagger.js";

export type { VuChatSize } from "./chat-welcome.types.js";

/** These bring their own rows, which join the wave one by one. */
const OPTIONS = "vu-chat-prompts, vu-chat-suggestions";

/**
 * @element vu-chat-welcome
 * @summary A chat welcome component for empty-state thread heroes.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/chat-welcome
 * @slot media - Optional media above the heading.
 * @slot actions - CTA row under the description.
 * @slot - Extra body under the description.
 * @property {string} heading - Welcome title.
 * @property {string} description - Supporting copy.
 * @property {VuChatSize} size - Padding and type scale.
 * @csspart base - Outer surface.
 * @csspart media - Media region.
 * @csspart heading - Heading.
 * @csspart description - Description.
 * @csspart actions - Actions row.
 */
@customElement("vu-chat-welcome")
@withComponentPresets
export class VuChatWelcome extends LitElement {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  static override styles = chatWelcomeStyles;
  /** Welcome title. */
  @property({ type: String }) heading = "";
  /** Supporting copy. */
  @property({ type: String }) description = "";
  /** Padding and type scale. */
  @property({ type: String, reflect: true }) size: VuChatSize = "md";

  private readonly _entrance = new ArriveOnce(this, () => this._arrive());

  protected override updated(): void {
    this._entrance.ready();
  }

  /** Picture, title, text and prompts settle in one after the other. */
  private _arrive(): void {
    const slotted = [...this.renderRoot.querySelectorAll("slot:not([name])")].flatMap((slot) =>
      (slot as HTMLSlotElement).assignedElements({ flatten: true }),
    );
    const parts = [...this.renderRoot.querySelectorAll('[part="base"] > *')].flatMap((el) =>
      el.localName === "slot"
        ? slotted.flatMap((s) => (s.matches(OPTIONS) ? [...s.children] : [s]))
        : [el],
    );
    /* Prompts have no place of their own before they have rendered; still before the paint. */
    void Promise.all(slotted.map((el) => (el as LitElement).updateComplete)).then(() =>
      staggerEnter(
        parts.filter((el) => el.getClientRects().length),
        { scope: this, scale: 1, offset: { y: optionTravel(this) } },
      ),
    );
  }

  override render() {
    /* The heading tracks `heading` alone — slotted body copy must not emit an empty h2. */
    return html`
      <div part="base">
        <div part="media">
          <slot name="media"></slot>
        </div>
        ${when(this.heading.trim(), () => html`<h2 part="heading">${this.heading}</h2>`)}
        ${when(this.description.trim(), () => html`<p part="description">${this.description}</p>`)}
        <slot></slot>
        <div part="actions">
          <slot name="actions"></slot>
        </div>
      </div>
    `;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    "vu-chat-welcome": VuChatWelcome;
  }
}
