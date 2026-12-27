import { html, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, query, state } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { styleMap } from "lit/directives/style-map.js";
import { when } from "lit/directives/when.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { FieldValidationController } from "../internals/form/field-validation-controller.js";
import { renderFieldErrors, renderFieldHint } from "../internals/form/field-validation-render.js";
import { requiredFieldValidator } from "../internals/form/field-validation.js";
import { FormControlBase, type FormState } from "../internals/form/form-control-base.js";
import { unshadowFormControlFields } from "../internals/form/unshadow-fields.js";
import { canUseResizeObserver, isServer } from "../internals/utils/env.js";
import { msg } from "../internals/utils/localize.js";
import { prefersReducedMotion } from "../internals/utils/motion.js";
import { slotOrPropVisible } from "../internals/utils/slot.js";
import { wheelCenteredIndex, wheelScrollTop } from "../internals/utils/wheel-scroll.js";
import { wheelPickerStyles } from "./wheel-picker.style.js";
import type {
  VuWheelPickerChangeDetail,
  VuWheelPickerItem,
  VuWheelPickerSize,
} from "./wheel-picker.types.js";

export type {
  VuWheelPickerChangeDetail,
  VuWheelPickerItem,
  VuWheelPickerOption,
  VuWheelPickerSize,
  VuWheelPickerValidationErrorDetail,
} from "./wheel-picker.types.js";

/** Validator signature for `validations` (inherited from the form control base). */
export type { VuFormValidation } from "../internals/form/form-control-base.js";

type Item = { value: string; label: string; disabled: boolean };

/** Without a `scrollend` event, a wheel is at rest after this long without scrolling. */
const REST_MS = 150;
/** Typed letters within this time make one search. */
const TYPEAHEAD_MS = 700;
/** A looping wheel draws its options this many times over, so a fling does not reach an end. */
const LOOP_ITEMS = 150;
const DRAG_THRESHOLD = 4;

/**
 * @element vu-wheel-picker
 *
 * @summary A wheel picker component with snap scrolling, looping, keyboard control, and validation.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/wheel-picker
 *
 * @uiVModel value vu-change detail=value
 *
 * @slot label - Rich field label; takes precedence over string `label` when assigned.
 * @slot hint - Optional helper copy (HTML); overrides string `hint` when assigned.
 * @slot error - Replaces the default messages while a validation fails.
 *
 * @property {VuWheelPickerItem[]} options - Options as text, numbers or `{ value, label, disabled }` (JS only). Default: `[]`.
 * @property {string} value - Value of the centred option. As in a `<select>`, a value that no option has moves to the closest option, without an event. Default: `""`.
 * @property {boolean} loop - Continues with the first option after the last. Default: `false`.
 * @property {number} rows - Visible rows, an odd number from 3. Default: `5`.
 * @property {VuWheelPickerSize} size - Row height and text scale. Default: `"md"`.
 * @property {string} label - Plain-text field label above the wheel; use slot="label" for markup.
 * @property {string} hint - Plain-text helper under the wheel; use `slot="hint"` for markup.
 * @property {string} ariaLabel - Accessible name when there is no visible label.
 * @property {boolean} readonly - Shows the value but does not let it change. Default: `false`.
 * @property {boolean} disabled - Blocks the wheel and dims it. Default: `false`.
 * @property {boolean} required - When true, validity fails while the centred option has an empty value. Default: `false`.
 * @property {string} requiredMessage - Message for `valueMissing` when `required` and the value is empty.
 * @property {string} name - Form field name. Default: `""`.
 * @property {string} defaultvalue - Value restored on `<form reset>` (`defaultvalue` attr).
 * @property {string | null} formid - External `<form>` id (`formid` attr).
 * @property {boolean} showerrors - Shows validation after activation (`showerrors` attr). Default: `false`.
 * @property {boolean} validationactive - Drives invalid styling after activation (`validationactive` attr). Default: `false`.
 * @property {boolean} invalid - True when last validation found errors (`invalid` attr). Default: `false`.
 *
 * @fires {CustomEvent<VuWheelPickerChangeDetail>} vu-change - The user brought another option to the centre and the wheel came to rest.
 * @fires {CustomEvent<VuWheelPickerValidationErrorDetail>} vu-invalid - When validation messages are recomputed while `validationActive`.
 *
 * @method validateInput - Runs validators and syncs validity.
 *
 * @csspart label - Field label wrapper (string `label` or `label` slot).
 * @csspart base - The wheel.
 * @csspart band - Highlight behind the centred option.
 * @csspart list - Scrolling list of options.
 * @csspart item - One option.
 * @csspart hint - Helper text region.
 * @csspart error-message - Region for `slot="error"` or default validation lines.
 * @csspart error-line - One default validation string when `slot="error"` is empty.
 *
 * @cssproperty --wheel-picker-item-height - Row height.
 * @cssproperty --wheel-picker-font-size - Option text size.
 * @cssproperty --wheel-picker-band - Fill behind the centred option.
 * @cssproperty --wheel-picker-band-radius-start - Band corners on the start side; set `0` to join wheels side by side.
 * @cssproperty --wheel-picker-band-radius-end - Band corners on the end side.
 */
