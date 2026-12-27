import { html, nothing, type PropertyValues } from "lit";
import { customElement, property, queryAssignedElements, state } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { styleMap } from "lit/directives/style-map.js";
import { when } from "lit/directives/when.js";
import { FormControlBase, type FormState } from "../internals/form/form-control-base.js";
import { FieldValidationController } from "../internals/form/field-validation-controller.js";
import { requiredFieldValidator } from "../internals/form/field-validation.js";
import { renderFieldErrors, renderFieldHint } from "../internals/form/field-validation-render.js";
import { unshadowFormControlFields } from "../internals/form/unshadow-fields.js";
import { glideMark } from "../internals/utils/mark-glide.js";
import { slotOrPropVisible } from "../internals/utils/slot.js";
import { VuRadio } from "../radio/radio.js";
import type { VuRadioSize, VuRadioVariant } from "../radio/radio.types.js";
import {
  radioGroupClaimAttribute,
  radioGroupClaimBooleanAttribute,
  radioGroupForwardVariant,
  radioGroupReleaseAttribute,
  type RadioGroupAttrOwnership,
} from "./internals/radio-group-attrs.js";
import { radioGroupStyles } from "./radio-group.style.js";
import type { VuRadioGroupChangeDetail, VuRadioGroupOrientation } from "./radio-group.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

import type { VuRadioGroupValidationErrorDetail } from "./radio-group.types.js";
export type {
  VuRadioGroupChangeDetail,
  VuRadioGroupOrientation,
  VuRadioGroupValidationErrorDetail,
};

const MEMBER_SELECTOR = "vu-radio";
const FORWARDABLE = ["size"] as const;

/** Validator signature for `validations` (inherited from the form control base). */
export type { VuFormValidation } from "../internals/form/form-control-base.js";

/**
 * @element vu-radio-group
 *
 * @summary A radio group component with shared label and validation.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/radio
 * @dependency vu-radio
 *
 * @uiVModel value vu-change detail=value
 *
 * @slot - One or more `<vu-radio>` members (other nodes are ignored for forwarding).
 * @slot label - Rich field label; takes precedence over string `label` when assigned.
 * @slot hint - Optional helper copy (HTML); overrides string `hint` when assigned.
 * @slot error - Replaces the default messages while a validation fails.
 * @slot legend - Rich legend inside the group; takes precedence over string `legend` when assigned.
 *
 * @property {VuRadioGroupOrientation} orientation - `vertical` (default) stacks members, as radio groups do (and like `vu-checkbox-group`); `horizontal` wraps them in a row.
 * @property {number} columns - Lays members out in a grid of at most this many equal columns, with fewer when they would get narrower than `--radio-group-column-min`; a high number fits as many as there is room for. `0` follows `orientation`. Default: `0`.
 * @property {VuRadioVariant} variant - `card` makes every member that omits its own `variant` a selectable card. Default: `"plain"`.
 * @property {string} legend - Plain-text in-group caption (muted vs string label); use slot="legend" for markup.
 * @property {string} label - Plain-text field label above the group; use slot="label" for markup.
 * @property {string} hint - Plain-text helper under the group; use `slot="hint"` for markup.
 * @property {string} ariaLabel - Accessible name when there is no visible label or legend.
 * @property {VuRadioSize} size - Forwarded to members that omit their own `size`.
 * @property {string} name - Form field name forwarded to every member. Default: `""`.
 * @property {string} defaultvalue - Value restored on `<form reset>` (`defaultvalue` attr).
 * @property {string | null} formid - External `<form>` id (`formid` attr).
 * @property {boolean} disabled - Disables every member while set (releases only attrs this group claimed).
 * @property {boolean} readonly - Forwarded to members; blocks selection (inherited from `FormControlBase`).
 * @property {boolean} required - When true, `checkValidity` / `reportValidity` fail until one member is selected.
 * @property {string} requiredMessage - Message for host `valueMissing` when `required` and nothing is selected.
 * @property {boolean} showerrors - Shows validation after activation (`showerrors` attr). Default: `false`.
 * @property {boolean} validationactive - Drives invalid styling after activation (`validationactive` attr). Default: `false`.
 * @property {boolean} invalid - True when last validation found errors (`invalid` attr). Default: `false`.
 * @property {string | undefined} value - Selected member `value`; set from JS to control selection. Omit to stay uncontrolled.
 *
 * @fires {CustomEvent<VuRadioGroupChangeDetail>} vu-change - After a member is selected; `detail.value` mirrors `value` when controlled. Fired on the group host (not the member).
 * @fires {CustomEvent<VuRadioGroupValidationErrorDetail>} vu-invalid - When validation messages are recomputed while `validationActive`.
 *
 * @method validateInput - Runs validators and syncs validity.
 *
 * @csspart field - Column that stacks label, group, hint, and error.
 * @csspart label - Field label wrapper (string `label` or `label` slot).
 * @csspart text - String `label` when the `label` slot is empty.
 * @csspart base - `role="radiogroup"` wrapper (legend + default slot).
 * @csspart legend - In-group caption row; styled quieter than part label.
 * @csspart fields - Flex container around radios.
 * @csspart hint - Helper text region (string `hint` or `hint` slot).
 * @csspart error-message - Region for `slot="error"` or stacked default validation lines.
 * @csspart error-line - One default validation string when `slot="error"` is empty.
 *
 * @cssproperty --radio-group-column-min - Narrowest grid column before `columns` drops one. Default: `12rem`.
 */
