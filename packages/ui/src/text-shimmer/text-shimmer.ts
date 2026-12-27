import { html, LitElement, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { textShimmerStyles } from "./text-shimmer.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import {
  bindAnimationFinish,
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../internals/utils/motion.js";

/**
 * @element vu-text-shimmer
 * @summary A text shimmer component for streaming, thinking, and loading labels.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/text-shimmer
 * @slot - Label text (plain text).
 * @property {string} text - Label text when the default slot is empty.
 * @property {boolean} active - Runs the shimmer; when false the label renders as plain text. Default: `true`.
 * @cssproperty --text-shimmer-spread - Width of the moving highlight. Default: `4ch`.
 * @cssproperty --text-shimmer-duration - One sweep across the label. Default: `1.8s`.
 * @csspart text - Readable text layer.
 * @csspart highlight - Decorative full-strength copy revealed by the moving highlight.
 */
@customElement("vu-text-shimmer")
@withComponentPresets
export class VuTextShimmer extends LitElement {
  static override styles = textShimmerStyles;

  /** Label text when the default slot is empty. */
  @property({ type: String }) text = "";

  /** Runs the shimmer; when false the label renders as plain text. */
  @property({ type: Boolean, reflect: true, converter: defaultTruePresenceConverter }) active =
    true;

  /** Slotted text mirrored into the decorative highlight layer. */
  @state() private _slotText = "";

  /** The work ended: the highlight stays for as long as it fades out. */
  @state() private _settling = false;
  private _fades: Animation[] = [];

  /** Text changed in place fires no `slotchange`, so the slotted nodes are watched too. */
  private _textObserver: MutationObserver | null = null;

  private _slottedNodes(): Node[] {
    const slot = this.renderRoot.querySelector("slot");
    /* Without assigned nodes, flattening returns the `text` fallback, which render() reads itself. */
    return slot?.assignedNodes().length ? slot.assignedNodes({ flatten: true }) : [];
  }

  private _readSlot = () => {
    this._slotText = this._slottedNodes()
      .map((n) => n.textContent ?? "")
      .join("")
      .trim();
  };

  private _onSlotChange = () => {
    this._readSlot();
    this._watchSlot();
  };

  private _watchSlot() {
    this._textObserver?.disconnect();
    if (typeof MutationObserver === "undefined") return;
    this._textObserver ??= new MutationObserver(this._readSlot);
    for (const node of this._slottedNodes()) {
      this._textObserver.observe(node, { characterData: true, childList: true, subtree: true });
    }
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated) this._onSlotChange();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._textObserver?.disconnect();
    this._stopFades();
    this._settling = false;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!changed.has("active")) return;
    this._settling =
      !this.active &&
      changed.get("active") === true &&
      typeof this.animate === "function" &&
      !prefersReducedMotion();
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (!changed.has("active")) return;
    this._stopFades();
    if (this._settling) this._settle();
  }

  private _stopFades() {
    for (const fade of this._fades) fade.cancel();
    this._fades = [];
  }

  /** The shine keeps moving while it fades and the text returns to its full colour. */
  private _settle() {
    const [text, shine] = ["text", "highlight"].map((part) =>
      this.renderRoot.querySelector<HTMLElement>(`[part="${part}"]`),
    );
    if (!text || !shine) return;
    const duration = readMotionDurationMs(this, "slow");
    const timing = { duration, easing: readMotionEasing(this, "interactive") };
    const quiet = "color-mix(in oklab, currentColor 40%, var(--vu-color-muted))";
    const out = shine.animate([{ opacity: 1 }, { opacity: 0 }], { ...timing, fill: "forwards" });
    this._fades = [out, text.animate([{ color: quiet }, {}], timing)];
    bindAnimationFinish(out, duration, () => (this._settling = false));
  }

  override render() {
    const label = this._slotText || this.text;
    return html`<span part="text"><slot @slotchange=${this._onSlotChange}>${this.text}</slot></span
      >${
        (this.active || this._settling) && label
          ? html`<span part="highlight" aria-hidden="true">${label}</span>`
          : nothing
      }`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-text-shimmer": VuTextShimmer;
  }
}
