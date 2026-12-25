/** Copies text; false when there is nothing to copy or the browser has no clipboard or refuses. */
export async function copyText(text: string): Promise<boolean> {
  if (!text || !navigator.clipboard) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
