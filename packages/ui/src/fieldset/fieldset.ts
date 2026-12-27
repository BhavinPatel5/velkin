import { html, LitElement, nothing, type PropertyValues } from "lit";
import { customElement, property } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { styleMap } from "lit/directives/style-map.js";
import { LightDomReadyController } from "../internals/controllers/light-dom-ready.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";
import { slotOrPropVisible } from "../internals/utils/slot.js";
import { FieldsetDisabler } from "./internals/fieldset-disable.js";
import { fieldsetStyles } from "./fieldset.style.js";
import type { VuFieldsetSize, VuFieldsetVariant } from "./fieldset.types.js";

export type { VuFieldsetSize, VuFieldsetVariant } from "./fieldset.types.js";

/**
 * @element vu-fieldset
 *
 * @summary A fieldset component with a legend, description, error text, columns, and actions.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/fieldset
 *
 * @slot - The fields.
 * @slot legend - Rich legend; takes precedence over string `legend`. Controls in it stay usable while the fieldset is disabled.
 * @slot description - Rich description; takes precedence over string `description`.
 * @slot error - Rich error text; takes precedence over string `error`.
 * @slot actions - Buttons below the fields.
 *
 * @property {string} legend - Name of the group, e.g. "Billing address".
 * @property {string} description - Help text under the legend.
 * @property {string} error - What is wrong with the group as a whole.
 * @property {boolean} disabled - Disables every field inside; each one gets its own state back afterwards. Default: `false`.
 * @property {number} columns - Most columns to lay the fields out in; fewer when there is no room. Default: `1`.
 * @property {VuFieldsetVariant} variant - Surface, as on `vu-card`; `ghost` has none and no padding. Default: `"ghost"`.
 * @property {VuFieldsetSize} size - Padding, gaps and legend size. Default: `"md"`.
 *
 * @csspart base - The group and its surface.
 * @csspart legend - Legend.
 * @csspart description - Description.
 * @csspart fields - Grid around the fields.
 * @csspart error-message - Error region.
 * @csspart actions - Row of buttons.
 *
 * @cssproperty --fieldset-pad - Inner padding.
 * @cssproperty --fieldset-gap - Space between the fields.
 * @cssproperty --fieldset-column-min - Narrowest a column gets before the fields use fewer columns.
 */
@customElement("vu-fieldset")
@withComponentPresets
export class VuFieldset extends LitElement {
  private static _idCounter = 0;

  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  private readonly _lightDom = new LightDomReadyController(this);
  static override styles = fieldsetStyles;

  /** Name of the group. */
  @property({ type: String }) legend = "";
  /** Help text under the legend. */
  @property({ type: String }) description = "";
  /** What is wrong with the group as a whole. */
  @property({ type: String }) error = "";
  /** Disables every field inside; each one gets its own state back afterwards. */
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** Most columns to lay the fields out in. */
  @property({ type: Number }) columns = 1;
  /** Surface, as on `vu-card`; `ghost` has none and no padding. */
  @property({ type: String, reflect: true }) variant: VuFieldsetVariant = "ghost";
  /** Padding, gaps and legend size. */
  @property({ type: String, reflect: true }) size: VuFieldsetSize = "md";

  private readonly _id = `vu-fieldset-${VuFieldset._idCounter++}`;
  private readonly _disabler = new FieldsetDisabler(this);

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated && this.disabled) this._disabler.start();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._disabler.stop();
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (!changed.has("disabled") || !this.isConnected) return;
    if (this.disabled) this._disabler.start();
    else this._disabler.stop();
  }

  /** Slotted legend, description or error came or went: refresh the group's name and description. */
  private readonly _onTextSlotChange = (): void => {
    this.requestUpdate();
  };

  /** Kept while the region closes, so the text does not vanish before it. */
  private _shownError = "";

  override render() {
    if (this.error.trim()) this._shownError = this.error;
    const has = (slot: "legend" | "description" | "error") =>
      this._lightDom.ready ? slotOrPropVisible(this, slot, this[slot]) : !!this[slot].trim();
    const describedBy = [
      has("description") ? `${this._id}-description` : "",
      has("error") ? `${this._id}-error` : "",
    ]
      .filter(Boolean)
      .join(" ");
    const columns = Math.min(6, Math.max(1, Math.floor(this.columns) || 1));
    return html`
      <div
        part="base"
        role="group"
        aria-labelledby=${has("legend") ? `${this._id}-legend` : nothing}
        aria-describedby=${describedBy || nothing}
        aria-disabled=${this.disabled ? "true" : nothing}
      >
        <div
          part="legend"
          id="${this._id}-legend"
          class=${classMap({ "has-text": !!this.legend.trim(), described: has("description") })}
        >
          <slot name="legend" @slotchange=${this._onTextSlotChange}>${this.legend}</slot>
        </div>
        <div
          part="description"
          id="${this._id}-description"
          class=${classMap({ "field-hint": true, "has-text": !!this.description.trim() })}
        >
          <slot name="description" @slotchange=${this._onTextSlotChange}>${this.description}</slot>
        </div>
        <div
          part="fields"
          class=${classMap({ grid: columns > 1 })}
          style=${styleMap({ "--_columns": columns > 1 ? String(columns) : undefined })}
        >
          <slot></slot>
        </div>
        <div
          part="error-message"
          id="${this._id}-error"
          class="field-error-message"
          aria-live="polite"
        >
          <div class="error-reveal" ?data-visible=${has("error")}>
            <div class="error-text">
              <slot name="error" @slotchange=${this._onTextSlotChange}
                ><div class="field-error-line">
                  <span class="field-error-text">${this._shownError}</span>
                </div></slot
              >
            </div>
          </div>
        </div>
        <div part="actions"><slot name="actions"></slot></div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-fieldset": VuFieldset;
  }
}
