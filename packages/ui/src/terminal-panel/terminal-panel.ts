import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { live } from "lit/directives/live.js";
import { VuIcon } from "../icon/icon.js";
import { VuButton } from "../button/button.js";
import { VuDropdown } from "../dropdown/dropdown.js";
import { VuDropdownItem } from "../dropdown-item/dropdown-item.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import { ansiStyles, renderAnsi } from "../internals/ai/ansi.js";
import { MovingMark } from "../internals/utils/moving-mark.js";
import { isComposingKey } from "../internals/utils/composition.js";
import type {
  VuTerminalInputDetail,
  VuTerminalNewDetail,
  VuTerminalProfile,
  VuTerminalSession,
  VuTerminalSessionDetail,
} from "./terminal-panel.types.js";
import { terminalPanelStyles } from "./terminal-panel.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuTerminalInputDetail,
  VuTerminalNewDetail,
  VuTerminalProfile,
  VuTerminalSession,
  VuTerminalSessionDetail,
} from "./terminal-panel.types.js";

/** The panel's own `vu-close` closes a session, so the profile menu's events must not reach the host. */
const stopMenuEvent = (e: Event) => e.stopPropagation();

/**
 * @element vu-terminal-panel
 * @summary A terminal panel with sessions: tabs, new session by profile, split, restart, a command line with history, and Ctrl+C.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/terminal-panel
 * @dependency vu-icon
 * @dependency vu-button
 * @dependency vu-dropdown
 * @dependency vu-dropdown-item
 * @property {VuTerminalSession[]} sessions - Sessions; the host appends output as the process writes.
 * @property {string} value - Active session. Default: the first.
 * @property {string} split - Session shown beside the active one; `""` for a single pane. Default: `""`.
 * @property {VuTerminalProfile[]} profiles - Shells offered by "+". Without profiles, "+" opens a default session.
 * @fires {CustomEvent<VuTerminalSessionDetail>} vu-select - A session tab was chosen.
 * @fires {CustomEvent<VuTerminalNewDetail>} vu-new - Open a session with this profile (`""` for the default).
 * @fires {CustomEvent<VuTerminalSessionDetail>} vu-close - Close a session.
 * @fires {CustomEvent<VuTerminalSessionDetail>} vu-restart - Restart a session.
 * @fires {CustomEvent<VuTerminalSessionDetail>} vu-split - Split with this session (`id` empty to unsplit).
 * @fires {CustomEvent<VuTerminalInputDetail>} vu-input - Run a command line in a session.
 * @fires {CustomEvent<VuTerminalSessionDetail>} vu-interrupt - Ctrl+C in a session.
 * @csspart base - The panel.
 * @csspart tabs - Session tabs.
 * @csspart pane - One session pane.
 * @csspart output - Output text.
 * @csspart input - Command line.
 */
@customElement("vu-terminal-panel")
@localized()
@withComponentPresets
export class VuTerminalPanel extends LitElement {
  static override styles = [ansiStyles, terminalPanelStyles];
  static dependencies = {
    "vu-icon": VuIcon,
    "vu-button": VuButton,
    "vu-dropdown": VuDropdown,
    "vu-dropdown-item": VuDropdownItem,
  };

  /** Sessions. */
  @property({ attribute: false }) sessions: VuTerminalSession[] = [];
  /** Active session. */
  @property({ type: String }) value = "";
  /** Session beside the active one. */
  @property({ type: String }) split = "";
  /** Shell profiles. */
  @property({ attribute: false }) profiles: VuTerminalProfile[] = [];

  @state() private _drafts: Record<string, string> = {};
  private _history = new Map<string, string[]>();
  private _historyAt = new Map<string, number>();
  /** Text typed but not sent when history was opened; ArrowDown past the end brings it back. */
  private _unsent = new Map<string, string>();
  private _follow = new Map<string, boolean>();
  /** Where the user scrolled to in each session. */
  private _scrollTop = new Map<string, number>();
  /** Session ids of the panes as last rendered. */
  private _shown: string[] = [];

  private readonly _mark = new MovingMark(this, {
    track: '[part="tabs"]',
    marked: '.selected [role="tab"]',
    className: "mark",
  });

  private get _active(): VuTerminalSession | undefined {
    return this.sessions.find((s) => s.id === this.value) ?? this.sessions[0];
  }

