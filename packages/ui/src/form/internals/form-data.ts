import type { VuFormValues } from "../form.types.js";

type NamedControl = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

type NamedField = HTMLElement & {
  name?: string;
  disabled?: boolean;
  value?: unknown;
  checked?: boolean;
  getFormValue?: () => string | File | FormData | null;
};

function isNativeNamedControl(el: Element): el is NamedControl {
  return (
    el instanceof HTMLInputElement ||
    el instanceof HTMLTextAreaElement ||
    el instanceof HTMLSelectElement
  );
}

function appendFieldValue(fd: FormData, name: string, value: unknown): boolean {
  if (value === undefined || value === null) return false;
  if (value instanceof File) {
    fd.append(name, value);
    return true;
  }
  if (value instanceof FormData) {
    for (const [key, entry] of value.entries()) fd.append(key, entry);
    return true;
  }
  if (Array.isArray(value)) {
    for (const item of value) fd.append(name, String(item));
    return true;
  }
  fd.append(name, String(value));
  return true;
}

/** Values of the chosen options; disabled options never submit, as in a native form. */
function selectedOptionValues(select: HTMLSelectElement): string[] {
  return Array.from(select.selectedOptions)
    .filter((option) => !option.matches(":disabled"))
    .map((option) => option.value);
}

/** Disabled by its own property or by a `<fieldset disabled>` around it. */
function isDisabledField(field: NamedField): boolean {
  return Boolean(field.disabled) || field.matches(":disabled");
}

/** The `vu-radio` that submits for its name: only one per name, like native radios. */
function submittingRadio(host: HTMLElement, name: string): NamedField | undefined {
  return Array.from(host.querySelectorAll<NamedField>("vu-radio"))
    .filter(
      (r) => r.name === name && r.checked && !isDisabledField(r) && !r.closest("vu-radio-group"),
    )
    .at(-1);
}

/**
 * Builds `FormData` for a shadow-hosted `<form>` with slotted light-DOM controls.
 * Starts from the native form, then appends the entries of every named light-DOM field in
 * order (the shadow form cannot own them); fields that share a name all submit.
 */
export function collectFormData(form: HTMLFormElement, host: HTMLElement): FormData {
  const fd = new FormData(form);
  /* Names the shadow form submits itself (the CSRF field). */
  const native = new Set(fd.keys());

  for (const el of host.querySelectorAll<NamedField>("[name]")) {
    const name = String(el.name || el.getAttribute("name") || "").trim();
    if (!name || isDisabledField(el)) continue;
    /* Buttons contribute only as the submitter (see `appendSubmitterEntry`). */
    if (el.localName === "vu-button" || el instanceof HTMLButtonElement) continue;

    if (isNativeNamedControl(el)) {
      if (native.has(el.name)) continue;
      const type = "type" in el ? String(el.type) : "";
      if (type === "submit" || type === "reset" || type === "button" || type === "image") {
        continue;
      }
      if (type === "file") {
        for (const file of Array.from((el as HTMLInputElement).files ?? [])) {
          fd.append(el.name, file);
        }
        continue;
      }

      if (type === "checkbox" || type === "radio") {
        const input = el as HTMLInputElement;
        if (input.checked) fd.append(el.name, input.value || "on");
        continue;
      }

      if (el instanceof HTMLSelectElement && el.multiple) {
        appendFieldValue(fd, el.name, selectedOptionValues(el));
        continue;
      }

      fd.append(el.name, el.value);
      continue;
    }

    /* A vu-* field replaces what the native form submitted for its name, not other fields. */
    if (native.delete(name)) fd.delete(name);

    if (el.localName === "vu-radio-group") {
      const group = el as NamedField & { getSelectedValue?: () => string };
      let selected = group.getSelectedValue?.() ?? "";
      if (!selected) {
        for (const radio of el.querySelectorAll<NamedField>("vu-radio")) {
          if (!radio.checked) continue;
          selected = String(radio.value || radio.getAttribute("value") || "on");
          break;
        }
      }
      if (selected) appendFieldValue(fd, name, selected);
      continue;
    }

    if (el.localName === "vu-checkbox-group") {
      const group = el as NamedField & { getSelectedValues?: () => string[] };
      let values = group.getSelectedValues?.() ?? [];
      if (!values.length) {
        values = [];
        for (const box of el.querySelectorAll<NamedField>("vu-checkbox")) {
          if (!box.checked) continue;
          values.push(String(box.value || box.getAttribute("value") || "on"));
        }
      }
      appendFieldValue(fd, name, values);
      continue;
    }

    if (el.closest("vu-radio-group") || el.closest("vu-checkbox-group")) {
      continue;
    }

    if (el.localName === "vu-range") {
      const range = el as NamedField & { from?: number; to?: number };
      if (typeof range.from === "number" && typeof range.to === "number") {
        appendFieldValue(fd, name, `${range.from},${range.to}`);
        continue;
      }
    }

    if (
      el.localName === "vu-checkbox" ||
      el.localName === "vu-switch" ||
      el.localName === "vu-radio"
    ) {
      if (!el.checked) continue;
      if (el.localName === "vu-radio" && submittingRadio(host, name) !== el) continue;
      if (typeof el.getFormValue === "function") {
        const submitted = el.getFormValue();
        if (submitted != null && String(submitted).trim() !== "") {
          if (appendFieldValue(fd, name, submitted)) continue;
        }
      }
      const raw = el.value ?? el.getAttribute("value");
      appendFieldValue(fd, name, raw && String(raw).trim() ? String(raw) : "on");
      continue;
    }

    if (typeof el.getFormValue === "function") {
      if (appendFieldValue(fd, name, el.getFormValue())) continue;
    }

    appendFieldValue(fd, name, el.value);
  }

  return fd;
}

