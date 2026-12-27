import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { formById } from "../internals/form/vu-form-owner.js";
import { isClient } from "../internals/utils/env.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import { playShake } from "../internals/utils/shake.js";
import { isComposingKey } from "../internals/utils/composition.js";
import {
  FORM_ASSOCIATED_SELECTOR,
  FORM_FIELD_SELECTOR,
  VU_FIELD_SELECTOR,
  type FormFieldHost,
} from "./internals/form-controls.js";
import {
  collectFormData,
  formDataToJson,
  getSlottedNativeControls,
  resetNativeControl,
  submitViaProxyForm,
  appendSubmitterEntry,
  submitterOverrides,
  type SlottedNativeControl,
} from "./internals/form-data.js";
import type {
  VuFormAutocomplete,
  VuFormChangeDetail,
  VuFormEnctype,
  VuFormFormDataFallbackDetail,
  VuFormInvalidDetail,
  VuFormMethod,
  VuFormMode,
  VuFormSubmitDetail,
} from "./form.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuFormAutocomplete,
  VuFormChangeDetail,
  VuFormEnctype,
  VuFormFormDataFallbackDetail,
  VuFormInvalidDetail,
  VuFormMethod,
  VuFormMode,
  VuFormSubmitDetail,
  VuFormValues,
} from "./form.types.js";

/** Elements that use Enter themselves (new line, activation), so it never submits the form. */
const ENTER_OWNER_SELECTOR = [
  "textarea",
  "button",
  "a[href]",
  "summary",
  "input[type=submit]",
  "input[type=reset]",
  "input[type=button]",
  "input[type=image]",
  "input[type=file]",
  "[contenteditable]:not([contenteditable=false])",
  "[role=button]",
  "[role=link]",
  "[role=option]",
  "[role^=menuitem]",
].join(",");

/**
 * @element vu-form
 *
 * @summary A form component for validation, FormData, and submit coordination.
 *
 * The host keeps its `id`: `document.getElementById`, `#id` in CSS and a `<vu-button type="submit" form="id">`
 * outside the form work. The `<form>` inside the shadow root gets the same id, or a generated one,
 * and `form="<id>"` is set on associated controls outside the native form.
 * The name and value of the clicked submitter are added to the submitted data; in server mode its
 * `formaction`, `formmethod`, `formenctype` and `formtarget` win over those of the host.
 * Slotted controls cannot be owned by a `<form>` in the shadow root, so vu-form validates, resets and
 * collects them itself; `mode="server"` posts the collected `FormData` through a temporary hidden form.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/form
 *
 * @slot - Form controls and actions projected into the native `<form>`.
 *
 * @property {boolean} liveValidation - Validates and emits `vu-change` on value changes. Default: `false`.
 * @property {boolean} showErrors - Activates error display on child fields after submit/invalid. Default: `true`.
 * @property {VuFormMode} mode - Submission mode (`client` or `server`). Default: `"client"`.
 * @property {VuFormMethod | undefined} method - Native form method in server mode.
 * @property {string | undefined} action - Native form action in server mode.
 * @property {string | undefined} target - Native form target in server mode.
 * @property {VuFormEnctype | undefined} enctype - Native form encoding type.
 * @property {VuFormAutocomplete | undefined} autocomplete - Native form autocomplete behavior.
 * @property {boolean} noValidate - Disables native HTML constraint UI. Default: `false`.
 * @property {boolean} enterSubmit - Submits on Enter for non-textarea controls. Default: `false`.
 * @property {boolean} resetOnSubmit - Resets every field after a successful submit. To empty only some, set their `value` in `vu-submit`; they show no error for it. Default: `false`.
 * @property {string | null} csrfToken - Optional CSRF token value for app-level submit handling.
 *
 * @fires {CustomEvent<VuFormChangeDetail>} vu-change - When form values change in live validation mode.
 * @fires {CustomEvent<VuFormInvalidDetail>} vu-invalid - When aggregated validation errors change.
 * @fires {CustomEvent<VuFormFormDataFallbackDetail> | FormDataEvent} formdata - Before submit (client and server mode) with the collected form data; listeners may append entries.
 * @fires {CustomEvent<VuFormSubmitDetail>} vu-submit - After successful client-mode submit handling.
 *
 * @method checkValidity - Returns native form validity without UI reporting.
 * @method reportValidity - Returns native form validity and reports native UI messages.
 * @method requestSubmit - Requests submission using optional submitter.
 * @method reset - Resets native form and values.
 * @method submit - Submits form using mode-specific client/server flow.
 *
 * @csspart form - Native `<form>` element.
 * @cssproperty --form-gap - Space between the form's direct children. Default: `var(--vu-space-4)` (16px).
 */
