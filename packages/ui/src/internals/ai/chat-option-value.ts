/**
 * Click-to-value resolution for slotted chat option rows (prompts, suggestions, reactions).
 * Apps own the option markup, so `data-value` on a slotted child is the contract.
 */

/** Slotted option that may carry its payload as a property instead of `data-value`. */
type ChatOptionCarrier = HTMLElement & { value?: unknown; label?: unknown };

/** Explicit payload declared on the element, ignoring any rendered text. */
function declaredValue(el: ChatOptionCarrier): string {
  const candidates = [
    el.dataset.value,
    typeof el.value === "string" ? el.value : undefined,
    typeof el.label === "string" ? el.label : undefined,
  ];
  for (const candidate of candidates) {
    const value = candidate?.trim();
    if (value) return value;
  }
  return "";
}

/**
 * Value of the clicked option inside `host`, or `""` when the click missed one.
 * Only slotted light-DOM descendants count, so clicks on shell padding — whose shadow
 * wrapper would otherwise report every option's text — resolve to nothing.
 */
export function resolveChatOptionValue(event: Event, host: Element): string {
  const options: ChatOptionCarrier[] = [];
  for (const node of event.composedPath()) {
    if (node === host) break;
    if (node instanceof HTMLElement && host.contains(node)) options.push(node);
  }
  /* An explicit payload anywhere up to the host outranks text, so wrapper markup
     inside an option (`<button data-value="x"><span>X</span></button>`) still resolves to `x`. */
  for (const option of options) {
    const declared = declaredValue(option);
    if (declared) return declared;
  }
  for (const option of options) {
    const text = option.textContent?.trim();
    if (text) return text;
  }
  return "";
}
