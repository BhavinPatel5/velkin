import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import { panelRowStyles, splitPath } from "../internals/ai/file-kind.js";
import { captureLeaving, dropFixedCopies } from "./internals/problems-fixed-motion.js";
import type { VuProblem, VuProblemDetail, VuProblemSeverity } from "./problems-list.types.js";
import { problemsListStyles } from "./problems-list.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type { VuProblem, VuProblemDetail, VuProblemSeverity } from "./problems-list.types.js";

const SEVERITY_ICON: Record<VuProblemSeverity, string> = {
  error: ICONS.intentDanger,
  warning: ICONS.intentWarning,
  info: ICONS.intentInfo,
};
/** More problems than this at once is a new check, which shows at once. */
const MAX_LEAVING = 3;

/** Names for problems that survive a check: lines shift while a file is edited. */
function problemKeys(problems: readonly VuProblem[]): Map<VuProblem, string> {
  const seen = new Map<string, number>();
  return new Map(
    problems.map((p) => {
      const name = JSON.stringify([p.file, p.severity, p.message, p.source, p.code]);
      const n = seen.get(name) ?? 0;
      seen.set(name, n + 1);
      return [p, `${n}${name}`];
    }),
  );
}

const ORDER: Record<VuProblemSeverity, number> = { error: 0, warning: 1, info: 2 };

/**
 * @element vu-problems-list
 * @summary A problems list: errors, warnings and notes grouped by file, with filters and a fix action.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/problems-list
 * @dependency vu-icon
 * @property {VuProblem[]} problems - Diagnostics; shown grouped by file, most serious first.
 * @property {boolean} fixable - Adds a "Fix with Assistant" button to each problem. Default: `false`.
 * @fires {CustomEvent<VuProblemDetail>} vu-open - Go to a problem's location.
 * @fires {CustomEvent<VuProblemDetail>} vu-fix - Ask the assistant to fix a problem.
 * @csspart base - The panel.
 * @csspart filters - Severity filter row.
 * @csspart group - One file.
 * @csspart problem - One problem row.
 */
@customElement("vu-problems-list")
@localized()
@withComponentPresets
export class VuProblemsList extends LitElement {
  static override styles = [panelRowStyles, problemsListStyles];
  static dependencies = { "vu-icon": VuIcon };

  /** Diagnostics. */
  @property({ attribute: false }) problems: VuProblem[] = [];
  /** Adds "Fix with Assistant". */
  @property({ type: Boolean }) fixable = false;

  @state() private _hidden = new Set<VuProblemSeverity>();
  @state() private _collapsed = new Set<string>();