@customElement("vu-form")
@withComponentPresets
export class VuForm extends LitElement {
  private static _idCounter = 0;

  /* Forms: a vertical stack, 16px between fields; items keep their own width (a `block`
     field stretches, buttons stay natural). The stack lives on the inner <form>, so fields never
     run together whatever display the host has. */
  static override styles = css`
    :host {
      display: block;
    }
    [part="form"] {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--form-gap, var(--vu-space-4));
      margin: 0;
    }
  `;

  /** Validates and emits `vu-change` on value changes. */
  @property({ type: Boolean })
  liveValidation = false;

  /** Activates error display on child fields after submit/invalid. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter })
  showErrors = true;

  /** Submission mode: `client` prevents navigation; `server` uses native submit. */
  @property({ type: String })
  mode: VuFormMode = "client";

  /** Native form method in server mode. */
  @property({ type: String })
  method?: VuFormMethod;

  /** Native form action in server mode. */
  @property({ type: String })
  action?: string;

  /** Native form target in server mode. */
  @property({ type: String })
  target?: string;

  /** Native form encoding type. */
  @property({ type: String })
  enctype?: VuFormEnctype;

  /** Native form autocomplete behavior. */
  @property({ type: String })
  autocomplete?: VuFormAutocomplete;

  /** Disables native HTML constraint UI. */
  @property({ type: Boolean })
  noValidate = false;

  /** Submits on Enter for non-textarea controls. */
  @property({ type: Boolean })
  enterSubmit = false;

  /** Resets form after successful submit. */
  @property({ type: Boolean })
  resetOnSubmit = false;

  /** Optional CSRF token value injected as a hidden field. */
  @property({ type: String })
  csrfToken: string | null = null;

  private validationErrors: string[] = [];
  private _isClientHydrated = !isClient();

  @query("form")
  private _formEl!: HTMLFormElement;

  private _mo?: MutationObserver;
  private _syncQueued = false;
  private _handlingSubmit = false;
  private _submitEpoch = 0;
  /** Generated inner-form id used while the host has no `id`. */
  private _generatedFormId = "";
  /**
   * Submitter of the submission in progress. Slotted buttons are never owned by the shadow
   * `<form>`, so they cannot be passed to its native `requestSubmit(submitter)`.
   */
  private _pendingSubmitter: HTMLElement | null = null;
  /** Button clicks still being dispatched; the form acts on them once every listener has run. */
  private _pendingClicks = new Set<Event>();
  /** True while this element itself calls the shadow form's `requestSubmit()` / `reset()`. */
  private _ownFormCall = false;

