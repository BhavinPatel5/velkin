import { isClient } from "./env.js";

const OPEN_EVENTS = ["vu-open", "vu-close", "vu-afteropen", "vu-afterclose", "vu-open-change"];

/**
 * Keeps the open and close events of overlays in the content of `host` from its own listeners.
 * They bubble under the same names, so a tooltip that closes inside a drawer would tell the app
 * that the drawer closes. Call it in the constructor: it must run before the app adds a listener.
 */
export function ignoreNestedOpenEvents(host: HTMLElement): void {
  if (!isClient()) return;
  const stop = (event: Event) => {
    if (event.target !== host) event.stopImmediatePropagation();
  };
  for (const type of OPEN_EVENTS) host.addEventListener(type, stop);
}
