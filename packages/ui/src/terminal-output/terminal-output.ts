import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, query, state } from "lit/decorators.js";
import { VuButton } from "../button/button.js";
import { VuIcon } from "../icon/icon.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import {
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../internals/utils/motion.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import { renderAnsi } from "../internals/ai/ansi.js";
import { renderStepMark, type VuStepMark } from "../internals/ai/step-mark.js";
import { renderTokens, tokenizeCode } from "../internals/ai/code-highlight.js";
import type { VuChatSize } from "../internals/ai/chat-types.js";
import type { VuTerminalCommandDetail, VuTerminalStatus } from "./terminal-output.types.js";
import { terminalOutputStyles } from "./terminal-output.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuChatSize,
  VuTerminalCommandDetail,
  VuTerminalStatus,
} from "./terminal-output.types.js";

const STATUS_MARK: Record<VuTerminalStatus, VuStepMark> = {
  pending: "pending",
  running: "active",
  "requires-action": "requires-action",
  complete: "complete",
  error: "error",
};

/**
 * @element vu-terminal-output
 * @summary A terminal output component for a command an agent runs, with its output and exit status.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/terminal-output
 * @dependency vu-button
 * @dependency vu-icon
 * @property {string} command - The command line.
 * @property {string} output - Output so far (stdout and stderr); basic colour escape codes are rendered.
 * @property {VuTerminalStatus} status - `pending`, `running` (Stop; follows new output), `requires-action` (Run / Skip; opens), `complete`, `error`. Default: `"pending"`.
 * @property {number | null} exitCode - Exit code once finished. Default: `null`.
 * @property {string} cwd - Working directory shown before the command.
 * @property {string} duration - Run time shown in the header, e.g. "4.2s".
 * @property {boolean} open - Output expanded. Default: `true`.
 * @property {VuChatSize} size - Density. Default: `"md"`.
 * @property {boolean} allowAlways - Adds "Always allow", which runs this and later commands like it (`scope: "always"`). Default: `false`.
 * @fires {CustomEvent<VuTerminalCommandDetail>} vu-approve - Run the command.
 * @fires {CustomEvent<VuTerminalCommandDetail>} vu-reject - Skip the command.
 * @fires {CustomEvent<VuTerminalCommandDetail>} vu-stop - Stop the running command.
 * @csspart base - Outer card.
 * @csspart header - Disclosure button.
 * @csspart status - Status mark.
 * @csspart command - Command line.
 * @csspart exit - Exit code badge.
 * @csspart output - Scrollable output.
 * @csspart approval - Run / Skip row.
 * @csspart live - Polite announcement region.
 */
@customElement("vu-terminal-output")
@localized()
@withComponentPresets
export class VuTerminalOutput extends LitElement {
  static override styles = terminalOutputStyles;
  static dependencies = { "vu-button": VuButton, "vu-icon": VuIcon };

  /** The command line. */
  @property({ type: String }) command = "";
  /** Output so far. */
  @property({ type: String }) output = "";
  /** Command state. */
  @property({ type: String, reflect: true }) status: VuTerminalStatus = "pending";
  /** Exit code once finished. */
  @property({ attribute: false }) exitCode: number | null = null;
  /** Working directory shown before the command. */
  @property({ type: String }) cwd = "";
  /** Run time shown in the header. */
  @property({ type: String }) duration = "";
  /** Output expanded. */
  @property({ type: Boolean, reflect: true, converter: defaultTruePresenceConverter }) open = true;
  /** Density. */
  @property({ type: String, reflect: true }) size: VuChatSize = "md";
  /** Adds "Always allow". */
  @property({ type: Boolean }) allowAlways = false;

  @state() private _announcement = "";
  @query('[part="output"]') private _outputEl?: HTMLElement;
  /** True while the reader is at (or near) the end of the output, so new lines keep it there. */
  private _follow = true;

  /** The mark in the header; a tick or cross that takes its place draws. */
  private _mark: VuStepMark | undefined;

  protected override willUpdate(changed: PropertyValues<this>): void {
    const prev = changed.get("status") as VuTerminalStatus | undefined;
    if (prev !== undefined && prev !== this.status) {
      if (this.status === "requires-action") this.open = true;
      if (this.status === "complete" || this.status === "error") {
        this._announcement =
          this.exitCode !== null
            ? msg(str`Command finished with exit code ${this.exitCode}`, {
                desc: "Announced when a terminal command ends.",
              })
            : msg("Command finished", { desc: "Announced when a terminal command ends." });
      } else {
        /* Emptied so the same result is announced again after the next run. */
        this._announcement = "";
      }
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has("output") && this._follow && this._outputEl) {
      this._outputEl.scrollTop = this._outputEl.scrollHeight;
    }
    if (changed.has("status") || changed.has("exitCode")) this._settleMark();
  }

