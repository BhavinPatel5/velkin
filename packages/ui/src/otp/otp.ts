import { localized } from "@lit/localize";
import { html, LitElement, nothing, type PropertyValues } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { when } from "lit/directives/when.js";
import { live } from "lit/directives/live.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { FormControlBase, type FormState } from "../internals/form/form-control-base.js";
import { FieldValidationController } from "../internals/form/field-validation-controller.js";
import {
  customFieldValidator,
  requiredFieldValidator,
} from "../internals/form/field-validation.js";
import { renderFieldErrors, renderFieldHint } from "../internals/form/field-validation-render.js";
import { slotOrPropVisible } from "../internals/utils/slot.js";
import { msg, str } from "../internals/utils/localize.js";
import { isComposingKey } from "../internals/utils/composition.js";
import { commitOtpValue, dispatchOtpClear, type OtpCommitHost } from "./internals/otp-commit.js";
import {
  ensureOtpDisplayBuffer,
  focusOtpAfterPaste,
  handleOtpCellInput,
  handleOtpCellKeydown,
  handleOtpPaste,
  syncOtpDisplayFromValue,
  triggerOtpShake,
  type OtpInputHost,
} from "./internals/otp-input.js";
import { otpGroupEnd } from "./internals/otp-groups.js";
import { otpStyles } from "./otp.style.js";
import type { VuOtpSize, VuOtpStatus } from "./otp.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

import type { VuOtpChangeDetail, VuOtpClearDetail, VuOtpInvalidDetail } from "./otp.types.js";
import {
  justAccepted,
  renderSuccessLine,
  settleFieldStatus,
} from "../internals/form/success-line.js";
import { drawMark } from "../internals/styles/drawn-mark.css.js";
import { playCodeArrival, playCodeWave } from "../internals/utils/code-cells-motion.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";
export type { VuOtpChangeDetail, VuOtpClearDetail, VuOtpInvalidDetail, VuOtpSize, VuOtpStatus };

/** Validator signature for `validations` (inherited from the form control base). */
export type { VuFormValidation } from "../internals/form/form-control-base.js";

/**
 * @element vu-otp
 *
 * @summary An OTP input component with segmented fields, paste support, and validation.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/otp
 *
 * @uiVModel value vu-change detail=value
 *
 * @slot label - Rich label markup; takes precedence over string `label` when assigned.
 * @slot hint - Optional helper copy (HTML); overrides string `hint` when assigned.
 * @slot error - Replaces the default messages while a validation fails.
 *
 * @property {string} name - Form field name for submit (`name` attr).
 * @property {string} defaultvalue - Restored on `<form reset>` (`defaultvalue` attr).
 * @property {string} formid - External `<form>` id (`formid` attr; mapped onto the native `form` attribute).
 * @property {boolean} disabled - Non-interactive; blocks cell entry (`disabled` attr).
 * @property {boolean} readonly - Focusable but cannot change cells (`readonly` attr).
 * @property {boolean} required - Blocks valid submit when incomplete (`required` attr).
 * @property {string} requiredmessage - Custom `valueMissing` message (`requiredmessage` attr).
 * @property {string} label - Plain-text label; slotted `label` wins when assigned.
 * @property {string} hint - Helper text; `hint` slot wins when assigned.
 * @property {string} id - Native host `id` (reflects); an external `<label for>` focuses the first cell and names the row.
 * @property {VuOtpSize} size - Cell scale. Default: `"md"`.
 * @property {boolean} block - Stretches the cell row to the container width. Default: `false`.
 * @property {number} length - Number of OTP characters. Default: `6`.
 * @property {boolean} alphanumeric - Allows letters in addition to digits. Default: `false`.
 * @property {string} value - Canonical OTP string (unmasked). The `value` attribute seeds it once; the live code is never reflected back to the DOM. Default: `""`.
 * @property {boolean} masked - Masks cell glyphs (`type="password"`). Default: `false`.
 * @property {boolean} showerrors - Shows validation after activation (`showerrors` attr). Default: `false`.
 * @property {boolean} validationactive - Drives invalid styling after activation (`validationactive` attr). Default: `false`.
 * @property {boolean} invalid - True when last validation found errors (`invalid` attr). Default: `false`.
 * @property {string} incompletemessage - Error when some cells are filled but not all; empty uses default.
 * @property {VuOtpStatus} status - Set `success` once the app accepted the code: the cells turn green and a tick is drawn under them. Any edit sets it back to `idle`. Default: `"idle"`.
 * @property {string} successmessage - Text beside the tick; empty uses a default.
 * @property {string} arialabel - Names the row when no visible label is present.
 *
 * @csspart field - Column stacking label, cells row, hint, and error.
 * @csspart label - Label element above the OTP row.
 * @csspart cells - Flex row wrapping all digit cells (`role="group"`).
 * @csspart cell - One OTP character input.
 * @csspart hint - Neutral helper text under the row.
 * @csspart error-message - Region for `slot="error"` or stacked default validation lines.
 * @csspart error-line - One default validation string when `slot="error"` is empty.
 * @csspart result - Tick and message shown while `status` is `success`.
 * @csspart text - String `label` text when the `label` slot is empty.
 *
 * @cssproperty --otp-radius - Cell corner radius. Default: scales with `size` (8 / 10 / 12px at the default theme radius, via `--fc-radius`).
 * @cssproperty --otp-cell-size - Cell inline/block size per `size`.
 * @cssproperty --otp-gap - Gap between cells.
 *
 * @method reset - Clears cells to `defaultValue` and dispatches `vu-clear`.
 * @method focusFirst - Focuses the first OTP cell.
 * @method validateInput - Runs validators and syncs validity.
 *
 * @fires {CustomEvent<VuOtpChangeDetail>} vu-change - Committed value change (`detail.value`).
 * @fires {CustomEvent<VuOtpInvalidDetail>} vu-invalid - When validation messages are recomputed.
 * @fires {CustomEvent<VuOtpClearDetail>} vu-clear - After `reset()` syncs from `defaultValue`.
 */
