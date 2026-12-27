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
import { slotOrPropVisible } from "../internals/utils/slot.js";
import { resolveIsRtl } from "../internals/utils/dir.js";
import {
  fractionFromPointer,
  valueFraction,
  valueThumbVars,
} from "../internals/styles/value-thumb.css.js";
import { readSliderHitPx, sliderValueFromFraction } from "../slider/internals/slider-value.js";
import {
  dispatchRangeClear,
  emitRangeChange,
  type RangeCommitHost,
} from "./internals/range-commit.js";
import {
  handleRangeFromChange,
  handleRangeFromInput,
  handleRangeToChange,
  handleRangeToInput,
  type RangeInputHost,
} from "./internals/range-input.js";
import {
  coerceRangeSelection,
  formatRangeEndpoint,
  normalizeRangeSelection,
  parseRangeFormState,
  rangeHighlightPercents,
  serializeRangeFormValue,
} from "./internals/range-value.js";
import { rangeStyles } from "./range.style.js";
import type { VuRangeSize } from "./range.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

import type {
  VuRangeChangeDetail,
  VuRangeClearDetail,
  VuRangeInvalidDetail,
} from "./range.types.js";
import { RollingText } from "../internals/controllers/rolling-text.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";
export type { VuRangeChangeDetail, VuRangeClearDetail, VuRangeInvalidDetail, VuRangeSize };

