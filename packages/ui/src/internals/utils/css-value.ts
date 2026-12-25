/** Text that could end its CSS declaration, start a comment or load something. */
const UNSAFE_CSS_VALUE = /[;{}<>\\]|\/\*|url\s*\(|expression\s*\(|@import/i;

/**
 * One CSS value from data, such as a stored colour or size; `fallback` when it is empty or could
 * carry more than a value. Lit writes the first render of `styleMap` as plain style text, where a
 * `;` in a value starts a new declaration.
 */
export function safeCssValue(value: unknown, fallback = ""): string {
  const text = String(value ?? "").trim();
  return !text || UNSAFE_CSS_VALUE.test(text) ? fallback : text;
}