@customElement("vu-otp")
@localized()
@withComponentPresets
export class VuOtp extends FormControlBase {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  private static _idCounter = 0;

  static override shadowRootOptions = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  static override styles = otpStyles;

  /** Cell scale. Default: `"md"`. */
  @property({ type: String, reflect: true }) size: VuOtpSize = "md";
  /** Stretches the cell row to the container width. */
  @property({ type: Boolean, reflect: true }) block = false;

  /** Number of OTP characters. */
  @property({ type: Number, reflect: true }) length = 6;
  /** Allows letters in addition to digits. */
  @property({ type: Boolean, reflect: true }) alphanumeric = false;
  /**
   * Canonical OTP string (unmasked). Not reflected: the plaintext code must not sit in a
   * DOM attribute (snapshots, session replay, CSS attribute selectors).
   */
  @property({ type: String }) value = "";
  /** Masks cell glyphs (`type="password"`). */
  @property({ type: Boolean, reflect: true }) masked = false;

  /** Plain-text label; slotted `label` wins when assigned. */
  @property({ type: String }) label = "";
  /** Helper text; `hint` slot wins when assigned. */
  @property({ type: String }) hint = "";
  /** Error when some cells are filled but not all; empty uses a default. */
  @property({ type: String }) incompleteMessage = "";
  /** Set `success` once the app accepted the code; any edit sets it back to `idle`. */
  @property({ type: String, reflect: true }) status: VuOtpStatus = "idle";
  /** Text beside the tick; empty uses a default. */
  @property({ type: String }) successMessage = "";
  /** Names the row when no visible label is present. */
  @property({ type: String }) override ariaLabel = "";
  /** Shows validation after activation. */
  @property({ type: Boolean, reflect: true }) showErrors = false;
  /** Drives invalid styling after activation. */
  @property({ type: Boolean, reflect: true }) validationActive = false;
  /** True when the last validation run found errors. */
  @property({ type: Boolean, reflect: true }) invalid = false;

  @state() validationErrors: string[] = [];

  private readonly _validation = new FieldValidationController(this, "vu-otp");
  private readonly _idBase = VuOtp._idCounter++;
  private readonly _labelId = `vu-otp-label-${this._idBase}`;
  private readonly _groupId = `vu-otp-group-${this._idBase}`;

  /** @internal Non-reactive display buffer (prevents Lit change-in-update warnings). */
  displayValues: string[] = [];
  /** @internal Last value emitted by `vu-change`. */
  _lastCommitted = "";

  private get _inputHost(): OtpInputHost {
    return this as OtpInputHost;
  }

  private get _commitHost(): OtpCommitHost {
    // eslint-disable-next-line @typescript-eslint/no-this-alias -- object-literal get/set accessors rebind `this`; the alias forwards to the element
    const host = this;
    return {
      get disabled() {
        return host.disabled;
      },
      get value() {
        return host.value;
      },
      get length() {
        return host.length;
      },
      get _lastCommitted() {
        return host._lastCommitted;
      },
      set _lastCommitted(v: string) {
        host._lastCommitted = v;
      },
      _syncAndValidate: (entryDone) => host._syncAndValidate(entryDone),
      dispatchEvent: (event) => host.dispatchEvent(event),
    } as OtpCommitHost & { _lastCommitted: string };
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.captureDefaultValue(this.value ?? "", true);
    /* No negative host tabindex: it would drop every shadow cell from sequential Tab
       navigation. `delegatesFocus` already keeps the host itself out of the tab order. */
    ensureOtpDisplayBuffer(this._inputHost);
    this.addEventListener("focusout", this._onFocusOut);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener("focusout", this._onFocusOut);
  }

