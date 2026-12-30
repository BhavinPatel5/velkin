import { LitElement, nothing, type PropertyValues } from "lit";
import { customElement, property, query, queryAll, state } from "lit/decorators.js";
import { PopoverController } from "../internals/controllers/popover-controller.js";
import { localized, msg } from "../internals/utils/localize.js";
import { FormControlBase, type FormState } from "../internals/form/form-control-base.js";
import { FieldValidationController } from "../internals/form/field-validation-controller.js";
import { requiredFieldValidator } from "../internals/form/field-validation.js";
import { unshadowFormControlFields } from "../internals/form/unshadow-fields.js";
import { slotOrPropVisible } from "../internals/utils/slot.js";
import { motionDurationMs, readMotionDurationMs } from "../internals/utils/motion.js";
import { isComposingKey } from "../internals/utils/composition.js";
import { VuIcon } from "../icon/icon.js";
import { VuCheckbox } from "../checkbox/checkbox.js";
import { comboboxStyles } from "./combobox.style.js";
import type {
  VuComboboxFilteredRow,
  VuComboboxOption,
  VuComboboxRendererFn,
  VuComboboxSize,
  VuComboboxValue,
  VuComboboxVariant,
} from "./combobox.types.js";
import { emitComboboxAdd, emitComboboxInput } from "./internals/combobox-events.js";
import { getComboboxFormValue, setValueFromFormState } from "./internals/combobox-form.js";
import {
  commitDropdownEnter,
  focusOnOpen,
  handleComboboxKeydown,
  handleSearchKeydown,
  scrollActiveItemIntoView,
} from "./internals/combobox-keyboard.js";
import {
  canAddOption,
  rowForQuery,
  filterOptions,
  syncSelectedItemsWithValue,
  waitingKeys,
} from "./internals/combobox-options.js";
import { renderCombobox } from "./internals/combobox-render.js";
import type { ComboboxListVirtualizer } from "./internals/combobox-keyboard.js";
import {
  Virtualizer,
  virtualizerRef,
  type VirtualizerHostElement,
} from "../internals/virtualizer/index.js";
import { clearSelection, selectOption } from "./internals/combobox-selection.js";
import { ChipArrivals, resetListHighlight } from "./internals/combobox-motion.js";
import { validateForForm } from "./internals/combobox-validation.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

import type {
  VuComboboxAddDetail,
  VuComboboxChangeDetail,
  VuComboboxInputDetail,
  VuComboboxInvalidDetail,
  VuComboboxRendererContext,
} from "./combobox.types.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";
export type {
  VuComboboxAddDetail,
  VuComboboxChangeDetail,
  VuComboboxFilteredRow,
  VuComboboxInputDetail,
  VuComboboxInvalidDetail,
  VuComboboxOption,
  VuComboboxRendererContext,
  VuComboboxRendererFn,
  VuComboboxSize,
  VuComboboxValue,
  VuComboboxVariant,
};

/** Validator signature for `validations` (inherited from the form control base). */
export type { VuFormValidation } from "../internals/form/form-control-base.js";

const DEFAULT_PLACEHOLDER = "Select an option";

