/**
 * Ctrl / Cmd / Shift / Alt with a click or Enter on a link: a new tab, a new window or a download is
 * the browser's job, so the component must neither handle the event nor prevent it.
 */
export function isBrowserLinkEvent(
  event: Pick<MouseEvent, "ctrlKey" | "metaKey" | "shiftKey" | "altKey">,
  link: EventTarget | null | undefined,
): boolean {
  const { ctrlKey, metaKey, shiftKey, altKey } = event;
  return (
    (ctrlKey || metaKey || shiftKey || altKey) &&
    link instanceof HTMLAnchorElement &&
    link.hasAttribute("href")
  );
}
