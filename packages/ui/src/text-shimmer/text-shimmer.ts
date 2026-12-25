import { html, LitElement, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { textShimmerStyles } from "./text-shimmer.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";

/**
 * @element vu-text-shimmer
 * @summary A text shimmer component for streaming, thinking, and loading labels.
 * @status experimental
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
  }

  override render() {
    const label = this._slotText || this.text;
    return html`<span part="text"><slot @slotchange=${this._onSlotChange}>${this.text}</slot></span
      >${
        this.active && label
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