  private _keys = new Map<VuProblem, string>();
  /** Problems the user asked to fix; one of them that leaves the list was fixed. */
  private _asked = new Set<string>();
  private _playLeaving: (() => void) | null = null;

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!changed.has("problems")) return;
    const before = new Set(this._keys.values());
    this._keys = problemKeys(this.problems);
    const now = new Set(this._keys.values());
    const gone = [...before].filter((key) => !now.has(key));
    const added = [...now].some((key) => !before.has(key));
    if (this.hasUpdated && gone.length && gone.length <= MAX_LEAVING && !added) {
      const files = new Set(
        this.problems.filter((p) => !this._hidden.has(p.severity)).map((p) => p.file),
      );
      this._playLeaving = captureLeaving(
        this.renderRoot,
        new Set(gone.filter((key) => this._asked.has(key))),
        (file) => files.has(file),
      );
    } else dropFixedCopies(this.renderRoot);
    for (const key of this._asked) if (!now.has(key)) this._asked.delete(key);
  }

  protected override updated(): void {
    this._playLeaving?.();
    this._playLeaving = null;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    dropFixedCopies(this.renderRoot);
  }

  private _emit(type: "vu-open" | "vu-fix", problem: VuProblem) {
    this.dispatchEvent(
      new CustomEvent<VuProblemDetail>(type, {
        detail: { problem },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _toggleSet<T>(set: Set<T>, value: T): Set<T> {
    const next = new Set(set);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    return next;
  }

  private _severityName(s: VuProblemSeverity, n: number): string {
    if (s === "error")
      return n === 1
        ? msg("1 error", { desc: "Problem count." })
        : msg(str`${n} errors`, { desc: "Problem count." });
    if (s === "warning")
      return n === 1
        ? msg("1 warning", { desc: "Problem count." })
        : msg(str`${n} warnings`, { desc: "Problem count." });
    return n === 1
      ? msg("1 note", { desc: "Problem count." })
      : msg(str`${n} notes`, { desc: "Problem count." });
  }

  override render() {
    const counts: Record<VuProblemSeverity, number> = { error: 0, warning: 0, info: 0 };
    for (const p of this.problems) counts[p.severity]++;
    const shown = this.problems
      .filter((p) => !this._hidden.has(p.severity))
      .sort((a, b) => ORDER[a.severity] - ORDER[b.severity] || a.line - b.line);
    const groups = new Map<string, VuProblem[]>();
    for (const p of shown) groups.set(p.file, [...(groups.get(p.file) ?? []), p]);
    return html`
      <div part="base">
        <div
          part="filters"
          role="group"
          aria-label=${msg("Show", { desc: "Problem filter group." })}
        >
          ${(["error", "warning", "info"] as VuProblemSeverity[]).map(
            (s) =>
              html`<button
                type="button"
                class="filter"
                data-severity=${s}
                aria-pressed=${this._hidden.has(s) ? "false" : "true"}
                @click=${() => (this._hidden = this._toggleSet(this._hidden, s))}
              >
                <vu-icon icon=${SEVERITY_ICON[s]} aria-hidden="true"></vu-icon
                >${this._severityName(s, counts[s])}
              </button>`,
          )}
        </div>
        ${
          groups.size
            ? html`<ul class="groups">
                ${[...groups].map(([file, items]) => {
                  const open = !this._collapsed.has(file);
                  const { base, dir } = splitPath(file);
                  return html`<li part="group" data-file=${file}>
                    <button
                      type="button"
                      class="row-btn group-head"
                      data-key=${file}
                      aria-expanded=${open ? "true" : "false"}
                      @click=${() => (this._collapsed = this._toggleSet(this._collapsed, file))}
                    >
                      <vu-icon
                        class="chevron ${open ? "open" : ""}"
                        icon=${ICONS.chevronRight}
                        aria-hidden="true"
                      ></vu-icon>
                      <span class="file ellipsis">${base}</span>
                      ${dir ? html`<span class="dir ellipsis muted">${dir}</span>` : nothing}
                      <span class="count">${items.length}</span>
                    </button>
                    ${
                      open
                        ? html`<ul class="rows">
                            ${items.map(
                              (p) =>
                                html`<li
                                  part="problem"
                                  data-severity=${p.severity}
                                  data-key=${this._keys.get(p) ?? nothing}
                                >
                                  <button
                                    type="button"
                                    class="row-btn"
                                    @click=${() => this._emit("vu-open", p)}
                                  >
                                    <vu-icon
                                      class="sev"
                                      icon=${SEVERITY_ICON[p.severity]}
                                      aria-hidden="true"
                                    ></vu-icon>
                                    <span class="visually-hidden"
                                      >${
                                        p.severity === "error"
                                          ? msg("Error", { desc: "Tool call error heading." })
                                          : p.severity === "warning"
                                            ? msg("Warning", { desc: "Problem severity." })
                                            : msg("Note", { desc: "Problem severity." })
                                      }:
                                    </span>
                                    <span class="message ellipsis">${p.message}</span>
                                    ${
                                      p.source || p.code
                                        ? html`<span class="source muted"
                                            >${[p.source, p.code].filter(Boolean).join(" ")}</span
                                          >`
                                        : nothing
                                    }
                                    <span class="where muted"
                                      >${msg(str`Ln ${p.line}`, { desc: "Line number." })}${
                                        p.column
                                          ? msg(str`, Col ${p.column}`, { desc: "Column number." })
                                          : ""
                                      }</span
                                    >
                                  </button>
                                  ${
                                    this.fixable
                                      ? html`<button
                                          type="button"
                                          class="icon-btn fix"
                                          aria-label=${msg(str`Fix with Assistant: ${p.message}`, { desc: "Fix a problem." })}
                                          title=${msg("Fix with Assistant", { desc: "Fix a problem." })}
                                          @click=${() => {
                                            this._asked.add(this._keys.get(p)!);
                                            this._emit("vu-fix", p);
                                          }}
                                        >
                                          <vu-icon
                                            icon=${ICONS.sparkles}
                                            aria-hidden="true"
                                          ></vu-icon>
                                        </button>`
                                      : nothing
                                  }
                                </li>`,
                            )}
                          </ul>`
                        : nothing
                    }
                  </li>`;
                })}
              </ul>`
            : html`<p class="empty muted">
                ${
                  this.problems.length
                    ? msg("No problems match the filters.", {
                        desc: "Problems empty after filtering.",
                      })
                    : msg("No problems found.", { desc: "Problems empty." })
                }
              </p>`
        }
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-problems-list": VuProblemsList;
  }
}