/** Keys that change a native range value (blocked while `readonly`). */
const RANGE_VALUE_KEYS = new Set([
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
 * @element vu-range
 *
 * @summary A range slider component for choosing a min-max interval with validation.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/slider
 *
 * @uiVModel from vu-change detail=from
 * @uiVModel to vu-change detail=to
 *
 * @slot label - Rich label markup; takes precedence over string `label` when assigned.
 * @slot hint - Optional helper copy (HTML); overrides string `hint` when assigned.
 * @slot error - Replaces the default messages while a validation fails.
 *
 * @property {string} name - Form field name for submit (`name` attr).
 * @property {string} defaultvalue - Restored on `<form reset>` as `"from,to"` (`defaultvalue` attr).
 * @property {string} formid - External `<form>` id (`formid` attr).
 * @property {boolean} disabled - Non-interactive; blocks thumb dragging (`disabled` attr).
 * @property {boolean} readonly - Focusable but cannot change the range (`readonly` attr).
 * @property {boolean} required - Blocks valid submit when invalid (`required` attr).
 * @property {string} requiredmessage - Custom `valueMissing` message (`requiredmessage` attr).
 * @property {string} label - Plain-text label; slotted `label` wins when assigned.
 * @property {string} hint - Helper text; `hint` slot wins when assigned.
 * @property {string} id - Native host id (not re-declared; `el.id` reflects like any element).
 * @property {VuRangeSize} size - Track scale. Default: `"md"`.
 * @property {boolean} block - Stretches the control to the container width. Default: `false`.
 * @property {number} from - Lower bound of the selected range. Default: `20`.
 * @property {number} to - Upper bound of the selected range. Default: `80`.
 * @property {number} min - Minimum selectable value. Default: `0`.
 * @property {number} max - Maximum selectable value. Default: `100`.
 * @property {number} step - Step interval for snapping. Default: `10`.
 * @property {string} prefix - Text before each formatted endpoint.
 * @property {string} suffix - Text after each formatted endpoint.
 * @property {boolean} showvalue - Shows the formatted value summary. Default: `true`.
 * @property {boolean} commitonly - Emits `vu-change` on thumb commit only. Default: `false`.
 * @property {boolean} showerrors - Shows validation after activation (`showerrors` attr). Default: `false`.
 * @property {boolean} validationactive - Drives invalid styling after activation (`validationactive` attr). Default: `false`.
 * @property {boolean} invalid - True when last validation found errors (`invalid` attr). Default: `false`.
 * @property {string} arialabel - Names the track when no visible label is present.
 *
 * @csspart thumb-value - Value over a thumb while it is dragged, with expressive motion.
 * @csspart field - Column stacking label, header, track, hint, and error.
 * @csspart label - Label element above the control.
 * @csspart header - Row with label and value summary.
 * @csspart control - Interactive track row (`.range-track`).
 * @csspart value - Formatted `from`–`to` summary.
 * @csspart affix - Prefix or suffix text in the value summary.
 * @csspart rail - Clipped rail behind the selected segment.
 * @csspart highlight - Selected range segment.
 * @csspart thumb-from-visual - Visible lower thumb, centred on the native lower thumb.
 * @csspart thumb-to-visual - Visible upper thumb, centred on the native upper thumb.
 * @csspart thumb-from - Lower native `<input type="range">` (its thumb is the pointer target).
 * @csspart thumb-to - Upper native `<input type="range">` (its thumb is the pointer target).
 * @csspart hint - Neutral helper text under the track.
 * @csspart error-message - Region for `slot="error"` or stacked default validation lines.
 * @csspart error-line - One default validation string when `slot="error"` is empty.
 * @csspart text - String `label` text when the `label` slot is empty.
 *
 * @cssproperty --range-from-pct - `from` as a percent of the span (set by the host; informational).
 * @cssproperty --range-highlight-size - Selected span as a percent (set by the host; informational).
 * @cssproperty --range-track-size - Rail thickness per `size`.
 * @cssproperty --range-thumb-size - Visual thumb diameter (`--vu-thumb-size-*` by `size`).
 * @cssproperty --range-hit - Native thumb / pointer target size (at least `--vu-target-min`).
 *
 * @method setRange - Sets and normalizes the selected range; emits `vu-change`.
 * @method reset - Restores `defaultValue` and dispatches `vu-clear`.
 * @method validateInput - Runs validators and syncs validity.
 *
 * @fires {CustomEvent<VuRangeChangeDetail>} vu-change - Committed or live range update.
 * @fires {CustomEvent<VuRangeInvalidDetail>} vu-invalid - When validation messages are recomputed.
 * @fires {CustomEvent<VuRangeClearDetail>} vu-clear - After `reset()` syncs from `defaultValue`.
 */
@customElement("vu-range")
@localized()
@withComponentPresets
export class VuRange extends FormControlBase {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  private static _idCounter = 0;

  static override shadowRootOptions = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override styles = rangeStyles;

  /** Track scale. Default: `"md"`. */
  @property({ type: String, reflect: true }) size: VuRangeSize = "md";

  /** Stretches the control to the container width. */
  @property({ type: Boolean, reflect: true }) block = false;

  /** Lower bound of the selected range. */
  @property({ type: Number }) from = 20;
  /** Upper bound of the selected range. */
  @property({ type: Number }) to = 80;
  /** Minimum selectable value. */
  @property({ type: Number }) min = 0;
  /** Maximum selectable value. */
  @property({ type: Number }) max = 100;
  /** Step interval for snapping. */
  @property({ type: Number }) step = 10;

  /** Plain-text label; slotted `label` wins when assigned. */
  @property({ type: String }) label = "";
  /** Helper text; `hint` slot wins when assigned. */
  @property({ type: String }) hint = "";
  /** Text before each formatted endpoint. */
  @property({ type: String }) override prefix = "";
  /** Text after each formatted endpoint. */
  @property({ type: String }) suffix = "";
  /** Shows the formatted value summary. */
  /* Defaults to true, so the attribute accepts "false" (as vu-slider). */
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
  /**
   * Which native thumb is stacked on top. Both full-width inputs overlap, so when the thumbs
   * meet only the top one can be grabbed; this follows the pointer (mouse / pen hover) and
   * otherwise favours the thumb that still has room to move.
   */
  @state() private _fromOnTop = false;
  private _stackingFromPointer = false;

  private readonly _validation = new FieldValidationController(this, "vu-range");
  private readonly _idBase = VuRange._idCounter++;
  private readonly _labelId = `vu-range-label-${this._idBase}`;
  private readonly _groupId = `vu-range-group-${this._idBase}`;
  private readonly _fromWordId = `vu-range-from-word-${this._idBase}`;
  private readonly _toWordId = `vu-range-to-word-${this._idBase}`;

  /** @internal Last `from` emitted by `vu-change`. */
  _lastCommittedFrom = 20;
  /** @internal Last `to` emitted by `vu-change`. */
  _lastCommittedTo = 80;
  /** A native thumb with `commitOnly` is moving: `from` / `to` differ from what was emitted. */
  private _thumbMoving = false;

  private get _inputHost(): RangeInputHost {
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
      get from() {
        return host.from;
      },
      set from(v: number) {
        host.from = v;
      },
      get to() {
        return host.to;
      },
      set to(v: number) {
        host.to = v;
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
      onRangeChange: () => host._onRangeChange(),
    };
  }

  private get _commitHost(): RangeCommitHost {
    // eslint-disable-next-line @typescript-eslint/no-this-alias -- object-literal get/set accessors rebind `this`; the alias forwards to the element
    const host = this;
    return {
      get from() {
        return host.from;
      },
      get to() {
        return host.to;
      },
      get _lastCommittedFrom() {
        return host._lastCommittedFrom;
      },
      set _lastCommittedFrom(v: number) {
        host._lastCommittedFrom = v;
      },
      get _lastCommittedTo() {
        return host._lastCommittedTo;
      },
      set _lastCommittedTo(v: number) {
        host._lastCommittedTo = v;
      },
      dispatchEvent: (event) => host.dispatchEvent(event),
    };
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._trackDrag = null;
    this._thumbMoving = false;
    this._setDragging(null);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.captureDefaultValue(serializeRangeFormValue(this.from, this.to));
    this._syncGeometryVars();
  }

  override firstUpdated(): void {
    this._normalizeSelection();
    this._lastCommittedFrom = this.from;
    this._lastCommittedTo = this.to;
    this.syncFormValue();
    this.syncValidity();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    if (
      changed.has("from") ||
      changed.has("to") ||
      changed.has("min") ||
      changed.has("max") ||
      changed.has("step")
    ) {
      this._normalizeSelection();
      this._syncGeometryVars();
      if (!this._stackingFromPointer) this._fromOnTop = this._defaultFromOnTop();
    }
    /* A user change was emitted before this update, so any other value came from the app. */
    const uncommitted = this.commitOnly && (this._thumbMoving || this._trackDrag !== null);
    if ((changed.has("from") || changed.has("to")) && !uncommitted) {
      this._lastCommittedFrom = this.from;
      this._lastCommittedTo = this.to;
    }
  }

  /** Without a pointer position: put `from` on top when the pair sits in the upper half. */
  private _defaultFromOnTop(): boolean {
    return (this.from + this.to) / 2 > (this.min + this.max) / 2;
  }

  /** Pointer x → unsnapped value with the native-thumb geometry the CSS uses. */
  private _valueAtPointer(clientX: number, rect: Pick<DOMRect, "left" | "width">): number {
    const thumb = this.renderRoot.querySelector<HTMLElement>(".range-thumb-visual");
    const fraction = fractionFromPointer(
      clientX,
      rect,
      readSliderHitPx(this, thumb),
      resolveIsRtl(this) ? -1 : 1,
    );
    return this.min + fraction * (this.max - this.min);
  }

  /** Mouse / pen hover: raise the thumb nearest the pointer before it is pressed. */
  private _onTrackPointerMove = (e: PointerEvent): void => {
    if (this._trackDrag && e.pointerId === this._trackDrag.pointerId) {
      this._seekThumb(this._trackDrag.thumb, e.clientX, false);
      return;
    }
    if (this.disabled || this.readonly || e.buttons !== 0) return;
    const track = e.currentTarget as HTMLElement;
    const rect = track.getBoundingClientRect();
    const span = this.max - this.min;
    if (!(rect.width > 0) || !(span > 0)) return;
    const value = this._valueAtPointer(e.clientX, rect);
    const dFrom = Math.abs(value - this.from);
    const dTo = Math.abs(value - this.to);
    let next: boolean;
    if (dFrom !== dTo) next = dFrom < dTo;
    else if (value < this.from) next = true;
    else if (value > this.to) next = false;
    else next = this._defaultFromOnTop();
    this._stackingFromPointer = true;
    if (next !== this._fromOnTop) this._fromOnTop = next;
  };

  private _onTrackPointerLeave = (): void => {
    this._stackingFromPointer = false;
  };

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (
      changed.has("from") ||
      changed.has("to") ||
      changed.has("name") ||
      changed.has("disabled")
    ) {
      this.syncFormValue();
    }
    if (
      changed.has("from") ||
      changed.has("to") ||
      changed.has("required") ||
      changed.has("disabled") ||
      changed.has("validations")
    ) {
      this.syncValidity();
    }
  }

  protected override getFormValue(): FormState {
    if (!this.name || this.disabled) return null;
    return serializeRangeFormValue(this.from, this.to);
  }

  protected override setValueFromFormState(formState: FormState): void {
    const s = typeof formState === "string" ? formState : "";
    const parsed = parseRangeFormState(s, this);
    if (!parsed) return;
    this.from = parsed.from;
    this.to = parsed.to;
    this._lastCommittedFrom = this.from;
    this._lastCommittedTo = this.to;
    this._syncGeometryVars();
  }

  protected override getValidityAnchor(): HTMLElement | undefined {
    return this.shadowRoot?.querySelector<HTMLInputElement>('[part="thumb-from"]') ?? undefined;
  }

  protected override isEmpty(): boolean {
    return false;
  }

  protected override getNativeControl(): HTMLElement | null {
    return this.shadowRoot?.querySelector('[part="thumb-from"]') ?? null;
  }

  protected override validateForForm(): string {
    if (this.from >= this.to) {
      return msg("Lower bound must be less than upper bound.", {
        desc: "Range slider validation message.",
      });
    }
    return "";
  }

  protected override onFormReset(): void {
    const parsed =
      parseRangeFormState(this.defaultValue, this) ??
      normalizeRangeSelection(this, this.from, this.to);
    if (parsed) {
      this.from = parsed.from;
      this.to = parsed.to;
    }
    this._lastCommittedFrom = this.from;
    this._lastCommittedTo = this.to;
    this._validation.clear();
    this._syncGeometryVars();
  }

  private _normalizeSelection(): void {
    // Never leave endpoints outside [min, max], even when clamping makes them collide.
    const normalized = coerceRangeSelection(this, this.from, this.to);
    if (this.from !== normalized.from) this.from = normalized.from;
    if (this.to !== normalized.to) this.to = normalized.to;
  }

  private _syncGeometryVars(): void {
    if (!isClient() || typeof this.style?.setProperty !== "function") return;
    const { fromPct, toPct, widthPct } = rangeHighlightPercents(this);
    this.style.setProperty("--range-from-pct", `${fromPct}%`);
    this.style.setProperty("--range-to-pct", `${toPct}%`);
    this.style.setProperty("--range-highlight-size", `${widthPct}%`);
  }

  private _fieldValidators() {
    return [
      customFieldValidator(() => this.validateForForm()),
      requiredFieldValidator(this.required, () => this.isEmpty(), this.requiredMessage),
    ];
  }

  /** Runs validators; `vu-form` aggregates `validationErrors`. */
  validateInput(): boolean {
    return this._validation.validate(this._fieldValidators(), {
      syncValidity: () => this.syncValidity(),
    });
  }

  private _onRangeChange(): void {
    this._validation.validateNow(this._fieldValidators(), {
      syncValidity: () => this.syncValidity(),
    });
    emitRangeChange(this._commitHost);
    this.syncFormValue();
    this.syncValidity();
  }

  /** Sets and normalizes the selected range; emits `vu-change`. */
  setRange(from: number, to: number): void {
    const normalized = normalizeRangeSelection(this, from, to);
    if (!normalized) return;
    this.from = normalized.from;
    this.to = normalized.to;
    this._syncGeometryVars();
    this._onRangeChange();
  }

  /** Restores `defaultValue` and dispatches `vu-clear`. */
  reset(): void {
    this.onFormReset();
    this.syncFormValue();
    this.syncValidity();
    dispatchRangeClear(this._commitHost);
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
      msg("Range", { desc: "Accessible name of a range slider without a label." })
    );
  }

  private get _ariaDescribedBy(): string | undefined {
    const ids = this._validation.ariaDescribedBy();
    return ids || undefined;
  }

  private get _showHeader(): boolean {
    return this.showValue || this._hasLabel;
  }

  private _formatEndpoint(value: number): string {
    return formatRangeEndpoint(value, this.step, this.min);
  }

  /** Spoken endpoint including `prefix` / `suffix` (e.g. "$40"). */
  private _endpointText(value: number): string {
    return `${this.prefix}${this._formatEndpoint(value)}${this.suffix}`;
  }

  /** Readonly: keep thumbs focusable but swallow keys that would change the value. */
  private _onThumbKeydown = (e: KeyboardEvent): void => {
    if (this.readonly && RANGE_VALUE_KEYS.has(e.key)) e.preventDefault();
  };

  /** Readonly: block pointer dragging of the native thumbs. */
  private _onThumbPointerdown = (e: Event): void => {
    if (this.readonly) {
      e.preventDefault();
      return;
    }
    if (this.disabled || e.type !== "pointerdown") return;
    /* Native thumb drag: `[dragging]` drops the easing so fill and thumb track the pointer. */
    const input = e.currentTarget as HTMLElement;
    this._setDragging(input.classList.contains("range-thumb-input--from") ? "from" : "to");
    const end = (): void => {
      this._thumbMoving = false;
      this._setDragging(null);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
  };

  /** In-progress track press (seek + drag): pointer id and the thumb it moves. */
  private _trackDrag: { pointerId: number; thumb: "from" | "to" } | null = null;

  private _setDragging(thumb: "from" | "to" | null): void {
    if (thumb) this.setAttribute("dragging", thumb);
    else this.removeAttribute("dragging");
  }

  private _thumbInput(thumb: "from" | "to"): HTMLInputElement | null {
    return this.renderRoot?.querySelector<HTMLInputElement>(`.range-thumb-input--${thumb}`) ?? null;
  }

  /**
   * Track press seeks the nearest thumb with the native-thumb geometry, then keeps
   * dragging it until release. Presses on a native thumb stay native.
   */
  private _onTrackPointerdown = (e: PointerEvent): void => {
    if (this.disabled || this.readonly || e.button > 0) return;
    const target = e.target as Element | null;
    if (target?.classList?.contains("range-thumb-input")) return;
    const fromInput = this._thumbInput("from");
    if (!fromInput) return;
    const value = this._valueAtPointer(e.clientX, fromInput.getBoundingClientRect());
    let thumb: "from" | "to";
    if (value <= this.from) thumb = "from";
    else if (value >= this.to) thumb = "to";
    else thumb = Math.abs(value - this.from) <= Math.abs(value - this.to) ? "from" : "to";
    e.preventDefault();
    this._thumbInput(thumb)?.focus({ preventScroll: true });
    const track = e.currentTarget as HTMLElement;
    try {
      track.setPointerCapture?.(e.pointerId);
    } catch {
      /* Synthetic pointers (tests) have no capture target. */
    }
    this._trackDrag = { pointerId: e.pointerId, thumb };
    this._stackingFromPointer = true;
    this._fromOnTop = thumb === "from";
    this._setDragging(thumb);
    this._seekThumb(thumb, e.clientX, false);
  };

  private _onTrackPointerup = (e: PointerEvent): void => {
    const drag = this._trackDrag;
    if (!drag || e.pointerId !== drag.pointerId) return;
    this._trackDrag = null;
    const track = e.currentTarget as HTMLElement;
    if (track.hasPointerCapture?.(e.pointerId)) track.releasePointerCapture(e.pointerId);
    this._setDragging(null);
    this._seekThumb(drag.thumb, e.clientX, true, e.type === "pointercancel");
  };

  /** Moves one endpoint to the pointer, keeping `from < to` (at least one step apart). */
  private _seekThumb(
    thumb: "from" | "to",
    clientX: number,
    commit: boolean,
    cancelled = false,
  ): void {
    const input = this._thumbInput(thumb);
    if (!input) return;
    if (!cancelled) {
      const span = this.max - this.min;
      const at = this._valueAtPointer(clientX, input.getBoundingClientRect());
      const bounds = { min: this.min, max: this.max, step: this.step, value: at };
      const next = sliderValueFromFraction(bounds, span > 0 ? (at - this.min) / span : 0);
      const step = this.step > 0 ? this.step : 1;
      const pair =
        thumb === "from"
          ? normalizeRangeSelection(this, next < this.to ? next : this.to - step, this.to)
          : normalizeRangeSelection(this, this.from, next > this.from ? next : this.from + step);
      if (pair && (pair.from !== this.from || pair.to !== this.to)) {
        this.from = pair.from;
        this.to = pair.to;
        if (!this.commitOnly) this._onRangeChange();
      }
    }
    if (commit && this.commitOnly) this._onRangeChange();
  }

  private readonly _fromRoll = new RollingText(this);
  private readonly _toRoll = new RollingText(this);

  /** The digits roll when the app sets a new range; under a moving thumb they change at once. */
  private _renderRolling(roll: RollingText, value: number) {
    const text = this._formatEndpoint(value);
    const digits = roll.render(text, value, !this._thumbMoving && !this.hasAttribute("dragging"));
    return html`<span ?data-rolling=${roll.active}>${digits}${text}</span>`;
  }

  override render() {
    const hasLabel = this._hasLabel;
    const describedBy = this._ariaDescribedBy;
    // With a label (string or slotted) each thumb is named "<label> from" / "<label> to".
    const fromLabelledBy = hasLabel ? `${this._labelId} ${this._fromWordId}` : nothing;
    const toLabelledBy = hasLabel ? `${this._labelId} ${this._toWordId}` : nothing;
    const cellsInvalid = this.invalid || this._validation.showError;
    const fromP = valueFraction(this.from, this.min, this.max);
    const toP = valueFraction(this.to, this.min, this.max);

    return html`
      <div class="range-field" part="field">
        <div class="range-header" part="header">
          <label id=${this._labelId} class="range-label" part="label">
            <slot name="label">
              ${this.label ? html`<span part="text">${this.label}</span>` : nothing}
            </slot>
          </label>
          ${when(
            this.showValue,
            () => html`
              <div class="range-value" part="value" aria-live="polite">
                ${when(
                  this.prefix,
                  () => html` <span class="range-affix" part="affix">${this.prefix}</span> `,
                )}
                ${this._renderRolling(this._fromRoll, this.from)}
                ${when(
                  this.suffix,
                  () => html` <span class="range-affix" part="affix">${this.suffix}</span> `,
                )}
                –
                ${when(
                  this.prefix,
                  () => html` <span class="range-affix" part="affix">${this.prefix}</span> `,
                )}
                ${this._renderRolling(this._toRoll, this.to)}
                ${when(
                  this.suffix,
                  () => html` <span class="range-affix" part="affix">${this.suffix}</span> `,
                )}
              </div>
            `,
          )}
        </div>

        <div
          id=${this._groupId}
          class="range-track"
          part="control"
          role="group"
          aria-labelledby=${hasLabel ? this._labelId : nothing}
          aria-label=${this._groupAriaLabel as string | typeof nothing}
          aria-describedby=${ifDefined(describedBy)}
          style=${styleMap(valueThumbVars(toP, fromP))}
          @pointerdown=${this._onTrackPointerdown}
          @pointermove=${this._onTrackPointerMove}
          @pointerup=${this._onTrackPointerup}
          @pointercancel=${this._onTrackPointerup}
          @pointerleave=${this._onTrackPointerLeave}
        >
          <span id=${this._fromWordId} hidden
            >${msg("from", { id: "range.lowerThumb", desc: "Range slider: names the lower thumb after the label." })}</span
          >
          <span id=${this._toWordId} hidden
            >${msg("to", { id: "range.upperThumb", desc: "Range slider: names the upper thumb after the label." })}</span
          >
          <div class="range-rail" part="rail">
            <div class="range-clip">
              <div class="range-highlight" part="highlight"></div>
            </div>
          </div>
          <div
            class="range-thumb-rail range-thumb-rail--from"
            style=${styleMap(valueThumbVars(fromP))}
          >
            <div
              class="range-thumb-visual range-thumb-visual--from"
              part="thumb-from-visual"
              aria-hidden="true"
            >
              <span class="range-bubble range-bubble--from" part="thumb-value"
                >${this._endpointText(this.from)}</span
              >
            </div>
          </div>
          <div class="range-thumb-rail range-thumb-rail--to" style=${styleMap(valueThumbVars(toP))}>
            <div
              class="range-thumb-visual range-thumb-visual--to"
              part="thumb-to-visual"
              aria-hidden="true"
            >
              <span class="range-bubble range-bubble--to" part="thumb-value"
                >${this._endpointText(this.to)}</span
              >
            </div>
          </div>

          <input
            class=${`range-thumb-input range-thumb-input--from${this._fromOnTop ? " range-thumb-input--front" : ""}`}
            part="thumb-from"
            type="range"
            min=${this.min}
            max=${this.max}
            step=${this.step}
            .value=${String(this.from)}
            ?disabled=${this.disabled}
            aria-readonly=${this.readonly ? "true" : nothing}
            aria-labelledby=${fromLabelledBy}
            aria-label=${hasLabel ? nothing : msg("From", { desc: "Start tab label in dual time range picker." })}
            aria-valuetext=${this._endpointText(this.from)}
            aria-invalid=${cellsInvalid ? "true" : "false"}
            @keydown=${this._onThumbKeydown}
            @pointerdown=${this._onThumbPointerdown}
            @mousedown=${this._onThumbPointerdown}
            @input=${(e: Event) => {
              this._thumbMoving = true;
              handleRangeFromInput(this._inputHost, e);
            }}
            @change=${(e: Event) => {
              handleRangeFromChange(this._inputHost, e);
              this._thumbMoving = false;
            }}
          />

          <input
            class=${`range-thumb-input range-thumb-input--to${this._fromOnTop ? "" : " range-thumb-input--front"}`}
            part="thumb-to"
            type="range"
            min=${this.min}
            max=${this.max}
            step=${this.step}
            .value=${String(this.to)}
            ?disabled=${this.disabled}
            aria-readonly=${this.readonly ? "true" : nothing}
            aria-labelledby=${toLabelledBy}
            aria-label=${hasLabel ? nothing : msg("To", { desc: "End tab label in dual time range picker." })}
            aria-valuetext=${this._endpointText(this.to)}
            aria-invalid=${cellsInvalid ? "true" : "false"}
            @keydown=${this._onThumbKeydown}
            @pointerdown=${this._onThumbPointerdown}
            @mousedown=${this._onThumbPointerdown}
            @input=${(e: Event) => {
              this._thumbMoving = true;
              handleRangeToInput(this._inputHost, e);
            }}
            @change=${(e: Event) => {
              handleRangeToChange(this._inputHost, e);
              this._thumbMoving = false;
            }}
          />
        </div>

        ${when(this._validation.showHint, () =>
          renderFieldHint({
            hintId: this._validation.hintId,
            hintText: this.hint,
            hintClass: "range-hint field-hint",
            hintTag: "div",
            ariaLive: "polite",
          }),
        )}
        ${when(this._validation.showError, () =>
          renderFieldErrors({
            errorId: this._validation.errorId,
            errors: this.validationErrors,
            errorMessageClass: "error-message field-error-message",
            errorLineClass: "range-error-line field-error-line",
          }),
        )}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-range": VuRange;
  }
}
