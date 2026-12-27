import { html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, query, state } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { VuKbd } from "../kbd/kbd.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import { isComposingKey } from "../internals/utils/composition.js";
import { returnFocusFrom } from "../internals/utils/focus.js";
import { enterModalLayer, leaveModalLayer } from "../internals/utils/modal-layer.js";
import { pointerMoved } from "../internals/utils/pointer-moved.js";
import { matchesShortcut } from "../internals/ai/shortcut.js";
import type {
  VuCommandItem,
  VuCommandPaletteOpenDetail,
  VuCommandSelectDetail,
} from "./command-palette.types.js";
import { glideRowHighlight, hideRowHighlight } from "../internals/styles/menu-glide.css.js";
import { ResultsMotion } from "./internals/results-motion.js";
import { commandPaletteStyles } from "./command-palette.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuCommandItem,
  VuCommandPaletteOpenDetail,
  VuCommandSelectDetail,
} from "./command-palette.types.js";

type Match = { item: VuCommandItem; score: number; at: number; len: number };

/** Ranks a command for a query: name prefix, word start, substring, keyword, then letters in order. */
function scoreItem(item: VuCommandItem, q: string): Match | null {
  if (!q) return { item, score: 0, at: -1, len: 0 };
  const label = item.label.toLowerCase();
  if (label.startsWith(q)) return { item, score: 0, at: 0, len: q.length };
  for (let i = label.indexOf(q, 1); i > 0; i = label.indexOf(q, i + 1)) {
    if (/[\s\-_./:]/.test(label[i - 1]!)) return { item, score: 1, at: i, len: q.length };
  }
  const at = label.indexOf(q);
  if (at > 0) return { item, score: 2, at, len: q.length };
  const words = [item.detail ?? "", ...(item.keywords ?? [])].join(" ").toLowerCase();
  if (words.includes(q)) return { item, score: 3, at: -1, len: 0 };
  let i = 0;
  for (const ch of label) if (ch === q[i]) i++;
  return i === q.length ? { item, score: 4, at: -1, len: 0 } : null;
}

/**
 * @element vu-command-palette
 * @summary A command palette component for finding and running commands from the keyboard.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/command-palette
 * @dependency vu-icon
 * @dependency vu-kbd
 * @property {VuCommandItem[]} items - Commands; `group` adds section headings.
 * @property {boolean} open - Shows the palette (modal). Default: `false`.
 * @property {string} hotkey - Global shortcut that toggles the palette, e.g. `mod+k`. Default: `""` (none).
 * @property {string} placeholder - Search field placeholder. Default: localized "Search commands…".
 * @property {string} label - Accessible name of the palette. Default: localized "Command palette".
 * @fires {CustomEvent<VuCommandSelectDetail>} vu-select - A command was chosen (the palette then closes).
 * @fires {CustomEvent<VuCommandPaletteOpenDetail>} vu-open-change - Opened or closed by the user.
 * @csspart dialog - Modal surface.
 * @csspart search - Search row.
 * @csspart input - Search field.
 * @csspart list - Results.
 * @csspart group - Section heading.
 * @csspart option - One command.
 * @csspart empty - No results text.
 * @csspart footer - Keyboard hints.
 */
@customElement("vu-command-palette")
@localized()
@withComponentPresets
export class VuCommandPalette extends LitElement {
  static override styles = commandPaletteStyles;
  static dependencies = { "vu-icon": VuIcon, "vu-kbd": VuKbd };

  /** Commands. */
  @property({ attribute: false }) items: VuCommandItem[] = [];
  /** Shows the palette. */
  @property({ type: Boolean, reflect: true }) open = false;
  /** Global shortcut that toggles the palette. */
  @property({ type: String }) hotkey = "";
  /** Search field placeholder. */
  @property({ type: String }) placeholder = "";
  /** Accessible name of the palette. */
  @property({ type: String }) label = "";

