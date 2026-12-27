import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, query, state } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { VuKbd } from "../kbd/kbd.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import { codeSyntaxStyles, renderTokens, tokenizeCode } from "../internals/ai/code-highlight.js";
import { matchesShortcut } from "../internals/ai/shortcut.js";
import {
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../internals/utils/motion.js";
import { isComposingKey } from "../internals/utils/composition.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import type {
  VuEditorCursorDetail,
  VuEditorInlineEditDetail,
  VuEditorInputDetail,
  VuEditorLineChange,
  VuEditorSuggestionDetail,
} from "./code-editor.types.js";
import { codeEditorStyles } from "./code-editor.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuEditorCursorDetail,
  VuEditorInlineEditDetail,
  VuEditorInputDetail,
  VuEditorLineChange,
  VuEditorSuggestionDetail,
} from "./code-editor.types.js";

/**
 * @element vu-code-editor
 * @summary A lightweight code editor with syntax colours, a change gutter, inline suggestions and an inline edit prompt.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/code-editor
 * @dependency vu-icon
 * @dependency vu-kbd
 * @property {string} value - The code. Line endings become LF, as in a native text area.
 * @property {string} language - Language id for colours (`ts`, `json`, `css`, `html`, `bash`, …).
 * @property {string} label - Accessible name. Default: localized "Code editor".
 * @property {boolean} readonly - Read-only. Default: `false`.
 * @property {boolean} lineNumbers - Shows the line-number gutter. Default: `true`.
 * @property {VuEditorLineChange[]} changes - Lines marked as added, modified or deleted in the gutter.
 * @property {string} suggestion - Ghost text offered at the caret when it is at the end of a line; Tab accepts, Escape dismisses.
 * @property {number} tabSize - Spaces inserted by Tab. Default: `2`.
 * @property {string} inlineEditHotkey - Opens the inline edit prompt. Default: `"mod+i"`.
 * @fires {CustomEvent<VuEditorInputDetail>} vu-input - The code changed.
 * @fires {CustomEvent<VuEditorCursorDetail>} vu-cursor - The caret or selection moved.
 * @fires {CustomEvent<VuEditorSuggestionDetail>} vu-accept-suggestion - The suggestion was accepted (and inserted).
 * @fires {CustomEvent<void>} vu-dismiss-suggestion - The suggestion was dismissed; the host should clear `suggestion`.
 * @fires {CustomEvent<VuEditorInlineEditDetail>} vu-inline-edit - An instruction was sent from the inline prompt.
 * @csspart base - Scroll area.
 * @csspart gutter - Line numbers and change marks.
 * @csspart input - The editable text area.
 * @csspart inline-edit - The inline edit prompt.
 */
@customElement("vu-code-editor")
@localized()
@withComponentPresets
export class VuCodeEditor extends LitElement {
  static override styles = [codeSyntaxStyles, codeEditorStyles];
  static dependencies = { "vu-icon": VuIcon, "vu-kbd": VuKbd };

  /** The code. Line endings become LF, as in a native text area. */
  @property({ type: String }) value = "";
  /** Language id. */
  @property({ type: String }) language = "";
  /** Accessible name. */
  @property({ type: String }) label = "";
  /** Read-only. */
  @property({ type: Boolean, reflect: true }) readonly = false;
  /** Line-number gutter. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter }) lineNumbers = true;
  /** Gutter change marks. */
  @property({ attribute: false }) changes: VuEditorLineChange[] = [];
  /** Ghost text at the caret. */
  @property({ type: String }) suggestion = "";
  /** Spaces inserted by Tab. */
  @property({ type: Number }) tabSize = 2;
  /** Inline edit shortcut. */
  @property({ type: String }) inlineEditHotkey = "mod+i";

  @state() private _caret = 0;
  @state() private _selEnd = 0;
  @state() private _focused = false;
  @state() private _editOpen = false;
  @state() private _instruction = "";
  /** After Escape, the next Tab leaves the editor instead of indenting. */
  private _tabExits = false;
  private _editRange: [number, number] = [0, 0];

