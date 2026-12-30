import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, query, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import { VuButton } from "../button/button.js";
import { VuIcon } from "../icon/icon.js";
import { VuContextChip } from "../context-chip/context-chip.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import type {
  VuChatComposerChangeDetail,
  VuChatSize,
  VuChatSubmitDetail,
} from "../internals/ai/chat-types.js";
import type {
  VuChatComposerCommandDetail,
  VuChatComposerContextDetail,
  VuChatComposerStatus,
  VuComposerSuggestion,
} from "./chat-composer.types.js";
import type { VuChatContextItem } from "../internals/ai/chat-types.js";
import { CONTEXT_KIND_ICON } from "../internals/ai/context-kind.js";
import { isExpressiveMotion } from "../internals/utils/motion.js";
import { clearFlight, flySend, growGlyph } from "./internals/send-flight.js";
import { chatComposerStyles } from "./chat-composer.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { ElementWidthController } from "../internals/controllers/element-width.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";
import { canUseRaf } from "../internals/utils/env.js";
import { isComposingKey } from "../internals/utils/composition.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import { pointerMoved } from "../internals/utils/pointer-moved.js";

export type {
  VuChatComposerChangeDetail,
  VuChatSize,
  VuChatSubmitDetail,
  VuChatComposerStatus,
  VuChatComposerCommandDetail,
  VuChatComposerContextDetail,
  VuChatContextItem,
  VuComposerSuggestion,
} from "./chat-composer.types.js";

/**
 * @element vu-chat-composer
 *
 * @summary A chat composer component with autosize input and send control.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/chat-composer
 * @dependency vu-button
 * @dependency vu-icon
 *
 * @slot start - Leading tools before the textarea.
 * @slot end - Trailing tools before send.
 * @slot actions - Extra actions in the toolbar.
 * @slot attachments - Attachment chips above the field.
 * @property {VuComposerSuggestion[]} mentions - Typing `@` lists these; picking one attaches it as context (a chip above the field).
 * @property {VuComposerSuggestion[]} commands - Typing `/` at the start lists these; picking one inserts `/command`.
 * @property {VuChatContextItem[]} context - Context attached to the draft (sent with `vu-submit`).
 *
 * @property {string | undefined} value - Controlled draft text.
 * @property {string} defaultValue - Uncontrolled initial draft.
 * @property {string} placeholder - Field placeholder.
 * @property {boolean} disabled - Blocks editing and submit.
 * @property {VuChatComposerStatus} status - Run state: `ready`; `submitted` (send shows a spinner); `streaming` (send becomes Stop and fires `vu-stop`); `error` (send stays available to retry). Default: `"ready"`.
 * @property {boolean} submitOnEnter - Enter submits; Shift+Enter inserts newline.
 * @property {VuChatSize} size - Control density.
 * @property {string} sendLabel - Send button accessible name override.
 * @property {string} stopLabel - Stop button accessible name override.
 *
 * @method focusInput - Focuses the textarea.
 * @method clear - Clears the draft and fires `vu-clear`.
 *
 * @fires {CustomEvent<VuChatComposerChangeDetail>} vu-change - Draft text changed.
 * @fires {CustomEvent<VuChatSubmitDetail>} vu-submit - Send requested with non-empty value.
 * @fires {CustomEvent<Record<string, never>>} vu-stop - Stop requested while `streaming`.
 * @fires {CustomEvent<VuChatComposerContextDetail>} vu-context-change - Context was attached or removed.
 * @fires {CustomEvent<VuChatComposerCommandDetail>} vu-command - A command was picked from the `/` menu.
 * @csspart context - Attached context chips.
 * @csspart menu - The `@` / `/` suggestion menu.
 * @fires {CustomEvent<Record<string, never>>} vu-clear - Draft cleared.
 *
 * @csspart base - Outer surface.
 * @csspart attachments - Attachments row.
 * @csspart field - Field row.
 * @csspart start - Leading tools before the textarea.
 * @csspart textarea - Textarea control.
 * @csspart toolbar - Trailing toolbar.
 * @csspart end - Trailing tools before send.
 * @csspart actions - Extra actions in the toolbar.
 * @csspart send - Send button.
 *
 * @cssproperty --chat-composer-radius - Composer corner radius. Default: the send button's radius plus the room beside it.
 */