  private _emit<T>(type: string, detail: T) {
    this.dispatchEvent(new CustomEvent<T>(type, { detail, bubbles: true, composed: true }));
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has("sessions") || changed.has("value") || changed.has("split")) {
      const panes = [...this.renderRoot.querySelectorAll<HTMLElement>('[part="output"]')];
      panes.forEach((pre, i) => {
        const id = pre.dataset.id!;
        if (this._follow.get(id) !== false) pre.scrollTop = pre.scrollHeight;
        /* The element is reused for another session, which has its own place. */
        else if (this._shown[i] !== id) pre.scrollTop = this._scrollTop.get(id) ?? 0;
      });
      this._shown = panes.map((pre) => pre.dataset.id!);
      this._mark.settle();
    }
  }

  private _select(id: string, press?: MouseEvent) {
    if (id === this._active?.id) return;
    if (press) this._mark.capture(press);
    this.value = id;
    this._emit<VuTerminalSessionDetail>("vu-select", { id });
  }

  private _onTabKey(e: KeyboardEvent) {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(e.key)) return;
    e.preventDefault();
    const n = this.sessions.length;
    const i = this.sessions.findIndex((s) => s.id === this._active?.id);
    const rtl = getComputedStyle(this).direction === "rtl";
    const fwd = (e.key === "ArrowRight") !== rtl;
    const next = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : (i + (fwd ? 1 : -1) + n) % n;
    this._select(this.sessions[next]!.id);
    void this.updateComplete.then(() =>
      this.renderRoot.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus(),
    );
  }

  private _onInputKey(e: KeyboardEvent, s: VuTerminalSession) {
    if (isComposingKey(e)) return;
    const input = e.target as HTMLInputElement;
    const history = this._history.get(s.id) ?? [];
    if (e.key === "Enter") {
      e.preventDefault();
      const text = input.value;
      if (text.trim()) this._history.set(s.id, [...history, text]);
      this._historyAt.delete(s.id);
      this._unsent.delete(s.id);
      this._drafts = { ...this._drafts, [s.id]: "" };
      this._follow.set(s.id, true);
      this._emit<VuTerminalInputDetail>("vu-input", { id: s.id, text });
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      if (!history.length) return;
      e.preventDefault();
      const at = this._historyAt.get(s.id) ?? history.length;
      const next = Math.max(0, Math.min(history.length, at + (e.key === "ArrowUp" ? -1 : 1)));
      if (next === at) return;
      if (at === history.length) this._unsent.set(s.id, input.value);
      this._historyAt.set(s.id, next);
      this._drafts = {
        ...this._drafts,
        [s.id]: history[next] ?? this._unsent.get(s.id) ?? "",
      };
    } else if (
      e.key.toLowerCase() === "c" &&
      e.ctrlKey &&
      input.selectionStart === input.selectionEnd
    ) {
      /* Ctrl+C interrupts, unless text is selected (then it copies). */
      e.preventDefault();
      this._emit<VuTerminalSessionDetail>("vu-interrupt", { id: s.id });
    }
  }

  private _pane(s: VuTerminalSession) {
    const exited = s.status === "exited";
    const agent = s.kind === "agent";
    return html`<section part="pane" aria-label=${s.title}>
      <pre
        part="output"
        data-id=${s.id}
        tabindex="0"
        aria-label=${msg(str`Output of ${s.title}`, { desc: "Terminal output region." })}
        @scroll=${(e: Event) => {
          const el = e.target as HTMLElement;
          this._follow.set(s.id, el.scrollHeight - el.scrollTop - el.clientHeight < 24);
          this._scrollTop.set(s.id, el.scrollTop);
        }}
      >
${renderAnsi(s.output)}</pre>
      ${
        exited
          ? html`<div class="exited">
              <span
                >${msg(str`Process exited with code ${s.exitCode ?? 0}`, { desc: "Terminal session ended." })}</span
              >
              <vu-button
                size="sm"
                variant="soft"
                @click=${() => this._emit<VuTerminalSessionDetail>("vu-restart", { id: s.id })}
                >${msg("Restart", { desc: "Restart a terminal session." })}</vu-button
              >
            </div>`
          : agent
            ? html`<div class="agent-note">
                ${msg("The agent is using this terminal.", { desc: "Terminal driven by an agent." })}
              </div>`
            : html`<label class="prompt">
                <span class="cwd" aria-hidden="true">${s.cwd ? `${s.cwd} ` : ""}$</span>
                <input
                  part="input"
                  type="text"
                  spellcheck="false"
                  autocomplete="off"
                  aria-label=${msg(str`Command for ${s.title}`, { desc: "Terminal command line." })}
                  .value=${live(this._drafts[s.id] ?? "")}
                  @input=${(e: Event) => (this._drafts = { ...this._drafts, [s.id]: (e.target as HTMLInputElement).value })}
                  @keydown=${(e: KeyboardEvent) => this._onInputKey(e, s)}
                />
              </label>`
      }
    </section>`;
  }

  private _tool(icon: string, name: string, onClick: () => void, pressed?: boolean) {
    return html`<button
      type="button"
      class="tool"
      aria-label=${name}
      title=${name}
      aria-pressed=${pressed === undefined ? nothing : pressed ? "true" : "false"}
      @click=${onClick}
    >
      <vu-icon icon=${icon} aria-hidden="true"></vu-icon>
    </button>`;
  }

  override render() {
    const active = this._active;
    const second =
      this.split && this.split !== active?.id
        ? this.sessions.find((s) => s.id === this.split)
        : undefined;
    const newLabel = msg("New Terminal", { desc: "Open a terminal session." });
    return html`
      <div part="base">
        <div class="bar">
          <div
            part="tabs"
            role="tablist"
            aria-label=${msg("Terminals", { desc: "Terminal sessions." })}
            @keydown=${this._onTabKey}
          >
            ${this.sessions.map((s) => {
              const selected = s.id === active?.id;
              return html`<div class="tab-wrap ${selected ? "selected" : ""}">
                <button
                  type="button"
                  role="tab"
                  aria-selected=${selected ? "true" : "false"}
                  tabindex=${selected ? 0 : -1}
                  @click=${(e: MouseEvent) => this._select(s.id, e)}
                >
                  <vu-icon
                    icon=${s.kind === "agent" ? ICONS.sparkles : ICONS.terminal}
                    aria-hidden="true"
                  ></vu-icon>
                  <span class="title">${s.title}</span>
                  ${s.status === "exited" ? html`<span class="exit" aria-hidden="true">${s.exitCode ?? 0}</span>` : nothing}
                </button>
              </div>`;
            })}
          </div>
          <span class="grow"></span>
          ${
            this.profiles.length
              ? html`<vu-dropdown
                  size="sm"
                  align="end"
                  @vu-open=${stopMenuEvent}
                  @vu-close=${stopMenuEvent}
                  @vu-open-change=${stopMenuEvent}
                  @vu-select=${(e: CustomEvent<{ value: string }>) => {
                    e.stopPropagation();
                    this._emit<VuTerminalNewDetail>("vu-new", { profile: e.detail.value });
                  }}
                >
                  <button
                    slot="trigger"
                    type="button"
                    class="tool"
                    aria-label=${newLabel}
                    title=${newLabel}
                  >
                    <vu-icon icon=${ICONS.increment} aria-hidden="true"></vu-icon>
                  </button>
                  ${this.profiles.map((p) => html`<vu-dropdown-item value=${p.value} label=${p.label}></vu-dropdown-item>`)}
                </vu-dropdown>`
              : this._tool(ICONS.increment, newLabel, () =>
                  this._emit<VuTerminalNewDetail>("vu-new", { profile: "" }),
                )
          }
          ${
            active && this.sessions.length > 1
              ? this._tool(
                  ICONS.filterColumn,
                  msg("Split Terminal", { desc: "Show two terminal sessions side by side." }),
                  () => {
                    const other = this.sessions.find((s) => s.id !== active.id);
                    const id = second ? "" : (other?.id ?? "");
                    this.split = id;
                    this._emit<VuTerminalSessionDetail>("vu-split", { id });
                  },
                  !!second,
                )
              : nothing
          }
          ${
            active
              ? html`${this._tool(
                  ICONS.reset,
                  msg("Restart", { desc: "Restart a terminal session." }),
                  () => this._emit<VuTerminalSessionDetail>("vu-restart", { id: active.id }),
                )}${this._tool(
                  ICONS.trash,
                  msg(str`Close ${active.title}`, { desc: "Close a document tab." }),
                  () => this._emit<VuTerminalSessionDetail>("vu-close", { id: active.id }),
                )}`
              : nothing
          }
        </div>
        ${
          active
            ? html`<div class="panes ${second ? "split" : ""}" role="tabpanel">
                ${this._pane(active)}${second ? this._pane(second) : nothing}
              </div>`
            : html`<p class="empty">
                ${msg("No terminals open.", { desc: "Terminal panel is empty." })}
              </p>`
        }
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-terminal-panel": VuTerminalPanel;
  }
}
