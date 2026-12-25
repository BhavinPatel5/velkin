import { html, nothing, type PropertyValues } from "lit";
import { customElement, property, queryAssignedElements, state } from "lit/decorators.js";
import { when } from "lit/directives/when.js";
import { FormControlBase, type FormState } from "../internals/form/form-control-base.js";
import { FieldValidationController } from "../internals/form/field-validation-controller.js";
import { requiredFieldValidator } from "../internals/form/field-validation.js";
import {
  renderFieldErrors,
  renderFieldHint,
} from "../internals/form/field-validation-render.js";
import { unshadowFormControlFields } from "../internals/form/unshadow-fields.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { isUserSetProp } from "../internals/utils/component-presets.js";
import { resolveIsRtl } from "../internals/utils/dir.js";
import { flipChildren } from "../internals/utils/flip-layout.js";
import { getDeepActiveElement, isComposedWithin } from "../internals/utils/focus.js";
import { localized, msg } from "../internals/utils/localize.js";
import { slotOrPropVisible } from "../internals/utils/slot.js";
import { VuChip } from "../chip/chip.js";
import type { VuChipCloseDetail, VuChipGroupHost } from "../chip/chip.types.js";
import { chipGroupStyles } from "./chip-group.style.js";
import type {
  VuChipGroupChangeDetail,
  VuChipGroupRemoveDetail,
  VuChipGroupSelection,
  VuChipGroupSize,
} from "./chip-group.types.js";

export type {
  VuChipGroupChangeDetail,
  VuChipGroupRemoveDetail,
  VuChipGroupSelection,
  VuChipGroupSize,
  VuChipGroupValidationErrorDetail,
} from "./chip-group.types.js";

/** Validator signature for `validations` (inherited from the form control base). */
export type { VuFormValidation } from "../internals/form/form-control-base.js";

/** Chip props the group may set; released again when the chip leaves. */
type ClaimedProp = "interactive" | "disabled" | "size";

/**
 * @element vu-chip-group
 *
 * @summary A chip group component with one tab stop, selection, and keyboard removal.
 *
 * @status experimental
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/chip-group
 * @dependency vu-chip
 *
 * @uiVModel value vu-change detail=value
 *
 * @slot - The `<vu-chip>` elements.
 * @slot label - Rich label; takes precedence over string `label` when assigned.
 * @slot hint - Optional helper copy (HTML); overrides string `hint` when assigned.
 * @slot error - Replaces the default messages while a validation fails.
 *
 * @property {VuChipGroupSelection} selection - `none`, `single` (one choice, like radio buttons) or `multiple`. Default: `"none"`.
 * @property {string[]} value - Values of the chosen chips (a chip without `value` counts by its label). Chips marked `selected` set the first value. Default: `[]`.
 * @property {VuChipGroupSize} size - Label scale, and the size of chips without their own. Default: `"md"`.
 * @property {string} label - Plain-text label above the chips; use slot="label" for markup.
 * @property {string} hint - Plain-text helper under the chips; use `slot="hint"` for markup.
 * @property {string} ariaLabel - Accessible name when there is no visible label.
 * @property {boolean} disabled - Disables every chip. Default: `false`.
 * @property {boolean} readonly - Chips keep focus but cannot be chosen or removed. Default: `false`.
 * @property {boolean} required - When true, validity fails until a chip is chosen. Default: `false`.
 * @property {string} requiredMessage - Message for `valueMissing` when `required` and nothing is chosen.
 * @property {string} name - Form field name; each chosen value submits under it. Default: `""`.
 * @property {string} defaultvalue - JSON array restored on `<form reset>` (`defaultvalue` attr).
 * @property {string | null} formid - External `<form>` id (`formid` attr).
 * @property {boolean} showerrors - Shows validation after activation (`showerrors` attr). Default: `false`.
 * @property {boolean} validationactive - Drives invalid styling after activation (`validationactive` attr). Default: `false`.
 * @property {boolean} invalid - True when last validation found errors (`invalid` attr). Default: `false`.
 *
 * @fires {CustomEvent<VuChipGroupChangeDetail>} vu-change - The user chose or cleared a chip.
 * @fires {CustomEvent<VuChipGroupRemoveDetail>} vu-remove - The user asked to remove a `closable` chip (its button, Delete or Backspace). The chip stays until the app removes it.
 * @fires {CustomEvent<VuChipGroupValidationErrorDetail>} vu-invalid - When validation messages are recomputed while `validationActive`.
 *
 * @method validateInput - Runs validators and syncs validity.
 *
 * @csspart label - Label wrapper (string `label` or `label` slot).
 * @csspart base - The wrapping row of chips.
 * @csspart hint - Helper text region.
 * @csspart error-message - Region for `slot="error"` or default validation lines.
 * @csspart error-line - One default validation string when `slot="error"` is empty.
 *
 * @cssproperty --chip-group-gap - Space between chips.
 */
