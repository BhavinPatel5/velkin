import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { VuTextShimmer } from "../text-shimmer/text-shimmer.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import type { VuChatOpenChangeDetail, VuChatSize } from "../internals/ai/chat-types.js";
import type { VuRunStatus } from "../internals/ai/step-mark.js";
import { chatReasoningStyles } from "./chat-reasoning.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { ignoreNestedOpenEvents } from "../internals/utils/nested-open-events.js";

export type { VuChatOpenChangeDetail, VuChatSize, VuRunStatus } from "./chat-reasoning.types.js";

/**
 * @element vu-chat-reasoning
 * @summary A chat reasoning component with collapsible thinking panels.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/chat-reasoning
 * @dependency vu-icon
 * @dependency vu-text-shimmer
 * @slot - Reasoning body (text or a `vu-chat-thought-chain`) when `content` is empty.
 * @property {VuRunStatus} status - Run state: `streaming` shimmers the label and opens the panel on first content; `complete` collapses it after `collapseDelay`; `stopped` / `error` keep it as it is. Default: `"complete"`.
 * @property {boolean} open - Expanded state. Default: `false`.
 * @property {number} duration - Thinking time in seconds, shown in the label. Default: `0`.
 * @property {boolean} autoToggle - Opens while streaming and collapses when complete, unless the user toggled it or focus is inside. Default: `true`.
 * @property {number} collapseDelay - Milliseconds after completing before the auto collapse. Default: `1000`.
 * @property {string} heading - Label override (replaces the status wording).
 * @property {string} content - Reasoning text when the default slot is empty.
 * @property {VuChatSize} size - Density. Default: `"md"`.
 * @fires {CustomEvent<VuChatOpenChangeDetail>} vu-open-change - Expanded state changed.
 * @csspart base - Outer wrapper.
 * @csspart trigger - Disclosure button.
 * @csspart label - Status label.
 * @csspart chevron - Disclosure chevron.
 * @csspart panel - Expandable panel.
 * @csspart body - Body region.
 */
@customElement("vu-chat-reasoning")
@localized()
@withComponentPresets
export class VuChatReasoning extends LitElement {
  static override styles = chatReasoningStyles;
  static dependencies = { "vu-icon": VuIcon, "vu-text-shimmer": VuTextShimmer };

  /** Run state. */
  @property({ type: String, reflect: true }) status: VuRunStatus = "complete";
  /** Expanded state. */
  @property({ type: Boolean, reflect: true }) open = false;
  /** Thinking time in seconds, shown in the label. */
  @property({ type: Number }) duration = 0;
  /** Opens while streaming and collapses when complete. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter }) autoToggle = true;
  /** Milliseconds after completing before the auto collapse. */
  @property({ type: Number }) collapseDelay = 1000;
  /** Label override (replaces the status wording). */
  @property({ type: String }) heading = "";
  /** Reasoning text when the default slot is empty. */
  @property({ type: String }) content = "";
  /** Density. */
  @property({ type: String, reflect: true }) size: VuChatSize = "md";

  /** The user toggled the panel: automatic open / collapse stops for this run. */
  @state() private _userToggled = false;
  private _collapseTimer = 0;

  /** Slotted text filled in place fires no `slotchange`. */
  private _textObserver: MutationObserver | null = null;

  constructor() {
    super();
    ignoreNestedOpenEvents(this);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (typeof MutationObserver === "undefined") return;
    this._textObserver ??= new MutationObserver(() => this._openOnContent());
    this._textObserver.observe(this, { characterData: true, subtree: true });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this._collapseTimer);
    this._textObserver?.disconnect();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("content") && !changed.get("content")?.trim()) this._openOnContent();
    if (!changed.has("status")) return;
    const prev = changed.get("status") as VuRunStatus | undefined;
    if (this.status === "streaming" && prev !== undefined && prev !== "streaming") {
      this._userToggled = false; // a new run starts fresh
    }
    if (this.autoToggle && !this._userToggled) {
      if (this.status === "streaming" && this._hasContent()) this.open = true;
      if (this.status === "complete" && prev === "streaming") this._scheduleCollapse();
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has("status")) {
      for (const chain of this.querySelectorAll("vu-chat-thought-chain")) {
        (chain as HTMLElement & { syncSteps?: () => void }).syncSteps?.();
      }
    }
  }

  private _hasContent(): boolean {
    return !!this.content.trim() || !!this.textContent?.trim() || !!this.firstElementChild;
  }

  private _scheduleCollapse() {
    clearTimeout(this._collapseTimer);
    if (!Number.isFinite(this.collapseDelay) || this.collapseDelay < 0) return;
    this._collapseTimer = window.setTimeout(() => {
      if (this._userToggled || this.status !== "complete") return;
      if (this.matches(":focus-within")) return;
      this._setOpen(false, false);
    }, this.collapseDelay);
  }

  /** Streaming content arrived: open on the first chunk. */
  private _openOnContent = () => {
    if (
      this.autoToggle &&
      !this._userToggled &&
      this.status === "streaming" &&
      this._hasContent()
    ) {
      this.open = true;
    }
  };

  private _setOpen(open: boolean, byUser: boolean) {
    if (byUser) this._userToggled = true;
    if (open === this.open) return;
    this.open = open;
    this.dispatchEvent(
      new CustomEvent<VuChatOpenChangeDetail>("vu-open-change", {
        detail: { open },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _label(): string {
    if (this.heading.trim()) return this.heading.trim();
    const s = Math.round(this.duration);
    switch (this.status) {
      case "streaming":
        return msg("Thinking", { desc: "AI reasoning label while the model is thinking." });
      case "stopped":
        return s > 0
          ? msg(str`Stopped after ${s}s`, { desc: "AI reasoning label: stopped after N seconds." })
          : msg("Stopped thinking", { desc: "AI reasoning label: stopped." });
      case "error":
        return msg("Couldn't finish thinking", { desc: "AI reasoning label: failed." });
      default:
        return s > 0
          ? msg(str`Thought for ${s}s`, { desc: "AI reasoning label: thought for N seconds." })
          : msg("Thought for a few seconds", { desc: "AI reasoning label: short thinking." });
    }
  }

  override render() {
    const streaming = this.status === "streaming";
    return html`
      <div part="base">
        <button
          type="button"
          part="trigger"
          aria-expanded=${this.open ? "true" : "false"}
          aria-controls="panel"
          @click=${() => this._setOpen(!this.open, true)}
        >
          <vu-text-shimmer part="label" .active=${streaming}>${this._label()}</vu-text-shimmer>
          <vu-icon part="chevron" icon=${ICONS.chevronRight} aria-hidden="true"></vu-icon>
        </button>
        <div class="fold" ?data-visible=${this.open}>
          <div>
            <div id="panel" part="panel" aria-busy=${streaming ? "true" : nothing}>
              <div part="body">
                <slot @slotchange=${this._openOnContent}
                  ><span class="text">${this.content}</span></slot
                >
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-chat-reasoning": VuChatReasoning;
  }
}
