import { css, html, type PropertyValues, type TemplateResult } from "lit";
import { when } from "lit/directives/when.js";
import { drawnMarkStyles, renderDrawnMark } from "../styles/drawn-mark.css.js";
import { devWarnInvalidPropValue } from "../utils/dev-warn.js";
import { msg } from "../utils/localize.js";

/** Whether the app accepted the value; a wrong one shows through `invalid`. */
export type FieldStatus = "idle" | "success";

/** Tick and text under a field whose value the app accepted. */
export const successLineStyles = css`
  ${drawnMarkStyles}

  [part="result"] {
    display: flex;
    align-items: center;
    gap: var(--vu-space-1);
    color: var(--vu-color-success-text);
    font-size: var(--vu-font-size-sm);
    line-height: var(--vu-line-height-snug);
  }
  /* In the page before its text, so the change is announced; out of the column until then. */
  :host(:not([status="success"])) [part="result"] {
    position: absolute;
  }
  [part="result"] .drawn-mark {
    flex: none;
    font-size: 1.25em;
  }
`;

/** Call in `updated` with {@link drawMark} when `status` turns to `success`. */
export function renderSuccessLine(status: FieldStatus, message: string): TemplateResult {
  return html`<div part="result" role="status">
    ${when(
      status === "success",
      () =>
        html`${renderDrawnMark("check", true)}<span
            >${message.trim() || msg("Done", { desc: "Agent plan status: done." })}</span
          >`,
    )}
  </div>`;
}

type StatusHost = HTMLElement & { status: FieldStatus; hasUpdated: boolean };

/** For `willUpdate`: drops unknown values, and an accepted value that is edited is idle again. */
export function settleFieldStatus(host: StatusHost, changed: PropertyValues): void {
  if (changed.has("status") && host.status !== "idle" && host.status !== "success") {
    devWarnInvalidPropValue(host, "status", host.status, ["idle", "success"], "idle");
    host.status = "idle";
  }
  if (host.hasUpdated && changed.has("value") && !changed.has("status")) host.status = "idle";
}

/** For `updated`: `status` has just turned to `success` (not on first paint). */
export function justAccepted(host: StatusHost, changed: PropertyValues): boolean {
  return host.status === "success" && !!changed.get("status");
}