  @state() private _query = "";
  @state() private _active = 0;
  @query("dialog") private _dialog?: HTMLDialogElement;
  @query("input") private _input?: HTMLInputElement;
  @query('[part="list"]') private _list?: HTMLElement;
  private readonly _results = new ResultsMotion();
  /** Commands in the last render, in order. */
  private _shown: string[] = [];
  /** The row under the mouse became the active one in this update. */
  private _litByMouse = false;
  private _returnFocus: Element | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    window.addEventListener("keydown", this._onGlobalKey);
    /* Moved while open: disconnecting closed the native dialog. */
    if (this.hasUpdated && this.open) this.requestUpdate("open", false);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("keydown", this._onGlobalKey);
    /* Out of the page a modal leaves the top layer but stays "open", and could not be shown again. */
    if (this._dialog?.open) {
      this._hideDialog(this._dialog);
      returnFocusFrom(this, this._returnFocus as HTMLElement | null);
    }
  }

  private _hideDialog(dialog: HTMLDialogElement) {
    leaveModalLayer(dialog);
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  }

  private _onGlobalKey = (e: KeyboardEvent) => {
    if (this.hotkey && matchesShortcut(e, this.hotkey)) {
      e.preventDefault();
      /* Holding the keys sends the shortcut again and again. */
      if (!e.repeat) this._setOpen(!this.open);
    }
  };

  protected override willUpdate(changed: PropertyValues): void {
    /* A new search also empties the field when the palette opens; only typing moves the rows. */
    if (this._typed && changed.has("_query")) this._results.capture(this._list);
    this._typed = false;
    /* The list can get shorter: Enter runs the command that is marked. */
    if (this._active) {
      this._active = Math.min(this._active, Math.max(this._matches.length - 1, 0));
    }
  }

  protected override updated(changed: PropertyValues): void {
    const dialog = this._dialog;
    if (changed.has("open") && dialog && this.isConnected) {
      if (this.open && !dialog.open) {
        this._returnFocus = (document.activeElement as Element | null) ?? null;
        this._query = "";
        this._active = 0;
        if (typeof dialog.showModal === "function") dialog.showModal();
        else dialog.setAttribute("open", "");
        this._input?.focus();
        enterModalLayer(dialog);
      } else if (!this.open && dialog.open) {
        this._hideDialog(dialog);
        (this._returnFocus as HTMLElement | null)?.focus?.();
      }
    }
    /* Before anything reads the layout: that would change the text without its transition. */
    this._syncHighlight(changed);
    if (changed.has("_active") || changed.has("_query")) {
      this.shadowRoot
        ?.querySelector(`#cmd-opt-${this._active}`)
        ?.scrollIntoView?.({ block: "nearest" });
    }
    this._results.play(this._list, this._shown);
  }

  /** The highlight moves with the mouse; the keyboard and new results light their row at once. */
  private _syncHighlight(changed: PropertyValues): void {
    const row = this.shadowRoot?.querySelector<HTMLElement>(`#cmd-opt-${this._active}`);
    if (this._litByMouse && this._list && row) {
      const from = this.shadowRoot?.querySelector<HTMLElement>(
        `#cmd-opt-${changed.get("_active") as number}`,
      );
      glideRowHighlight(this._list, row, "--option-active-bg", from);
    } else if (changed.size) {
      hideRowHighlight(this._list, true);
    }
    this._litByMouse = false;
  }

  private _onRowMouseMove(e: MouseEvent, index: number): void {
    if (index === this._active || !pointerMoved(e)) return;
    this._litByMouse = true;
    this._active = index;
  }

  private _typed = false;

  private _setOpen(open: boolean) {
    if (open === this.open) return;
    this.open = open;
    this.dispatchEvent(
      new CustomEvent<VuCommandPaletteOpenDetail>("vu-open-change", {
        detail: { open },
        bubbles: true,
        composed: true,
      }),
    );
  }

  /** Results in display order: grouped when browsing, ranked when searching. */
  private get _matches(): Match[] {
    const q = this._query.trim().toLowerCase();
    const scored = this.items.map((item) => scoreItem(item, q)).filter((m): m is Match => !!m);
    if (q)
      return scored
        .map((m, i) => ({ m, i }))
        .sort((a, b) => a.m.score - b.m.score || a.i - b.i)
        .map((x) => x.m);
    const groups: string[] = [];
    for (const m of scored)
      if (!groups.includes(m.item.group ?? "")) groups.push(m.item.group ?? "");
    return groups.flatMap((g) => scored.filter((m) => (m.item.group ?? "") === g));
  }

  private _choose(item: VuCommandItem) {
    if (item.disabled) return;
    this.dispatchEvent(
      new CustomEvent<VuCommandSelectDetail>("vu-select", {
        detail: { value: item.value },
        bubbles: true,
        composed: true,
      }),
    );
    this._setOpen(false);
  }

  private _onKeydown = (e: KeyboardEvent) => {
    if (isComposingKey(e)) return;
    const matches = this._matches;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!matches.length) return;
      const d = e.key === "ArrowDown" ? 1 : -1;
      this._active = (this._active + d + matches.length) % matches.length;
    } else if (e.key === "Enter") {
      e.preventDefault();
      const m = matches[this._active];
      if (m) this._choose(m.item);
    }
  };

  private _label(m: Match): TemplateResult | string {
    if (m.at < 0) return m.item.label;
    const l = m.item.label;
    return html`${l.slice(0, m.at)}<mark>${l.slice(m.at, m.at + m.len)}</mark>${l.slice(m.at + m.len)}`;
  }

  /* The dialog click closes on the backdrop (Escape is its keyboard path); option clicks pick (Enter on the combobox is theirs). */
  /* eslint-disable lit-a11y/click-events-have-key-events */
  override render() {
    const name = this.label || msg("Command palette", { desc: "Command palette name." });
    const matches = this._matches;
    const searching = !!this._query.trim();
    const active = this._active;
    this._shown = matches.map((m) => m.item.value);
    let lastGroup: string | undefined;
    return html`
      <dialog
        part="dialog"
        aria-label=${name}
        @cancel=${(e: Event) => {
          e.preventDefault();
          this._setOpen(false);
        }}
        @click=${(e: MouseEvent) => {
          if (e.target === this._dialog) this._setOpen(false);
        }}
      >
        <div class="panel">
          <div part="search">
            <vu-icon icon=${ICONS.search} aria-hidden="true"></vu-icon>
            <input
              part="input"
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-controls="cmd-list"
              aria-autocomplete="list"
              aria-activedescendant=${matches.length ? `cmd-opt-${active}` : nothing}
              aria-label=${name}
              placeholder=${
                this.placeholder ||
                msg("Search commands…", { desc: "Command palette search placeholder." })
              }
              autocomplete="off"
              spellcheck="false"
              .value=${this._query}
              @input=${(e: Event) => {
                this._typed = true;
                this._query = (e.target as HTMLInputElement).value;
                this._active = 0;
              }}
              @keydown=${this._onKeydown}
            />
          </div>
          <div part="list" id="cmd-list" role="listbox" aria-label=${name}>
            <div class="row-glide" role="presentation"></div>
            ${matches.map((m, i) => {
              const group = searching ? undefined : m.item.group;
              const heading =
                group && group !== lastGroup
                  ? html`<div part="group" role="presentation">${group}</div>`
                  : nothing;
              lastGroup = group;
              return html`${heading}
                <div
                  part="option"
                  id=${`cmd-opt-${i}`}
                  class="option"
                  role="option"
                  aria-selected=${i === active ? "true" : "false"}
                  aria-disabled=${m.item.disabled ? "true" : nothing}
                  @mousemove=${(e: MouseEvent) => this._onRowMouseMove(e, i)}
                  @mousedown=${(e: Event) => e.preventDefault()}
                  @click=${() => this._choose(m.item)}
                >
                  ${
                    m.item.icon
                      ? html`<vu-icon
                          class="icon"
                          icon=${m.item.icon}
                          aria-hidden="true"
                        ></vu-icon>`
                      : html`<span class="icon" aria-hidden="true"></span>`
                  }
                  <span class="label">${this._label(m)}</span>
                  ${m.item.detail ? html`<span class="detail">${m.item.detail}</span>` : nothing}
                  ${
                    m.item.shortcut
                      ? html`<vu-kbd class="shortcut" size="sm" keys=${m.item.shortcut}></vu-kbd>`
                      : nothing
                  }
                </div>`;
            })}
            ${
              matches.length
                ? nothing
                : html`<div part="empty">
                    ${msg(str`No commands match "${this._query.trim()}"`, {
                      desc: "Command palette empty result.",
                    })}
                  </div>`
            }
          </div>
          <div part="footer" aria-hidden="true">
            <span
              ><vu-kbd size="sm" keys="up"></vu-kbd
              ><vu-kbd size="sm" keys="down"></vu-kbd>
              ${msg("Navigate", { desc: "Command palette hint." })}</span
            >
            <span
              ><vu-kbd size="sm" keys="enter"></vu-kbd>
              ${msg("Run", { desc: "Command palette hint." })}</span
            >
            <span
              ><vu-kbd size="sm" keys="esc"></vu-kbd>
              ${msg("Close", { desc: "Tutorial close button label." })}</span
            >
          </div>
          <span class="visually-hidden" role="status" aria-live="polite"
            >${
              searching
                ? msg(str`${matches.length} results`, { desc: "Announced result count." })
                : nothing
            }</span
          >
        </div>
      </dialog>
    `;
  }
  /* eslint-enable lit-a11y/click-events-have-key-events */
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-command-palette": VuCommandPalette;
  }
}