  /** Native `<form>` rendered inside the host. */
  get formElement(): HTMLFormElement {
    return this._formEl;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this._isClientHydrated && isClient()) {
      setTimeout(() => {
        this._isClientHydrated = true;
        this.requestUpdate();
      }, 0);
    }
    this._queueSync();
    this.addEventListener("click", this._onNativeSubmitterClick, true);
    this.addEventListener("formdata", this._onFormDataCapture, true);
    this.addEventListener("vu-change", this._handleFieldChange);
    this.addEventListener("value-changed", this._handleFieldChange);
    this.addEventListener("keydown", this._onEnterKey);
    this.addEventListener("invalid", this._onInvalidCapture, true);
    this.ownerDocument.addEventListener("click", this._onExternalSubmitterClick, true);
    if (typeof MutationObserver !== "undefined") {
      this._mo = new MutationObserver(() => this._queueSync());
      this._mo.observe(this, { childList: true, subtree: true });
    }
  }

  protected override firstUpdated(_changed: PropertyValues): void {
    this._syncNow();
  }

  override disconnectedCallback(): void {
    this.removeEventListener("click", this._onNativeSubmitterClick, true);
    this.removeEventListener("formdata", this._onFormDataCapture, true);
    this.removeEventListener("vu-change", this._handleFieldChange);
    this.removeEventListener("value-changed", this._handleFieldChange);
    this.removeEventListener("keydown", this._onEnterKey);
    this.removeEventListener("invalid", this._onInvalidCapture, true);
    this.ownerDocument.removeEventListener("click", this._onExternalSubmitterClick, true);
    this._mo?.disconnect();
    super.disconnectedCallback();
  }

  /** Returns native form validity without UI reporting. */
  checkValidity(): boolean {
    this._queueSync();
    const formOk = this._formEl?.checkValidity?.() ?? true;
    return this._nativeControlsValid() && formOk;
  }

  /** Returns native form validity and reports native UI messages. */
  reportValidity(): boolean {
    this._queueSync();
    const formOk = this._formEl?.reportValidity?.() ?? true;
    return this._nativeControlsValid() && formOk;
  }

  /**
   * Requests submission using optional submitter (a slotted `<button>`, `<input type=submit>`
   * or `vu-button`): its `name`/`value` is submitted and, in server mode, its
   * `formaction` / `formmethod` / `formenctype` / `formtarget` apply.
   */
  requestSubmit(submitter?: HTMLElement): void {
    this._syncNow();
    this._activateValidation();
    const form = this._formEl;
    if (!form) return;
    const owned =
      !!submitter &&
      (submitter instanceof HTMLButtonElement || submitter instanceof HTMLInputElement) &&
      submitter.form === form;
    this._pendingSubmitter = submitter ?? null;
    this._ownFormCall = true;
    try {
      if (owned) form.requestSubmit?.(submitter);
      else form.requestSubmit?.();
    } finally {
      this._ownFormCall = false;
      this._pendingSubmitter = null;
    }
  }

  /** Resets native form and values. */
  reset(): void {
    this._queueSync();
    /* The native reset fires `reset` → `_onNativeReset` → one `_replayReset()`. */
    if (!this._formEl) {
      this._replayReset();
      return;
    }
    this._ownFormCall = true;
    try {
      this._formEl.reset();
    } finally {
      this._ownFormCall = false;
    }
  }

  /** Submits form using mode-specific client/server flow. */
  submit(): void {
    this._activateValidation();
    if (this.mode === "client") {
      const submitEvent = new SubmitEvent("submit", {
        bubbles: true,
        cancelable: true,
      });
      this._formEl?.dispatchEvent(submitEvent);
      return;
    }
    /* Native `form.submit()` semantics: no validation, no submit event. The shadow form would
       post only the CSRF token, so submit the slotted controls through a light-DOM proxy. */
    if (!this._formEl) return;
    this._submitToServer(collectFormData(this._formEl, this));
  }

  /** Light-DOM native controls (`input` / `select` / `textarea`) the shadow form cannot own. */
  private _slottedNativeControls(): SlottedNativeControl[] {
    return getSlottedNativeControls(this);
  }

  /** Constraint validation for slotted native controls (fires `invalid` like a native form). */
  private _nativeControlsValid(): boolean {
    if (this.noValidate) return true;
    let ok = true;
    for (const el of this._slottedNativeControls()) {
      if (!el.willValidate) continue;
      if (!el.checkValidity()) ok = false;
    }
    return ok;
  }

  private _dispatchFormData(fd: FormData): void {
    if (typeof FormDataEvent !== "undefined") {
      this.dispatchEvent(
        new FormDataEvent("formdata", {
          formData: fd,
          bubbles: true,
          composed: true,
        }),
      );
      return;
    }
    this.dispatchEvent(
      new CustomEvent<VuFormFormDataFallbackDetail>("formdata", {
        detail: { formData: fd },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /**
   * Server mode: posts `fd` (slotted controls + CSRF) with the host method/action/target/enctype,
   * overridden by the submitter's `formmethod` / `formaction` / `formtarget` / `formenctype`.
   */
  private _submitToServer(fd: FormData, submitter: Element | null = null): void {
    submitViaProxyForm(this, fd, {
      method: this.method,
      action: this.action,
      target: this.target,
      enctype: this.enctype,
      ...submitterOverrides(submitter),
    });
  }

  private _queueSync(): void {
    if (this._syncQueued) return;
    this._syncQueued = true;
    queueMicrotask(() => {
      this._syncQueued = false;
      this._moveHostIdToNativeForm();
      this._assignFormOwnerToChildren();
      this._refreshAggregates();
    });
  }

  private _syncNow(): void {
    this._moveHostIdToNativeForm();
    this._assignFormOwnerToChildren();
    this._refreshAggregates();
  }

  private _onEnterKey = (e: KeyboardEvent): void => {
    if (!this.enterSubmit || e.key !== "Enter" || e.defaultPrevented) return;
    /* Enter that confirms IME text is not a submit. */
    if (isComposingKey(e)) return;

    /* The composed path reaches the real control inside `vu-*` shadow roots. */
    const path = e.composedPath();
    const inner = path
      .slice(0, path.indexOf(this))
      .filter((node): node is Element => node instanceof Element);
    if (inner.some((el) => el.localName === "vu-form" || el.matches(ENTER_OWNER_SELECTOR))) return;

    this._afterDispatch(e, () => {
      const submitter = this._defaultSubmitter();
      /* As in a native form, a disabled default button blocks Enter. */
      if ((submitter as HTMLButtonElement | null)?.disabled || submitter?.matches(":disabled")) {
        return;
      }
      this.requestSubmit(submitter ?? undefined);
    });
  };

  /**
   * Runs `action` after every listener of `e` has run, unless one of them prevented it — the
   * moment a native form acts. Falls back to a task when the event never reaches the window.
   */
  private _afterDispatch(e: Event, action: () => void, settled?: () => void): void {
    const view = this.ownerDocument.defaultView;
    let done = false;
    const run = (): void => {
      if (done) return;
      done = true;
      view?.removeEventListener(e.type, onWindow);
      settled?.();
      if (e.defaultPrevented || !this.isConnected) return;
      e.preventDefault();
      action();
    };
    const onWindow = (event: Event): void => {
      if (event === e) run();
    };
    view?.addEventListener(e.type, onWindow);
    setTimeout(run, 0);
  }

  /** Submits / resets for a clicked button once the app's own click handlers have run. */
  private _actOnClick(e: MouseEvent, type: string | undefined, submitter: HTMLElement): void {
    if (type !== "submit" && type !== "reset") return;
    this._pendingClicks.add(e);
    this._afterDispatch(
      e,
      () => (type === "submit" ? this.requestSubmit(submitter) : this.reset()),
      () => this._pendingClicks.delete(e),
    );
  }

  /** The button that Enter stands for: the first submit button, also when it is disabled (native). */
  private _defaultSubmitter(): HTMLElement | null {
    for (const el of this.querySelectorAll<HTMLElement>(
      "button, input[type=submit], vu-button[type=submit]",
    )) {
      if (el.closest("vu-form") !== this) continue;
      const type = (el as HTMLButtonElement).type;
      if (type !== "submit") continue;
      return el;
    }
    return null;
  }

  private _moveHostIdToNativeForm(): void {
    this._ensureFormId();
  }

  /**
   * Inner form id: the host `id` when set (ids are per tree, so host and shadow form can share
   * it and the host keeps its id), otherwise a generated `vu-form-N`. Slotted controls are
   * light-DOM siblings — the form needs an id for `form="…"` wiring.
   */
  private _ensureFormId(): string {
    if (!this._formEl) return "";
    const hostId = this.id?.trim();
    if (hostId) {
      if (this._formEl.id !== hostId) this._formEl.id = hostId;
      return hostId;
    }
    if (!this._generatedFormId) this._generatedFormId = `vu-form-${VuForm._idCounter++}`;
    if (this._formEl.id !== this._generatedFormId) this._formEl.id = this._generatedFormId;
    return this._generatedFormId;
  }

  onChromeSlotChange = (): void => {
    this._queueSync();
  };

  private _handleFieldChange = (e: Event): void => {
    if (!this.liveValidation) return;
    if (e.target === this) return;
    const target = e.target;
    if (!(target instanceof HTMLElement) || !target.matches(FORM_FIELD_SELECTOR)) return;
    /* Field `vu-change` shares the name — stop it so `onVuChange` sees the aggregated form event. */
    e.stopImmediatePropagation();
    this._queueSync();
    this._emitFormChange();
  };

  /** Runs field `validateForForm` then consumer `validations` without toggling error UI. */
  private _customErrorMessage(field: FormFieldHost): string {
    if (typeof field.validateForForm === "function") {
      try {
        const domain = field.validateForForm();
        if (domain) return domain;
      } catch (error) {
        return error instanceof Error ? error.message : "Validation failed.";
      }
    }
    if (typeof field.runCustomValidations === "function") {
      try {
        return field.runCustomValidations() || "";
      } catch (error) {
        return error instanceof Error ? error.message : "Validation failed.";
      }
    }
    return "";
  }

  /** Quiet validity check — avoids `checkValidity()` dispatching `invalid` during live typing. */
  private _formValidQuiet(): boolean {
    const form = this._formEl;
    if (!form) return true;

    const natives = this.noValidate ? [] : this._slottedNativeControls();
    for (const el of [...Array.from(form.elements), ...natives]) {
      const field = el as FormFieldHost;
      if (!field.validity) continue;
      if (field.willValidate === false) continue;
      if (!field.validity.valid) return false;
    }

    for (const field of this._getValidatedFields()) {
      if (field.invalid === true) return false;
      if (field.validity && !field.validity.valid) return false;
      if (this._customErrorMessage(field)) return false;
      const required = (field as HTMLElement & { required?: boolean }).required;
      if (!required) continue;
      const checked = (field as HTMLElement & { checked?: boolean }).checked;
      /* A radio is satisfied by any checked peer; its validity above already covers that. */
      if (field.localName === "vu-radio") continue;
      if (typeof checked === "boolean") {
        if (!checked) return false;
        continue;
      }
      /* Fields without a `value` property (vu-file-picker, vu-range) report required via validity. */
      if (!("value" in field)) continue;
      const value = (field as HTMLElement & { value?: unknown }).value;
      if (value == null || String(value).trim() === "") return false;
    }
    return true;
  }

  private _emitFormChange(): void {
    if (!this._formEl) return;
    const fd = collectFormData(this._formEl, this);
    this.dispatchEvent(
      new CustomEvent<VuFormChangeDetail>("vu-change", {
        detail: {
          values: formDataToJson(fd),
          formData: fd,
          success: this._formValidQuiet(),
        },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _assignFormOwnerToChildren(): void {
    const formId = this._ensureFormId();
    if (!formId) return;

    const candidates = this.querySelectorAll<HTMLElement>(FORM_ASSOCIATED_SELECTOR);
    for (const el of candidates) {
      if (el.localName.startsWith("vu-")) continue;
      if (el.closest("form") === this._formEl) continue;
      const owner = (el as FormFieldHost).form;
      if (owner?.id !== formId) el.setAttribute("form", formId);
    }
  }

  private _getNuFields(): FormFieldHost[] {
    return Array.from(this.querySelectorAll<FormFieldHost>(VU_FIELD_SELECTOR));
  }

  /**
   * Fields the user can correct: disabled and readonly ones are barred from validation. A field
   * disabled a moment ago has not reflected it yet, so `willValidate` alone is not enough.
   */
  private _getValidatedFields(): FormFieldHost[] {
    return this._getNuFields().filter((field) => field.willValidate !== false && !field.disabled);
  }

  private _emitInvalid(errors: string[]): void {
    this.dispatchEvent(
      new CustomEvent<VuFormInvalidDetail>("vu-invalid", {
        detail: { errors },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _onFormDataCapture = (e: Event): void => {
    if (!(e.target instanceof HTMLFormElement)) return;
    if (e.target !== this._formEl) return;
    e.stopImmediatePropagation();
  };

  private _onInvalidCapture = (e: Event): void => {
    const target = e.target as FormFieldHost | null;
    if (target?.form && target.form !== this._formEl) return;

    e.preventDefault();
    e.stopImmediatePropagation();
    this._activateValidation();
    this._focusFirstInvalid();
  };

  private _refreshAggregates(): void {
    const errs: string[] = [];

    for (const input of this._getValidatedFields()) {
      if (typeof input.validateInput === "function") {
        input.validateInput();
      }
      if (Array.isArray(input.validationErrors)) {
        errs.push(...input.validationErrors);
      }
    }

    const elements = [
      ...Array.from(this._formEl?.elements ?? []),
      ...(this.noValidate ? [] : this._slottedNativeControls()),
    ] as FormFieldHost[];
    for (const el of elements) {
      if (el.willValidate === false) continue;
      const isValid = el.validity?.valid ?? true;
      if (isValid) continue;
      errs.push(el.validationMessage || `${el.name || el.id || "Field"} is invalid`);
    }

    const next = [...new Set(errs)];
    if (next.join("|") !== this.validationErrors.join("|")) {
      this.validationErrors = next;
      this._emitInvalid(next);
    }
  }

  private _focusFirstInvalid(): void {
    const firstInvalid =
      this._getValidatedFields().find((input) => input.invalid === true) ??
      (this.noValidate
        ? undefined
        : this._slottedNativeControls().find((el) => el.willValidate && !el.validity.valid));
    if (!firstInvalid) return;
    this._focusElement(firstInvalid);
    playShake(firstInvalid);
  }

  private _focusElement(element: HTMLElement): void {
    if (typeof element.scrollIntoView === "function") {
      try {
        element.scrollIntoView({ behavior: "smooth", block: "center" });
      } catch {
        /* jsdom / SSR may not implement scrollIntoView */
      }
    }
    const focus = (): void => {
      element.focus({ preventScroll: true });
    };
    if (!isClient()) {
      focus();
      return;
    }
    window.setTimeout(focus, 100);
  }

  private _nuFieldsValid(): boolean {
    for (const field of this._getValidatedFields()) {
      field.validationActive = true;
      if (typeof field.validateInput === "function" && field.validateInput() === false) {
        return false;
      }
      if (field.invalid === true) return false;
      if (typeof field.checkValidity === "function" && !field.checkValidity()) {
        return false;
      }
      if (this._customErrorMessage(field)) return false;
      const required = (field as HTMLElement & { required?: boolean }).required;
      if (!required) continue;
      const checked = (field as HTMLElement & { checked?: boolean }).checked;
      /* A radio is satisfied by any checked peer; its validity above already covers that. */
      if (field.localName === "vu-radio") continue;
      if (typeof checked === "boolean") {
        if (!checked) return false;
        continue;
      }
      const selected = (
        field as HTMLElement & { getSelectedValue?: () => string }
      ).getSelectedValue?.();
      if (typeof selected === "string") {
        if (!selected) return false;
        continue;
      }
      const selectedValues = (
        field as HTMLElement & { getSelectedValues?: () => string[] }
      ).getSelectedValues?.();
      if (Array.isArray(selectedValues)) {
        if (selectedValues.length === 0) return false;
        continue;
      }
      /* Fields without a `value` property (vu-file-picker, vu-range) already reported
         required through `checkValidity()` above; a missing property is not "empty". */
      if (!("value" in field)) continue;
      const value = (field as HTMLElement & { value?: unknown }).value;
      if (value == null || String(value).trim() === "") return false;
    }
    return true;
  }

  private _onHostSubmitCapture = (e: Event): void => {
    if (!(e.target instanceof HTMLFormElement)) return;
    if (e.target !== this._formEl) return;
    /* `vu-button` submits from its inner button, before the app's click handlers: wait for them. */
    if (this._pendingClicks.size > 0 && !this._ownFormCall && (e as SubmitEvent).submitter) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    if (this._handlingSubmit) {
      e.preventDefault();
      return;
    }

    this._handlingSubmit = true;
    try {
      this._syncNow();
      this._activateValidation();
      const fieldsOk = this._nuFieldsValid();
      const nativeOk = this._nativeControlsValid();
      const ok = this._formEl.checkValidity() && fieldsOk && nativeOk;
      if (!ok) {
        e.preventDefault();
        e.stopImmediatePropagation();
        this._focusFirstInvalid();
        return;
      }

      e.preventDefault();
      e.stopImmediatePropagation();

      const submitter = (e as SubmitEvent).submitter ?? this._pendingSubmitter;
      const fd = collectFormData(this._formEl, this);
      appendSubmitterEntry(fd, submitter);
      this._dispatchFormData(fd);

      if (this.mode === "server") {
        /* The shadow `<form>` owns none of the slotted controls (a native submit would post only
           the CSRF token), so post the collected data through a light-DOM proxy form instead. */
        this._submitToServer(fd, submitter);
        if (this.resetOnSubmit) queueMicrotask(() => this.reset());
        return;
      }

      const json = formDataToJson(fd);
      const success = this._formEl.checkValidity() && fieldsOk;
      /* What was sent is done with: a field the app empties now is new, not wrong. */
      for (const field of this._getValidatedFields()) field.validationActive = false;
      this.dispatchEvent(
        new CustomEvent<VuFormSubmitDetail>("vu-submit", {
          detail: {
            values: json,
            formData: fd,
            success,
            submitter: submitter ?? null,
          },
          bubbles: true,
          composed: true,
        }),
      );

      if (this.resetOnSubmit) queueMicrotask(() => this.reset());
    } finally {
      const epoch = ++this._submitEpoch;
      queueMicrotask(() => {
        if (epoch === this._submitEpoch) this._handlingSubmit = false;
      });
    }
  };

  /** Native / `vu-button` submitters are not associated with the shadow `<form>`. */
  private _onNativeSubmitterClick = (e: MouseEvent): void => {
    const target = e.target;
    if (!(target instanceof Element) || target.closest("vu-form") !== this) return;

    const vuBtn = target.closest("vu-button") as
      | (HTMLElement & { type?: string; form?: string; disabled?: boolean; loading?: boolean })
      | null;
    if (vuBtn) {
      if (vuBtn.disabled || vuBtn.loading) return;
      const owner = vuBtn.form ? formById(vuBtn, vuBtn.form) : null;
      if (owner && owner !== this._formEl) return;
      this._actOnClick(e, vuBtn.type, vuBtn);
      return;
    }

    const submitter = target.closest("button, input");
    if (!(submitter instanceof HTMLButtonElement) && !(submitter instanceof HTMLInputElement)) {
      return;
    }
    if (submitter.form) return;
    this._actOnClick(e, submitter.type, submitter);
  };

  /**
   * Native `<button form="<host id>">` outside the host: its `form` attribute resolves to the
   * `vu-form` element (not a `<form>`), so the browser does nothing — submit / reset here.
   */
  private _onExternalSubmitterClick = (e: MouseEvent): void => {
    const hostId = this.id?.trim();
    if (!hostId) return;
    const target = e.target;
    if (!(target instanceof Element) || this.contains(target)) return;
    const submitter = target.closest("button, input");
    if (!(submitter instanceof HTMLButtonElement) && !(submitter instanceof HTMLInputElement)) {
      return;
    }
    if (submitter.form || submitter.disabled) return;
    if (submitter.getAttribute("form")?.trim() !== hostId) return;
    this._actOnClick(e, submitter.type, submitter);
  };

  /** FACE children are not associated with the shadow form, so replay native reset. */
  private _onNativeReset = (e: Event): void => {
    if (e.target !== this._formEl) return;
    if (this._pendingClicks.size > 0 && !this._ownFormCall) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    this._replayReset();
  };

  private _replayReset(): void {
    for (const el of this.querySelectorAll<FormFieldHost>(FORM_ASSOCIATED_SELECTOR)) {
      el.formResetCallback?.();
    }
    /* Native slotted controls are not owned by the shadow form either; reset them explicitly. */
    for (const el of this._slottedNativeControls()) resetNativeControl(el);
  }

  private _activateValidation(): void {
    if (!this.showErrors) return;

    for (const input of this._getValidatedFields()) {
      input.validationActive = true;
      input.showErrors = true;
    }

    queueMicrotask(() => this._refreshAggregates());
  }

  override render() {
    return html`
      <form
        part="form"
        method=${ifDefined(this.method)}
        action=${ifDefined(this.action)}
        enctype=${ifDefined(this.enctype)}
        autocomplete=${ifDefined(this.autocomplete)}
        ?novalidate=${this.noValidate}
        target=${ifDefined(this.target || undefined)}
        @submit=${this._onHostSubmitCapture}
        @reset=${this._onNativeReset}
      >
        ${
          this.csrfToken
            ? html`<input type="hidden" name="csrfmiddlewaretoken" .value=${this.csrfToken} />`
            : nothing
        }
        <slot @slotchange=${this.onChromeSlotChange}></slot>
      </form>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-form": VuForm;
  }
}