@customElement("vu-chip-group")
@localized()
@withComponentPresets
export class VuChipGroup extends FormControlBase implements VuChipGroupHost {
  private static _idCounter = 0;

  static override styles = chipGroupStyles;

  static dependencies: Record<string, CustomElementConstructor> = { "vu-chip": VuChip };

  /** How many chips can be chosen. */
  @property({ type: String, reflect: true }) selection: VuChipGroupSelection = "none";
  /** Values of the chosen chips. */
  @property({ type: Array }) value: string[] = [];
  /** Label scale, and the size of chips without their own. */
  @property({ type: String, reflect: true }) size: VuChipGroupSize = "md";
  /** Plain label; slotted `label` wins when it has assigned content. */
  @property({ type: String }) label = "";
  /** Plain helper text; slotted `hint` wins when it has assigned content. */
  @property({ type: String }) hint = "";
  /** Accessible name when there is no visible label. */
  @property({ type: String }) override ariaLabel = "";
  /** Shows validation after activation. */
  @property({ type: Boolean, reflect: true }) showErrors = false;
  /** Drives invalid styling after activation. */
  @property({ type: Boolean, reflect: true }) validationActive = false;
  /** True when the last validation run found errors. */
  @property({ type: Boolean, reflect: true }) invalid = false;

  @state() validationErrors: string[] = [];

  @queryAssignedElements({ flatten: true, selector: "vu-chip" })
  private _assigned!: Element[];

  private readonly _id = `vu-chip-group-${VuChipGroup._idCounter++}`;
  private readonly _validation = new FieldValidationController(this, "vu-chip-group");
  /** Current chips with the props this group set on them. */
  private _claims = new Map<VuChip, Set<ClaimedProp>>();
  /** Chip that had focus last; it keeps the tab stop. */
  private _active: VuChip | null = null;
  /** Chip that has focus, or had it when it was removed. */
  private _focused: VuChip | null = null;
  /** Chips the user asked to remove, until they leave. */
  /** Values the user asked to remove, with the chip that was closed. */
  private _removing = new Map<string, VuChip>();
  private _seeded = false;
  private _tabStopQueued = false;

