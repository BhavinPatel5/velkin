import { isClient } from "../../internals/utils/env.js";

/** Navbars with `trackLocation` currently relying on the history patch. */
let _users = 0;
let _original: { push: History["pushState"]; replace: History["replaceState"] } | null = null;
let _patched: { push: History["pushState"]; replace: History["replaceState"] } | null = null;

/**
 * Patches `pushState` / `replaceState` so SPA navigations dispatch `location-changed`.
 * Opt-in (only navbars with `trackLocation` call it) and reference-counted: the
 * originals come back when the last tracking navbar releases it.
 */
export function acquireNavbarHistoryPatch(): void {
  if (!isClient()) return;
  _users += 1;
  if (_patched) return;
  const notify = () => window.dispatchEvent(new Event("location-changed"));
  const push = history.pushState;
  const replace = history.replaceState;
  _original = { push, replace };
  _patched = {
    push: function (this: History, ...args: Parameters<History["pushState"]>) {
      const result = push.apply(this, args);
      notify();
      return result;
    },
    replace: function (this: History, ...args: Parameters<History["replaceState"]>) {
      const result = replace.apply(this, args);
      notify();
      return result;
    },
  };
  history.pushState = _patched.push;
  history.replaceState = _patched.replace;
}

/** Releases one {@link acquireNavbarHistoryPatch}; restores the originals at zero. */
export function releaseNavbarHistoryPatch(): void {
  if (!isClient() || _users === 0) return;
  _users -= 1;
  if (_users > 0 || !_patched || !_original) return;
  // Only restore what we installed. If another library wrapped us since, leave its chain
  // intact and keep our wrapper registered so a later acquire does not wrap twice.
  if (history.pushState !== _patched.push || history.replaceState !== _patched.replace) return;
  history.pushState = _original.push;
  history.replaceState = _original.replace;
  _patched = null;
  _original = null;
}
