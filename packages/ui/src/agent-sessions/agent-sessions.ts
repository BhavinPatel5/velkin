import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import { VuIcon } from "../icon/icon.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import { formatElapsed } from "../internals/ai/elapsed.js";
import { SESSION_MARK, isSessionActive } from "../internals/ai/session-mark.js";
import { stepStatusText } from "../internals/ai/step-mark.js";
import { renderWorkMark, workMarkStyles } from "../internals/ai/work-mark.js";
import { panelRowStyles } from "../internals/ai/file-kind.js";
import type { VuAgentSession, VuAgentSessionDetail } from "./agent-sessions.types.js";
import { captureSessionRows } from "./internals/session-rows-motion.js";
import { agentSessionsStyles } from "./agent-sessions.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuAgentSession,
  VuAgentSessionDetail,
  VuSessionState,
} from "./agent-sessions.types.js";

/**
 * @element vu-agent-sessions
 * @summary A list of agent sessions with live status, elapsed time and line counts, to switch between or stop them.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/agent-sessions
 * @dependency vu-icon
 * @property {VuAgentSession[]} sessions - Sessions, newest first.
 * @property {string} value - Open session id (marked current). Default: `""`.
 * @property {string} label - Accessible name. Default: localized "Agent sessions".
 * @fires {CustomEvent<VuAgentSessionDetail>} vu-select - Open a session.
 * @fires {CustomEvent<VuAgentSessionDetail>} vu-stop - Stop a running session.
 * @csspart base - The list.
 * @csspart session - One session row.
 */
@customElement("vu-agent-sessions")
@localized()
@withComponentPresets
export class VuAgentSessions extends LitElement {
  static override styles = [workMarkStyles, panelRowStyles, agentSessionsStyles];
  static dependencies = { "vu-icon": VuIcon };

  /** Sessions. */
  @property({ attribute: false }) sessions: VuAgentSession[] = [];
  /** Open session id. */
  @property({ type: String }) value = "";
  /** Accessible name. */
  @property({ type: String }) label = "";

  @state() private _now = Date.now();
  private _timer: ReturnType<typeof setInterval> | undefined;

  private _sync() {
    const tick =
      this.isConnected &&
      this.sessions.some((s) => isSessionActive(s.status) && s.startedAt != null);
    if (tick && !this._timer) this._timer = setInterval(() => (this._now = Date.now()), 1000);
    else if (!tick && this._timer) {
      clearInterval(this._timer);
      this._timer = undefined;
    }
  }

  /** The focused element before an update, and the place of its session in the list. */
  private _focused: { el: Element; index: number } | null = null;

  /** Moves the rows from where they were; set for the running update only. */
  private _playRows: (() => void) | null = null;

  protected override willUpdate(changed: PropertyValues): void {
    this._focused = null;
    this._playRows = null;
    if (!changed.has("sessions")) return;
    this._sync();
    if (this.hasUpdated) {
      this._playRows = captureSessionRows(this, changed.get("sessions") ?? [], this.sessions);
    }
    const el = this.shadowRoot?.activeElement;
    const row = el?.closest('[part="session"]');
    if (!el || !row) return;
    const id = (row as HTMLElement).dataset.id;
    const index = this.sessions.findIndex((s) => s.id === id);
    const rows = [...this.shadowRoot!.querySelectorAll('[part="session"]')];
    this._focused = { el, index: index < 0 ? rows.indexOf(row) : index };
  }

  protected override updated(): void {
    this._playRows?.();
    this._playRows = null;
    const focused = this._focused;
    this._focused = null;
    if (!focused || focused.el.isConnected) return;
    /* Stop went away with the run, or the whole session did: focus the row in that place. */
    const rows = this.renderRoot.querySelectorAll<HTMLElement>(".row-btn");
    rows[Math.min(focused.index, rows.length - 1)]?.focus();
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this._sync();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._timer) clearInterval(this._timer);
    this._timer = undefined;
  }

  private _emit(type: "vu-select" | "vu-stop", id: string) {
    this.dispatchEvent(
      new CustomEvent<VuAgentSessionDetail>(type, {
        detail: { id },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _row(s: VuAgentSession) {
    const mark = SESSION_MARK[s.status];
    const active = isSessionActive(s.status);
    const end = active ? this._now : s.endedAt;
    const elapsed = s.startedAt != null && end != null ? formatElapsed(end - s.startedAt) : "";
    const lines = s.added != null || s.removed != null;
    return html`<li
      part="session"
      class=${s.id === this.value ? "current" : ""}
      data-id=${s.id}
      data-status=${s.status}
    >
      <button
        type="button"
        class="row-btn"
        aria-current=${s.id === this.value ? "true" : "false"}
        @click=${() => this._emit("vu-select", s.id)}
      >
        <span class="run-mark">${renderWorkMark(mark)}</span>
        <span class="visually-hidden">${stepStatusText(mark)}: </span>
        <span class="body">
          <span class="title ellipsis">${s.title}</span>
          <span class="meta muted">
            ${s.detail ? html`<span class="ellipsis">${s.detail}</span>` : nothing}
            ${
              lines
                ? html`<span class="lines"
                    ><span class="add">+${s.added ?? 0}</span>
                    <span class="del">−${s.removed ?? 0}</span></span
                  >`
                : nothing
            }
          </span>
        </span>
        ${elapsed ? html`<span class="elapsed muted">${elapsed}</span>` : nothing}
      </button>
      ${
        active
          ? html`<button
              type="button"
              class="icon-btn stop"
              aria-label=${msg(str`Stop ${s.title}`, { desc: "Stop an agent session." })}
              title=${msg("Stop", { desc: "Stop an agent session." })}
              @click=${() => this._emit("vu-stop", s.id)}
            >
              <vu-icon icon=${ICONS.stop} aria-hidden="true"></vu-icon>
            </button>`
          : nothing
      }
    </li>`;
  }

  override render() {
    const name = this.label || msg("Agent sessions", { desc: "Agent sessions list name." });
    if (!this.sessions.length) {
      return html`<p class="empty muted">
        ${msg("No sessions yet.", { desc: "Empty agent sessions list." })}
      </p>`;
    }
    return html`<ul part="base" aria-label=${name}>
      ${repeat(
        this.sessions,
        (s) => s.id,
        (s) => this._row(s),
      )}
    </ul>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-agent-sessions": VuAgentSessions;
  }
}