  @query("textarea") private _area!: HTMLTextAreaElement;
  @query('[part="base"]') private _scroller!: HTMLElement;

  /** Focuses the editor. */
  override focus(options?: FocusOptions) {
    this._area?.focus(options);
  }

  /** Opens the inline edit prompt for the selection (or the caret's line). */
  async openInlineEdit() {
    if (this.readonly) return;
    const { start, end } = this._editTarget();
    this._editRange = [start, end];
    this._editOpen = true;
    await this.updateComplete;
    this.renderRoot.querySelector<HTMLInputElement>('[part="inline-edit"] input')?.focus();
  }

  protected override willUpdate(changed: PropertyValues): void {
    /* The text area turns CRLF into LF, so its offsets only fit a value that did the same. */
    if (changed.has("value") && this.value?.includes("\r")) {
      this.value = this.value.replace(/\r\n?/g, "\n");
    }
    if (changed.has("value") && this._caret > this.value.length) {
      this._caret = this._selEnd = this.value.length;
    }
  }

  /** A new suggestion fades in; typing along with it or moving the caret shows it at once. */
  protected override updated(changed: PropertyValues<this>): void {
    const old = changed.get("suggestion");
    if (old === undefined || !this._showGhost || prefersReducedMotion()) return;
    if (old && (old.endsWith(this.suggestion) || this.suggestion.startsWith(old))) return;
    const line = this.renderRoot.querySelector(".ghost")?.parentElement;
    for (const el of line?.querySelectorAll<HTMLElement>(":scope > .ghost, .ghost-rest") ?? []) {
      el.animate?.([{ opacity: 0 }, {}], {
        duration: readMotionDurationMs(this, "normal"),
        easing: readMotionEasing(this, "interactive"),
      });
    }
  }

  private _emit<T>(type: string, detail?: T) {
    this.dispatchEvent(new CustomEvent<T>(type, { detail, bubbles: true, composed: true }));
  }

  private _lineOf(offset: number): number {
    let n = 0;
    for (let i = 0; i < offset && i < this.value.length; i++)
      if (this.value.charCodeAt(i) === 10) n++;
    return n;
  }

  private _lineStart(offset: number): number {
    /* A negative position counts as 0, which would find a line break at the very start. */
    return offset > 0 ? this.value.lastIndexOf("\n", offset - 1) + 1 : 0;
  }

  private _lineEnd(offset: number): number {
    const i = this.value.indexOf("\n", offset);
    return i < 0 ? this.value.length : i;
  }

  private _editTarget(): { start: number; end: number } {
    const a = this._area;
    const start = a ? a.selectionStart : this._caret;
    const end = a ? a.selectionEnd : this._selEnd;
    if (start !== end) return { start, end };
    return { start: this._lineStart(start), end: this._lineEnd(start) };
  }

  /** The suggestion shows only with no selection and the caret at the end of its line. */
  private get _showGhost(): boolean {
    return (
      !!this.suggestion &&
      !this.readonly &&
      this._focused &&
      this._caret === this._selEnd &&
      this._caret === this._lineEnd(this._caret)
    );
  }

  private _syncCaret() {
    const a = this._area;
    if (!a) return;
    if (a.selectionStart === this._caret && a.selectionEnd === this._selEnd) return;
    this._caret = a.selectionStart;
    this._selEnd = a.selectionEnd;
    const line = this._lineOf(this._caret);
    this._emit<VuEditorCursorDetail>("vu-cursor", {
      line: line + 1,
      column: this._caret - this._lineStart(this._caret) + 1,
      selected: Math.abs(this._selEnd - this._caret),
    });
    this._reveal(line);
  }

