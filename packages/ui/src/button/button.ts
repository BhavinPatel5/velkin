import { html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { closestVuFormElement, formById } from "../internals/form/vu-form-owner.js";
import {
  hasLightChildrenInSlot,
  lightChildElements,
  lightChildNodes,
} from "../internals/utils/slot.js";
import { localized, msg } from "../internals/utils/localize.js";
import { VuIcon } from "../icon/icon.js";
import { VuSpinner } from "../spinner/spinner.js";
import { buttonStyles } from "./button.style.js";
import type {
  VuButtonColor,
  VuButtonHoldDetail,
  VuButtonHoldMethod,
  VuButtonRadius,
  VuButtonSize,
  VuButtonStatus,
  VuButtonType,
  VuButtonVariant,
} from "./button.types.js";
import { renderDrawnMark } from "../internals/styles/drawn-mark.css.js";
import { playButtonStatus, type ButtonStatusSnapshot } from "./internals/button-status-motion.js";
import { ButtonHold, type ButtonHoldPhase } from "./internals/button-hold.js";
import { reflectString } from "../internals/utils/reflect-string.js";
import { devWarnInvalidPropValue } from "../internals/utils/dev-warn.js";

const BUTTON_VARIANTS: readonly VuButtonVariant[] = ["solid", "soft", "outline", "ghost"];
const BUTTON_COLORS: readonly VuButtonColor[] = ["default", "primary", "danger"];
const BUTTON_STATUSES: readonly VuButtonStatus[] = ["idle", "success", "error"];
const BUTTON_RADII: readonly VuButtonRadius[] = ["full", "md"];

export type {
  VuButtonColor,
  VuButtonHoldDetail,
  VuButtonHoldMethod,
  VuButtonRadius,
  VuButtonSize,
  VuButtonStatus,
  VuButtonType,
  VuButtonVariant,
} from "./button.types.js";

/**
 * @element vu-button
 *
 * @summary A clickable button component with multiple variants and states.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/button
 * @dependency vu-icon
 *
 * @slot - Button label (text or markup).
 * @slot start - Optional leading icon, rendered before the label.
 * @slot end - Optional trailing icon, rendered after the label.
 *
 * @property {VuButtonVariant} variant - Visual treatment (`solid`/`soft`/`outline`/`ghost`). Default: `"solid"`.
 * @property {VuButtonColor} color - Token intent (`default`/`primary`/`danger`). Default: `"default"`.
 * @property {VuButtonSize} size - Discrete size. Default: `"md"`.
 * @property {VuButtonRadius} radius - Corner shape (`full` capsule / `md` rounded rectangle). Default: `"full"` (capsule).
 * @property {VuButtonType} type - Native button type. Default: `"button"`.
 * @property {string} name - Form-control name submitted with `type="submit"`.
 * @property {string} value - Form-control value submitted with `name`.
 * @property {string} form - ID of an external `<form>` to submit or reset.
 * Submitting sets `SubmitEvent.submitter` to a transient native `<button>` whose `value` is this button's `value`
 * (its `name` stays empty because this element itself contributes the `name`/`value` entry).
 * @property {boolean} disabled - Non-interactive; drops out of tab order. Default: `false`.
 * @property {boolean} loading - Shows a spinner and blocks clicks. Default: `false`.
 * @property {VuButtonStatus} status - Outcome of the action: `success` draws a tick and `error` a cross in place of the start icon, both announced. The app sets it back to `idle`; `loading` wins while it is on. Default: `"idle"`.
 * @property {boolean} block - Stretches the button to fill its container. Default: `false`.
 * @property {boolean} iconOnly - Square 1:1 hit target; `label` is `aria-label` only. Default: `false`.
 * @property {string} label - Plain-text fallback for the default slot; icon-only buttons use it as `aria-label`.
 * Host `aria-label` is also forwarded to the shadow button when icon-only and `label` is empty.
 * @property {boolean} pressed - Toggle or selected state; exposes `aria-pressed`. Default: `false`.
 * @property {number} hold - Milliseconds the button must be held (pointer, Space or Enter) before it
 * activates; releasing early cancels. `0` turns it off. Default: `0`.
 * While it is on, `click`, submit and reset only happen after `vu-hold`. Clicks without a pointer or
 * key press (screen readers, voice control, `click()`) take two steps instead: the first asks to
 * activate again, a second within 6 seconds confirms.
 * @property {string} preset - Named bag from nearest `vu-config-provider`; omitted from the DOM while empty.
 *
 * @csspart base - The native `<button>` element (most styling lives here).
 * @csspart start - Wrapper around the leading icon slot.
 * @csspart end - Wrapper around the trailing icon slot.
 * @csspart label - Wrapper around the default text slot.
 * @csspart spinner - The loading spinner shown when `loading` is true.
 * @csspart mark - The tick or cross shown while `status` is `success` or `error`.
 * @csspart progress - The fill that grows while the button is held (only with `hold`).
 *
 * @cssproperty --btn-strong - Saturated background channel used by `solid` (auto-pinned per intent).
 * @cssproperty --btn-soft - Tinted background channel used by `soft` and as the hover bg for `outline` / `ghost`.
 * @cssproperty --btn-edge - Border color used by `outline`.
 * @cssproperty --btn-radius - Corner radius applied to the base button.
 * @cssproperty --btn-py - Icon-only inline padding (overridden per `[size]`). Height comes from `--btn-min-block-size`.
 * @cssproperty --btn-min-block-size - Rendered height; defaults to `--vu-csm-action-min-block-size` (28 / 34 / 44px).
 * @cssproperty --btn-seam - Hairline between attached solid / soft members of a `vu-button-group`.
 * @cssproperty --btn-px - Inline padding (overridden per `[size]`).
 * @cssproperty --btn-hold-fill - Colour of the hold progress fill.
 *
 * @fires {MouseEvent} click - Bubbles natively from the inner `<button>`. Suppressed when `disabled` or `loading`.
 * @fires {CustomEvent<VuButtonHoldDetail>} vu-hold - The hold finished; `click` follows. Cancelable: `preventDefault()` skips the click and any submit or reset.
 */
@customElement("vu-button")
@localized()
@withComponentPresets
export class VuButton extends LitElement {
  static override styles = buttonStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-icon": VuIcon,
    "vu-spinner": VuSpinner,
  };

  static formAssociated = true;

  /** @internal Coordinator knobs owned by `<vu-button-group>`; never apply from presets. */
  static presetSkipKeys = ["attached", "axis", "radio", "toggle", "radioTabStop", "innerRole"];

  /** Visual treatment. */
  @property({ type: String, reflect: true })
  variant: VuButtonVariant = "solid";

  /** Token intent. */
  @property({ type: String, reflect: true })
  color: VuButtonColor = "default";

  /** Discrete size. */
  @property({ type: String, reflect: true })
  size: VuButtonSize = "md";

  /** Corner shape; `full` is capsule ends, `md` a rounded rectangle. */
  @property({ type: String, reflect: true })
  radius: VuButtonRadius = "full";

  /** Native button type. `submit` / `reset` trigger the associated form. */
  @property({ type: String, reflect: true })
  type: VuButtonType = "button";

  /** Form-control name; submitted as the button's value when this button submits the form. */
  @property(reflectString)
  name = "";

  /** Form-control value; paired with `name` on submit. */
  @property({ type: String })
  value = "";

  /** ID of an external `<form>` to submit / reset; falls back to the closest ancestor form. */
  @property(reflectString)
  form = "";

  /** Non-interactive, dimmed, drops out of tab order. */
  @property({ type: Boolean, reflect: true })
  disabled = false;

  /** Replaces the label with a spinner and sets `aria-busy="true"`; blocks clicks. */
  @property({ type: Boolean, reflect: true })
  loading = false;

  /** Outcome of the action, shown as a drawn tick or cross; the app sets it back to `idle`. */
  @property({ type: String, reflect: true })
  status: VuButtonStatus = "idle";

  /** Stretches the button to fill its container. */
  @property({ type: Boolean, reflect: true })
  block = false;

  /** Square 1:1 hit target; `label` is `aria-label` only. */
  @property({ type: Boolean, reflect: true })
  iconOnly = false;

  /** Plain-text fallback for the default slot; on icon-only buttons it becomes `aria-label` only. */
  @property({ type: String })
  label = "";

  /** Toggle or selected state; exposes `aria-pressed`. */
  @property({ type: Boolean, reflect: true })
  pressed = false;

  /** Milliseconds to press and hold before the button activates; `0` activates on click. */
  @property({ type: Number })
  hold = 0;

  /** @internal Set by `<vu-button-group>` on slotted children so this button's CSS can flatten the right corners. Do not set manually. */
  @property({ type: String, reflect: true })
  attached?: "first" | "middle" | "last" | "only";

  /** @internal Set by `<vu-button-group>` to indicate the cluster's layout direction; controls which corners the `[attached]` rules flatten. Do not set manually. */
  @property({ type: String, reflect: true })
  axis?: "horizontal" | "vertical";

  /** @internal Set by `<vu-button-group>` when its `selectionMode === "single"`, so this button renders its inner element as `role="radio"` with `aria-checked` and yields its tab stop (the group's roving-tabindex pattern keeps only the pressed radio focusable). Do not set manually. */
  @property({ type: Boolean, reflect: true })
  radio = false;

  /** @internal Set by `<vu-button-group>` when its `selectionMode === "multiple"`, so this button always exposes `aria-pressed` ("false" too) and assistive tech announces it as a toggle before it is first pressed. Do not set manually. */
  @property({ type: Boolean, reflect: true })
  toggle = false;

  /** @internal Set by `<vu-button-group>` on the first enabled radio when no radio is pressed, so the group keeps one Tab stop. Do not set manually. */
  @property({ attribute: false })
  radioTabStop = false;

  /** @internal Set by a popup owner (e.g. `<vu-dropdown>`) when this button is its trigger; rendered as `aria-expanded` on the inner `<button>` (not allowed on the role-less host). `null` = not a popup trigger. */
  @property({ attribute: false })
  popupExpanded: boolean | null = null;

  /** @internal Roving `tabindex` for the inner `<button>`, set by a composite owner (e.g. a toolbar with one tab stop). `null` = native tab order. */
  @property({ attribute: false })
  innerTabIndex: number | null = null;

  /** @internal Role for the inner `<button>` set by a composite owner (e.g. `<vu-speeddial>` uses `menuitem`). Radio mode wins. `null` = native button role. */
  @property({ attribute: false })
  innerRole: string | null = null;

  /** @internal Popup type for `aria-haspopup` on the inner `<button>`, set alongside `popupExpanded`. */
  @property({ attribute: false })
  popupType: "menu" | "listbox" | "dialog" | "true" | "" = "";

  @state() private _holdPhase: ButtonHoldPhase = "idle";

  /** Status the live region reads: set after it is in the page, so that the change is heard. */
  @state() private _announced: VuButtonStatus = "idle";
  private _announceTimer: ReturnType<typeof setTimeout> | undefined;

  /** Width while `loading` or a `status` shows; a new label may land before the next update. */
  private _shownWidth = 0;
  private _before: ButtonStatusSnapshot | null = null;

  @query('[part="base"]')
  private _button!: HTMLButtonElement | null;

  private internals: ElementInternals = this.attachInternals();

  /** Set around the click that follows a finished hold, the only one a `hold` button lets through. */
  private _holdConfirmed = false;

  private readonly _hold = new ButtonHold({
    duration: () => this.hold,
    inert: () => this._isInert,
    onPhase: (phase) => {
      this._holdPhase = phase;
    },
    onDone: () => this._completeHold(),
  });

  private get _holdOn(): boolean {
    return this.hold > 0;
  }

  private get _hasStart(): boolean {
    return hasLightChildrenInSlot(this, "start");
  }

  private get _hasEnd(): boolean {
    return hasLightChildrenInSlot(this, "end");
  }

  /** True when the default slot carries visible label content (text or non-icon markup). */
  private get _hasDefaultLabelContent(): boolean {
    for (const child of lightChildElements(this)) {
      const slot = child.getAttribute("slot") ?? "";
      if (slot !== "") continue;
      if (child.tagName.toLowerCase() === "vu-icon") continue;
      return true;
    }
    for (const node of lightChildNodes(this)) {
      if (node.nodeType === Node.TEXT_NODE && (node.textContent ?? "").trim().length > 0) {
        return true;
      }
    }
    return false;
  }

  /** True when the default slot contains only `vu-icon` (no start/end required). */
  private get _hasDefaultIcon(): boolean {
    for (const child of lightChildElements(this)) {
      if ((child.getAttribute("slot") ?? "") !== "") continue;
      if (child.tagName.toLowerCase() === "vu-icon") return true;
    }
    return false;
  }

  /** Icon-only: explicit prop, or start/end/default icon with no visible label text. */
  private get _iconOnly(): boolean {
    if (this.iconOnly) return true;
    const hasIcons = this._hasStart || this._hasEnd || this._hasDefaultIcon;
    return hasIcons && !this._hasDefaultLabelContent;
  }

  /** Whether the label region should render (hidden when icon-only unless the icon lives there). */
  private get _showLabelPart(): boolean {
    if (this._hasDefaultLabelContent || this._hasDefaultIcon) return true;
    if (this._iconOnly) return false;
    return this.label.trim().length > 0;
  }

  /** Slot fallback text — only when the default slot is empty and not icon-only. */
  private get _labelFallback(): string {
    if (this._iconOnly || this._hasDefaultLabelContent) return "";
    return this.label;
  }

  /** Accessible name for icon-only: `label`, host `aria-label`, else slotted `vu-icon` aria-label/title. */
  private _ariaLabel(): string | typeof nothing {
    if (!this._iconOnly) return nothing;
    const fromProp = this.label.trim();
    if (fromProp) return fromProp;
    // React/`aria-*` on the host does not name the shadow <button> — forward it.
    const fromHost = this.getAttribute("aria-label")?.trim();
    if (fromHost) return fromHost;
    for (const child of lightChildElements(this)) {
      const slot = child.getAttribute("slot") ?? "";
      if (slot !== "" && slot !== "start" && slot !== "end") continue;
      if (child.tagName.toLowerCase() !== "vu-icon") continue;
      const fromIcon =
        child.getAttribute("aria-label")?.trim() || child.getAttribute("title")?.trim() || "";
      if (fromIcon) return fromIcon;
    }
    return nothing;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._hold.cancel();
    clearTimeout(this._announceTimer);
    this._announced = "idle";
  }

  /** Normalize restricted string props to their defaults (dev warning on invalid input). */
  override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    if (this._holdPhase !== "idle" && (this._isInert || !this._holdOn)) this._hold.cancel();
    if (changed.has("variant") && !BUTTON_VARIANTS.includes(this.variant)) {
      devWarnInvalidPropValue(this, "variant", this.variant, BUTTON_VARIANTS, "solid");
      this.variant = "solid";
    }
    if (changed.has("color") && !BUTTON_COLORS.includes(this.color)) {
      devWarnInvalidPropValue(this, "color", this.color, BUTTON_COLORS, "default");
      this.color = "default";
    }
    if (changed.has("status") && !BUTTON_STATUSES.includes(this.status)) {
      devWarnInvalidPropValue(this, "status", this.status, BUTTON_STATUSES, "idle");
      this.status = "idle";
    }
    if (changed.has("radius") && !BUTTON_RADII.includes(this.radius)) {
      devWarnInvalidPropValue(this, "radius", this.radius, BUTTON_RADII, "full");
      this.radius = "full";
    }
  }

  /** Reflect inferred icon-only for square CSS without flipping the `iconOnly` prop. */
  override updated(changed: PropertyValues<this>): void {
    this.toggleAttribute("data-icononly", this._iconOnly);
    this._afterStatusUpdate(changed);
  }

  /** The outcome on screen: none while the spinner is there. */
  private get _shownStatus(): VuButtonStatus {
    return this.loading ? "idle" : this.status;
  }

  private _snapshot(changed: PropertyValues<this>): ButtonStatusSnapshot | null {
    if (!this.hasUpdated || !(changed.has("status") || changed.has("loading"))) return null;
    const loading = changed.has("loading") ? !!changed.get("loading") : this.loading;
    const status = changed.has("status") ? changed.get("status") : this.status;
    if ((loading ? "idle" : status) === this._shownStatus) return null;
    return { loading, width: this._shownWidth || this.getBoundingClientRect().width };
  }

  private _afterStatusUpdate(changed: PropertyValues<this>): void {
    if (!changed.has("status") && !changed.has("loading")) return;
    const before = this._before;
    const shown = this._shownStatus;
    let width = 0;
    if (before) {
      width = playButtonStatus(this, before, shown);
      clearTimeout(this._announceTimer);
      this._announceTimer = setTimeout(() => (this._announced = shown), 0);
    }
    const busy = this.loading || this.status !== "idle";
    this._shownWidth = busy ? width || this.getBoundingClientRect().width : 0;
  }

  /** Resolves the form this button submits / resets — `[form]` ID wins, otherwise `internals.form`. */
  private get _ownerForm(): HTMLFormElement | null {
    if (this.form) {
      const byId = formById(this, this.form);
      if (byId) return byId;
    }
    return this.internals.form ?? this.closest("form") ?? closestVuFormElement(this);
  }

  /**
   * `requestSubmit()` with a transient native submitter, so `SubmitEvent.submitter` is set
   * (a form-associated custom element cannot be a submitter). The stand-in carries this
   * button's `value` but no `name`: the name/value entry comes from this element's own
   * form value, so the entry list never holds it twice.
   */
  private _submitWithSubmitter(form: HTMLFormElement): void {
    const doc = form.ownerDocument;
    let submitter: HTMLButtonElement | null = null;
    try {
      submitter = doc.createElement("button");
      submitter.type = "submit";
      submitter.value = this.value;
      submitter.hidden = true;
      submitter.tabIndex = -1;
      submitter.setAttribute("aria-hidden", "true");
      form.append(submitter);
      form.requestSubmit(submitter);
    } finally {
      submitter?.remove();
    }
  }

  /** `vu-form.requestSubmit()` when the native owner is missing (shadow form). */
  private _submitOwner(): void {
    const form = this._ownerForm;
    if (form) {
      this._submitWithSubmitter(form);
      return;
    }
    const host = this.closest("vu-form") as { requestSubmit?: () => void } | null;
    host?.requestSubmit?.();
  }

  /** `vu-form.reset()` when the native owner is missing (shadow form). */
  private _resetOwner(): void {
    const form = this._ownerForm;
    if (form) {
      form.reset();
      return;
    }
    const host = this.closest("vu-form") as { reset?: () => void } | null;
    host?.reset?.();
  }

  /** True when the button is non-interactive (either explicitly disabled or busy). */
  private get _isInert(): boolean {
    return this.disabled || this.loading;
  }

  /**
   * Ancestor `<fieldset disabled>` state (same model as `FormControlBase`). Kept apart
   * from the consumer's own `disabled`: a reflected `disabled` attribute would make the
   * element disabled on its own, so the browser would never call back with `false`.
   */
  private _fieldsetDisabled = false;
  private _suppressDisabledAttrSync = false;

  /** Form-association callback: mirror the form's disabled state without owning the attribute. */
  formDisabledCallback(disabled: boolean): void {
    if (disabled) {
      if (!this.disabled) {
        this._fieldsetDisabled = true;
        this.disabled = true;
      }
    } else if (this._fieldsetDisabled) {
      this._fieldsetDisabled = false;
      this.disabled = false;
    }
  }

  protected override update(changed: PropertyValues<this>): void {
    this._before = this._snapshot(changed);
    this._suppressDisabledAttrSync = true;
    try {
      super.update(changed);
    } finally {
      this._suppressDisabledAttrSync = false;
    }
    /* Drop the reflected attribute while `disabled` only mirrors the fieldset. */
    if (this._fieldsetDisabled && this.hasAttribute("disabled")) {
      this._suppressDisabledAttrSync = true;
      try {
        this.removeAttribute("disabled");
      } finally {
        this._suppressDisabledAttrSync = false;
      }
    }
  }

  /** Host `aria-label` / `aria-description` are forwarded to the shadow `<button>`; re-render when they change. */
  static override get observedAttributes(): string[] {
    return [...super.observedAttributes, "aria-label", "aria-description"];
  }

  override attributeChangedCallback(name: string, old: string | null, value: string | null): void {
    if (name === "aria-label" || name === "aria-description") {
      if (old !== value) this.requestUpdate();
      return;
    }
    if (name === "disabled" && this._suppressDisabledAttrSync) {
      if (value === null && this._fieldsetDisabled) return;
    } else if (name === "disabled") {
      /* Consumer explicitly set/removed `disabled`: it now owns the state. */
      this._fieldsetDisabled = false;
    }
    super.attributeChangedCallback(name, old, value);
  }

  /** Form-association callback: drop any submitter entry left from an earlier click. */
  formResetCallback(): void {
    this.internals.setFormValue(null);
  }

  /** Native `focus()` delegates to the inner `<button>` so consumers don't need to reach into shadow DOM. */
  override focus(options?: FocusOptions): void {
    this._button?.focus(options);
  }

  /** Native `click()` activates the inner `<button>` (which honors `disabled` / `loading` via `_onClick`). */
  override click(): void {
    this._button?.click();
  }

  /** False when the app prevented the activation that follows. */
  private _emitHold(method: VuButtonHoldMethod): boolean {
    return this.dispatchEvent(
      new CustomEvent<VuButtonHoldDetail>("vu-hold", {
        detail: { method },
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
  }

  /** Reports the finished hold, then activates the button like a normal click. */
  private _completeHold(): void {
    if (!this._emitHold("hold")) return;
    this._holdConfirmed = true;
    try {
      this._button?.click();
    } finally {
      this._holdConfirmed = false;
    }
  }

  private _onClick = (event: MouseEvent): void => {
    if (this._isInert) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (this._holdOn && !this._holdConfirmed) {
      /* Key presses never get here (their click is prevented), so `detail` 0 is assistive
         technology or a script; a short pointer press has 1 and stays a cancelled hold.
         The confirming click itself goes on: a nested `click()` would be ignored. */
      const confirmed = event.detail === 0 && this._hold.assistiveClick();
      if (!confirmed || !this._emitHold("confirm")) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
    }
    /* Like a native button, no submit / reset once prevented (e.g. `vu-form` already did it). */
    if (event.defaultPrevented) return;
    if (this.type === "submit") {
      /* Mirror the name/value contribution of a native submit button — only for this
         submission: `requestSubmit()` builds the entry list synchronously, so clear it
         right after, or the name/value leaks into every later submit. */
      this.internals.setFormValue(this.value, this.value);
      try {
        this._submitOwner();
      } finally {
        this.internals.setFormValue(null);
      }
    } else if (this.type === "reset") {
      this._resetOwner();
    }
  };

  private _onSlotChange = (): void => {
    this.requestUpdate();
  };

  /** The app's own description first, then what a hold button expects. */
  private get _description(): string {
    const own = this.getAttribute("aria-description")?.trim() ?? "";
    if (!this._holdOn) return own;
    const hint = msg("Press and hold to confirm.", {
      desc: "vu-button: description of a button that must be held down",
    });
    return own ? `${own} ${hint}` : hint;
  }

  /** Sits outside the button, like the hold status; there from the loading on, before its text. */
  private _renderResultStatus(): TemplateResult {
    const text =
      this._announced === "success"
        ? msg("Done", { desc: "Agent plan status: done." })
        : this._announced === "error"
          ? msg("Failed", { desc: "Step status: failed." })
          : nothing;
    return html`<span class="status"
      ><span class="visually-hidden" role="status">${text}</span></span
    >`;
  }

  private _renderHoldFill(): TemplateResult {
    return html`<span
      part="progress"
      aria-hidden="true"
      data-phase=${this._holdPhase}
      style="--_hold-duration: ${this.hold}ms"
    ></span>`;
  }

  /** Sits outside the button, where it is announced and stays out of the button's name. */
  private _renderHoldStatus(): TemplateResult {
    return html`<span class="status"
      ><span class="visually-hidden" role="status"
        >${
          this._holdPhase === "armed"
            ? msg("Activate again to confirm.", {
                desc: "vu-button: announced after the first screen reader click on a hold button",
              })
            : nothing
        }</span
      ></span
    >`;
  }

  override render() {
    const ariaLabel = this._ariaLabel();
    const hold = this._holdOn ? this._hold : null;
    const status = this._shownStatus;

    /* Radio mode (set by <vu-button-group selectionMode='single'>): the inner
       element becomes role='radio' + aria-checked, and tabindex follows the
       roving pattern (only the pressed child is in the tab order).
       Toggle mode (manual `pressed` outside radio mode, or a multi-select group member): aria-pressed.
       Plain button: no aria for state. */
    const role = this.radio ? "radio" : this.innerRole || nothing;
    const ariaChecked = this.radio ? (this.pressed ? "true" : "false") : nothing;
    const ariaPressed =
      !this.radio && (this.pressed || this.toggle) ? (this.pressed ? "true" : "false") : nothing;
    const tabIndex = this.radio
      ? this.pressed || this.radioTabStop
        ? 0
        : -1
      : (this.innerTabIndex ?? nothing);

    return html`
      <button
        part="base"
        type=${this.type}
        role=${role}
        name=${this.name || nothing}
        value=${this.value || nothing}
        ?disabled=${this.disabled}
        aria-busy=${this.loading ? "true" : nothing}
        aria-label=${ariaLabel}
        aria-description=${this._description || nothing}
        aria-expanded=${this.popupExpanded === null ? nothing : String(this.popupExpanded)}
        aria-haspopup=${this.popupExpanded === null ? nothing : this.popupType || "true"}
        aria-pressed=${ariaPressed}
        aria-checked=${ariaChecked}
        tabindex=${tabIndex}
        @click=${this._onClick}
        @pointerdown=${hold?.onPointerDown ?? nothing}
        @pointerup=${hold?.onPointerEnd ?? nothing}
        @pointerleave=${hold?.onPointerEnd ?? nothing}
        @pointercancel=${hold?.onPointerEnd ?? nothing}
        @keydown=${hold?.onKeyDown ?? nothing}
        @keyup=${hold?.onKeyUp ?? nothing}
        @blur=${hold?.cancel ?? nothing}
        @contextmenu=${hold?.onContextMenu ?? nothing}
      >
        ${
          status === "idle"
            ? nothing
            : html`<span part="mark"
                >${keyed(status, renderDrawnMark(status === "error" ? "cross" : "check", true))}</span
              >`
        }
        <span part="start">
          <slot name="start" @slotchange=${this._onSlotChange}></slot>
        </span>
        <span part="label">
          <slot @slotchange=${this._onSlotChange}>${this._labelFallback}</slot>
        </span>
        <span part="end">
          <slot name="end" @slotchange=${this._onSlotChange}></slot>
        </span>
        ${this.loading ? html`<vu-spinner part="spinner" aria-hidden="true"></vu-spinner>` : nothing}
        ${hold ? this._renderHoldFill() : nothing}
      </button>
      ${hold ? this._renderHoldStatus() : nothing}
      ${this.loading || this.status !== "idle" ? this._renderResultStatus() : nothing}
    `;
  }
}
declare global {
  interface HTMLElementTagNameMap {
    "vu-button": VuButton;
  }
}
