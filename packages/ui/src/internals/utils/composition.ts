/** True while an IME owns the key: Enter then accepts a word (Safari only reports keyCode 229). */
export function isComposingKey(event: KeyboardEvent): boolean {
  return event.isComposing || event.keyCode === 229;
}