/**
 * @element vu-combobox
 *
 * @summary A combobox component with search, single or multi select, and validation.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/combobox
 * @dependency vu-icon
 * @dependency vu-checkbox
 *
 * @uiVModel value vu-change
 * @uiVModel query vu-input
 *
 * @slot label - Rich label markup; takes precedence over string `label` when assigned.
 * @slot hint - Optional helper copy (HTML); overrides string `hint` when assigned.
 * @slot error - Replaces the default messages while a validation fails.
 * @slot start - Leading unit or symbol inside the field container.
 * @slot end - Trailing unit or symbol inside the field container.
 *
 * @property {VuComboboxSize} size - Field scale. Default: `"md"`.
 * @property {VuComboboxVariant} variant - `outline` is the boxed field; `ghost` drops the box and takes the surrounding text size, for use inside a sentence or a settings row. Default: `"outline"`.
 * @property {boolean} block - Stretches the trigger to the container width. Default: `false`.
 * @property {string} name - Form field name. Default: `""`.
 * @property {string} defaultValue - Value restored by form reset (JSON array string when `multiple`); also seeds the initial selection when `value` is empty. HTML attribute is `defaultvalue`. Default: `""`.
 * @property {string | null} formId - ID of an external `<form>`; HTML attribute is `formid`. Default: `null`.
 * @property {boolean} disabled - Non-interactive state. Default: `false`.
 * @property {boolean} readonly - Read-only; keeps focus without editing. Default: `false`.
 * @property {boolean} required - Marks the field required for form validation. Default: `false`.
 * @property {string} requiredMessage - Message when `required` fails. Default: `"Selection is required."`.
 * @property {VuComboboxValue} value - Current selection; string or array when `multiple`. HTML attribute `value` takes a string (JSON array string when `multiple`).
 * @property {string} placeholder - Empty-state hint and filter placeholder when `searchable`.
 * @property {string} label - Plain-text label; slotted `label` wins when assigned.
 * @property {string} hint - Helper text; `hint` slot wins when assigned.
 * @property {VuComboboxOption[]} options - Option list (`string` or `{ label, value }`).
 * @property {VuComboboxRendererFn | null} renderer - Per-row dropdown renderer; omit for default label.
 * @property {boolean} clearable - Shows a clear control when a value is present. Default: `false`.
 * @property {boolean} loading - Shows a loading row in the options panel. Default: `false`.
 * @property {boolean} searchable - Filter-as-you-type in the field. Default: `false`.
 * @property {boolean} multiple - Multi-select chips instead of a single value. Default: `false`.
 * @property {number} visibleChips - Max chips shown inline before +N overflow. Default: `2`.
 * @property {boolean} showErrors - Renders validation errors below the field. Default: `false`.
 * @property {boolean} addOption - Lets Enter add the typed text as a new option, unless an option is highlighted with the arrow keys. Default: `false`.
 * @property {string} id - Host id; also prefixes internal control ids when set.
 * @property {string} ariaLabel - Accessible name when no visible label is present.
 * @property {boolean} validationActive - Shows validation affordances after first interaction. Default: `false`.
 * @property {boolean} invalid - Reflects validation failure state. Default: `false`.
 * @property {string} query - Current field filter for controlled filtering.
 *
 * @csspart field - Column stacking label, control row, hint, and error.
 * @csspart label - Label wired to the trigger.
 * @csspart start - Leading affix wrapper.
 * @csspart end - Trailing affix wrapper.
 * @csspart container - Interactive field trigger (chips, placeholder, actions).
 * @csspart value - Chip + filter input row when `searchable` or `addOption`.
 * @csspart placeholder-label - Placeholder when no value is selected.
 * @csspart clear-button - Clear selection control.
 * @csspart dropdown-button - Chevron toggle control.
 * @csspart dropdown-loading - Loading row in the options panel.
 * @csspart dropdown-loading-indicator - Spinner inside the dropdown loading row.
 * @csspart dropdown-loading-label - Loading copy in the dropdown panel.
 * @csspart chip-container - Multi-select chip row.
 * @csspart chip - Individual chip in multi-select mode.
 * @csspart single-select-chip - Single-select value label.
 * @csspart overflow-chip - +N overflow chip.
 * @csspart remove-chip-icon - Remove icon on chips.
 * @csspart hidden-chips-dropdown - Overflow chip popover panel.
 * @csspart hidden-chip-inner - Row inside the overflow panel.
 * @csspart hidden-chip-label - Label in overflow panel rows.
 * @csspart dropdown - Main options popover panel.
 * @csspart input - Field filter text input when `searchable` or `addOption`.
 * @csspart add-option-icon - Add-new-option affordance in the field.
 * @csspart select-all - Select-all row in multi-select mode.
 * @csspart option - One selectable option row.
 * @csspart option-content - Custom or default label region inside an option row.
 * @csspart option-check - Trailing check mark on the selected option (single-select).
 * @csspart highlighted-text - Search-highlighted label text.
 * @csspart no-options - Empty filter message row.
 * @csspart dropdown-scroller - Scrollable options region.
 * @csspart hint - Helper text region.
 * @csspart error-message - Validation error region.
 * @csspart error-line - One default validation string.
 *
 * @cssproperty --cbx-radius - Trigger corner radius. Default: scales with `size` (8 / 10 / 12px at the default theme radius, via `--fc-radius`).
 * @cssproperty --cbx-panel-max-height - Max height of the options scroller. Default `200px` (50 spacing units).
 * @cssproperty --cbx-panel-min-inline-size - Width of the `ghost` options panel when the trigger is narrower. Default `12rem`.
 * @cssproperty --cbx-panel-max-inline-size - The panel grows with the longest label up to this width. Default `20rem`.
 * @cssproperty --cbx-input-min-inline - Min width of the filter input beside chips. Default `5.5rem`.
 *
 * @fires {CustomEvent<VuComboboxChangeDetail>} vu-change - Fired whenever selection changes.
 * @fires {CustomEvent<VuComboboxInputDetail>} vu-input - Fired when the field filter query changes.
 * @fires {CustomEvent<VuComboboxInvalidDetail>} vu-invalid - Fired when validation messages are recomputed.
 * @fires {CustomEvent<VuComboboxAddDetail>} vu-add - Fired when the user confirms adding a new option.
 *
 * @method openDropdown Opens the options panel.
 * @method closeDropdown Closes the options panel.
 * @method clearSelection Clears current selection if allowed.
 * @method reset Resets combobox state and clears validation UI.
 */
