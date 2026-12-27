import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { VuButton } from "../button/button.js";
import { VuTextShimmer } from "../text-shimmer/text-shimmer.js";
import { ICONS } from "../internals/icon.js";
import { msg } from "../internals/utils/localize.js";
import { isComposingKey } from "../internals/utils/composition.js";
import type { VuStepMark } from "../internals/ai/step-mark.js";
import { WorkMark } from "../internals/ai/work-mark.js";
import { formatElapsed } from "../internals/ai/elapsed.js";
import { describeShortcut } from "../internals/ai/shortcut.js";
import type {
  VuChatOpenChangeDetail,
  VuChatSize,
  VuChatToolDecisionDetail,
  VuChatApprovalScope,
  VuChatToolStatus,
} from "../internals/ai/chat-types.js";
import { chatToolStyles } from "./chat-tool.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { ignoreNestedOpenEvents } from "../internals/utils/nested-open-events.js";

export type {
  VuChatApprovalScope,
  VuChatOpenChangeDetail,
  VuChatSize,
  VuChatToolDecisionDetail,
  VuChatToolStatus,
} from "./chat-tool.types.js";

const STATUS_MARK: Record<VuChatToolStatus, VuStepMark> = {
  pending: "pending",
  running: "active",
  "requires-action": "requires-action",
  complete: "complete",
  error: "error",
  denied: "skipped",
};