  private _settleMark(): void {
    const el = this.renderRoot.querySelector<HTMLElement>('[part="status"] .mark');
    const before = this._mark;
    this._mark = el?.dataset["mark"] as VuStepMark;
    if (before === undefined || before === this._mark || prefersReducedMotion()) return;
    const line = el?.querySelector<SVGElement>(".mark-glyph path");
    if (typeof line?.animate !== "function") return;
    line.animate(
      [
        { strokeDasharray: "1", strokeDashoffset: "1" },
        { strokeDasharray: "1", strokeDashoffset: "0" },
      ],
      {
        duration: readMotionDurationMs(this, "slow"),
        easing: readMotionEasing(this, "interactive"),
      },
    );
  }

  private _onScroll = () => {
    const el = this._outputEl;
    if (!el) return;
    this._follow = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
  };

  /** Ctrl/Cmd+Enter runs and Escape skips while the command waits for a decision. */
  private _onKeyDown = (e: KeyboardEvent) => {
    if (this.status !== "requires-action") return;
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      this._emit("vu-approve");
    } else if (e.key === "Escape") {
      e.preventDefault();
      this._emit("vu-reject");
    }
  };

  private _emit(type: "vu-approve" | "vu-reject" | "vu-stop", always = false) {
    this.dispatchEvent(
      new CustomEvent<VuTerminalCommandDetail>(type, {
        detail: always ? { command: this.command, scope: "always" } : { command: this.command },
        bubbles: true,
        composed: true,
      }),
    );
  }

  override render() {
    const failed = this.status === "error" || (this.exitCode !== null && this.exitCode !== 0);
    const mark: VuStepMark =
      this.status === "complete" && failed ? "error" : STATUS_MARK[this.status];
    const commandTokens = tokenizeCode(this.command, "bash")[0] ?? [];
    const hasOutput = !!this.output;
    return html`
      <div part="base" @keydown=${this._onKeyDown}>
        <button
          type="button"
          part="header"
          aria-expanded=${this.open ? "true" : "false"}
          aria-controls="output"
          @click=${() => (this.open = !this.open)}
        >
          <span part="status" class="run-mark">${renderStepMark(mark)}</span>
          <span part="command" class="code"
            >${this.cwd ? html`<span class="cwd">${this.cwd}</span>` : nothing}<span
              class="prompt"
              aria-hidden="true"
              >$</span
            >${renderTokens(commandTokens)}</span
          >
          ${
            this.exitCode !== null
              ? html`<span part="exit" class=${failed ? "exit failed" : "exit"}
                  >${msg(str`exit ${this.exitCode}`, { desc: "Terminal exit code badge." })}</span
                >`
              : nothing
          }
          ${this.duration ? html`<span class="duration">${this.duration}</span>` : nothing}
          <vu-icon class="chevron" icon=${ICONS.chevronRight} aria-hidden="true"></vu-icon>
        </button>
        ${
          this.status === "running"
            ? html`<vu-button
                class="stop"
                size="sm"
                variant="ghost"
                iconOnly
                label=${msg("Stop Command", { desc: "Stop a running terminal command." })}
                title=${msg("Stop Command", { desc: "Stop a running terminal command." })}
                @click=${() => this._emit("vu-stop")}
                ><vu-icon icon=${ICONS.stop}></vu-icon
              ></vu-button>`
            : nothing
        }
        <pre
          id="output"
          part="output"
          class="code"
          tabindex="0"
          aria-label=${msg("Command output", { desc: "Terminal output region name." })}
          ?hidden=${!this.open || !hasOutput}
          @scroll=${this._onScroll}
        >
${renderAnsi(this.output)}</pre>
        ${
          this.status === "requires-action"
            ? html`<div part="approval">
                <span class="approval-text"
                  >${msg("Run this command?", { desc: "Asks the user to allow a terminal command." })}</span
                >
                <vu-button size="sm" variant="soft" @click=${() => this._emit("vu-reject")}
                  >${msg("Skip", { desc: "Tutorial skip tour button label." })}</vu-button
                >
                ${
                  this.allowAlways
                    ? html`<vu-button
                        size="sm"
                        variant="soft"
                        @click=${() => this._emit("vu-approve", true)}
                        >${msg("Always Allow", { desc: "Approve this tool from now on." })}</vu-button
                      >`
                    : nothing
                }
                <vu-button size="sm" color="primary" @click=${() => this._emit("vu-approve")}
                  >${msg("Run", { desc: "Command palette hint." })}</vu-button
                >
              </div>`
            : nothing
        }
        <span part="live" class="visually-hidden" role="status" aria-live="polite"
          >${this._announcement || nothing}</span
        >
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-terminal-output": VuTerminalOutput;
  }
}
