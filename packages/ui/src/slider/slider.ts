import { html, LitElement, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { when } from "lit/directives/when.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { styleMap } from "lit/directives/style-map.js";
import { FormControlBase, type FormState } from "../internals/form/form-control-base.js";
import { FieldValidationController } from "../internals/form/field-validation-controller.js";
import {
  customFieldValidator,
  requiredFieldValidator,
} from "../internals/form/field-validation.js";
import { renderFieldErrors, renderFieldHint } from "../internals/form/field-validation-render.js";
import { isClient } from "../internals/utils/env.js";
import { localized, msg } from "../internals/utils/localize.js";
import { resolveIsRtl } from "../internals/utils/dir.js";
import {
  fractionFromPointer,
  valueFraction,
  valueThumbVars,
} from "../internals/styles/value-thumb.css.js";
import { slotOrPropVisible } from "../internals/utils/slot.js";
import {
  dispatchSliderClear,
  emitSliderChange,
  type SliderCommitHost,
} from "./internals/slider-commit.js";
import {
  handleSliderChange,
  handleSliderInput,
  type SliderInputHost,
} from "./internals/slider-input.js";
import {
  readSliderHitPx,
  sliderValueFromFraction,
  formatSliderValue,
  parseSliderFormState,
  serializeSliderFormValue,
  sliderFillPercent,
  snapSliderValue,
  clampSliderValue,
} from "./internals/slider-value.js";
import { sliderStyles } from "./slider.style.js";
import type { VuSliderSize } from "./slider.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

import type {
  VuSliderChangeDetail,
  VuSliderClearDetail,
  VuSliderInvalidDetail,
} from "./slider.types.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";
export type { VuSliderChangeDetail, VuSliderClearDetail, VuSliderInvalidDetail, VuSliderSize };

/** Keys that change a native range value (blocked while `readonly`). */
const SLIDER_VALUE_KEYS = new Set([
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "PageUp",
  "PageDown",
  "Home",
  "End",
]);

/** Validator signature for `validations` (inherited from the form control base). */
export type { VuFormValidation } from "../internals/form/form-control-base.js";

/**
 * @element vu-slider
 *
 * @summary A slider component for choosing a numeric value with label and validation.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/slider
 *
 * @uiVModel value vu-change detail=value
 *
 * @slot label - Rich label markup; takes precedence over string `label` when assigned.
 * @slot hint - Optional helper copy (HTML); overrides string `hint` when assigned.
 * @slot error - Replaces the default messages while a validation fails.
 *
 * @property {string} name - Form field name for submit (`name` attr).
 * @property {string} defaultvalue - Restored on `<form reset>` (`defaultvalue` attr).
 * @property {string} formid - External `<form>` id (`formid` attr).
 * @property {boolean} disabled - Non-interactive; blocks thumb dragging (`disabled` attr).
 * @property {boolean} readonly - Focusable but cannot change the value (`readonly` attr).
 * @property {boolean} required - Blocks valid submit when invalid (`required` attr).
 * @property {string} requiredmessage - Custom `valueMissing` message (`requiredmessage` attr).
 * @property {string} label - Plain-text label; slotted `label` wins when assigned.
 * @property {string} hint - Helper text; `hint` slot wins when assigned.
 * @property {string} id - Native host id (not re-declared; `el.id` reflects like any element).
 * @property {VuSliderSize} size - Track scale. Default: `"md"`.
 * @property {boolean} block - Stretches the control to the container width. Default: `false`.
 * @property {number} min - Minimum selectable value. Default: `0`.
 * @property {number} max - Maximum selectable value. Default: `100`.
 * @property {number} step - Step interval for snapping. Default: `1`.
 * @property {number} value - Snapped slider value. Default: `50`.
 * @property {number} displayvalue - Live visual value while dragging when `commitonly`.
 * @property {string} prefix - Text before the formatted value.
 * @property {string} suffix - Text after the formatted value.
 * @property {boolean} showvalue - Shows the formatted value summary. Default: `true`.
 * @property {boolean} commitonly - Emits `vu-change` on thumb commit only. Default: `false`.
 * @property {boolean} showerrors - Shows validation after activation (`showerrors` attr). Default: `false`.
 * @property {boolean} validationactive - Drives invalid styling after activation (`validationactive` attr). Default: `false`.
 * @property {boolean} invalid - True when last validation found errors (`invalid` attr). Default: `false`.
 * @property {string} arialabel - Names the track when no visible label is present.
 *
 * @csspart thumb-value - Value over the thumb while it is dragged, with expressive motion.
 * @csspart field - Column stacking label, header, track, hint, and error.
 * @csspart label - Label element above the control.
 * @csspart header - Row with label and value summary.
 * @csspart control - Interactive track row (`.slider-track`).
 * @csspart value - Formatted value summary.
 * @csspart affix - Prefix or suffix text in the value summary.
 * @csspart rail - Clipped rail behind the fill.
 * @csspart highlight - Accent fill from min to the current value.
 * @csspart thumb-visual - Visible thumb, centred on the native thumb.
 * @csspart thumb - Native `<input type="range">` drag target (its thumb is the pointer target).
 * @csspart hint - Neutral helper text under the track.
 * @csspart error-message - Region for `slot="error"` or stacked default validation lines.
 * @csspart error-line - One default validation string when `slot="error"` is empty.
 * @csspart text - String `label` text when the `label` slot is empty.
 *
 * @cssproperty --slider-fill-pct - Value as a percent of the span (set by the host; informational).
 * @cssproperty --slider-track-size - Rail thickness per `size`.
 * @cssproperty --slider-thumb-size - Visual thumb diameter (`--vu-thumb-size-*` by `size`).
 * @cssproperty --slider-hit - Native thumb / pointer target size (at least `--vu-target-min`).
 *
 * @method setValue - Sets value after clamp/snap and emits `vu-change`.
 * @method reset - Restores `defaultValue` and dispatches `vu-clear`.
 * @method validateInput - Runs validators and syncs validity.
 *
 * @fires {CustomEvent<VuSliderChangeDetail>} vu-change - Committed or live value update.
 * @fires {CustomEvent<VuSliderInvalidDetail>} vu-invalid - When validation messages are recomputed.
 * @fires {CustomEvent<VuSliderClearDetail>} vu-clear - After `reset()` syncs from `defaultValue`.
 */
@customElement("vu-slider")
@localized()
@withComponentPresets
export class VuSlider extends FormControlBase {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  private static _idCounter = 0;

  static override shadowRootOptions = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override styles = sliderStyles;

  /** Track scale. Default: `"md"`. */
  @property({ type: String, reflect: true }) size: VuSliderSize = "md";

  /** Stretches the control to the container width. */
  @property({ type: Boolean, reflect: true }) block = false;

  /** Minimum selectable value. */
  @property({ type: Number }) min = 0;
  /** Maximum selectable value. */
  @property({ type: Number }) max = 100;
  /** Step interval for snapping. */
  @property({ type: Number }) step = 1;
  /** Snapped slider value. */
  @property({ type: Number }) value = 50;
  /** Live visual value while dragging when `commitonly`. */
  @property({ type: Number }) displayValue = 50;

  /** Plain-text label; slotted `label` wins when assigned. */
  @property({ type: String }) label = "";
  /** Helper text; `hint` slot wins when assigned. */
  @property({ type: String }) hint = "";
  /** Text before the formatted value. */
  @property({ type: String }) override prefix = "";
  /** Text after the formatted value. */
  @property({ type: String }) suffix = "";
  /** Shows the formatted value summary. */
  /* Defaults to true, so the attribute accepts "false" (a plain boolean attribute could never
     turn it off from HTML). */
  @property({
    type: Boolean,
    reflect: true,
    converter: {
      fromAttribute: (v: string | null) => v !== null && v !== "false",
      toAttribute: (v: boolean) => (v ? "" : null),
    },
  })
  showValue = true;
  /** Emits `vu-change` on thumb commit only. */
  @property({ type: Boolean, reflect: true }) commitOnly = false;
  /** Names the track when no visible label is present. */
  @property({ type: String }) override ariaLabel = "";

  /** Host `aria-label` names the inner control (the `ariaLabel` prop maps to `arialabel`). */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "aria-label"];
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    super.attributeChangedCallback(name, old, value);
    if (name === "aria-label" && old !== value) this.requestUpdate();
  }
  /** Shows validation after activation. */
  @property({ type: Boolean, reflect: true }) showErrors = false;
  /** Drives invalid styling after activation. */
  @property({ type: Boolean, reflect: true }) validationActive = false;
  /** True when the last validation run found errors. */
  @property({ type: Boolean, reflect: true }) invalid = false;

  @state() validationErrors: string[] = [];

  private readonly _validation = new FieldValidationController(this, "vu-slider");
  private readonly _idBase = VuSlider._idCounter++;
  private readonly _labelId = `vu-slider-label-${this._idBase}`;
  private readonly _groupId = `vu-slider-group-${this._idBase}`;

  /** @internal Last value emitted by `vu-change`. */
  _lastCommitted = 50;

  private get _inputHost(): SliderInputHost {
    // eslint-disable-next-line @typescript-eslint/no-this-alias -- object-literal get/set accessors rebind `this`; the alias forwards to the element
    const host = this;
    return {
      get min() {
        return host.min;
      },
      get max() {
        return host.max;
      },
      get step() {
        return host.step;
      },
      get value() {
        return host.value;
      },
      set value(v: number) {
        host.value = v;
      },
      get displayValue() {
        return host.displayValue;
      },
      set displayValue(v: number) {
        host.displayValue = v;
      },
      get commitOnly() {
        return host.commitOnly;
      },
      get disabled() {
        return host.disabled;
      },
      get readonly() {
        return host.readonly;
      },
      requestUpdate: (name, old) => host.requestUpdate(name, old),
      onSliderChange: () => host._onSliderChange(),
    };
  }

  private get _commitHost(): SliderCommitHost {
    // eslint-disable-next-line @typescript-eslint/no-this-alias -- object-literal get/set accessors rebind `this`; the alias forwards to the element
    const host = this;
    return {
      get value() {
        return host.value;
      },
      get _lastCommitted() {
        return host._lastCommitted;
      },
      set _lastCommitted(v: number) {
        host._lastCommitted = v;
      },
      dispatchEvent: (event) => host.dispatchEvent(event),
    };
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._trackPointerId = null;
    this._setDragging(false);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.captureDefaultValue(serializeSliderFormValue(this.value));
    this._syncGeometryVars();
  }

  override firstUpdated(): void {
    this._normalizeValue();
    this._lastCommitted = this.value;
    this.syncFormValue();
    this.syncValidity();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    if (changed.has("value") && this.displayValue !== this.value) {
      this.displayValue = this.value;
    }
    if (
      changed.has("value") ||
      changed.has("displayValue") ||
      changed.has("min") ||
      changed.has("max") ||
      changed.has("step")
    ) {
      this._normalizeValue();
      this._syncGeometryVars();
    }
    /* A user change was emitted before this update, so any other value came from the app. */
    if (changed.has("value")) this._lastCommitted = this.value;
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (changed.has("value") || changed.has("name") || changed.has("disabled")) {
      this.syncFormValue();
    }
    if (
      changed.has("value") ||
      changed.has("required") ||
      changed.has("disabled") ||
      changed.has("validations")
    ) {
      this.syncValidity();
    }
  }

  protected override getFormValue(): FormState {
    if (!this.name || this.disabled) return null;
    return serializeSliderFormValue(this.value);
  }

  protected override setValueFromFormState(formState: FormState): void {
    const s = typeof formState === "string" ? formState : "";
    const parsed = parseSliderFormState(s, this);
    if (parsed === null) return;
    this.value = parsed;
    this.displayValue = parsed;
    this._lastCommitted = parsed;
    this._syncGeometryVars();
  }

  protected override getValidityAnchor(): HTMLElement | undefined {
    return this.shadowRoot?.querySelector<HTMLInputElement>('[part="thumb"]') ?? undefined;
  }

  protected override isEmpty(): boolean {
    return false;
  }

  protected override getNativeControl(): HTMLElement | null {
    return this.shadowRoot?.querySelector('[part="thumb"]') ?? null;
  }

  protected override onFormReset(): void {
    const parsed =
      parseSliderFormState(this.defaultValue, this) ??
      snapSliderValue(this, clampSliderValue(this, this.value));
    this.value = parsed;
    this.displayValue = parsed;
    this._lastCommitted = parsed;
    this._validation.clear();
    this._syncGeometryVars();
  }

  private _normalizeValue(): void {
    const snapped = snapSliderValue(this, clampSliderValue(this, this.value));
    if (this.value !== snapped) this.value = snapped;
    const displaySnapped = snapSliderValue(this, clampSliderValue(this, this.displayValue));
    if (this.displayValue !== displaySnapped) this.displayValue = displaySnapped;
  }

  private _syncGeometryVars(): void {
    if (!isClient() || typeof this.style?.setProperty !== "function") return;
    const position = this.commitOnly ? this.displayValue : this.value;
    this.style.setProperty("--slider-fill-pct", `${sliderFillPercent(this, position)}%`);
  }

  private _fieldValidators() {
    return [
      customFieldValidator(() => ""),
      requiredFieldValidator(this.required, () => this.isEmpty(), this.requiredMessage),
    ];
  }

  /** Runs validators; `vu-form` aggregates `validationErrors`. */
  validateInput(): boolean {
    return this._validation.validate(this._fieldValidators(), {
      syncValidity: () => this.syncValidity(),
    });
  }

  private _onSliderChange(): void {
    this._validation.validateNow(this._fieldValidators(), {
      syncValidity: () => this.syncValidity(),
    });
    emitSliderChange(this._commitHost);
    this.syncFormValue();
    this.syncValidity();
  }

  /** Sets value after clamp/snap and emits `vu-change`. */
  setValue(nextValue: number): void {
    const snapped = snapSliderValue(this, clampSliderValue(this, nextValue));
    if (this.value === snapped && this.displayValue === snapped) return;
    this.value = snapped;
    this.displayValue = snapped;
    this._syncGeometryVars();
    this._onSliderChange();
  }

  /** Restores `defaultValue` and dispatches `vu-clear`. */
  reset(): void {
    this.onFormReset();
    this.syncFormValue();
    this.syncValidity();
    dispatchSliderClear(this._commitHost);
  }

  private get _hasLabel(): boolean {
    return slotOrPropVisible(this, "label", this.label);
  }

  private get _groupAriaLabel(): string | typeof nothing {
    if (this._hasLabel) return nothing;
    return (
      this.ariaLabel.trim() ||
      this.getAttribute("aria-label")?.trim() ||
      this.externalLabelText() ||
      msg("Slider", { desc: "Accessible name of a slider without a label." })
    );
  }

  private get _ariaDescribedBy(): string | undefined {
    const ids = this._validation.ariaDescribedBy();
    return ids || undefined;
  }

  private get _showHeader(): boolean {
    return this.showValue || this._hasLabel;
  }

  private _formatValue(position: number): string {
    return formatSliderValue(position, this.step, this.min);
  }

  /** Spoken value including `prefix` / `suffix` (e.g. "$40"). */
  private _valueText(position: number): string {
    return `${this.prefix}${this._formatValue(position)}${this.suffix}`;
  }

  /** Readonly: keep the thumb focusable but swallow keys that would change the value. */
  private _onThumbKeydown = (e: KeyboardEvent): void => {
    if (!this.readonly) return;
    if (SLIDER_VALUE_KEYS.has(e.key)) e.preventDefault();
  };

  /** Readonly: block pointer dragging of the native thumb. */
  private _onThumbPointerdown = (e: Event): void => {
    if (this.readonly) {
      e.preventDefault();
      return;
    }
    if (this.disabled || e.type !== "pointerdown") return;
    /* Native thumb drag: `[dragging]` drops the fill / thumb easing so they track the pointer. */
    this._setDragging(true);
    const end = (): void => {
      this._setDragging(false);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  /** Pointer id of an in-progress track press (seek + drag), or `null`. */
  private _trackPointerId: number | null = null;

  private _setDragging(on: boolean): void {
    this.toggleAttribute("dragging", on);
  }

  private get _thumbInput(): HTMLInputElement | null {
    return this.renderRoot?.querySelector<HTMLInputElement>(".slider-thumb-input") ?? null;
  }

  /**
   * Track press seeks: pointer x → native-thumb fraction → snapped value, using the
   * same `tw/2 + p·(W − tw)` geometry the CSS uses for the visual thumb. Presses on the native
   * thumb itself stay native (no jump).
   */
  private _onTrackPointerdown = (e: PointerEvent): void => {
    if (this.disabled || this.readonly || e.button > 0) return;
    const input = this._thumbInput;
    if (!input || e.target === input) return;
    const track = e.currentTarget as HTMLElement;
    e.preventDefault();
    input.focus({ preventScroll: true });
    this._trackPointerId = e.pointerId;
    try {
      track.setPointerCapture?.(e.pointerId);
    } catch {
      /* Synthetic pointers (tests) have no capture target. */
    }
    this._setDragging(true);
    this._seekFromPointer(e.clientX, false);
  };

  private _onTrackPointermove = (e: PointerEvent): void => {
    if (e.pointerId !== this._trackPointerId) return;
    this._seekFromPointer(e.clientX, false);
  };

  private _onTrackPointerup = (e: PointerEvent): void => {
    if (e.pointerId !== this._trackPointerId) return;
    this._trackPointerId = null;
    const track = e.currentTarget as HTMLElement;
    if (track.hasPointerCapture?.(e.pointerId)) track.releasePointerCapture(e.pointerId);
    this._setDragging(false);
    this._seekFromPointer(e.clientX, true, e.type === "pointercancel");
  };

  private _seekFromPointer(clientX: number, commit: boolean, cancelled = false): void {
    const input = this._thumbInput;
    if (!input) return;
    const thumb = this.renderRoot.querySelector<HTMLElement>(".slider-thumb-visual");
    const fraction = fractionFromPointer(
      clientX,
      input.getBoundingClientRect(),
      readSliderHitPx(this, thumb),
      resolveIsRtl(this) ? -1 : 1,
    );
    const next = cancelled ? this.displayValue : sliderValueFromFraction(this, fraction);
    if (this.commitOnly) {
      this.displayValue = next;
      if (!commit) return;
      this.value = next;
      this._onSliderChange();
      return;
    }
    if (next === this.value) return;
    this.value = next;
    this.displayValue = next;
    this._onSliderChange();
  }

  override render() {
    const hasLabel = this._hasLabel;
    const describedBy = this._ariaDescribedBy;
    const shown = this.commitOnly ? this.displayValue : this.value;
    const thumbInvalid = this.invalid || this._validation.showError;
    const trackVars = valueThumbVars(valueFraction(this.displayValue, this.min, this.max));

    return html`
      <div class="slider-field" part="field">
        <div class="slider-header" part="header">
          <label id=${this._labelId} class="slider-label" part="label">
            <slot name="label">
              ${this.label ? html`<span part="text">${this.label}</span>` : nothing}
            </slot>
          </label>
          ${when(
            this.showValue,
            () => html`
              <div class="slider-value" part="value" aria-live="polite">
                ${when(
                  this.prefix,
                  () => html` <span class="slider-affix" part="affix">${this.prefix}</span> `,
                )}
                ${this._formatValue(shown)}
                ${when(
                  this.suffix,
                  () => html` <span class="slider-affix" part="affix">${this.suffix}</span> `,
                )}
              </div>
            `,
          )}
        </div>

        <div
          id=${this._groupId}
          class="slider-track"
          part="control"
          role="group"
          aria-labelledby=${hasLabel ? this._labelId : nothing}
          aria-label=${this._groupAriaLabel as string | typeof nothing}
          aria-describedby=${ifDefined(describedBy)}
          style=${styleMap(trackVars)}
          @pointerdown=${this._onTrackPointerdown}
          @pointermove=${this._onTrackPointermove}
          @pointerup=${this._onTrackPointerup}
          @pointercancel=${this._onTrackPointerup}
        >
          <div class="slider-rail" part="rail">
            <div class="slider-highlight" part="highlight"></div>
          </div>
          <div class="slider-thumb-rail">
            <div class="slider-thumb-visual" part="thumb-visual" aria-hidden="true">
              <span class="slider-bubble" part="thumb-value"
                >${this._valueText(this.displayValue)}</span
              >
            </div>
          </div>

          <input
            class="slider-thumb-input"
            part="thumb"
            type="range"
            min=${this.min}
            max=${this.max}
            step=${this.step}
            .value=${String(this.displayValue)}
            ?disabled=${this.disabled}
            aria-readonly=${this.readonly ? "true" : nothing}
            aria-labelledby=${hasLabel ? this._labelId : nothing}
            aria-label=${hasLabel ? nothing : (this._groupAriaLabel as string)}
            aria-valuetext=${this._valueText(this.displayValue)}
            aria-invalid=${thumbInvalid ? "true" : "false"}
            @keydown=${this._onThumbKeydown}
            @pointerdown=${this._onThumbPointerdown}
            @mousedown=${this._onThumbPointerdown}
            @input=${(e: Event) => handleSliderInput(this._inputHost, e)}
            @change=${(e: Event) => handleSliderChange(this._inputHost, e)}
          />
        </div>

        ${when(this._validation.showHint, () =>
          renderFieldHint({
            hintId: this._validation.hintId,
            hintText: this.hint,
            hintClass: "slider-hint field-hint",
            hintTag: "div",
            ariaLive: "polite",
          }),
        )}
        ${when(this._validation.showError, () =>
          renderFieldErrors({
            errorId: this._validation.errorId,
            errors: this.validationErrors,
            errorMessageClass: "error-message field-error-message",
            errorLineClass: "slider-error-line field-error-line",
          }),
        )}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-slider": VuSlider;
  }
}