  /** Host `aria-label` names the group (the `ariaLabel` prop maps to `arialabel`). */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "aria-label"];
  }

  private get _chips(): VuChip[] {
    return (this._assigned ?? []).filter((el): el is VuChip => el instanceof VuChip);
  }

  private get _values(): string[] {
    return Array.isArray(this.value) ? this.value.map(String) : [];
  }

  private get _hasLabel(): boolean {
    return slotOrPropVisible(this, "label", this.label);
  }

  constructor() {
    super();
    unshadowFormControlFields(this);
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    super.attributeChangedCallback(name, old, value);
    if (name === "aria-label" && old !== value) this.requestUpdate();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.addEventListener("invalid", this._onInvalid);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener("invalid", this._onInvalid);
  }

  override updated(changed: PropertyValues<this>): void {
    if (
      changed.has("selection") ||
      changed.has("value") ||
      changed.has("size") ||
      changed.has("disabled")
    ) {
      this._syncChips();
    }
    this.syncFormValue();
    this.syncValidity();
  }

  /** Runs validators; `vu-form` aggregates `validationErrors`. */
  validateInput(): boolean {
    return this._validation.validate(this._validators(), {
      syncValidity: () => this.syncValidity(),
    });
  }

  private _validators() {
    return [requiredFieldValidator(this.required, () => this.isEmpty(), this.requiredMessage)];
  }

  /** A blocked native submit (or `checkValidity()`) reports here. */
  private _onInvalid = (): void => {
    this._validation.validateNow(this._validators(), { syncValidity: () => this.syncValidity() });
  };

  protected override getFormValue(): FormState {
    if (this.isEmpty()) return null;
    const data = new FormData();
    for (const value of this._values) data.append(this.name, value);
    return data;
  }

  protected override setValueFromFormState(formState: FormState): void {
    if (formState instanceof FormData) {
      this.value = formState.getAll(this.name).map(String);
      return;
    }
    let next: unknown = [];
    try {
      next = JSON.parse(String(formState || "[]"));
    } catch {
      /* Not a list: nothing is chosen. */
    }
    this.value = Array.isArray(next) ? next.map(String) : [];
  }

  protected override getValidityAnchor(): HTMLElement | undefined {
    return this.getNativeControl() ?? undefined;
  }

  protected override getValidationValue(): string | File[] {
    return this._values.join(",");
  }

  protected override isEmpty(): boolean {
    return this.selection === "none" || this._values.length === 0;
  }

  protected override getNativeControl(): HTMLElement | null {
    return this._chips.find((chip) => chip._tabStop)?._focusTarget ?? null;
  }

  protected override onFormReset(): void {
    super.onFormReset();
    this._validation.clear();
  }

  /** A chip's identity in `value`. */
  private _token(chip: VuChip): string {
    return chip.value || chip.label || (chip.textContent ?? "").trim();
  }

  private _isChoice(chip: VuChip): boolean {
    return this.selection !== "none" && !chip.href;
  }

  private _claim(chip: VuChip, prop: ClaimedProp, value: VuChip[ClaimedProp]): void {
    const claims = this._claims.get(chip);
    if (!claims) return;
    if (!claims.has(prop)) {
      /* The chip's own setting wins. */
      if (prop === "size" ? isUserSetProp(chip, prop) : chip[prop]) return;
      claims.add(prop);
    }
    (chip as Record<ClaimedProp, unknown>)[prop] = value;
  }

  private _unclaim(chip: VuChip, prop: ClaimedProp): void {
    if (!this._claims.get(chip)?.delete(prop)) return;
    if (prop === "size") chip.size = "md";
    else chip[prop] = false;
    /* The group chose it; a chip that is no choice any more must not look chosen. */
    if (prop === "interactive") chip.selected = false;
  }

  /** Hands a chip back as it was before it joined. */
  private _release(chip: VuChip): void {
    for (const prop of ["interactive", "disabled", "size"] as const) this._unclaim(chip, prop);
    this._claims.delete(chip);
    if (chip._group !== this) return;
    chip._group = null;
    chip._radio = false;
    chip._tabStop = false;
    chip._syncGroupTabStop();
  }

  private _syncChips(): void {
    const chips = this._chips;
    const values = new Set(this._values);
    for (const chip of [...this._claims.keys()]) {
      if (!chips.includes(chip)) this._release(chip);
    }
    for (const chip of chips) {
      if (!this._claims.has(chip)) {
        if (chip._group instanceof VuChipGroup) chip._group._release(chip);
        chip._group = this;
        this._claims.set(chip, new Set());
      }
      const choice = this._isChoice(chip);
      this._claim(chip, "size", this.size);
      if (this.disabled) this._claim(chip, "disabled", true);
      else this._unclaim(chip, "disabled");
      if (choice) this._claim(chip, "interactive", true);
      else this._unclaim(chip, "interactive");
      chip._radio = choice && this.selection === "single";
      /* Before the first slotchange, `selected` on the chips still has to be read. */
      if (choice && this._seeded) chip.selected = values.has(this._token(chip));
    }
    this._onChipUpdated();
  }

  /** @internal A chip rendered: once all have settled, one of them holds the tab stop. */
  _onChipUpdated(): void {
    if (this._tabStopQueued) return;
    this._tabStopQueued = true;
    queueMicrotask(() => {
      this._tabStopQueued = false;
      this._syncTabStop();
      this._dropRemoved();
    });
  }

  private get _focusable(): VuChip[] {
    return this._chips.filter((chip) => chip._focusTarget);
  }

  private _syncTabStop(): void {
    const chips = this._focusable;
    const stop =
      chips.find((chip) => chip === this._active) ??
      chips.find((chip) => chip.selected) ??
      chips[0];
    for (const chip of this._chips) {
      chip._tabStop = chip === stop;
      chip._syncGroupTabStop();
    }
  }

  private _onSlotChange = (): void => {
    if (!this._seeded && this._chips.length > 0) {
      this._seeded = true;
      if (this._values.length === 0 && this.selection !== "none") {
        const chosen = this._chips.filter((chip) => this._isChoice(chip) && chip.selected);
        const kept = this.selection === "single" ? chosen.slice(0, 1) : chosen;
        if (kept.length > 0) this.value = kept.map((chip) => this._token(chip));
      }
      this.captureDefaultValue(JSON.stringify(this._values), true);
    }
    const before = [...this._claims.keys()];
    this._syncChips();
    this._recoverFocus(before);
    this._dropRemoved();
  };

  /** Focus was on a chip that is gone: continue on the next one, else the previous one. */
  private _recoverFocus(before: VuChip[]): void {
    const lost = this._focused;
    if (!lost || this._claims.has(lost)) return;
    this._focused = null;
    const active = getDeepActiveElement(document);
    if (active && active !== document.body) return;
    const at = before.indexOf(lost);
    const next = [...before.slice(at + 1), ...before.slice(0, at).reverse()].find(
      (chip) => this._claims.has(chip) && chip._focusTarget,
    );
    if (next) {
      next._focusTarget!.focus();
      return;
    }
    const base = this.renderRoot.querySelector<HTMLElement>('[part="base"]')!;
    base.tabIndex = -1;
    base.focus();
  }

  /**
   * A chosen chip the user removed is no longer chosen, unless the app already said so. Goes by
   * value: an app that renders its list without keys gives the closed element another value and
   * takes the last element out.
   */
  private _dropRemoved(): void {
    for (const [token, chip] of this._removing) {
      if (this._chips.some((other) => this._token(other) === token)) continue;
      this._removing.delete(token);
      if (this.selection === "none" || !this._values.includes(token)) continue;
      this._commit(
        this._values.filter((value) => value !== token),
        chip,
      );
    }
  }

  private _commit(value: string[], source: VuChip): void {
    this.value = value;
    this.syncFormValue();
    this.dispatchEvent(
      new CustomEvent<VuChipGroupChangeDetail>("vu-change", {
        detail: { value: [...value], source },
        bubbles: true,
        composed: true,
      }),
    );
    this._validation.validateNow(this._validators(), { syncValidity: () => this.syncValidity() });
  }

  /** Chip events stop here, inside the shadow tree: listeners on the group get the group's own. */
  private _onChipChange = (e: Event): void => {
    const chip = e.target;
    if (!(chip instanceof VuChip) || !this._claims.has(chip) || !this._isChoice(chip)) return;
    e.stopPropagation();
    if (this.readonly) {
      chip.selected = !chip.selected;
      return;
    }
    const token = this._token(chip);
    const rest = this._values.filter((value) => value !== token);
    if (this.selection === "single") this._commit([token], chip);
    else this._commit(chip.selected ? [...rest, token] : rest, chip);
  };

  private _onChipClose = (e: Event): void => {
    const chip = e.target;
    if (!(chip instanceof VuChip) || !this._claims.has(chip)) return;
    e.stopPropagation();
    if (e.defaultPrevented) return;
    /* The app owns the list: the chip must not take itself out of it. */
    e.preventDefault();
    if (this.readonly) return;
    this._removing.set(this._token(chip), chip);
    const { label } = (e as CustomEvent<VuChipCloseDetail>).detail;
    void flipChildren(
      () => this._chips,
      () => {
        this.dispatchEvent(
          new CustomEvent<VuChipGroupRemoveDetail>("vu-remove", {
            detail: {
              value: this._token(chip),
              label: label || (chip.textContent ?? "").trim(),
              source: chip,
            },
            bubbles: true,
            composed: true,
          }),
        );
        /* Most apps have re-rendered by the next frame; the others then glide into the gap. */
        return new Promise((resolve) => requestAnimationFrame(resolve));
      },
      { scope: this },
    );
  };

  private _chipFrom(e: Event): VuChip | null {
    const chip = e
      .composedPath()
      .find((node): node is VuChip => node instanceof VuChip && this._claims.has(node));
    return chip ?? null;
  }

  private _onFocusIn = (e: FocusEvent): void => {
    const chip = this._chipFrom(e);
    if (!chip) return;
    this._active = chip;
    this._focused = chip;
    this._syncTabStop();
  };

  private _onFocusOut = (): void => {
    /* Read afterwards: focus may move within the group, or the focused chip may be being removed. */
    queueMicrotask(() => {
      const chip = this._focused;
      const active = getDeepActiveElement(document);
      if (!chip?.isConnected || (active && isComposedWithin(this, active))) return;
      this._focused = null;
      /* The next Tab goes to the chosen chip, as in a radio group. */
      if (this.selection === "single") this._active = null;
      this._syncTabStop();
    });
  };

  private _onKeydown = (e: KeyboardEvent): void => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const chip = this._chipFrom(e);
    if (!chip) return;
    if (e.key === "Delete" || e.key === "Backspace") {
      if (!chip.closable || chip.disabled || chip.loading) return;
      e.preventDefault();
      if (!e.repeat) void chip.close("user");
      return;
    }
    const chips = this._focusable;
    const at = chips.indexOf(chip);
    const rtl = resolveIsRtl(this);
    let to: number;
    if (e.key === "ArrowDown" || e.key === (rtl ? "ArrowLeft" : "ArrowRight")) to = at + 1;
    else if (e.key === "ArrowUp" || e.key === (rtl ? "ArrowRight" : "ArrowLeft")) to = at - 1;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = chips.length - 1;
    else return;
    e.preventDefault();
    const next = chips[(to + chips.length) % chips.length];
    const target = next?._focusTarget;
    if (!target) return;
    target.focus();
    /* Radio pattern: the arrows choose as they move. */
    if (next!._radio && !next!.selected && !this.readonly) target.click();
  };

  override render() {
    const labelled = this._hasLabel;
    const name =
      this.ariaLabel.trim() || this.getAttribute("aria-label")?.trim() || this.externalLabelText();
    const single = this.selection === "single";
    /* Only a radio group has aria-required. */
    const requiredText = this.required && this.selection === "multiple";
    const described = [requiredText && `${this._id}-required`, this._validation.ariaDescribedBy()]
      .filter(Boolean)
      .join(" ");
    return html`
      <div
        class="chip-group-label"
        part="label"
        id="${this._id}-label"
        aria-hidden=${labelled ? nothing : "true"}
      >
        <slot name="label" @slotchange=${() => this.requestUpdate()}>${this.label}</slot>
      </div>
      <div
        part="base"
        role=${single ? "radiogroup" : "group"}
        aria-labelledby=${labelled ? `${this._id}-label` : nothing}
        aria-label=${labelled || !name ? nothing : name}
        aria-describedby=${described || nothing}
        aria-disabled=${this.disabled ? "true" : nothing}
        aria-readonly=${single && this.readonly ? "true" : nothing}
        aria-required=${single && this.required ? "true" : nothing}
        aria-invalid=${single && this._validation.showError ? "true" : nothing}
        @vu-change=${this._onChipChange}
        @vu-close=${this._onChipClose}
        @focusin=${this._onFocusIn}
        @focusout=${this._onFocusOut}
        @keydown=${this._onKeydown}
      >
        <slot @slotchange=${this._onSlotChange}></slot>
      </div>
      ${when(
        requiredText,
        () =>
          html`<span id="${this._id}-required" hidden
            >${msg("Required", { desc: "Read by screen readers for a required group." })}</span
          >`,
      )}
      ${when(this._validation.showHint, () =>
        renderFieldHint({ hintId: this._validation.hintId, hintText: this.hint, hintTag: "div" }),
      )}
      ${when(this._validation.showError, () =>
        renderFieldErrors({ errorId: this._validation.errorId, errors: this.validationErrors }),
      )}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-chip-group": VuChipGroup;
  }
}