  override firstUpdated(): void {
    syncOtpDisplayFromValue(this._inputHost);
    this._lastCommitted = (this.value ?? "").slice(0, this.length);
    this.syncFormValue();
    this.syncValidity();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);

    settleFieldStatus(this, changed);

    if (changed.has("length")) {
      ensureOtpDisplayBuffer(this._inputHost);
      this.value = (this.value ?? "").slice(0, this.length);
      syncOtpDisplayFromValue(this._inputHost);
    }

    if (changed.has("value")) {
      this.value = (this.value ?? "").slice(0, this.length);
      /* Cell edits already wrote `displayValues` (with gaps preserved); only rebuild the
         buffer when `value` was set from outside, or characters shift between cells. */
      if (this.value !== this.displayValues.join("")) {
        syncOtpDisplayFromValue(this._inputHost);
        /* Known to the consumer already; retyping the previous code must report again. */
        this._lastCommitted = this.value;
      }
    }
  }

  /** Keeps the submitted value and validity in step with every `value` change (typing, paste, JS). */
  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (justAccepted(this, changed)) {
      drawMark(this.renderRoot);
      playCodeWave(this._cells);
    }
    if (
      changed.has("value") ||
      changed.has("name") ||
      changed.has("disabled") ||
      changed.has("length")
    ) {
      this.syncFormValue();
    }
    if (
      changed.has("value") ||
      changed.has("required") ||
      changed.has("disabled") ||
      changed.has("length")
    ) {
      this.syncValidity();
    }
  }

  protected override getFormValue(): FormState {
    if (!this.name || this.disabled) return null;
    return (this.value ?? "").slice(0, this.length);
  }

  protected override setValueFromFormState(formState: FormState): void {
    const s = typeof formState === "string" ? formState : "";
    this.value = s.slice(0, this.length);
    syncOtpDisplayFromValue(this._inputHost);
    this._lastCommitted = this.value;
  }

  protected override getValidityAnchor(): HTMLElement | undefined {
    return this.shadowRoot?.querySelector(".otp-cell") ?? undefined;
  }

  protected override isEmpty(): boolean {
    return (this.value ?? "").trim().length < this.length;
  }

  protected override getNativeControl(): HTMLElement | null {
    return this.shadowRoot?.querySelector(".otp-cell") ?? null;
  }

  protected override validateForForm(): string {
    const v = (this.value ?? "").slice(0, this.length);
    if (v.length > 0 && v.length < this.length) {
      const custom = this.incompleteMessage.trim();
      return (
        custom ||
        msg(str`Enter all ${this.length} characters.`, {
          desc: "OTP validation error when only some cells are filled.",
        })
      );
    }
    return "";
  }

  protected override onFormReset(): void {
    this.value = this.formResetValue.slice(0, this.length);
    syncOtpDisplayFromValue(this._inputHost);
    this._lastCommitted = this.value;
    this._validation.clear();
    // Re-render so `live()` rewrites the cells from `displayValues` (even when `value` is unchanged).
    this.requestUpdate();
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

  /** Moving between cells is still typing: only a finished entry turns errors on, but a shown one keeps up. */
  private _syncAndValidate(entryDone: boolean): void {
    this.syncFormValue();
    this.syncValidity();
    if (entryDone) this._validation.activate();
    if (entryDone || this.invalid) this.validateInput();
  }

  /** Reports a completed value (and the edit that breaks it) at once instead of when focus leaves. */
  private _commitIfCompletionChanged(): void {
    const complete = !this.isEmpty();
    const wasComplete = this._lastCommitted.length >= this.length;
    if (complete || wasComplete) commitOtpValue(this._commitHost, complete);
  }

  /** Clears cells to `defaultValue` and dispatches `vu-clear`. */
  reset(): void {
    this.onFormReset();
    this.syncFormValue();
    this.syncValidity();
    dispatchOtpClear(this._commitHost, this.value);
  }

  /** Focuses the first OTP cell. */
  focusFirst(): void {
    this.shadowRoot?.querySelector<HTMLInputElement>(".otp-cell")?.focus();
  }

  override focus(): void {
    const first = this.shadowRoot?.querySelector<HTMLInputElement>(".otp-cell");
    if (first) {
      first.focus();
      triggerOtpShake(this._inputHost);
    }
  }

  private get _cells(): HTMLElement[] {
    return [...this.renderRoot.querySelectorAll<HTMLElement>(".otp-cell")];
  }

  private get _hasLabel(): boolean {
    return slotOrPropVisible(this, "label", this.label);
  }

  private get _groupAriaLabel(): string | typeof nothing {
    if (this._hasLabel) return nothing;
    const a =
      this.ariaLabel.trim() || this.getAttribute("aria-label")?.trim() || this.externalLabelText();
    return a
      ? a
      : msg("OTP input", {
          desc: "Default accessible name for the OTP cell group when no label is set.",
        });
  }

  /** External `<label for>`: focus the first cell (no shake). */
  protected override onLabelActivation(_event: MouseEvent): void {
    this.focusFirst();
  }

  private get _ariaDescribedBy(): string | undefined {
    const ids = this._validation.ariaDescribedBy();
    return ids || undefined;
  }

  private get _cellsInvalid(): boolean {
    return this.invalid || this._validation.showError;
  }

  private _onFocusOut = (event: FocusEvent): void => {
    if (!this.shadowRoot) return;
    const related = event.relatedTarget as Node | null;
    const stillInside = !!related && this.shadowRoot.contains(related);
    if (!stillInside) commitOtpValue(this._commitHost, true);
  };

  /** Selects the cell glyph so typing overwrites a filled cell (`maxlength="1"`). */
  private _selectCell = (event: Event): void => {
    const cell = event.target as HTMLInputElement;
    if (cell.value) cell.select();
  };

  private _onCellInput = (event: Event, index: number): void => {
    const before = [...this.displayValues];
    handleOtpCellInput(this._inputHost, event, index);
    this._playArrival(before);
    this._commitIfCompletionChanged();
  };

  private _onCellChange = (): void => {
    commitOtpValue(this._commitHost, false);
  };

  private _onCellKeydown = (event: KeyboardEvent, index: number): void => {
    if (isComposingKey(event)) return;
    handleOtpCellKeydown(this._inputHost, event, index);
    if (event.key === "Backspace") this._commitIfCompletionChanged();
    if (event.key === "Enter") commitOtpValue(this._commitHost, true);
  };

  /** Typing one character stays instant; a pasted or auto-filled code arrives as a wave. */
  private _playArrival(before: string[]): void {
    const filled = this._cells.filter(
      (_, i) => this.displayValues[i] && this.displayValues[i] !== before[i],
    );
    if (filled.length > 1) playCodeArrival(filled);
  }

  private _onCellPaste = (event: ClipboardEvent): void => {
    const before = [...this.displayValues];
    handleOtpPaste(this._inputHost, event);
    this._playArrival(before);
    focusOtpAfterPaste(this._inputHost);
    commitOtpValue(this._commitHost, !this.isEmpty());
  };

  override render() {
    const hasLabel = this._hasLabel;
    const describedBy = this._ariaDescribedBy;

    return html`
      <div class="otp-field" part="field">
        <label id=${this._labelId} class="otp-label" part="label">
          <slot name="label">
            ${this.label ? html`<span part="text">${this.label}</span>` : nothing}
          </slot>
        </label>

        <div
          id=${this._groupId}
          class="otp-cells"
          part="cells"
          role="group"
          aria-labelledby=${hasLabel ? this._labelId : nothing}
          aria-label=${this._groupAriaLabel as string | typeof nothing}
          aria-describedby=${ifDefined(describedBy)}
        >
          ${Array.from({ length: this.length }).map(
            (_, index) => html`
              <input
                class=${otpGroupEnd(this.length, index) ? "otp-cell group-end" : "otp-cell"}
                part="cell"
                .type=${this.masked ? "password" : "text"}
                maxlength=${index === 0 ? nothing : "1"}
                inputmode=${this.alphanumeric ? "text" : "numeric"}
                autocomplete=${index === 0 ? "one-time-code" : "off"}
                .value=${live(this.displayValues[index] ?? "")}
                ?disabled=${this.disabled}
                .readOnly=${this.readonly}
                aria-label=${msg(str`Character ${index + 1} of ${this.length}`, {
                  desc: "Accessible name for one OTP cell (position of total).",
                })}
                aria-required=${this.required ? "true" : nothing}
                aria-invalid=${this._cellsInvalid ? "true" : "false"}
                @input=${(e: Event) => this._onCellInput(e, index)}
                @keydown=${(e: KeyboardEvent) => this._onCellKeydown(e, index)}
                @paste=${this._onCellPaste}
                @focus=${this._selectCell}
                @click=${this._selectCell}
                @change=${this._onCellChange}
              />
            `,
          )}
        </div>

        ${renderSuccessLine(this.status, this.successMessage)}
        ${when(this._validation.showHint && this.status !== "success", () =>
          renderFieldHint({
            hintId: this._validation.hintId,
            hintText: this.hint,
            hintClass: "otp-hint field-hint",
            hintTag: "div",
            ariaLive: "polite",
          }),
        )}
        ${when(this._validation.showError, () =>
          renderFieldErrors({
            errorId: this._validation.errorId,
            errors: this.validationErrors,
            errorMessageClass: "error-message field-error-message",
            errorLineClass: "otp-error-line field-error-line",
          }),
        )}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-otp": VuOtp;
  }
}