@customElement("vu-wheel-picker")
@localized()
@withComponentPresets
export class VuWheelPicker extends FormControlBase {
  private static _idCounter = 0;

  static override styles = wheelPickerStyles;

  /** Options as text, numbers or `{ value, label, disabled }`. */
  @property({ attribute: false }) options: readonly VuWheelPickerItem[] = [];
  /** Value of the centred option. */
  @property({ type: String, reflect: true }) value = "";
  /** Continues with the first option after the last. */
  @property({ type: Boolean, reflect: true }) loop = false;
  /** Visible rows, an odd number from 3. */
  @property({ type: Number }) rows = 5;
  /** Row height and text scale. */
  @property({ type: String, reflect: true }) size: VuWheelPickerSize = "md";
  /** Plain field label; slotted `label` wins when it has assigned content. */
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

  @query('[part="list"]') private _list!: HTMLElement | null;

  private readonly _id = `vu-wheel-picker-${VuWheelPicker._idCounter++}`;
  private readonly _validation = new FieldValidationController(this, "vu-wheel-picker");

  private _items: Item[] = [];
  private _index = -1;
  /** The rows changed in this update, so gliding from the old place means nothing. */
  private _relaid = false;
  /** The current scroll is ours, so where it rests is not a choice of the user. */
  private _auto = false;
  private _restTimer: ReturnType<typeof setTimeout> | undefined;
  private _typed = "";
  private _typedAt = 0;
  private _drag: { y: number; top: number; moved: boolean } | null = null;
  private _skipClick = false;

  private readonly _resize = canUseResizeObserver()
    ? new ResizeObserver(() => {
        if (!this._drag) this._center(false);
      })
    : null;