@customElement("vu-radio-group")
@withComponentPresets
export class VuRadioGroup extends FormControlBase {
  private static _idCounter = 0;

  static override styles = radioGroupStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-radio": VuRadio,
  };

  constructor() {
    super();
    this.addEventListener("click", this._onPress, { capture: true });

    unshadowFormControlFields(this);
  }

  /** `vertical` (default) stacks members; `horizontal` wraps them in a row. */
  @property({ type: String, reflect: true })
  orientation: VuRadioGroupOrientation = "vertical";

  /** Most columns of an equal-width grid; `0` follows `orientation`. */
  @property({ type: Number, reflect: true }) columns = 0;

  /** Look forwarded to members that have not set `variant`. */
  @property({ type: String, reflect: true }) variant: VuRadioVariant = "plain";

  /** Plain legend inside the group; slotted `legend` wins when it has assigned content. */
  @property({ type: String }) legend = "";

  /** Plain field label above the group; slotted `label` wins when it has assigned content. */
  @property({ type: String }) label = "";

  /** Plain helper under the group; slotted `hint` wins when it has assigned content. */
  @property({ type: String }) hint = "";

  /** Accessible name when no visible label row and no legend. */
  @property({ type: String })
  override ariaLabel = "";

  /** Scale forwarded to members that have not set `size`. */
  @property({ type: String, reflect: true })
  size: VuRadioSize = "md";

  /** Disables all members while true; per-radio attrs this group set are released when cleared. */
  @property({ type: Boolean, reflect: true })
  override disabled = false;

  /** Blocks selection while keeping focusable chrome on members. */
  @property({ type: Boolean, reflect: true })
  override readonly = false;

  /** Host-level required: one member must be selected for validity. */
  @property({ type: Boolean, reflect: true })
  override required = false;

  /** Message shown when `required` and nothing is selected. */
  @property({ type: String })
  override requiredMessage = "This field is required.";

  /** Shows validation after activation. */
  @property({ type: Boolean, reflect: true })
  showErrors = false;

  /** Drives invalid styling after activation. */
  @property({ type: Boolean, reflect: true })
  validationActive = false;

  /** True when the last validation run found errors. */
  @property({ type: Boolean, reflect: true })
  invalid = false;

  /** Selected member `value` (HTML attribute `value` sets the initial selection); set from JS to control selection. Omit to stay uncontrolled. */
  @property({ type: String })
  value: string | null | undefined = undefined;

  @queryAssignedElements({ flatten: true, selector: MEMBER_SELECTOR })
  private _members!: VuRadio[];

  @state() validationErrors: string[] = [];

  private readonly _idBase = VuRadioGroup._idCounter++;
  private readonly _labelId = `vu-rbg-lbl-${this._idBase}`;
  private readonly _legendId = `vu-rbg-legend-${this._idBase}`;
  private readonly _validation = new FieldValidationController(this, "vu-rbg");
  private readonly _ownedAttrs: RadioGroupAttrOwnership = new WeakMap();
  private _formDefaultCaptured = false;

  /** A blocked native submit (or `checkValidity()`) reports here; `vu-form` handles its own fields first. */
  private _onInvalid = (): void => {
    this._validation.validateNow(this._fieldValidators(), {
      syncValidity: () => this.syncValidity(),
    });
  };

  /** Host `aria-label` names the group (the `ariaLabel` prop maps to `arialabel`). */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "aria-label"];
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    super.attributeChangedCallback(name, old, value);
    if (name === "aria-label" && old !== value) this.requestUpdate();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener("invalid", this._onInvalid);
    queueMicrotask(() => this._syncMembers());
  }

  override async firstUpdated(_changed: PropertyValues<this>): Promise<void> {
    await this.updateComplete;
    this._captureFormDefaultIfReady();
  }

  override updated(changed: PropertyValues<this>): void {
    if (
      changed.has("size") ||
      changed.has("variant") ||
      changed.has("disabled") ||
      changed.has("name") ||
      changed.has("readonly")
    ) {
      this._syncMembers();
    }
    if (changed.has("value") && this.value !== undefined) {
      this._applyValueToMembers();
    }
    if (
      changed.has("value") ||
      changed.has("disabled") ||
      changed.has("required") ||
      changed.has("name") ||
      changed.has("readonly")
    ) {
      this.syncFormValue();
      this.syncValidity();
    }
  }

  /** Returns selected value; when `value` is set, returns it (controlled), else reads the checked member. */
  getSelectedValue(): string {
    /* `null` is a controlled "nothing chosen". */
    if (this.value !== undefined) {
      return this.value ?? "";
    }
    return this._readValueFromMembers();
  }

  override focus(options?: FocusOptions): void {
    const checked = this._members?.find((el) => el instanceof VuRadio && el.checked);
    const target = checked ?? this._members?.[0];
    if (target instanceof VuRadio) {
      target.focusRadio();
      return;
    }
    super.focus(options);
  }

  private _readValueFromMembers(): string {
    for (const el of this._members ?? []) {
      if (el instanceof VuRadio && el.checked) return el.value;
    }
    return "";
  }

  private _applyValueToMembers(): void {
    if (this.value === undefined) return;
    for (const el of this._members ?? []) {
      if (!(el instanceof VuRadio)) continue;
      el.checked = !!this.value && el.value === this.value;
    }
  }

  private get _hasLabelRow(): boolean {
    return slotOrPropVisible(this, "label", this.label);
  }

  private _showLegend(): boolean {
    return slotOrPropVisible(this, "legend", this.legend);
  }

  private get _ariaLabelledBy(): string | typeof nothing {
    const ids: string[] = [];
    if (this._hasLabelRow) ids.push(this._labelId);
    if (this._showLegend()) ids.push(this._legendId);
    return ids.length > 0 ? ids.join(" ") : nothing;
  }

  private get _ariaLabel(): string | typeof nothing {
    if (this._hasLabelRow || this._showLegend()) return nothing;
    const a =
      this.ariaLabel.trim() || this.getAttribute("aria-label")?.trim() || this.externalLabelText();
    return a ? a : nothing;
  }

  private get _ariaDescribedBy(): string | typeof nothing {
    const ids = this._validation.ariaDescribedBy();
    return ids ? ids : nothing;
  }

  private _fieldValidators() {
    return [requiredFieldValidator(this.required, () => this.isEmpty(), this.requiredMessage)];
  }

  /** Runs validators; `vu-form` aggregates `validationErrors`. */
  validateInput(): boolean {
    return this._validation.validate(this._fieldValidators(), {
      syncValidity: () => this.syncValidity(),
    });
  }

  private _onChildNuChange = (e: Event): void => {
    if (!(e instanceof CustomEvent)) return;
    const t = e.target;
    if (!(t instanceof VuRadio) || !this.contains(t)) return;

    /* Intercepted inside the shadow tree (on the composed path before the host), so
       listeners on the group only ever see the group-shaped detail. */
    e.stopImmediatePropagation();
    if (this.disabled || this.readonly) return;
    this._glideDot(t);
    const next = this._readValueFromMembers();
    if (this.value !== undefined) {
      this.value = next;
    }
    this.dispatchEvent(
      new CustomEvent<VuRadioGroupChangeDetail>("vu-change", {
        detail: { value: next, source: t },
        bubbles: true,
        composed: true,
      }),
    );
    this.syncFormValue();
    this.syncValidity();
    this._validation.validateNow(this._fieldValidators(), {
      syncValidity: () => this.syncValidity(),
    });
  };

  /** The choice at the start of a press: when `change` arrives, the members may show the new one. */
  private _pressedFrom: VuRadio | undefined;
  private readonly _onPress = (): void => {
    this._pressedFrom = this._members.find((el) => el.checked);
  };

  /** Sends a dot from the old choice to `next`. Arrow keys and cards change at once. */
  private _glideDot(next: VuRadio): void {
    const track = this.shadowRoot?.querySelector<HTMLElement>('[part="fields"]');
    if (!track || next.variant === "card") return;
    if (next.shadowRoot?.querySelector("input")?.matches(":focus-visible")) return;
    const old = this._pressedFrom === next ? undefined : this._pressedFrom;
    const boxes = [old, next].map((el) => {
      const r = el?.shadowRoot?.querySelector(".ring")?.getBoundingClientRect();
      return r && new DOMRect(r.x + r.width / 4, r.y + r.height / 4, r.width / 2, r.height / 2);
    });
    if (boxes[0]?.width && boxes[1]) glideMark(track, "gliding-dot", boxes[0], boxes[1]);
  }

  private _memberSyncQueued = false;

  /**
   * @internal Called by a member whose `checked` changed (including programmatic
   * `checked =` / `check()` that fire no `vu-change`). Coalesced; runs after any pending
   * group update so a just-assigned controlled value is applied first.
   */
  _onMemberCheckedChange(): void {
    if (this._memberSyncQueued) return;
    this._memberSyncQueued = true;
    void this.updateComplete.then(() => {
      this._memberSyncQueued = false;
      if (this.value !== undefined) {
        const next = this._readValueFromMembers();
        if (next !== (this.value ?? "")) this.value = next;
      }
      this.syncFormValue();
      this.syncValidity();
    });
  }

  private _onChromeSlotChange = (): void => {
    this.requestUpdate();
  };

  private _onDefaultSlotChange = (): void => {
    void this._onDefaultSlotChangeAsync();
  };

  private async _onDefaultSlotChangeAsync(): Promise<void> {
    this._syncMembers();
    await this.updateComplete;
    this._captureFormDefaultIfReady();
    /* The validity anchor is a member's inner input, which exists only once members rendered. */
    await Promise.all(this._members.map((el) => el.updateComplete));
    this.syncValidity();
  }

  private _syncMembers(): void {
    for (const el of this._members ?? []) {
      if (!(el instanceof VuRadio)) continue;
      if (this.name) el.name = this.name;
      /* Claim/release like `disabled`: a member's own `readonly` survives. */
      if (this.readonly) {
        radioGroupClaimBooleanAttribute(this._ownedAttrs, el, "readonly", true);
      } else {
        radioGroupReleaseAttribute(this._ownedAttrs, el, "readonly");
      }
      for (const attr of FORWARDABLE) {
        radioGroupClaimAttribute(this._ownedAttrs, el, attr, this[attr] as string);
      }
      radioGroupForwardVariant(this._ownedAttrs, el, this.variant);
      if (this.disabled) {
        radioGroupClaimBooleanAttribute(this._ownedAttrs, el, "disabled", true);
      } else {
        radioGroupReleaseAttribute(this._ownedAttrs, el, "disabled");
      }
    }
    if (this.value !== undefined) {
      this._applyValueToMembers();
    }
  }

  /** Snapshot selection once slotted members and their `checked` attrs have settled. */
  private _captureFormDefaultIfReady(): void {
    const members = this._members ?? [];
    if (this._formDefaultCaptured || members.length === 0) return;
    this._formDefaultCaptured = true;
    let initial = "";
    for (const el of members) {
      if (!(el instanceof VuRadio)) continue;
      if (el.checked || el.hasAttribute("checked") || el.defaultChecked) {
        initial = el.value;
        break;
      }
    }
    this.captureDefaultValue(initial);
    this.requestUpdate();
  }

  /** Members submit under `name`; host skips `setFormValue` so entries are not duplicated. */
  protected override getFormValue(): FormState {
    return null;
  }

  protected override setValueFromFormState(formState: FormState): void {
    const token = this._tokenFromFormState(formState);
    if (this.value !== undefined) {
      this.value = token;
    } else {
      for (const el of this._members ?? []) {
        if (!(el instanceof VuRadio)) continue;
        el.checked = !!token && el.value === token;
      }
    }
  }

  private _tokenFromFormState(formState: FormState): string {
    if (formState === null) return "";
    if (typeof formState === "string") return formState;
    if (formState instanceof FormData && this.name) {
      const v = formState.get(this.name);
      return typeof v === "string" ? v : "";
    }
    return "";
  }

  protected override getValidityAnchor(): HTMLElement | undefined {
    for (const el of this._members ?? []) {
      if (!(el instanceof VuRadio) || el.disabled) continue;
      const input = el.shadowRoot?.querySelector('input[type="radio"]') as HTMLElement | null;
      if (input) return input;
    }
    return undefined;
  }

  protected override getValidationValue(): string | File[] {
    return this.getSelectedValue();
  }

  protected override isEmpty(): boolean {
    return this.getSelectedValue() === "";
  }

  protected override getNativeControl(): HTMLElement | null {
    for (const el of this._members ?? []) {
      if (!(el instanceof VuRadio)) continue;
      const input = el.shadowRoot?.querySelector('input[type="radio"]') as HTMLElement | null;
      if (input) return input;
    }
    return null;
  }

  protected override onFormReset(): void {
    this._restoreResetSnapshot();
    this._validation.clear();
    /* `form.reset()` runs reset callbacks in tree order — members reset after the group
       and would overwrite the snapshot with their own defaults. Re-apply once they ran. */
    queueMicrotask(() => {
      this._restoreResetSnapshot();
      this.syncFormValue();
      this.syncValidity();
    });
  }

  private _restoreResetSnapshot(): void {
    const raw = this.defaultValue;
    const initial = typeof raw === "string" ? raw : "";
    if (this.value !== undefined) {
      this.value = initial;
    } else {
      for (const el of this._members ?? []) {
        if (!(el instanceof VuRadio)) continue;
        el.checked = !!initial && el.value === initial;
      }
    }
  }

  /** Grid and card spacing; plain groups keep a bare element. */
  private get _fieldsLayout() {
    const columns = Math.floor(Number(this.columns));
    const grid = Number.isFinite(columns) && columns > 0;
    const cards = this.variant === "card";
    return {
      classes: grid || cards ? classMap({ grid, cards }) : nothing,
      styles: grid ? styleMap({ "--_columns": String(columns) }) : nothing,
    };
  }

  override render() {
    const layout = this._fieldsLayout;
    const showLegend = this._showLegend();
    const hasLabel = this._hasLabelRow;
    return html`
      <div class="radio-field" part="field">
        <div
          class="rbg-label"
          part="label"
          id=${this._labelId}
          aria-hidden=${!hasLabel ? "true" : nothing}
        >
          <slot name="label" @slotchange=${this._onChromeSlotChange}>
            ${
              this.label.trim()
                ? html`<span part="text" class="rbg-label-text">${this.label}</span>`
                : nothing
            }
          </slot>
        </div>
        <div
          part="base"
          role="radiogroup"
          aria-readonly=${this.readonly ? "true" : nothing}
          aria-required=${this.required ? "true" : nothing}
          aria-labelledby=${this._ariaLabelledBy}
          aria-label=${this._ariaLabel}
          aria-describedby=${this._ariaDescribedBy}
          aria-disabled=${this.disabled ? "true" : nothing}
          aria-invalid=${this._validation.showError ? "true" : "false"}
        >
          <div part="legend" id=${this._legendId} aria-hidden=${!showLegend ? "true" : nothing}>
            <slot name="legend" @slotchange=${this._onChromeSlotChange}>${this.legend}</slot>
          </div>
          <div
            part="fields"
            class=${layout.classes}
            style=${layout.styles}
            @vu-change=${this._onChildNuChange}
          >
            <slot @slotchange=${this._onDefaultSlotChange}></slot>
          </div>
        </div>
        ${when(this._validation.showHint, () =>
          renderFieldHint({
            hintId: this._validation.hintId,
            hintText: this.hint,
            hintClass: "radio-hint field-hint",
            hintTag: "div",
            ariaLive: "polite",
          }),
        )}
        ${when(this._validation.showError, () =>
          renderFieldErrors({
            errorId: this._validation.errorId,
            errors: this.validationErrors,
            errorMessageClass: "error-message field-error-message",
            errorLineClass: "rbg-error-line field-error-line",
          }),
        )}
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-radio-group": VuRadioGroup;
  }
}