@customElement("vu-chat-composer")
@localized()
@withComponentPresets
export class VuChatComposer extends LitElement {
  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly slotPresence = new SlotPresenceController(this);
  /** Host width at the last measurement; 0 while the field has not been measured. */
  private _measuredWidth = 0;
  private readonly _widthObserver = new ElementWidthController(this, (width) =>
    this._onWidth(width),
  );
  static override styles = chatComposerStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-context-chip": VuContextChip,
    "vu-button": VuButton,
    "vu-icon": VuIcon,
  };

  /** Controlled draft text. */
  @property({ type: String })
  value?: string;

  /** Uncontrolled initial draft. */
  @property({ type: String, attribute: false })
  defaultValue = "";

  /** Field placeholder. */
  @property({ type: String })
  placeholder = "";

  /** Blocks editing and submit. */
  @property({ type: Boolean, reflect: true })
  disabled = false;

  /** Run state. */
  @property({ type: String, reflect: true })
  status: VuChatComposerStatus = "ready";

  /** Enter submits; Shift+Enter inserts newline. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter })
  submitOnEnter = true;

  /** Control density. */
  @property({ type: String, reflect: true })
  size: VuChatSize = "md";

  /** Send button accessible name override. */
  @property({ type: String })
  sendLabel = "";

  /** Stop button accessible name override. */
  @property({ type: String })
  stopLabel = "";

  /** Typing `@` lists these; picking one attaches it as context. */
  @property({ attribute: false })
  mentions: VuComposerSuggestion[] = [];

  /** Typing `/` at the start lists these. */
  @property({ attribute: false })
  commands: VuComposerSuggestion[] = [];

  /** Context attached to the draft. */
  @property({ attribute: false })
  context: VuChatContextItem[] = [];

  @state()
  private _uncontrolled = "";

  /** Open suggestion menu: trigger, typed query, where the trigger starts and how much text follows the query. */
  @state()
  private _menu: { trigger: "@" | "/"; query: string; start: number; after: number } | null = null;

  @state()
  private _active = 0;

  @query('[part="textarea"]')
  private _textarea!: HTMLTextAreaElement;

  @query(".send-box")
  private _sendBox!: HTMLElement | null;

  private get _draft(): string {
    return this.value ?? this._uncontrolled;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    /* Only the first time: moving the element must not reset what was typed. */
    if (!this.hasUpdated && this.value == null && this.defaultValue) {
      this._uncontrolled = this.defaultValue;
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearFlight(this._sendBox);
  }

  /** Focuses the textarea. */
  focusInput(): void {
    this._textarea?.focus();
  }

  /** Clears the draft and fires `vu-clear`. */
  clear(): void {
    this._setDraft("");
    this.dispatchEvent(new CustomEvent("vu-clear", { bubbles: true, composed: true, detail: {} }));
  }

  private _setDraft(next: string): void {
    if (this.value == null) this._uncontrolled = next;
    this.dispatchEvent(
      new CustomEvent<VuChatComposerChangeDetail>("vu-change", {
        detail: { value: next },
        bubbles: true,
        composed: true,
      }),
    );
    this.requestUpdate();
  }

  /** Grows the field with its content; measured on user input and on draft-driven updates. */
  private _autosize(): void {
    const el = this._textarea;
    if (!el) return;
    el.style.blockSize = "auto";
    const height = el.scrollHeight;
    /* 0 means not rendered: keep the natural height and let the next width report measure. */
    if (height) el.style.blockSize = `${height}px`;
    else this._measuredWidth = 0;
  }

  /** Re-measures when the host appears or its width changes; own height changes are ignored. */
  private _onWidth(width: number): void {
    if (width === this._measuredWidth) return;
    this._measuredWidth = width;
    /* Next frame: resizing inside the observer callback raises a ResizeObserver loop error. */
    if (width && canUseRaf()) requestAnimationFrame(() => this._autosize());
  }

  /**
   * Writes the draft back into the field, then re-measures.
   * The `.value` binding alone can't do it: typing and sending inside one update batch
   * leaves Lit's last committed value equal to the new draft, so the typed text would stick.
   */
  private _syncField(): void {
    const el = this._textarea;
    if (!el) return;
    if (el.value !== this._draft) el.value = this._draft;
    this._autosize();
  }

  private _onInput(e: Event): void {
    this._setDraft((e.target as HTMLTextAreaElement).value);
    this._autosize();
    this._detectTrigger();
  }

  /** Opens the `@` / `/` menu when the text before the caret ends in a trigger word. */
  private _detectTrigger(): void {
    const el = this._textarea;
    if (!el) return;
    const caret = el.selectionStart ?? el.value.length;
    const before = el.value.slice(0, caret);
    const at = /(^|\s)@([^\s@]*)$/.exec(before);
    const slash = /^\/([^\s/]*)$/.exec(before);
    if (at && this.mentions.length) {
      this._menu = this._menuAt("@", caret - at[2]!.length - 1, caret);
    } else if (slash && this.commands.length) {
      this._menu = this._menuAt("/", 0, caret);
    } else {
      this._menu = null;
    }
    this._active = 0;
  }

  /** The query ends at the caret, or further on when the caret moved back inside an open query. */
  private _menuAt(trigger: "@" | "/", start: number, caret: number) {
    const text = this._textarea.value;
    const open = this._menu;
    let end = caret;
    if (open?.trigger === trigger && open.start === start) {
      const queryEnd = text.length - open.after;
      if (queryEnd > caret && !/\s/.test(text.slice(caret, queryEnd))) end = queryEnd;
    }
    return { trigger, start, query: text.slice(start + 1, end), after: text.length - end };
  }

  /** Closes the menu once the caret is outside the typed `@query` / `/query`. */
  private _checkCaret(): void {
    const menu = this._menu;
    const el = this._textarea;
    if (!menu || !el) return;
    const from = menu.start + 1;
    const to = from + menu.query.length;
    if (el.selectionStart < from || el.selectionEnd > to) this._menu = null;
  }

  private get _options(): VuComposerSuggestion[] {
    if (!this._menu) return [];
    const q = this._menu.query.toLowerCase();
    const list = this._menu.trigger === "@" ? this.mentions : this.commands;
    /* Name matches first (prefix before substring), then matches on the id / path. */
    const rank = (o: VuComposerSuggestion) => {
      const label = o.label.toLowerCase();
      if (!q) return 0;
      if (label.startsWith(q)) return 0;
      if (label.includes(q)) return 1;
      if (o.value.toLowerCase().includes(q)) return 2;
      return 3;
    };
    return list
      .map((o, i) => ({ o, i, r: rank(o) }))
      .filter((x) => x.r < 3)
      .sort((x, y) => x.r - y.r || x.i - y.i)
      .slice(0, 8)
      .map((x) => x.o);
  }

  private _pick(option: VuComposerSuggestion): void {
    const menu = this._menu;
    const el = this._textarea;
    if (!menu || !el) return;
    const end = menu.start + 1 + menu.query.length;
    const draft = this._draft;
    let next: string;
    let at: number;
    if (menu.trigger === "@") {
      /* The typed "@query" goes; the item becomes a chip. */
      next = draft.slice(0, menu.start) + draft.slice(end);
      at = menu.start;
      if (!this.context.some((c) => c.value === option.value)) {
        this._setContext([
          ...this.context,
          {
            value: option.value,
            label: option.label,
            kind: option.kind ?? "file",
            detail: option.detail,
          },
        ]);
      }
    } else {
      const inserted = `/${option.value} `;
      next = inserted + draft.slice(end);
      at = inserted.length;
      this.dispatchEvent(
        new CustomEvent<VuChatComposerCommandDetail>("vu-command", {
          detail: { value: option.value },
          bubbles: true,
          composed: true,
        }),
      );
    }
    this._menu = null;
    this._setDraft(next);
    void this.updateComplete.then(() => {
      el.focus();
      el.setSelectionRange(at, at);
    });
  }

  /** By value, with a count: an app may attach the same value twice. */
  private _contextKey(item: VuChatContextItem, index: number): string {
    const same = this.context.slice(0, index).filter((c) => c.value === item.value);
    return `${same.length} ${item.value}`;
  }

  /** Focus on the removed chip moves on to the one that takes its place. */
  private async _detach(item: VuChatContextItem, e: Event): Promise<void> {
    const index = this.context.indexOf(item);
    const focused = this.shadowRoot?.activeElement === e.currentTarget;
    this._setContext(this.context.filter((c) => c !== item));
    if (!focused) return;
    await this.updateComplete;
    const chips = this.renderRoot.querySelectorAll('[part="context"] > vu-context-chip');
    const next = chips[Math.min(index, chips.length - 1)];
    next?.shadowRoot?.querySelector<HTMLElement>('[part="remove"]')?.focus();
  }

  private _setContext(items: VuChatContextItem[]): void {
    this.context = items;
    this.dispatchEvent(
      new CustomEvent<VuChatComposerContextDetail>("vu-context-change", {
        detail: { items },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _submit(): void {
    if (this.disabled || this.status === "submitted" || this.status === "streaming") return;
    const value = this._draft.trim();
    if (!value) return;
    this.dispatchEvent(
      new CustomEvent<VuChatSubmitDetail>("vu-submit", {
        detail: this.context.length ? { value, context: [...this.context] } : { value },
        bubbles: true,
        composed: true,
      }),
    );
    /* Uncontrolled composers own their draft, so sending empties the field.
       Controlled ones leave it to the app that supplied `value`. */
    if (this.value == null) {
      this._setDraft("");
      if (this.context.length) this._setContext([]);
    }
  }

  /** Pressed with the pointer: the arrow flies off while the button becomes Stop underneath. */
  private _onSendClick(e: MouseEvent): void {
    if (e.detail && this._sendBox && isExpressiveMotion(this)) flySend(this._sendBox);
    this._submit();
  }

  private _stop(): void {
    this.dispatchEvent(
      new CustomEvent<Record<string, never>>("vu-stop", {
        detail: {},
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _onKeydown(e: KeyboardEvent): void {
    /* Enter that confirms an IME candidate must neither pick nor send. */
    if (isComposingKey(e)) return;
    this._checkCaret();
    const options = this._options;
    if (this._menu) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        this._menu = null;
        return;
      }
      if (options.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        e.preventDefault();
        const d = e.key === "ArrowDown" ? 1 : -1;
        this._active = (this._active + d + options.length) % options.length;
        return;
      }
      if (options.length && (e.key === "Enter" || e.key === "Tab") && !e.shiftKey) {
        e.preventDefault();
        this._pick(options[this._active] ?? options[0]!);
        return;
      }
    }
    if (!this.submitOnEnter) return;
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      this._submit();
    }
  }

  private _renderMenu() {
    const menu = this._menu;
    if (!menu) return nothing;
    const options = this._options;
    const title =
      menu.trigger === "@"
        ? msg("Add context", { desc: "Heading of the @ menu in the composer." })
        : msg("Commands", { desc: "Heading of the / menu in the composer." });
    return html`<div part="menu" class="menu">
      <div class="menu-title" aria-hidden="true">${title}</div>
      ${
        options.length
          ? html`<ul id="composer-menu" role="listbox" aria-label=${title}>
              ${options.map(
                (o, i) =>
                  // eslint-disable-next-line lit-a11y/click-events-have-key-events -- keys go through the textarea (aria-activedescendant)
                  html`<li
                    id=${`composer-opt-${i}`}
                    role="option"
                    class="option"
                    aria-selected=${i === this._active ? "true" : "false"}
                    @mousedown=${(e: Event) => e.preventDefault()}
                    @mousemove=${(e: MouseEvent) => pointerMoved(e) && (this._active = i)}
                    @click=${() => this._pick(o)}
                  >
                    ${
                      menu.trigger === "@"
                        ? html`<vu-icon
                            class="option-icon"
                            icon=${CONTEXT_KIND_ICON[o.kind ?? "file"]}
                            aria-hidden="true"
                          ></vu-icon>`
                        : nothing
                    }
                    <span class="option-text">
                      ${
                        menu.trigger === "@"
                          ? html`<span class="option-label">${o.label}</span>`
                          : html`<span class="option-command">/${o.value}</span>`
                      }
                      ${o.detail ? html`<span class="option-detail">${o.detail}</span>` : nothing}
                    </span>
                  </li>`,
              )}
            </ul>`
          : html`<div id="composer-menu" class="menu-empty">
              ${msg("No matches", { desc: "Fallback label when filterText matches no tree rows." })}
            </div>`
      }
      <span class="visually-hidden" role="status" aria-live="polite"
        >${msg(str`${options.length} suggestions`, { desc: "Announced count of composer menu entries." })}</span
      >
    </div>`;
  }

  override updated(changed: PropertyValues): void {
    if (changed.has("value") || changed.has("_uncontrolled")) this._syncField();
    const from = changed.get("status");
    if (from && (from === "streaming") !== (this.status === "streaming")) growGlyph(this._sendBox);
  }

  override render() {
    const sendName =
      this.sendLabel.trim() ||
      msg("Send Message", { desc: "Accessible name for chat composer send." });
    const stopName =
      this.stopLabel.trim() ||
      msg("Stop Generating", { desc: "Stop the AI reply from the composer." });
    const fieldName = msg("Message", {
      desc: "Accessible name for the chat composer text field.",
    });

    return html`
      <div part="base">
        ${this._renderMenu()}
        <div part="attachments">
          <slot name="attachments"></slot>
        </div>
        ${
          this.context.length
            ? html`<div
                part="context"
                role="list"
                aria-label=${msg("Attached context", { desc: "Context chips above the composer." })}
              >
                ${repeat(
                  this.context,
                  (c, i) => this._contextKey(c, i),
                  (c) =>
                    html`<vu-context-chip
                      role="listitem"
                      kind=${c.kind}
                      label=${c.label}
                      detail=${c.detail ?? ""}
                      closable
                      @vu-close=${(e: Event) => this._detach(c, e)}
                    ></vu-context-chip>`,
                )}
              </div>`
            : nothing
        }
        <div part="field">
          <span part="start">
            <slot name="start"></slot>
          </span>
          <textarea
            part="textarea"
            .value=${this._draft}
            placeholder=${this.placeholder || nothing}
            ?disabled=${this.disabled}
            rows="1"
            aria-label=${fieldName}
            aria-autocomplete=${this.mentions.length || this.commands.length ? "list" : nothing}
            aria-controls=${this._menu ? "composer-menu" : nothing}
            aria-activedescendant=${this._menu && this._options.length ? `composer-opt-${this._active}` : nothing}
            @input=${this._onInput}
            @blur=${() => (this._menu = null)}
            @keydown=${this._onKeydown}
            @keyup=${this._checkCaret}
            @click=${this._checkCaret}
          ></textarea>
          <div part="toolbar">
            <span part="end">
              <slot name="end"></slot>
            </span>
            <span part="actions">
              <slot name="actions"></slot>
            </span>
            <span class="send-box"
              >${
                this.status === "streaming"
                  ? html`<vu-button
                      part="send"
                      size=${this.size}
                      variant="solid"
                      radius="full"
                      iconOnly
                      label=${stopName}
                      title=${stopName}
                      ?disabled=${this.disabled}
                      @click=${this._stop}
                    >
                      <vu-icon class="stop-glyph" icon=${ICONS.stop}></vu-icon>
                    </vu-button>`
                  : html`<vu-button
                      part="send"
                      size=${this.size}
                      variant="solid"
                      color="primary"
                      radius="full"
                      iconOnly
                      label=${sendName}
                      title=${sendName}
                      ?loading=${this.status === "submitted"}
                      ?disabled=${this.disabled || !this._draft.trim()}
                      @click=${this._onSendClick}
                    >
                      <vu-icon class="send-glyph" icon=${ICONS.arrowUp}></vu-icon>
                    </vu-button>`
              }</span
            >
          </div>
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-chat-composer": VuChatComposer;
  }
}
