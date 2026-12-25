/**
 * Implicit submission (HTML "Enter in a text field submits the form") for a
 * form-associated host whose real `<input>` lives in a shadow root the form does not own.
 */

/** Native `<input>` types that block implicit submission when the form has no submit button. */
const BLOCKING_INPUT_TYPES = new Set([
  "text",
  "search",
  "url",
  "tel",
  "email",
  "password",
  "date",
  "month",
  "week",
  "time",
  "datetime-local",
  "number",
]);

type MaybeSubmitter = Element & { type?: string; disabled?: boolean };

function formOwnedElements(form: HTMLFormElement): Element[] {
  const set = new Set<Element>(Array.from(form.elements));
  /* Some engines leave form-associated custom elements out of `form.elements`. */
  for (const el of Array.from(form.querySelectorAll("vu-button, vu-input"))) set.add(el);
  return Array.from(set).sort((a, b) =>
    a === b ? 0 : a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
  );
}

function isSubmitButton(el: MaybeSubmitter): boolean {
  if (el instanceof HTMLButtonElement) return el.type === "submit";
  if (el instanceof HTMLInputElement) return el.type === "submit" || el.type === "image";
  return el.localName === "vu-button" && el.type === "submit";
}

function blocksImplicitSubmission(el: MaybeSubmitter): boolean {
  if (el instanceof HTMLInputElement) return BLOCKING_INPUT_TYPES.has(el.type);
  if (el.localName === "vu-input") {
    const type = String(el.type ?? "text");
    return (
      type !== "textarea" &&
      type !== "file" &&
      !["checkbox", "radio", "range", "color"].includes(type)
    );
  }
  return false;
}

/**
 * Runs the HTML implicit-submission steps for `form`: activate the default (first) submit
 * button — nothing happens when it is disabled — or, without one, submit only when at most
 * one field blocks implicit submission.
 */
export function implicitlySubmit(form: HTMLFormElement): void {
  const owned = formOwnedElements(form) as MaybeSubmitter[];
  const defaultButton = owned.find(isSubmitButton);
  if (defaultButton) {
    if (defaultButton.disabled) return;
    (defaultButton as HTMLElement).click();
    return;
  }
  if (owned.filter(blocksImplicitSubmission).length > 1) return;
  form.requestSubmit();
}

/**
 * Enter in a text field of `host`: implicit submission of its native owner form. `owner` must give
 * only a native light-DOM form; `vu-form` has its own opt-in `enterSubmit`.
 */
export function submitOnEnter(
  event: KeyboardEvent,
  host: HTMLElement,
  owner: () => HTMLFormElement | null,
): void {
  const form = owner();
  if (!form) return;
  /* Native implicit submission is the keydown's default action — let every listener
     (host, form, document) cancel it first. */
  setTimeout(() => {
    if (event.defaultPrevented || !host.isConnected || owner() !== form) return;
    implicitlySubmit(form);
  }, 0);
}