  /** Host `aria-label` names the list (the `ariaLabel` prop maps to `arialabel`). */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "aria-label"];
  }

  private get _rows(): number {
    const rows = Math.floor(Number(this.rows)) || 5;
    return Math.max(3, rows % 2 ? rows : rows + 1);
  }

  private get _loops(): boolean {
    return this.loop && this._items.length > 1;
  }

  /** How often the options are drawn; odd, and the middle one is the real one. */
  private get _copies(): number {
    if (!this._loops) return 1;
    const copies = Math.max(3, Math.ceil(LOOP_ITEMS / this._items.length));
    return copies % 2 ? copies : copies + 1;
  }

  private get _hasLabel(): boolean {
    return slotOrPropVisible(this, "label", this.label);
  }

  /** Name for assistive tech when no label is visible. */
  private get _name(): string {
    return (
      this.ariaLabel.trim() ||
      this.getAttribute("aria-label")?.trim() ||
      this.externalLabelText() ||
      msg("Options", { desc: "Accessible name for a wheel picker without a label." })
    );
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
    this.captureDefaultValue(String(this.value ?? ""));
    if (this.hasUpdated && this._list) this._resize?.observe(this._list);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.removeEventListener("invalid", this._onInvalid);
    this._resize?.disconnect();
    clearTimeout(this._restTimer);
    this._drag = null;
    this._auto = false;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    this._relaid = changed.has("loop") || changed.has("rows") || changed.has("size");
    if (changed.has("options")) {
      const items = (this.options ?? []).map((option) => {
        const { value, label, disabled } = typeof option === "object" ? option : { value: option };
        return { value: String(value), label: label || String(value), disabled: !!disabled };
      });
      /* A parent that builds the same list on every render must not stop a gliding wheel. */
      this._relaid ||=
        items.length !== this._items.length ||
        items.some((item, i) => item.value !== this._items[i]!.value);
      this._items = items;
    }
    if (changed.has("options") || changed.has("value")) {
      const value = String(this.value ?? "");
      const last = this._index;
      this._index = this._items.findIndex((item) => item.value === value);
      if (this._index < 0 && this._items.length) {
        /* Day 31 of a month with 30 days rests on 30; an unknown first value on the first option. */
        this._index = this._nearestEnabled(Math.min(Math.max(0, last), this._items.length - 1));
        this.value = this._items[this._index]!.value;
      }
    }
  }

  protected override firstUpdated(): void {
    if (this._list) this._resize?.observe(this._list);
  }

  override updated(changed: PropertyValues<this>): void {
    if (
      changed.has("options") ||
      changed.has("value") ||
      changed.has("disabled") ||
      changed.has("readonly") ||
      changed.has("required") ||
      changed.has("requiredMessage") ||
      changed.has("name")
    ) {
      this.syncFormValue();
      this.syncValidity();
    }
    if (this._relaid) this._center(false);
    else if (changed.has("value")) this._center(true);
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
    return String(this.value ?? "");
  }

  protected override setValueFromFormState(formState: FormState): void {
    this.value = typeof formState === "string" ? formState : "";
  }

  protected override getValidityAnchor(): HTMLElement | undefined {
    return this.getNativeControl() ?? undefined;
  }

  protected override getValidationValue(): string | File[] {
    return String(this.value ?? "");
  }

  protected override isEmpty(): boolean {
    return this.getValidationValue() === "";
  }

  protected override getNativeControl(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('[part="list"]') ?? null;
  }

  protected override onFormReset(): void {
    super.onFormReset();
    /* Without a default the wheel starts on the first option again, not near the last pick. */
    if (!this.value) this._index = 0;
    this._validation.clear();
  }

  /** `from` itself when it can be picked, else the closest option that can; `from` if none can. */
  private _nearestEnabled(from: number): number {
    for (let d = 0; d < this._items.length; d += 1) {
      for (const i of [from + d, from - d]) {
        if (this._items[i] && !this._items[i].disabled) return i;
      }
    }
    return from;
  }

  /** The option `by` steps away, past disabled ones; a loop goes around, a plain wheel stops. */
  private _step(by: number): number {
    const n = this._items.length;
    const step = Math.sign(by);
    let left = Math.abs(by);
    let found = this._index;
    for (let i = this._index + step, tries = 0; left > 0 && tries < n; i += step, tries += 1) {
      if (!this._loops && !this._items[i]) break;
      const at = ((i % n) + n) % n;
      if (this._items[at]!.disabled) continue;
      found = at;
      left -= 1;
    }
    return found;
  }

  private _pick(index: number): void {
    const item = this._items[index];
    if (!item || item.disabled || this.disabled || this.readonly || index === this._index) return;
    this._index = index;
    this.value = item.value;
    this.syncFormValue();
    this.dispatchEvent(
      new CustomEvent<VuWheelPickerChangeDetail>("vu-change", {
        detail: { value: item.value, option: this.options[index]!, index },
        bubbles: true,
        composed: true,
      }),
    );
    this._validation.validateNow(this._validators(), { syncValidity: () => this.syncValidity() });
  }

  private _itemNodes(): HTMLElement[] {
    return [...(this._list?.querySelectorAll<HTMLElement>('[part="item"]') ?? [])];
  }

  /** Scrolls the selected option to the centre. */
  private _center(smooth: boolean): void {
    const list = this._list;
    const n = this._items.length;
    if (isServer || !list || !list.clientHeight || !n) return;
    const nodes = this._itemNodes();
    let target = this._index;
    if (this._loops) {
      /* Back to the same spot in the middle copy first, then the short way round. */
      const middle = Math.floor(this._copies / 2) * n;
      const from = wheelCenteredIndex(list, nodes);
      const home = middle + (from % n);
      if (home !== from) {
        this._auto = true;
        list.scrollTop += nodes[home]!.offsetTop - nodes[from]!.offsetTop;
      }
      target += middle;
      if (smooth && target - home > n / 2) target -= n;
      else if (smooth && home - target > n / 2) target += n;
    }
    const top = wheelScrollTop(list, nodes, target);
    if (Math.abs(list.scrollTop - top) < 1) {
      list.classList.remove("free");
      return;
    }
    const glide = smooth && !prefersReducedMotion();
    if (!glide) list.classList.remove("free");
    this._auto = true;
    list.scrollTo?.({ top, behavior: glide ? "smooth" : "instant" });
    this._waitForRest();
  }

  private _waitForRest(): void {
    clearTimeout(this._restTimer);
    this._restTimer = setTimeout(() => this._rest(), REST_MS);
  }

  /** The wheel stands still: take over what it rests on, or tidy up after our own scroll. */
  private _rest(): void {
    clearTimeout(this._restTimer);
    const list = this._list;
    if (!list?.clientHeight || !this._items.length || this._drag) return;
    if (this._auto) {
      this._auto = false;
      this._center(false);
      return;
    }
    const at = wheelCenteredIndex(list, this._itemNodes()) % this._items.length;
    const next = this._nearestEnabled(at);
    if (next === this._index || this.disabled || this.readonly) this._center(true);
    else this._pick(next);
  }

  private _onScroll(): void {
    this._waitForRest();
  }

  private _onScrollEnd(): void {
    this._rest();
  }

  /** The user takes the wheel over, also in the middle of our own scroll. */
  private _onTakeOver(): void {
    this._auto = false;
  }

  private _onPointerDown(e: PointerEvent): void {
    this._onTakeOver();
    this._skipClick = false;
    /* Touch and pen scroll by themselves. */
    if (e.pointerType !== "mouse" || e.button !== 0 || this.disabled || this.readonly) return;
    this._drag = { y: e.clientY, top: this._list!.scrollTop, moved: false };
  }

  private _onPointerMove(e: PointerEvent): void {
    const drag = this._drag;
    const list = this._list;
    if (!drag || !list) return;
    if (!(e.buttons & 1)) {
      /* Released outside the wheel, before the drag had captured the pointer. */
      this._onPointerUp();
      return;
    }
    const by = e.clientY - drag.y;
    if (!drag.moved) {
      if (Math.abs(by) < DRAG_THRESHOLD) return;
      drag.moved = true;
      list.classList.add("free");
      list.setPointerCapture(e.pointerId);
    }
    list.scrollTop = drag.top - by;
  }

  private _onPointerUp(): void {
    const moved = this._drag?.moved;
    this._drag = null;
    if (!moved) return;
    this._skipClick = true;
    this._auto = false;
    this._rest();
  }

  private _onClick(e: Event): void {
    if (this._skipClick) {
      this._skipClick = false;
      return;
    }
    const node = (e.target as Element).closest<HTMLElement>('[part="item"]');
    if (node) this._pick(this._itemNodes().indexOf(node) % this._items.length);
  }

  private _onKeydown(e: KeyboardEvent): void {
    if (this.disabled || this.readonly || e.altKey || e.ctrlKey || e.metaKey) return;
    let next: number;
    if (e.key === "ArrowDown") next = this._step(1);
    else if (e.key === "ArrowUp") next = this._step(-1);
    else if (e.key === "PageDown") next = this._step(this._rows);
    else if (e.key === "PageUp") next = this._step(-this._rows);
    else if (e.key === "Home") next = this._nearestEnabled(0);
    else if (e.key === "End") next = this._nearestEnabled(this._items.length - 1);
    else if (e.key.length === 1 && (e.key !== " " || this._typed)) next = this._find(e);
    else return;
    e.preventDefault();
    this._pick(next);
  }

  /** The next option that starts with the letters typed so far. */
  private _find(e: KeyboardEvent): number {
    if (e.timeStamp - this._typedAt > TYPEAHEAD_MS) this._typed = "";
    this._typedAt = e.timeStamp;
    this._typed += e.key.toLocaleLowerCase();
    const n = this._items.length;
    /* One letter moves on to the next match; more letters may stay on the current one. */
    const from = this._index + (this._typed.length === 1 ? 1 : 0);
    for (let i = 0; i < n; i += 1) {
      const at = (from + i) % n;
      const item = this._items[at]!;
      if (!item.disabled && item.label.toLocaleLowerCase().startsWith(this._typed)) return at;
    }
    return this._index;
  }

  private _renderCopy(real: boolean) {
    return this._items.map((item, i) => {
      const selected = real && i === this._index;
      const classes = classMap({ off: item.disabled, selected: i === this._index });
      return real
        ? html`<div
            part="item"
            class=${classes}
            id="${this._id}-${i}"
            role="option"
            aria-selected=${selected ? "true" : "false"}
            aria-disabled=${item.disabled ? "true" : nothing}
          >
            <span class="face">${item.label}</span>
          </div>`
        : html`<div part="item" class=${classes} aria-hidden="true">
            <span class="face">${item.label}</span>
          </div>`;
    });
  }

  override render() {
    const copies = this._copies;
    const middle = Math.floor(copies / 2);
    const locked = this.disabled || this.readonly;
    return html`
      <div
        class="wheel-label"
        part="label"
        id="${this._id}-label"
        aria-hidden=${this._hasLabel ? nothing : "true"}
      >
        <slot name="label" @slotchange=${() => this.requestUpdate()}>${this.label}</slot>
      </div>
      <div part="base" style=${styleMap({ "--_rows": String(this._rows) })}>
        <div part="band"></div>
        <div
          part="list"
          class=${classMap({ locked })}
          role="listbox"
          tabindex=${this.disabled ? nothing : "0"}
          aria-label=${this._hasLabel ? nothing : this._name}
          aria-labelledby=${this._hasLabel ? `${this._id}-label` : nothing}
          aria-describedby=${this._validation.ariaDescribedBy() || nothing}
          aria-activedescendant=${this._index < 0 ? nothing : `${this._id}-${this._index}`}
          aria-required=${this.required ? "true" : nothing}
          aria-disabled=${this.disabled ? "true" : nothing}
          aria-readonly=${this.readonly ? "true" : nothing}
          aria-invalid=${this._validation.showError ? "true" : nothing}
          @keydown=${this._onKeydown}
          @click=${this._onClick}
          @scroll=${this._onScroll}
          @scrollend=${this._onScrollEnd}
          @wheel=${{ handleEvent: () => this._onTakeOver(), passive: true }}
          @touchstart=${{ handleEvent: () => this._onTakeOver(), passive: true }}
          @pointerdown=${this._onPointerDown}
          @pointermove=${this._onPointerMove}
          @pointerup=${this._onPointerUp}
          @pointercancel=${this._onPointerUp}
        >
          <div class="pad" aria-hidden="true"></div>
          ${Array.from({ length: copies }, (_, copy) => this._renderCopy(copy === middle))}
          <div class="pad" aria-hidden="true"></div>
        </div>
        <div class="focus"></div>
      </div>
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
    "vu-wheel-picker": VuWheelPicker;
  }
}