  /** Keeps the caret line inside the scroll area (the text area itself never scrolls). */
  private _reveal(line: number) {
    const sc = this._scroller;
    if (!sc) return;
    const lh = parseFloat(getComputedStyle(this._area).lineHeight) || 20;
    const pad = parseFloat(getComputedStyle(this._area).paddingTop) || 0;
    const top = pad + line * lh;
    if (top < sc.scrollTop) sc.scrollTop = top - pad;
    else if (top + lh > sc.scrollTop + sc.clientHeight)
      sc.scrollTop = top + lh + pad - sc.clientHeight;
  }

  /** Inserts text at the selection through the browser's editing so undo keeps working. */
  private _insert(text: string, start?: number, end?: number) {
    const a = this._area;
    if (start !== undefined) a.setSelectionRange(start, end ?? start);
    a.focus();
    const ok =
      typeof document.execCommand === "function" && document.execCommand("insertText", false, text);
    if (!ok) {
      a.setRangeText(text, a.selectionStart, a.selectionEnd, "end");
      a.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }

  private _onInput = () => {
    this.value = this._area.value;
    this._emit<VuEditorInputDetail>("vu-input", { value: this.value });
    this._syncCaret();
  };

  private _indent(outdent: boolean) {
    const a = this._area;
    const pad = " ".repeat(this.tabSize);
    const start = a.selectionStart;
    const end = a.selectionEnd;
    if (start === end && !outdent) {
      this._insert(pad);
      return;
    }
    const from = this._lineStart(start);
    const to = this._lineEnd(end);
    const block = this.value.slice(from, to);
    const next = block
      .split("\n")
      .map((l) => (outdent ? l.replace(new RegExp(`^ {1,${this.tabSize}}`), "") : pad + l))
      .join("\n");
    if (next === block) return;
    this._insert(next, from, to);
    if (start === end) {
      const caret = Math.max(from, start - (block.length - next.length));
      a.setSelectionRange(caret, caret);
    } else a.setSelectionRange(from, from + next.length);
    this._syncCaret();
  }

  private _onKeyDown = (e: KeyboardEvent) => {
    if (this.readonly || isComposingKey(e)) return;
    if (matchesShortcut(e, this.inlineEditHotkey)) {
      e.preventDefault();
      void this.openInlineEdit();
      return;
    }
    if (e.key === "Escape") {
      if (this._showGhost) {
        e.preventDefault();
        this._emit("vu-dismiss-suggestion");
      }
      this._tabExits = true;
      return;
    }
    if (e.key === "Tab" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (this._tabExits) {
        this._tabExits = false;
        return;
      }
      e.preventDefault();
      if (this._showGhost && !e.shiftKey) {
        const suggestion = this.suggestion;
        this._insert(suggestion);
        this._emit<VuEditorSuggestionDetail>("vu-accept-suggestion", { suggestion });
        return;
      }
      this._indent(e.shiftKey);
      return;
    }
    /* Shift on its own is the start of Shift+Tab, which also leaves the editor after Escape. */
    if (["Shift", "Control", "Alt", "Meta"].includes(e.key)) return;
    this._tabExits = false;
    if (e.key === "Enter" && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      const start = this._area.selectionStart;
      const indent = /^[ \t]*/.exec(this.value.slice(this._lineStart(start), start))?.[0] ?? "";
      const before = this.value[start - 1];
      const extra =
        before === "{" || before === "[" || before === "(" ? " ".repeat(this.tabSize) : "";
      this._insert(`\n${indent}${extra}`);
    }
  };

  private _sendEdit() {
    const instruction = this._instruction.trim();
    if (!instruction) return;
    const [start, end] = this._editRange;
    this._emit<VuEditorInlineEditDetail>("vu-inline-edit", {
      instruction,
      start,
      end,
      text: this.value.slice(start, end),
    });
    this._closeEdit();
  }

  private async _closeEdit() {
    this._editOpen = false;
    this._instruction = "";
    await this.updateComplete;
    this._area?.focus();
  }

  private _renderLines() {
    const lines = tokenizeCode(this.value, this.language);
    const caretLine = this._lineOf(this._caret);
    const ghost = this._showGhost;
    const [ghostLine, ...ghostRest] = ghost ? this.suggestion.split("\n") : [];
    return lines.map((tokens, i) => {
      const current = this._focused && i === caretLine && this._caret === this._selEnd;
      return html`<span class="line ${current ? "current" : ""}"
        >${tokens.length || !(ghost && i === caretLine) ? renderTokens(tokens) : nothing}${
          ghost && i === caretLine
            ? html`<span class="ghost">${ghostLine}</span>${
                  ghostRest.length
                    ? html`<span class="ghost-rest"
                        ><span class="ghost">${ghostRest.join("\n")}</span></span
                      >`
                    : nothing
                }`
            : nothing
        }</span
      >`;
    });
  }

  override render() {
    const count = this.value.split("\n").length;
    const caretLine = this._lineOf(this._caret);
    const marks = new Map(this.changes.map((c) => [c.line, c.kind]));
    const name = this.label || msg("Code editor", { desc: "Code editor name." });
    const editLine = this._lineOf(this._editRange[1]);
    const ghostLines = this._showGhost ? this.suggestion.split("\n").length : 0;
    return html`
      <div part="base" class=${this.lineNumbers ? "" : "no-gutter"}>
        <div part="gutter" aria-hidden="true">
          ${Array.from({ length: count }, (_, i) => {
            const kind = marks.get(i + 1);
            return html`<span
              class="gl ${this._focused && i === caretLine ? "current" : ""}"
              data-change=${kind ?? nothing}
              >${this.lineNumbers ? i + 1 : ""}</span
            >`;
          })}
        </div>
        <div class="code">
          <pre
            class="highlight"
            aria-hidden="true"
            style=${ghostLines > 1 ? `--ghost-end: ${caretLine + ghostLines}` : nothing}
          >
${this._renderLines()}</pre>
          <textarea
            part="input"
            spellcheck="false"
            autocapitalize="off"
            autocomplete="off"
            wrap="off"
            aria-label=${name}
            aria-multiline="true"
            aria-keyshortcuts=${this.inlineEditHotkey ? this.inlineEditHotkey.replace(/mod/i, "Control") : nothing}
            ?readonly=${this.readonly}
            .value=${this.value}
            @input=${this._onInput}
            @keydown=${this._onKeyDown}
            @keyup=${this._syncCaret}
            @click=${this._syncCaret}
            @select=${this._syncCaret}
            @focus=${() => {
              this._focused = true;
              this._syncCaret();
            }}
            @blur=${() => (this._focused = false)}
          ></textarea>
          ${
            this._showGhost
              ? html`<span class="visually-hidden" role="status"
                  >${msg(str`Suggestion: ${this.suggestion}. Press Tab to accept.`, {
                    desc: "Announces an inline code suggestion.",
                  })}</span
                >`
              : nothing
          }
          ${
            this._editOpen
              ? html`<div part="inline-edit" style=${`--edit-line: ${editLine + 1}`}>
                  <vu-icon icon=${ICONS.sparkles} aria-hidden="true"></vu-icon>
                  <input
                    type="text"
                    aria-label=${msg("Edit instruction", { desc: "Inline edit field." })}
                    placeholder=${msg("Describe the change…", { desc: "Inline edit placeholder." })}
                    .value=${this._instruction}
                    @input=${(e: Event) => (this._instruction = (e.target as HTMLInputElement).value)}
                    @keydown=${(e: KeyboardEvent) => {
                      if (isComposingKey(e)) return;
                      if (e.key === "Enter") {
                        e.preventDefault();
                        this._sendEdit();
                      } else if (e.key === "Escape") {
                        e.preventDefault();
                        void this._closeEdit();
                      }
                    }}
                  />
                  <vu-kbd size="sm" keys="enter"></vu-kbd>
                </div>`
              : nothing
          }
        </div>
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-code-editor": VuCodeEditor;
  }
}