/** Pretty-prints structured values; strings pass through (partial JSON while streaming). */
function formatValue(value: unknown): string {
  if (value === undefined || value === null || value === "") return "";
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

/**
 * @element vu-chat-tool
 * @summary A chat tool component showing a tool call's input, result, and approval.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/chat-tool
 * @dependency vu-icon
 * @dependency vu-button
 * @dependency vu-text-shimmer
 * @slot - Extra content in the panel (a custom result view).
 * @slot input - Custom input view (replaces the formatted `input`).
 * @slot output - Custom output view (replaces the formatted `output`).
 * @property {string} name - Tool name.
 * @property {string} description - Short note after the name (what the call does).
 * @property {VuChatToolStatus} status - Call state: `pending`, `running` (label shimmers), `requires-action` (approval buttons; the panel opens), `complete`, `error` (the panel opens). Default: `"pending"`.
 * @property {unknown} input - Arguments; objects are pretty-printed, strings shown as-is.
 * @property {unknown} output - Result; objects are pretty-printed, strings shown as-is.
 * @property {string} errorText - Error message for `status="error"`.
 * @property {boolean} open - Expanded state. Default: `false`.
 * @property {string} approveLabel - Approve button text. Default: localized "Allow".
 * @property {string} rejectLabel - Reject button text. Default: localized "Deny".
 * @property {number | null} startedAt - Start time (ms since epoch); a live elapsed time shows while running and stays when it ends. Default: `null`.
 * @property {number | null} endedAt - End time (ms since epoch) of a finished call; the elapsed time stops there. Without it, a call that was already finished when first shown has no time. Default: `null`.
 * @property {boolean} allowAlways - Adds "Always allow", which approves this and later calls of the same tool (`scope: "always"`). Default: `false`.
 * @property {VuChatSize} size - Density. Default: `"md"`.
 * @fires {CustomEvent<VuChatToolDecisionDetail>} vu-approve - The user allowed the call.
 * @fires {CustomEvent<VuChatToolDecisionDetail>} vu-reject - The user denied the call.
 * @fires {CustomEvent<VuChatOpenChangeDetail>} vu-open-change - Expanded state changed.
 * @csspart base - Outer card.
 * @csspart header - Disclosure button.
 * @csspart status - Status mark.
 * @csspart label - Status verb and tool name.
 * @csspart name - Tool name.
 * @csspart description - Short note.
 * @csspart chevron - Disclosure chevron.
 * @csspart panel - Expandable panel.
 * @csspart section - Input / output / error section.
 * @csspart code - Formatted value.
 * @csspart approval - Approval row.
 */
@customElement("vu-chat-tool")
@localized()
@withComponentPresets
export class VuChatTool extends LitElement {
  static override styles = chatToolStyles;
  static dependencies = {
    "vu-icon": VuIcon,
    "vu-button": VuButton,
    "vu-text-shimmer": VuTextShimmer,
  };

  /** Tool name. */
  @property({ type: String }) name = "";
  /** Short note after the name. */
  @property({ type: String }) description = "";
  /** Call state. */
  @property({ type: String, reflect: true }) status: VuChatToolStatus = "pending";
  /** Arguments. */
  @property({ attribute: false }) input: unknown = undefined;
  /** Result. */
  @property({ attribute: false }) output: unknown = undefined;
  /** Error message for `status="error"`. */
  @property({ type: String }) errorText = "";
  /** Expanded state. */
  @property({ type: Boolean, reflect: true }) open = false;
  /** Approve button text. */
  @property({ type: String }) approveLabel = "";
  /** Reject button text. */
  @property({ type: String }) rejectLabel = "";
  /** Adds "Always allow". */
  @property({ type: Boolean }) allowAlways = false;
  /** Start time for the elapsed time. */
  @property({ attribute: false }) startedAt: number | null = null;
  /** End time for the elapsed time of a finished call. */
  @property({ attribute: false }) endedAt: number | null = null;

  private readonly _mark = new WorkMark(this);
  @state() private _now = Date.now();
  /** When this element saw the call finish. */
  @state() private _seenEnd: number | null = null;
  /** The status changed after the first render, so it is announced. */
  @state() private _announce = false;
  private _tick: ReturnType<typeof setInterval> | undefined;
  /** Focus is on an approval button that this update removes. */
  private _approvalFocused = false;

  private _syncTimer() {
    const live = this.isConnected && this.status === "running" && this.startedAt != null;
    if (live && !this._tick) this._tick = setInterval(() => (this._now = Date.now()), 1000);
    else if (!live && this._tick) {
      clearInterval(this._tick);
      this._tick = undefined;
    }
  }

  constructor() {
    super();
    ignoreNestedOpenEvents(this);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this._syncTimer();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    if (this._tick) clearInterval(this._tick);
    this._tick = undefined;
  }

  /** Ctrl/Cmd+Enter allows and Escape denies while the call waits for a decision. */
  private _onKeyDown = (e: KeyboardEvent) => {
    if (this.status !== "requires-action" || isComposingKey(e)) return;
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      this._decide("vu-approve");
    } else if (e.key === "Escape") {
      e.preventDefault();
      this._decide("vu-reject");
    }
  };
  /** Density. */
  @property({ type: String, reflect: true }) size: VuChatSize = "md";

  @state() private _slotted = { input: false, output: false, body: false };

  protected override willUpdate(changed: PropertyValues<this>): void {
    const prev = changed.get("status") as VuChatToolStatus | undefined;
    this._approvalFocused =
      prev === "requires-action" &&
      this.status !== prev &&
      !!this.shadowRoot?.activeElement?.closest('[part="approval"]');
    if (prev !== undefined && prev !== this.status) this._announce = true;
    if (changed.has("status") || changed.has("startedAt")) {
      this._now = Date.now();
      if (this.status === "running") this._seenEnd = null;
      else if (prev === "running") this._seenEnd = Date.now();
      else if (changed.has("startedAt")) this._seenEnd = null; // another call
      this._syncTimer();
    }
    /* A call that needs a decision, or failed, shows its details without a click. */
    if (
      changed.has("status") &&
      prev !== this.status &&
      (this.status === "requires-action" || this.status === "error")
    ) {
      this.open = true;
    }
  }

  protected override updated(): void {
    if (!this._approvalFocused) return;
    this._approvalFocused = false;
    this.renderRoot.querySelector<HTMLElement>('[part="header"]')?.focus();
  }

  private _toggle() {
    this.open = !this.open;
    this.dispatchEvent(
      new CustomEvent<VuChatOpenChangeDetail>("vu-open-change", {
        detail: { open: this.open },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _decide(type: "vu-approve" | "vu-reject", scope: VuChatApprovalScope = "once") {
    this.dispatchEvent(
      new CustomEvent<VuChatToolDecisionDetail>(type, {
        detail: { name: this.name, scope },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _elapsed(): string {
    if (this.startedAt == null || this.status === "pending") return "";
    const end = this.status === "running" ? this._now : (this.endedAt ?? this._seenEnd);
    return end == null ? "" : formatElapsed(end - this.startedAt);
  }

  /** Text for the status region; an error message is announced by its own alert. */
  private _announcement(): string {
    if (!this._announce || this.status === "pending" || this.status === "running") return "";
    if (this.status === "error" && this.errorText) return "";
    return `${this._verb()} ${this.name}`;
  }

  private _verb(): string {
    switch (this.status) {
      case "running":
        return msg("Running", { desc: "Tool call label: running now." });
      case "requires-action":
        return msg("Wants to run", { desc: "Tool call label: waiting for approval." });
      case "complete":
        return msg("Ran", { desc: "Tool call label: finished." });
      case "error":
        return msg("Failed to run", { desc: "Tool call label: failed." });
      case "denied":
        return msg("Denied", { desc: "Tool call label: the user did not allow it." });
      default:
        return msg("Queued", { desc: "Tool call label: waiting to run." });
    }
  }

  private _onSlot(key: "input" | "output" | "body") {
    return (e: Event) => {
      const has = (e.target as HTMLSlotElement)
        .assignedNodes({ flatten: true })
        .some((n) => n.nodeType === Node.ELEMENT_NODE || !!n.textContent?.trim());
      this._slotted = { ...this._slotted, [key]: has };
    };
  }

  private _section(
    key: "input" | "output",
    title: string,
    value: unknown,
  ): ReturnType<typeof html> {
    const text = formatValue(value);
    const visible = this._slotted[key] || !!text;
    return html`<section part="section" ?hidden=${!visible} aria-label=${title}>
      <span class="section-title">${title}</span>
      <slot name=${key} @slotchange=${this._onSlot(key)}
        >${text ? html`<pre part="code" tabindex="0">${text}</pre>` : nothing}</slot
      >
    </section>`;
  }

  override render() {
    const label = html`<span part="label"
      >${
        this.status === "running"
          ? html`<vu-text-shimmer>${this._verb()}</vu-text-shimmer>`
          : html`<span class="verb">${this._verb()}</span>`
      } <code part="name">${this.name}</code></span
    >`;
    const waiting = this.status === "requires-action";
    /* An approval with nothing to show keeps its panel closed instead of opening an empty box. */
    const hasDetails =
      this.input !== undefined ||
      this.output !== undefined ||
      (this.status === "error" && !!this.errorText) ||
      this._slotted.body ||
      this._slotted.input ||
      this._slotted.output;
    return html`
      <div part="base" @keydown=${this._onKeyDown}>
        <button
          type="button"
          part="header"
          aria-expanded=${this.open ? "true" : "false"}
          aria-controls="panel"
          @click=${this._toggle}
        >
          <span part="status" class="run-mark">${this._mark.render(STATUS_MARK[this.status])}</span>
          ${label}
          ${this.description ? html`<span part="description">${this.description}</span>` : nothing}
          ${this._elapsed() ? html`<span part="elapsed">${this._elapsed()}</span>` : nothing}
          <vu-icon part="chevron" icon=${ICONS.chevronRight} aria-hidden="true"></vu-icon>
        </button>
        <div class="fold" ?data-visible=${this.open && hasDetails}>
          <div>
            <div id="panel" part="panel">
              ${this._section("input", msg("Input", { desc: "Tool call arguments heading." }), this.input)}
              ${this._section("output", msg("Output", { desc: "Tool call result heading." }), this.output)}
              ${
                this.status === "error" && this.errorText
                  ? html`<section part="section" class="error" role="alert">
                      <span class="section-title"
                        >${msg("Error", { desc: "Tool call error heading." })}</span
                      >
                      <pre part="code">${this.errorText}</pre>
                    </section>`
                  : nothing
              }
              <div class="extra" ?hidden=${!this._slotted.body}>
                <slot @slotchange=${this._onSlot("body")}></slot>
              </div>
            </div>
          </div>
        </div>
        ${
          waiting
            ? html`<div part="approval">
                <vu-button
                  size="sm"
                  variant="soft"
                  title=${`${this.rejectLabel || msg("Deny", { desc: "Reject a tool call." })} (Esc)`}
                  aria-keyshortcuts="Escape"
                  @click=${() => this._decide("vu-reject")}
                  >${this.rejectLabel || msg("Deny", { desc: "Reject a tool call." })}</vu-button
                >
                ${
                  this.allowAlways
                    ? html`<vu-button
                        size="sm"
                        variant="soft"
                        @click=${() => this._decide("vu-approve", "always")}
                        >${msg("Always Allow", { desc: "Approve this tool from now on." })}</vu-button
                      >`
                    : nothing
                }
                <vu-button
                  size="sm"
                  color="primary"
                  title=${`${this.approveLabel || msg("Allow", { desc: "Approve a tool call." })} (${describeShortcut("mod+enter")})`}
                  aria-keyshortcuts="Control+Enter Meta+Enter"
                  @click=${() => this._decide("vu-approve")}
                  >${this.approveLabel || msg("Allow", { desc: "Approve a tool call." })}</vu-button
                >
              </div>`
            : nothing
        }
        <span class="visually-hidden" role="status">${this._announcement()}</span>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-chat-tool": VuChatTool;
  }
}
