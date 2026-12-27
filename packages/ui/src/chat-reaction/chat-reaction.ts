import { html, LitElement, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { when } from "lit/directives/when.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { RollingText } from "../internals/controllers/rolling-text.js";
import { getLocale, localized, msg } from "../internals/utils/localize.js";
import { isInMoment, playMoment } from "../internals/utils/moment.js";
import {
  isExpressiveMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../internals/utils/motion.js";
import { clearSparkBurst, sparkBurst } from "../internals/utils/spark-burst.js";
import { chatReactionStyles } from "./chat-reaction.style.js";
import type { VuChatReactionToggleDetail, VuChatSize } from "./chat-reaction.types.js";

export type { VuChatReactionToggleDetail, VuChatSize } from "./chat-reaction.types.js";

/**
 * @element vu-chat-reaction
 *
 * @summary A chat reaction component with an emoji, a count, and a pressed state.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/chat-reaction
 *
 * @uiVModel selected vu-change detail=selected
 *
 * @slot emoji - Custom artwork instead of the `emoji` character; set `label` as well.
 *
 * @property {string} emoji - The emoji character. Default: `""`.
 * @property {number | undefined} count - How many people reacted; hidden when zero or unset. The app updates it.
 * @property {string} value - Value reported by `vu-change`; empty reports `emoji`. Default: `""`.
 * @property {string} label - Accessible name, e.g. "Thumbs up"; empty lets screen readers name the emoji.
 * @property {boolean} selected - The user has reacted with this. Default: `false`.
 * @property {boolean} readonly - Shows the reaction as text that cannot be pressed. Default: `false`.
 * @property {boolean} disabled - Blocks pressing and dims the button. Default: `false`.
 * @property {VuChatSize} size - Height and type scale. Default: `"sm"`.
 *
 * @fires {CustomEvent<VuChatReactionToggleDetail>} vu-change - The user added or took back this reaction.
 *
 * @csspart base - The capsule: a button, or plain text when `readonly`.
 * @csspart emoji - The emoji or slotted artwork.
 * @csspart count - The number.
 *
 * @cssproperty --chat-reaction-size - Height of the capsule.
 * @cssproperty --chat-reaction-emoji-size - Size of the emoji.
 */
@customElement("vu-chat-reaction")
@localized()
@withComponentPresets
export class VuChatReaction extends LitElement {
  static override shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static override styles = chatReactionStyles;

  private readonly _roll = new RollingText(this);

  /** The emoji character. */
  @property({ type: String }) emoji = "";
  /** How many people reacted; hidden when zero or unset. */
  @property({ type: Number }) count: number | undefined = undefined;
  /** Value reported by `vu-change`; empty reports `emoji`. */
  @property({ type: String }) value = "";
  /** Accessible name; empty lets screen readers name the emoji. */
  @property({ type: String }) label = "";
  /** The user has reacted with this. */
  @property({ type: Boolean, reflect: true }) selected = false;
  /** Shows the reaction as text that cannot be pressed. */
  @property({ type: Boolean, reflect: true }) readonly = false;
  /** Blocks pressing and dims the button. */
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** Height and type scale. */
  @property({ type: String, reflect: true }) size: VuChatSize = "sm";

  private get _count(): string {
    const count = Math.floor(Number(this.count ?? 0));
    if (!Number.isFinite(count) || count < 1) return "";
    return new Intl.NumberFormat(getLocale()).format(count);
  }

  private _onClick = (): void => {
    this.selected = !this.selected;
    this._playMoment();
    this.dispatchEvent(
      new CustomEvent<VuChatReactionToggleDetail>("vu-change", {
        detail: { value: this.value || this.emoji, selected: this.selected },
        bubbles: true,
        composed: true,
      }),
    );
  };

  /** Adding a reaction pops the emoji with a ring and sparks; taking it back only stops them. */
  private _playMoment(): void {
    const emoji = this.renderRoot.querySelector<HTMLElement>('[part="emoji"]');
    const spot = emoji?.parentElement;
    if (!emoji || !spot) return;
    if (!this.selected || !isExpressiveMotion(spot)) {
      clearSparkBurst(spot);
      if (isInMoment(emoji)) {
        playMoment(
          emoji,
          [
            { transform: "none", easing: readMotionEasing(emoji, "interactive") },
            { transform: "none" },
          ],
          { durationMs: readMotionDurationMs(emoji, "fast") },
        );
      }
      return;
    }
    playMoment(emoji, [
      { transform: "none", easing: readMotionEasing(emoji, "interactive") },
      {
        transform: "scale(0.7) rotate(-12deg)",
        offset: 0.22,
        easing: readMotionEasing(emoji, "pop"),
      },
      { transform: "none" },
    ]);
    sparkBurst(spot, { color: "var(--vu-color-accent)" });
  }

  private _renderContent() {
    const label = this.label.trim();
    const count = this._count;
    const digits = this._roll.render(count, Number(this.count ?? 0));
    /* The sparks sit on the wrapper, so they do not shrink and turn with the emoji. */
    return html`<span class="spot" aria-hidden=${label ? "true" : nothing}
        ><span part="emoji"><slot name="emoji">${this.emoji}</slot></span></span
      >${when(label, () => html`<span class="visually-hidden">${label}</span>`)}
      ${when(count, () => html`<span part="count" ?data-rolling=${this._roll.active}>${digits}${count}</span>`)}`;
  }

  override render() {
    if (this.readonly) {
      return html`<span part="base"
        >${this._renderContent()}${when(
          this.selected,
          () =>
            html`<span class="visually-hidden"
              >${msg("Your reaction", {
                desc: "Read by screen readers after a read-only emoji reaction the user made.",
              })}</span
            >`,
        )}</span
      >`;
    }
    return html`<button
      part="base"
      type="button"
      aria-pressed=${this.selected ? "true" : "false"}
      ?disabled=${this.disabled}
      @click=${this._onClick}
    >
      ${this._renderContent()}
    </button>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-chat-reaction": VuChatReaction;
  }
}