@customElement("vu-combobox")
@localized()
@withComponentPresets
export class VuCombobox extends FormControlBase {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-icon": VuIcon,
    "vu-checkbox": VuCheckbox,
  };

  static override styles = comboboxStyles;

  static override shadowRootOptions = {
    ...LitElement.shadowRootOptions,
    delegatesFocus: true,
  };

  /** Field scale; mirrors `vu-counter`. */
  @property({ type: String, reflect: true }) size: VuComboboxSize = "md";
  /** Boxed field, or a borderless one that sits in running text. */
  @property({
    reflect: true,
    converter: {
      fromAttribute: (raw: string | null): VuComboboxVariant =>
        raw === "ghost" ? "ghost" : "outline",
      /* The default stays off the host, so existing markup keeps its attributes. */
      toAttribute: (variant: VuComboboxVariant) => (variant === "ghost" ? "ghost" : null),
    },
  })
  variant: VuComboboxVariant = "outline";
  /** Stretches the trigger to the container width. */
  @property({ type: Boolean, reflect: true }) block = false;

  /**
   * Current value; string in single mode or array when `multiple`. The `value` attribute
   * seeds it from markup (a JSON array string when `multiple`).
   */
  @property({
    converter: { fromAttribute: (raw: string | null): VuComboboxValue => raw ?? "" },
  })
  value: VuComboboxValue = "";
  /** Empty-state hint; also the filter input placeholder when `searchable`. */
  @property({ type: String }) placeholder = DEFAULT_PLACEHOLDER;
  /** Plain-text label; slotted `label` wins when assigned. */
  @property({ type: String }) label = "";
  /** Helper text; `hint` slot wins when assigned. */
  @property({ type: String }) hint = "";
  /** Option list (`string` or `{ label, value }`). */
  @property({ type: Array }) options: VuComboboxOption[] = [];
  /** Per-row dropdown renderer; omit for default highlighted label. */
  @property({ attribute: false }) renderer: VuComboboxRendererFn | null = null;
  /** Shows a clear control when a value is present. */
  @property({ type: Boolean, reflect: true }) clearable = false;
  /** Shows a loading row in the options panel. */
  @property({ type: Boolean, reflect: true }) loading = false;
  /** Non-interactive state. */
  @property({ type: Boolean, reflect: true }) override disabled = false;
  /** Filter-as-you-type in the field. */
  @property({ type: Boolean, reflect: true }) searchable = false;
  /** Enables multi-select chips instead of a single value. */
  @property({ type: Boolean, reflect: true }) multiple = false;
  /** Max chips shown inline before +N overflow; full labels, no truncation. */
  @property({ type: Number }) visibleChips = 2;
  /** Renders validation errors below the field. */
  @property({ type: Boolean, reflect: true }) showErrors = false;
  /** Marks the field required for form validation. */
  @property({ type: Boolean, reflect: true }) override required = false;
  /** Lets Enter add the typed text as a new option, unless an option is highlighted. */
  @property({ type: Boolean }) addOption = false;
  /** Message when `required` fails. */
  @property({ type: String }) override requiredMessage = "Selection is required.";
  /** Accessible name when no visible label is present. */
  @property({ type: String }) override ariaLabel = "";
  /** Read-only; keeps focus without editing. */
  @property({ type: Boolean, reflect: true }) override readonly = false;
  /** Shows validation affordances after first interaction. */
  @property({ type: Boolean, reflect: true }) validationActive = false;
  /** Reflects validation failure state. */
  @property({ type: Boolean, reflect: true }) invalid = false;
  /** Current field filter; bind for controlled filtering. */
  @property({ type: String, attribute: false }) query = "";

  @state() filteredOptions: VuComboboxFilteredRow[] = [];
  @state() open = false;
  @state() selectedItems: VuComboboxOption[] = [];
  @state() hiddenChipsOpen = false;
  @state() activeIndex = -1;
  /** The list is being used with the keyboard, so the active row shows its ring. */
  @state() keyboardActive = false;
  @state() validationErrors: string[] = [];

  readonly _validation = new FieldValidationController(this, "vu-cbx");
  private static _idCounter = 0;
  private _triggerId = `vu-cbx-${VuCombobox._idCounter++}`;

  @query(".container") private triggerEl!: HTMLElement;
  @query(".dropdown") private dropdownEl!: HTMLElement;
  @query(".hidden-chips-dropdown") private hiddenDropdownEl!: HTMLElement;
  @query(".field-input") searchInputEl!: HTMLInputElement;
  @query(".overflow-chip") private overflowChipEl!: HTMLElement;
  @queryAll("[data-row-index]") rowEls!: NodeListOf<HTMLElement>;

  /** @internal The user is typing, so an emptied field stays empty instead of showing the old label. */
  editing = false;
  /** @internal */
  keyStates = new Map<string, "waiting" | "matched">();
  private _searchDebounceId: ReturnType<typeof setTimeout> | null = null;
  /** `tabindex` that the `-1` written while disabled stands in for. */
  private _enabledTabIndex: string | null = null;
  private static readonly _SEARCH_DEBOUNCE_MS = 150;
  private static readonly _SEARCH_DEBOUNCE_OPTIONS_THRESHOLD = 100;

  dropdownPopover = new PopoverController(this, {
    getAnchor: () => this.triggerEl,
    getPopover: () => this.dropdownEl,
    cssVarLeft: "--vu-dd-left",
    cssVarTop: "--vu-dd-top",
    cssVarWidth: "--vu-dd-width",
    getPlacement: () => "bottom" as const,
    getAlign: () => "start",
    getGap: () => 6,
    getPadding: () => 8,
    getMatchAnchorWidth: () => true,
    getMaxWidthToViewport: () => true,
    getMaxWidthMode: () => "cap",
    getFlip: () => true,
    getFlipOrder: () => [],
    getAnimateReposition: () => true,
    getRepositionMs: () => motionDurationMs(readMotionDurationMs(this, "normal")),
    getCloseOnEscape: () => true,
    getCloseOnOutside: () => true,
    getRestoreFocusOnClose: () => true,
    onOpenChange: (open) => {
      if (this.open !== open) this.open = open;
      if (open) {
        if (!this.validationActive) this.validationActive = true;
        this.filterOptions();
        requestAnimationFrame(() => focusOnOpen(this));
      } else {
        this.editing = false;
        if (this.activeIndex !== -1) this.activeIndex = -1;
        this.keyboardActive = false;
        if (this.query !== "") {
          this.query = "";
          this.emitQueryChanged();
        }
        this.filterOptions();
        if (this.hiddenChipsOpen) {
          this.hiddenChipsOpen = false;
          void this.hiddenPopover.closePopover("api");
        }
      }
    },
  });

  hiddenPopover = new PopoverController(this, {
    getAnchor: () => this.overflowChipEl,
    getPopover: () => this.hiddenDropdownEl,
    cssVarLeft: "--vu-hc-left",
    cssVarTop: "--vu-hc-top",
    cssVarWidth: "--vu-hc-width",
    getPlacement: () => "bottom",
    getAlign: () => "center",
    getGap: () => 4,
    getPadding: () => 8,
    getMatchAnchorWidth: () => false,
    getMaxWidthToViewport: () => true,
    getMaxWidthMode: () => "cap",
    getFlip: () => true,
    getFlipOrder: () => [],
    getAnimateReposition: () => true,
    getRepositionMs: () => motionDurationMs(readMotionDurationMs(this, "fast")),
    getCloseOnEscape: () => true,
    getCloseOnOutside: () => true,
    getRestoreFocusOnClose: () => false,
    onOpenChange: (open) => {
      if (this.hiddenChipsOpen !== open) this.hiddenChipsOpen = open;
      if (open && this.open) void this.dropdownPopover.closePopover("api");
    },
  });

  constructor() {
    super();
    unshadowFormControlFields(this);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this.hasAttribute("tabindex")) this.tabIndex = 0;
    const defaultCapture = this.multiple
      ? Array.isArray(this.value)
        ? JSON.stringify(this.value)
        : typeof this.value === "string" && this.value.trim()
          ? this.value
          : "[]"
      : String(this.value ?? "");
    this.captureDefaultValue(defaultCapture);
  }

  /**
   * `id` stays the native accessor (so `el.id = …` sets the attribute and `getElementById`,
   * `#id` CSS and `<label for>` keep working); observe it to re-derive internal ids.
   */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "id", "aria-label"];
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    super.attributeChangedCallback(name, old, value);
    if ((name === "id" || name === "aria-label") && old !== value) this.requestUpdate();
  }

  onChromeSlotChange = (): void => {
    this.requestUpdate();
  };

  private get _hasLabel(): boolean {
    return slotOrPropVisible(this, "label", this.label);
  }

  private get _triggerAriaLabel(): string | typeof nothing {
    if (this._hasLabel) return nothing;
    const a =
      this.ariaLabel.trim() ||
      this.getAttribute("aria-label")?.trim() ||
      this.externalLabelText() ||
      "";
    return a ? a : nothing;
  }

  private get _ariaDescribedBy(): string | typeof nothing {
    const ids = this._validation.ariaDescribedBy();
    return ids ? ids : nothing;
  }

  private _fieldValidators() {
    // Required is the only built-in rule; `validateForForm` repeats it for the FACE validity
    // path, so it is not added here (it would list the required message twice).
    return [
      requiredFieldValidator(
        this.required,
        () => this.isEmpty(),
        this.requiredMessage || "Selection is required.",
      ),
    ];
  }

  /** Recomputes validation messages; returns true when valid. */
  validateInput(): boolean {
    return this._validation.validate(this._fieldValidators(), {
      syncValidity: () => this.runSyncValidity(),
    });
  }

  override firstUpdated(): void {
    this.dropdownPopover.refreshTargets();
    this.hiddenPopover.refreshTargets();
  }

  private readonly _chips = new ChipArrivals();

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    /* Values that the app sets show at once; only a pick from the open list plays. */
    if (this.multiple) this._chips.update(this.renderRoot, this.open);
    if (changed.has("filteredOptions") || changed.has("open")) {
      resetListHighlight(this.renderRoot.querySelector<HTMLElement>(".dropdown-scroller"));
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._searchDebounceId != null) {
      clearTimeout(this._searchDebounceId);
      this._searchDebounceId = null;
    }
  }

  /** Number of non-option rows before the first option (select-all). */
  get headerRows(): number {
    return this.multiple && this.filteredOptions.length > 0 ? 1 : 0;
  }

  /** Opens the options panel. */
  openDropdown(): void {
    if (this.disabled || this.readonly) return;
    this.dropdownPopover.openPopover();
  }

  /** Closes the options panel. */
  closeDropdown(): void {
    this.dropdownPopover.closePopover("api");
  }

  /** Used by validation helpers (wraps protected `isEmpty`). */
  checkEmpty = (): boolean => this.isEmpty();

  /** Used by validation helpers (wraps protected `syncValidity`). */
  runSyncValidity = (): void => {
    this.syncValidity();
  };

  /** Used by selection helpers (wraps protected `syncFormValue`). */
  runSyncFormValue = (): void => {
    this.syncFormValue();
  };

  /** Clears current selection when allowed by component settings. */
  clearSelection(): void {
    clearSelection(this);
  }

  /** Resets combobox state and clears validation UI. */
  reset(): void {
    this.value = this.multiple ? [] : "";
    this.selectedItems = [];
    this.query = "";
    this.emitQueryChanged();
    this.filterOptions();
    this._validation.clear();
    this._closeList();
    this.syncFormValue();
    this.syncValidity();
    this.requestUpdate();
  }

  /** Closes through the popover controller: `open = false` alone leaves the panel on screen. */
  private _closeList(): void {
    if (this.open) void this.dropdownPopover.closePopover("api");
    this.open = false;
  }

  override focus(options?: FocusOptions): void {
    super.focus(options);
    if (this.searchInputEl) this.searchInputEl.focus(options);
    else this.triggerEl?.focus(options);
  }

  override blur(): void {
    if (this.open) this.dropdownPopover.closePopover("light-dismiss");
    super.blur();
  }

  selectOption(option: VuComboboxOption): void {
    selectOption(this, option);
  }

  protected override getFormValue(): FormState {
    return getComboboxFormValue(this);
  }

  protected override setValueFromFormState(formState: FormState): void {
    setValueFromFormState(this, formState);
  }

  protected override syncFormValue(): void {
    if (!this.name || this.disabled) {
      this.internals.setFormValue(null);
      return;
    }
    const v = this.getFormValue();
    if (v === null) {
      this.internals.setFormValue(null);
      return;
    }
    if (this.multiple && v instanceof FormData) {
      this.internals.setFormValue(v);
      return;
    }
    this.internals.setFormValue(v as string | File | null);
  }

  protected override getValidityAnchor(): HTMLElement | undefined {
    return this.getNativeControl() ?? undefined;
  }

  protected override isEmpty(): boolean {
    if (waitingKeys(this).length > 0) return false;
    if (this.multiple) return this.selectedItems.length === 0;
    return this.selectedItems.length === 0 || !this.value;
  }

  protected override getNativeControl(): HTMLElement | null {
    if (this.hasFieldInput) return this.searchInputEl ?? null;
    return this.triggerEl ?? null;
  }

  protected override getCustomErrorMessage(): string {
    return this.validationErrors[0] ?? "";
  }

  protected override validateForForm(): string {
    return validateForForm(this);
  }

  protected override onFormReset(): void {
    super.onFormReset();
    this.query = "";
    this.emitQueryChanged();
    this._closeList();
    this._validation.clear();
  }

  protected override onFormStateRestore(formState: FormState): void {
    this.setValueFromFormState(formState);
  }

  filterOptions = (): void => {
    const before = this.filteredOptions;
    filterOptions(this);
    if (this.filteredOptions !== before) this._syncActiveIndexToFilter();
  };

  /**
   * Keeps the keyboard highlight on a real row after the filtered list changes: the first
   * match while a query is typed (none if it can be added), otherwise clamped to the last row.
   */
  private _syncActiveIndexToFilter(): void {
    if (!this.open) return;
    const count = this.filteredOptions.length;
    if (count === 0) {
      this.activeIndex = -1;
      return;
    }
    if (this.query.trim()) {
      this.activeIndex = rowForQuery(this);
      return;
    }
    const maxIndex = this.headerRows + count - 1;
    if (this.activeIndex > maxIndex) this.activeIndex = maxIndex;
  }

  /** Engine behind the virtualized option list (scroll-to-index for Home/End/long jumps). */
  getListVirtualizer = (): ComboboxListVirtualizer | undefined => {
    const content = this.shadowRoot?.querySelector(
      ".dropdown-scroller [data-virtualize-content]",
    ) as VirtualizerHostElement | null;
    const engine = content?.[virtualizerRef];
    return engine instanceof Virtualizer ? engine : undefined;
  };

  private _isValueEmpty(): boolean {
    const v = this.value;
    return v == null || v === "" || (Array.isArray(v) && v.length === 0);
  }

  syncSelectedItemsWithValue = (): void => {
    syncSelectedItemsWithValue(this);
  };

  emitQueryChanged = (): void => {
    emitComboboxInput(this, this.query);
  };

  commitDropdownEnter = (): void => {
    commitDropdownEnter(this);
  };

  handleClear = (e: Event): void => {
    e.stopPropagation();
    clearSelection(this);
  };

  handleKeydown = (event: KeyboardEvent): void => {
    handleComboboxKeydown(this, event);
  };

  onSearchKeydown = (e: KeyboardEvent): void => {
    /* These keys act on the rows, so they need the list of the typed text, not the previous one. */
    if (["Enter", "ArrowDown", "ArrowUp"].includes(e.key) && !isComposingKey(e))
      this._flushSearch();
    handleSearchKeydown(this, e);
  };

  scrollActiveItemIntoView = (): void => {
    scrollActiveItemIntoView(this);
  };

  handleFocus = (): void => {
    this._validation.activate();
  };

  handleBlur = (): void => {
    if (this.validationActive) this.validateInput();
  };

  handleInput = (event: InputEvent): void => {
    if (this.disabled || this.readonly) return;
    if (!this.open) this.openDropdown();
    this.query = (event.target as HTMLInputElement).value;
    this.editing = true;
    /* The filter can be late, or find the same rows. */
    if (this.addOption) this.activeIndex = rowForQuery(this);
    const optionsLength = this.options.length;
    const shouldDebounce =
      this.searchable && optionsLength > VuCombobox._SEARCH_DEBOUNCE_OPTIONS_THRESHOLD;
    if (shouldDebounce) {
      if (this._searchDebounceId != null) clearTimeout(this._searchDebounceId);
      this._searchDebounceId = setTimeout(this._flushSearch, VuCombobox._SEARCH_DEBOUNCE_MS);
    } else {
      this.filterOptions();
      this.emitQueryChanged();
    }
  };

  /** Runs the search that waits for the keystroke debounce, if any. */
  private _flushSearch = (): void => {
    if (this._searchDebounceId == null) return;
    clearTimeout(this._searchDebounceId);
    this._searchDebounceId = null;
    this.filterOptions();
    this.emitQueryChanged();
  };

  handleAddOption = (e: Event): void => {
    e.stopPropagation();
    if (this.disabled || this.readonly || !canAddOption(this)) return;
    emitComboboxAdd(this, this.query.trim());
    this.query = "";
    this.editing = false;
    this.emitQueryChanged();
    this.filterOptions();
  };

  toggleHiddenChips = (e: Event): void => {
    e.stopPropagation();
    e.preventDefault();
    if (this.disabled || this.readonly) return;
    if (this.open) this.dropdownPopover.closePopover("api");
    this.hiddenPopover.toggle();
  };

  handleFieldInputFocus = (): void => {
    this.handleFocus();
    if (this.disabled || this.readonly) return;
    if (!this.open) {
      this.validationActive = true;
      this.dropdownPopover.openPopover();
    }
    if (!this.multiple && this.selectedItems.length > 0 && !this.query) {
      requestAnimationFrame(() => this.searchInputEl?.select());
    }
  };

  handleContainerClick = (_event: MouseEvent): void => {
    if (this.disabled || this.readonly) return;
    if (this.hasFieldInput) {
      if (!this.open) {
        this.validationActive = true;
        this.dropdownPopover.openPopover();
      }
      this.searchInputEl?.focus();
      return;
    }
    if (this.hiddenChipsOpen) this.hiddenPopover.closePopover("api");
    this.validationActive = true;
    this.dropdownPopover.toggle();
  };

  toggleDropdown = (event: MouseEvent): void => {
    event.stopPropagation();
    if (this.disabled || this.readonly) return;
    if (this.hiddenChipsOpen) this.hiddenPopover.closePopover("api");
    this.validationActive = true;
    this.dropdownPopover.toggle();
  };

  get triggerId(): string {
    return (this.id ?? "").trim() ? `${(this.id ?? "").trim()}-trigger` : this._triggerId;
  }

  get listboxId(): string {
    return `${this.triggerId}-listbox`;
  }

  get hasFieldInput(): boolean {
    return this.searchable || this.addOption;
  }

  get labelId(): string {
    return `${this.triggerId}-label`;
  }

  get triggerLabelledBy(): string | typeof nothing {
    return this._hasLabel ? this.labelId : nothing;
  }

  get hasLabel(): boolean {
    return this._hasLabel;
  }

  get showHint(): boolean {
    return this._validation.showHint;
  }

  get showError(): boolean {
    return this._validation.showError;
  }

  get hintId(): string {
    return this._validation.hintId;
  }

  get errorId(): string {
    return this._validation.errorId;
  }

  get ariaDescribedBy(): string | typeof nothing {
    return this._ariaDescribedBy;
  }

  /** @internal The built-in placeholder follows the locale; the app's own text is shown as given. */
  get placeholderText(): string {
    if (this.placeholder !== DEFAULT_PLACEHOLDER) return this.placeholder;
    return msg("Select an option", { desc: "Default placeholder of a combobox." });
  }

  get triggerAriaLabel(): string | typeof nothing {
    return this._triggerAriaLabel;
  }

  override willUpdate(changed: PropertyValues): void {
    super.willUpdate(changed);
    // `defaultvalue` seeds the first render when no `value` was given (uncontrolled use).
    if (!this.hasUpdated && this._isValueEmpty() && this.defaultValue.trim()) {
      this.value = this.defaultValue as VuComboboxValue;
    }
    if (changed.has("disabled")) {
      if (this.disabled) {
        this.setAttribute("aria-disabled", "true");
        this._enabledTabIndex = this.getAttribute("tabindex");
        this.tabIndex = -1;
      } else {
        this.removeAttribute("aria-disabled");
        /* Unless the app changed it meanwhile. */
        if (this._enabledTabIndex !== null && this.getAttribute("tabindex") === "-1") {
          this.setAttribute("tabindex", this._enabledTabIndex);
        }
        this._enabledTabIndex = null;
        if (!this.hasAttribute("tabindex")) this.tabIndex = 0;
      }
    }
    if (changed.has("value")) {
      this.editing = false;
      this.syncSelectedItemsWithValue();
      this.syncFormValue();
      this.syncValidity();
    }
    if (changed.has("options") || changed.has("loading")) {
      if (!Array.isArray(this.options)) this.options = [];
      this.syncSelectedItemsWithValue();
      this.filterOptions();
      this.syncFormValue();
      this.syncValidity();
    }
    // While a large-list keystroke debounce is pending, `handleInput` filters when it fires.
    if (changed.has("searchable") || (changed.has("query") && this._searchDebounceId == null)) {
      this.filterOptions();
    }
    if (changed.has("validationErrors")) this.requestUpdate();
  }

  override render() {
    return renderCombobox(this);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-combobox": VuCombobox;
  }
}
