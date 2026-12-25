/**
 * Id for an item that has only a label: lower case, spaces as dashes, letters and digits of any
 * language kept. A label without any of those (e.g. one emoji) gives its code points, so that two
 * such items still differ.
 */
export function labelSlug(label: string): string {
  const text = String(label || "").trim();
  const slug = text
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\p{L}\p{N}\p{M}\-_]/gu, "")
    .replace(/-+/g, "-");
  if (/[^-]/.test(slug)) return slug;
  return Array.from(text, (char) => char.codePointAt(0)!.toString(16)).join("-");
}