export type SlottedNativeControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const NON_DATA_INPUT_TYPES = new Set(["submit", "reset", "button", "image"]);

/**
 * Light-DOM native controls of `host` that no native form owns. The shadow `<form>` of
 * `vu-form` can never own slotted controls, so vu-form validates / resets them itself.
 * Controls inside a nested native `<form>` (non-null `form`) or a nested `vu-form` are skipped.
 */
export function getSlottedNativeControls(host: HTMLElement): SlottedNativeControl[] {
  const out: SlottedNativeControl[] = [];
  for (const el of host.querySelectorAll<SlottedNativeControl>("input, select, textarea")) {
    if (el.form) continue;
    if (el.closest("vu-form") !== host) continue;
    if (el instanceof HTMLInputElement && NON_DATA_INPUT_TYPES.has(el.type)) continue;
    out.push(el);
  }
  return out;
}

/** Native form-reset algorithm for one control (value / checkedness / selectedness). */
export function resetNativeControl(el: SlottedNativeControl): void {
  if (el instanceof HTMLInputElement) {
    if (el.type === "checkbox" || el.type === "radio") el.checked = el.defaultChecked;
    else if (el.type === "file") el.value = "";
    else el.value = el.defaultValue;
    return;
  }
  if (el instanceof HTMLTextAreaElement) {
    el.value = el.defaultValue;
    return;
  }
  for (const option of Array.from(el.options)) option.selected = option.defaultSelected;
}

export type ProxySubmitOptions = {
  method?: string;
  action?: string;
  target?: string;
  enctype?: string;
};

/**
 * Navigates like a native form submission with `fd` as the entry list, through a temporary
 * hidden light-DOM `<form>` (strings as hidden inputs, files appended in its `formdata` event).
 */
export function submitViaProxyForm(
  host: HTMLElement,
  fd: FormData,
  options: ProxySubmitOptions,
): void {
  const doc = host.ownerDocument;
  const proxy = doc.createElement("form");
  proxy.setAttribute("hidden", "");
  proxy.setAttribute("data-vu-form-proxy", "");
  proxy.setAttribute("novalidate", "");
  if (options.method) proxy.setAttribute("method", options.method);
  if (options.action) proxy.setAttribute("action", options.action);
  if (options.target) proxy.setAttribute("target", options.target);
  if (options.enctype) proxy.setAttribute("enctype", options.enctype);

  const files: Array<[string, File]> = [];
  for (const [name, value] of fd.entries()) {
    if (typeof value !== "string") {
      files.push([name, value]);
      continue;
    }
    const input = doc.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    proxy.append(input);
  }

  if (files.length) {
    if (typeof FormDataEvent !== "undefined") {
      proxy.addEventListener("formdata", (e) => {
        for (const [name, file] of files) (e as FormDataEvent).formData.append(name, file);
      });
    } else if (typeof DataTransfer !== "undefined") {
      const byName = new Map<string, File[]>();
      for (const [name, file] of files) byName.set(name, [...(byName.get(name) ?? []), file]);
      for (const [name, list] of byName) {
        const input = doc.createElement("input");
        input.type = "file";
        input.name = name;
        input.multiple = list.length > 1;
        const dt = new DataTransfer();
        for (const file of list) dt.items.add(file);
        input.files = dt.files;
        proxy.append(input);
      }
    }
  }

  (doc.body ?? doc.documentElement).append(proxy);
  try {
    /* Prototype call: a field named "submit" would shadow `proxy.submit`. */
    HTMLFormElement.prototype.submit.call(proxy);
  } finally {
    proxy.remove();
  }
}

type SubmitterLike = Element & { name?: unknown; value?: unknown; type?: unknown };

/**
 * Adds the submitter's `name`/`value` entry, as a native submission does (`<input type=image>`
 * coordinates are not synthesized). Works for native buttons and `vu-button`.
 */
export function appendSubmitterEntry(fd: FormData, submitter: Element | null | undefined): void {
  if (!submitter) return;
  const el = submitter as SubmitterLike;
  if (el instanceof HTMLInputElement && el.type === "image") return;
  const name = String(
    typeof el.name === "string" && el.name ? el.name : (el.getAttribute("name") ?? ""),
  ).trim();
  if (!name) return;
  const raw = typeof el.value === "string" ? el.value : el.getAttribute("value");
  fd.append(name, raw ?? "");
}

/** `formaction` / `formmethod` / `formenctype` / `formtarget` of a submitter (when set). */
export function submitterOverrides(submitter: Element | null | undefined): ProxySubmitOptions {
  const out: ProxySubmitOptions = {};
  if (!submitter) return out;
  const read = (attr: string): string | undefined => {
    const v = submitter.getAttribute(attr);
    return v != null && v.trim() !== "" ? v.trim() : undefined;
  };
  const action = read("formaction");
  const method = read("formmethod");
  const enctype = read("formenctype");
  const target = read("formtarget");
  if (action !== undefined) out.action = action;
  if (method !== undefined) out.method = method;
  if (enctype !== undefined) out.enctype = enctype;
  if (target !== undefined) out.target = target;
  return out;
}

/** Converts `FormData` into a plain object (duplicate keys become arrays). */
export function formDataToJson(fd: FormData): VuFormValues {
  const obj: VuFormValues = {};

  fd.forEach((value, key) => {
    let next: VuFormValues[string] = value;
    /* Own keys only: a field may be called `constructor`. */
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const existing = obj[key];
      next = Array.isArray(existing) ? [...existing, value] : [existing, value];
    }
    /* Defining (not assigning) keeps a field called `__proto__` a normal entry. */
    Object.defineProperty(obj, key, {
      value: next,
      writable: true,
      enumerable: true,
      configurable: true,
    });
  });

  return obj;
}
