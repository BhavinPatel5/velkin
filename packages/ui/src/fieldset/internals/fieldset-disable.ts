import { FORM_ASSOCIATED_SELECTOR } from "../../form/internals/form-controls.js";

type DisableableField = HTMLElement & { disabled?: boolean };

/**
 * Calls `onDisable` when the app sets `disabled = true` on a field that already is disabled. Such a
 * write changes nothing, so no attribute and no observer shows it.
 */
function watchDisabled(field: DisableableField, onDisable: () => void): void {
  if (Object.hasOwn(field, "disabled")) return;
  /* Lit refuses an own property over a reactive one before the first update; the attribute that
     this update reflects brings the observer, and with it the next try. */
  if ((field as { hasUpdated?: boolean }).hasUpdated === false) return;
  let proto: object | null = Object.getPrototypeOf(field);
  while (proto && !Object.hasOwn(proto, "disabled")) proto = Object.getPrototypeOf(proto);
  const accessor = proto && Object.getOwnPropertyDescriptor(proto, "disabled");
  if (!accessor?.get || !accessor.set) return;
  Object.defineProperty(field, "disabled", {
    configurable: true,
    enumerable: true,
    get: () => accessor.get!.call(field) as boolean,
    set: (value: boolean) => {
      accessor.set!.call(field, value);
      if (value) onDisable();
    },
  });
}

/** Takes the own accessor away again; a plain value from before the element was defined stays. */
function unwatchDisabled(field: DisableableField): void {
  if (Object.getOwnPropertyDescriptor(field, "disabled")?.get) {
    delete (field as { disabled?: boolean }).disabled;
  }
}

/** A nested fieldset disables its own fields. */
const FIELD_SELECTOR = `${FORM_ASSOCIATED_SELECTOR},vu-fieldset`;

/**
 * Disables the light-DOM fields of `host` and gives each one its own state back afterwards.
 * A native `<fieldset disabled>` in the shadow root cannot reach slotted fields.
 */
export class FieldsetDisabler {
  /** Fields that are disabled only because of the fieldset. */
  private held = new Set<DisableableField>();
  private observer: MutationObserver | null = null;

  constructor(private readonly host: HTMLElement) {}

  start(): void {
    if (this.observer || typeof MutationObserver === "undefined") return;
    this.observer = new MutationObserver(this.onMutations);
    this.observer.observe(this.host, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["disabled", "slot"],
      attributeOldValue: true,
    });
    this.apply();
  }

  stop(): void {
    this.observer?.disconnect();
    this.observer = null;
    for (const field of this.held) this.enable(field);
  }

  private readonly onMutations = (records: MutationRecord[]): void => {
    for (const { type, attributeName, oldValue, target } of records) {
      if (type !== "attributes" || attributeName !== "disabled" || oldValue === null) continue;
      /* A watched Lit field reports the app's own writes, also through the attribute. Here it may
         only be writing its attribute again. */
      if ("hasUpdated" in target && Object.hasOwn(target, "disabled")) continue;
      /* The app set `disabled` again on a held field: it stays disabled afterwards. */
      if ((target as Element).hasAttribute("disabled")) this.letGo(target as HTMLElement);
    }
    this.apply();
  };

  /** The field keeps the state it has now. */
  private letGo(field: DisableableField): void {
    unwatchDisabled(field);
    this.held.delete(field);
  }

  private enable(field: DisableableField): void {
    this.letGo(field);
    field.disabled = false;
  }

  private apply(): void {
    const fields = new Set(this.fields());
    for (const field of this.held) {
      if (!fields.has(field)) this.enable(field);
    }
    for (const field of fields) {
      /* Elements that are not defined yet have no property. */
      if (!(field.disabled ?? field.hasAttribute("disabled"))) {
        unwatchDisabled(field);
        field.disabled = true;
        this.held.add(field);
      }
      if (this.held.has(field)) watchDisabled(field, () => this.letGo(field));
    }
  }

  /** The outermost fields: a radio group or nested fieldset looks after what is inside it. */
  private fields(): DisableableField[] {
    return [...this.host.querySelectorAll<DisableableField>(FIELD_SELECTOR)].filter((field) => {
      if (field.parentElement!.closest(FIELD_SELECTOR) !== this.host) return false;
      /* As in HTML, a control in the legend stays usable: it can switch the fieldset on. */
      return field.closest('[slot="legend"]')?.parentElement !== this.host;
    });
  }
}
