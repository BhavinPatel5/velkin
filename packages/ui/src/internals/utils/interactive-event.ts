const CONTROL =
  'input, textarea, select, button, label, summary, a[href], [contenteditable]:not([contenteditable="false"]), ' +
  '[role="button"], [role="link"], [role="checkbox"], [role="radio"], [role="switch"], [role="menuitem"], ' +
  '[role="option"], [role="tab"], [role="combobox"], [role="slider"], [tabindex]';

/** Controls that use a drag themselves, or that hold selectable text. */
export const OWN_GESTURE =
  'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="slider"], [role="scrollbar"], [role="separator"]';

/** A press can land beside the native input of a form control, e.g. on the track of a slider. */
const isFormControl = (element: Element): boolean =>
  element.localName.includes("-") &&
  (element.constructor as { formAssociated?: boolean }).formAssociated === true;

/** Keeps composite click and keyboard handlers from intercepting nested native or custom controls. */
export function originatesInInteractiveControl(event: Event, boundary: Element): boolean {
  for (const target of event.composedPath()) {
    if (target === boundary) break;
    if (!(target instanceof Element)) continue;
    if (target.matches(CONTROL) || isFormControl(target)) return true;
    /* Any component in a data row, but not one in a card that itself sits in such a row. */
    const row = target.localName.includes("-") && target.closest("[data-row-id]");
    if (row && (row.contains(boundary) || boundary.contains(row))) return true;
  }
  return false;
}

/**
 * `pointerdown` handler of an element with `draggable`. The browser would drag the element also
 * when a slider in it is moved or text in a field is selected, so it is not draggable until such a
 * press ends.
 */
export function pauseDragForControl(event: PointerEvent): void {
  const source = event.currentTarget as HTMLElement;
  if (!source.draggable) return;
  for (const target of event.composedPath()) {
    if (target === source) return;
    if (!(target instanceof Element)) continue;
    if (target.matches(OWN_GESTURE) || /none|pan-/.test(getComputedStyle(target).touchAction ?? ""))
      break;
  }
  source.draggable = false;
  const resume = (): void => {
    source.draggable = true;
    for (const type of ["pointerup", "pointercancel"]) window.removeEventListener(type, resume);
  };
  for (const type of ["pointerup", "pointercancel"]) window.addEventListener(type, resume);
}
