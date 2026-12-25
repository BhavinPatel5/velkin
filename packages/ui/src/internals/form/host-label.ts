import { isServer } from "lit";

/** Default `aria-label` on a host that is itself the widget; a name written by the author wins. */
export class HostLabel {
  private _written: string | null = null;
  private _authored = "";

  constructor(private readonly _host: HTMLElement) {}

  /** Name the author put in `aria-label`, else empty. `ownSuffix` is cut off (copied markup has it). */
  authored(ownSuffix = ""): string {
    const current = this._host.getAttribute("aria-label");
    if (current !== this._written) {
      const text = current?.trim() ?? "";
      this._authored =
        ownSuffix && text.endsWith(ownSuffix) ? text.slice(0, -ownSuffix.length) : text;
    }
    return this._authored;
  }

  /** Not on the server: after hydration our own text would look like the author's. */
  write(text: string): void {
    if (isServer) return;
    if (this._host.getAttribute("aria-label") !== text) this._host.setAttribute("aria-label", text);
    this._written = text;
  }
}
