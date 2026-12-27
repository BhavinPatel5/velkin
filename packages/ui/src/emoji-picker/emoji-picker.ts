import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, query, state } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { repeat } from "lit/directives/repeat.js";
import { styleMap } from "lit/directives/style-map.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { ICONS } from "../internals/icon.js";
import { resolveIsRtl } from "../internals/utils/dir.js";
import { canUseResizeObserver } from "../internals/utils/env.js";
import { msg, str } from "../internals/utils/localize.js";
import { glideMark } from "../internals/utils/mark-glide.js";
import { pointerMoved } from "../internals/utils/pointer-moved.js";
import { VuEmptyState } from "../empty-state/empty-state.js";
import { VuIcon } from "../icon/icon.js";
import { VuInput } from "../input/input.js";
import { emojiPickerStyles } from "./emoji-picker.style.js";
import {
  drawableEmoji,
  emojiKey,
  parseEmojiData,
  readEmojibase,
  RECENT_GROUP,
  searchEmoji,
  skinToneOf,
  withSkinTone,
  type EmojiCell,
  type EmojiEntry,
} from "./internals/emoji-model.js";
import type {
  VuEmojiPickerChangeDetail,
  VuEmojiPickerData,
  VuEmojiPickerRecentDetail,
  VuEmojiPickerSize,
  VuEmojiPickerSkinToneDetail,
  VuEmojiPickerVariant,
  VuEmojiSkinTone,
} from "./emoji-picker.types.js";

export type {
  VuEmojiPickerChangeDetail,
  VuEmojiPickerData,
  VuEmojiPickerEntry,
  VuEmojiPickerRecentDetail,
  VuEmojiPickerSize,
  VuEmojiPickerSkinToneDetail,
  VuEmojiPickerVariant,
  VuEmojiSkinTone,
} from "./emoji-picker.types.js";

/** A heading (no cells) or one line of emoji, at a fixed place in the scrolled list. */
type Row = { group: number; top: number; height: number; cells: EmojiCell[] | null };
type Active = { row: number; col: number };

const TONES: readonly VuEmojiSkinTone[] = [0, 1, 2, 3, 4, 5];
/** Cell size in rem; the row positions are worked out from it, so it cannot be a CSS knob. */
const CELL_REM: Record<VuEmojiPickerSize, number> = { sm: 2, md: 2.25, lg: 2.75 };
const HEADING_REM = 1.75;
/** Rows drawn above and below the visible ones. */
const OVERSCAN = 3;

/** The built-in list, shared by every picker on the page. */
let builtIn: Promise<EmojiEntry[]> | null = null;
const loadBuiltIn = (): Promise<EmojiEntry[]> => {
  builtIn ??= import("./internals/emoji-data-en.js").then((m) =>
    drawableEmoji(parseEmojiData(m.EMOJI_DATA)),
  );
  builtIn.catch(() => (builtIn = null));
  return builtIn;
};

/**
 * @element vu-emoji-picker
 *
 * @summary An emoji picker component with search, categories, skin tones, and recent emoji.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/emoji-picker
 * @dependency vu-input
 * @dependency vu-icon
 * @dependency vu-empty-state
 *
 * @property {VuEmojiSkinTone} skinTone - Skin tone of the shown emoji, `0` (none) to `5` (dark); attribute `skintone`. Default: `0`.
 * @property {string[]} recent - Emoji shown first under "Recent", newest first (JS only). A pick updates it. Default: `[]`.
 * @property {number} recentLimit - How many recent emoji to keep (attribute `recentlimit`); `0` hides them. Default: `24`.
 * @property {string} storageKey - Key in `localStorage` that keeps `recent` and `skinTone` (attribute `storagekey`); empty stores nothing. Default: `""`.
 * @property {VuEmojiPickerData | null} data - Emoji of an `emojibase-data` file, or a function that loads them, for names in another language (JS only). Default: built-in English names.
 * @property {number} columns - Emoji per row. Default: `8`.
 * @property {VuEmojiPickerSize} size - Cell, emoji and panel scale. Default: `"md"`.
 * @property {VuEmojiPickerVariant} variant - `ghost` paints nothing, for a popover; `outline` draws a panel. Default: `"ghost"`.
 * @property {string} searchPlaceholder - Search field text (attribute `searchplaceholder`). Default: localized "Search emoji".
 *
 * @method load - Loads the emoji ahead of the first time the picker shows.
 * @method focus - Focuses the search field; can be called while a popover around the picker opens.
 *
 * @fires {CustomEvent<VuEmojiPickerChangeDetail>} vu-change - The user picked an emoji.
 * @fires {CustomEvent<VuEmojiPickerRecentDetail>} vu-recent-change - A pick changed `recent`; store the list to keep it.
 * @fires {CustomEvent<VuEmojiPickerSkinToneDetail>} vu-skin-tone-change - The user chose another skin tone; store it to keep it.
 *
 * @csspart base - The panel.
 * @csspart search - Search field.
 * @csspart nav - Row of category buttons.
 * @csspart category - One category button.
 * @csspart list - Scrolling area.
 * @csspart grid - The emoji grid.
 * @csspart heading - Category heading in the grid.
 * @csspart emoji - One emoji cell.
 * @csspart footer - Row with the preview and the skin tone button.
 * @csspart preview - The active emoji and its name.
 * @csspart skin-tones - Skin tone button, or the choices while it is open.
 *
 * @cssproperty --emoji-picker-height - Height of the panel.
 * @cssproperty --emoji-picker-glyph - Emoji size.
 * @cssproperty --emoji-picker-pad - Padding of the panel.
 */
@customElement("vu-emoji-picker")
@localized()
@withComponentPresets
export class VuEmojiPicker extends LitElement {
  static override styles = emojiPickerStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-input": VuInput,
    "vu-icon": VuIcon,
    "vu-empty-state": VuEmptyState,
  };

  /** Skin tone of the shown emoji, `0` (none) to `5` (dark). */
  @property({ type: Number, reflect: true }) skinTone: VuEmojiSkinTone = 0;
  /** Emoji shown first, newest first. */
  @property({ attribute: false }) recent: string[] = [];
  /** How many recent emoji to keep; `0` hides them. */
  @property({ type: Number }) recentLimit = 24;
  /** `localStorage` key for `recent` and `skinTone`; empty stores nothing. */
  @property({ type: String }) storageKey = "";
  /** Emoji of an `emojibase-data` file, or a function that loads them. */
  @property({ attribute: false }) data: VuEmojiPickerData | null = null;
  /** Emoji per row. */
  @property({ type: Number }) columns = 8;
  /** Cell, emoji and panel scale. */
  @property({ type: String, reflect: true }) size: VuEmojiPickerSize = "md";
  /** Panel paint. */
  @property({ type: String, reflect: true }) variant: VuEmojiPickerVariant = "ghost";
  /** Search field text; empty uses the localized default. */
  @property({ type: String }) searchPlaceholder = "";

  @state() private _entries: EmojiEntry[] | null = null;
  @state() private _failed = false;
  @state() private _query = "";
  /** The recent row as drawn; it waits for the next opening so a pick does not move the grid. */
  @state() private _shownRecent: readonly string[] = [];
  @state() private _active: Active | null = null;
  /** First and last drawn row. */
  @state() private _first = 0;
  @state() private _last = 12;
  @state() private _group = RECENT_GROUP;
  @state() private _tonesOpen = false;

  @query('[part="list"]') private _list!: HTMLElement | null;
  @query('[part="grid"]') private _grid!: HTMLElement | null;
  @query('[part="search"]') private _search!: VuInput | null;

  private _rows: Row[] = [];
  private _loading: Promise<void> | null = null;
  private _ownRecent: string[] | null = null;
  private _shown = false;
  private _focusWhenShown = false;
  private _rem = 16;

  private readonly _resize = canUseResizeObserver()
    ? new ResizeObserver(() => this._onResize())
    : null;

  private get _columns(): number {
    const columns = Math.floor(Number(this.columns));
    return columns >= 1 ? columns : 8;
  }

  private get _tone(): VuEmojiSkinTone {
    return TONES.includes(this.skinTone) ? this.skinTone : 0;
  }

  private get _limit(): number {
    return Math.max(0, Math.floor(Number(this.recentLimit)) || 0);
  }

  private get _cellRem(): number {
    return CELL_REM[this.size] ?? CELL_REM.md;
  }

  private get _activeCell(): EmojiCell | null {
    const at = this._active;
    return (at && this._rows[at.row]?.cells?.[at.col]) || null;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.hasUpdated && this._list) this._resize?.observe(this._list);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._resize?.disconnect();
    this._shown = false;
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (changed.has("data") && this.hasUpdated) {
      this._entries = null;
      this._loading = null;
      this._failed = false;
    }
    if (changed.has("recent") && this.recent !== this._ownRecent) {
      this._shownRecent = this.recent ?? [];
    }
    const inputs = [
      "_entries",
      "_query",
      "_shownRecent",
      "columns",
      "size",
      "skinTone",
      "recentLimit",
    ];
    if (inputs.some((key) => changed.has(key))) {
      if (changed.has("_query") && this.hasUpdated && this._list) this._list.scrollTop = 0;
      this._rows = this._buildRows();
      if (changed.has("_query") || changed.has("columns") || changed.has("_entries")) {
        /* Typing puts the first match in reach of Enter. */
        const row = this._query.trim() ? this._rows.findIndex((r) => r.cells) : -1;
        this._active = row < 0 ? null : { row, col: 0 };
      }
      this._window();
    }
  }

  protected override firstUpdated(): void {
    if (this._list) this._resize?.observe(this._list);
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has("data") && this._shown) void this.load();
  }

  /** Loads the emoji ahead of the first time the picker shows. */
  load(): Promise<void> {
    this._loading ??= this._read(this.data);
    return this._loading;
  }

  /** A popover is still hidden when it reports that it opens, so focus also waits for that. */
  override focus(options?: FocusOptions): void {
    this._search?.focus(options);
    this._focusWhenShown = !this._shown && !this.matches(":focus-within");
  }

  private async _read(source: VuEmojiPickerData | null): Promise<void> {
    this._failed = false;
    try {
      const entries = source
        ? drawableEmoji(readEmojibase(typeof source === "function" ? await source() : source))
        : await loadBuiltIn();
      if (source !== this.data) return;
      this._restore();
      this._entries = entries;
    } catch {
      if (source !== this.data) return;
      this._loading = null;
      this._failed = true;
    }
  }

  private _retry(): void {
    void this.load();
    this.focus();
  }

  /** Storage can be blocked or hold anything, so nothing in it is trusted. */
  private _restore(): void {
    if (!this.storageKey) return;
    try {
      const saved = JSON.parse(localStorage.getItem(this.storageKey) ?? "null") as {
        recent?: unknown;
        skinTone?: unknown;
      } | null;
      if (!saved) return;
      if (Array.isArray(saved.recent) && !this.recent.length) {
        this.recent = saved.recent.filter((e): e is string => typeof e === "string");
      }
      if (!this.skinTone && TONES.includes(saved.skinTone as VuEmojiSkinTone)) {
        this.skinTone = saved.skinTone as VuEmojiSkinTone;
      }
    } catch {
      /* Unreadable: start fresh. */
    }
  }

  private _store(): void {
    if (!this.storageKey) return;
    try {
      localStorage.setItem(
        this.storageKey,
        JSON.stringify({ recent: this.recent, skinTone: this._tone }),
      );
    } catch {
      /* Blocked or full: the picker works without it. */
    }
  }

  private _onResize(): void {
    const visible = !!this._list?.clientHeight;
    if (visible && !this._shown) {
      this._rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      /* Shown again, e.g. in a popover: start from the top with the latest emoji. */
      this._shownRecent = this.recent ?? [];
      this._query = "";
      this._active = null;
      this._list!.scrollTop = 0;
      this._tonesOpen = false;
      void this.load();
      if (this._focusWhenShown) this._search?.focus();
      this._focusWhenShown = false;
    }
    this._shown = visible;
    this._window();
  }

  private _buildRows(): Row[] {
    const entries = this._entries;
    if (!entries) return [];
    const rows: Row[] = [];
    let top = 0;
    const add = (group: number, cells: EmojiCell[] | null): void => {
      const height = cells ? this._cellRem : HEADING_REM;
      rows.push({ group, top, height, cells });
      top += height;
    };
    const section = (group: number, cells: EmojiCell[], heading = true): void => {
      if (!cells.length) return;
      if (heading) add(group, null);
      for (let i = 0; i < cells.length; i += this._columns) {
        add(group, cells.slice(i, i + this._columns));
      }
    };
    const toned = (entry: EmojiEntry): EmojiCell => ({
      entry,
      text: entry.tones ? withSkinTone(entry.emoji, this._tone) : entry.emoji,
    });

    if (this._query.trim()) {
      section(0, searchEmoji(entries, this._query).map(toned), false);
      return rows;
    }
    const recent = this._shownRecent.slice(0, this._limit);
    if (recent.length) {
      const byKey = new Map(entries.map((entry) => [emojiKey(entry.emoji), entry]));
      const cells = recent.flatMap((text) => {
        const entry = byKey.get(emojiKey(text));
        return entry ? [{ entry, text }] : [];
      });
      section(RECENT_GROUP, cells);
    }
    const groups = new Map<number, EmojiCell[]>();
    for (const entry of entries) {
      const cells = groups.get(entry.group);
      if (cells) cells.push(toned(entry));
      else groups.set(entry.group, [toned(entry)]);
    }
    for (const [group, cells] of groups) section(group, cells);
    return rows;
  }

  /** Works out which rows to draw and which category is at the top. */
  private _window(): void {
    const rows = this._rows;
    if (!rows.length) return;
    const top = (this._list?.scrollTop ?? 0) / this._rem;
    const bottom = top + (this._list?.clientHeight || 320) / this._rem;
    /* Half a cell of slack, so the category changes as its heading reaches the top. */
    let at = rows.findIndex((row) => row.top + row.height > top + 0.5);
    if (at < 0) at = rows.length - 1;
    let end = at;
    while (end < rows.length - 1 && rows[end + 1]!.top < bottom) end += 1;
    this._first = Math.max(0, at - OVERSCAN);
    this._last = Math.min(rows.length - 1, end + OVERSCAN);
    this._group = rows[at]!.group;
  }

  private _setQuery(e: CustomEvent<{ value: string | number }>): void {
    e.stopPropagation();
    this._query = String(e.detail.value ?? "");
  }

  private get _currentCategory(): HTMLElement | null {
    return this.renderRoot.querySelector('[part="category"][aria-current="true"]');
  }

  private _jump(group: number, e?: MouseEvent): void {
    /* Keyboard presses change the mark at once, as scrolling does. */
    const from = e?.detail ? this._currentCategory?.getBoundingClientRect() : undefined;
    this._query = "";
    void this.updateComplete.then(() => {
      const row = this._rows.findIndex((r) => r.group === group);
      if (row < 0 || !this._list) return;
      this._list.scrollTop = Math.ceil(this._rows[row]!.top * this._rem);
      this._active = { row: row + 1, col: 0 };
      this._window();
      /* The last categories may be too short to reach the top. */
      this._group = group;
      if (from) void this.updateComplete.then(() => this._glideCategory(from));
    });
  }

  private _glideCategory(from: DOMRect): void {
    const nav = this.renderRoot.querySelector<HTMLElement>('[part="nav"]');
    const to = this._currentCategory?.getBoundingClientRect();
    if (!nav || !to || to.left === from.left) return;
    const on = glideMark(nav, "category-glide", from, to, () => nav.classList.remove("gliding"));
    nav.classList.toggle("gliding", on);
  }

  private _activate(row: number, col: number): void {
    const cells = this._rows[row]?.cells;
    if (!cells) return;
    this._active = { row, col: Math.min(col, cells.length - 1) };
    const list = this._list;
    if (!list) return;
    /* The first line of a category brings its heading along. */
    const from = this._rows[row - 1]?.cells === null ? row - 1 : row;
    const top = this._rows[from]!.top * this._rem;
    const bottom = (this._rows[row]!.top + this._rows[row]!.height) * this._rem;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (bottom > list.scrollTop + list.clientHeight)
      list.scrollTop = bottom - list.clientHeight;
    this._window();
  }

  /** Next line of emoji from `row` in steps of `by`, past headings; stops at both ends. */
  private _lineFrom(row: number, by: number): number {
    const step = Math.sign(by);
    let left = Math.abs(by);
    let last = row;
    for (let i = row + step; left > 0 && this._rows[i]; i += step) {
      if (!this._rows[i]!.cells) continue;
      last = i;
      left -= 1;
    }
    return last;
  }

  private _enterGrid(): void {
    if (!this._active) this._activate(this._lineFrom(-1, 1), 0);
    else this._activate(this._active.row, this._active.col);
    this._grid?.focus({ preventScroll: true });
  }

  private _onSearchKeydown(e: KeyboardEvent): void {
    if (e.isComposing) return;
    if (e.key === "ArrowDown" && this._rows.length) {
      e.preventDefault();
      this._enterGrid();
    } else if (e.key === "Enter" && this._activeCell) {
      e.preventDefault();
      this._pick(this._activeCell);
    } else if (e.key === "Escape" && this._query) {
      /* The first Escape empties the search; the next one may close a popover around the picker. */
      e.preventDefault();
      e.stopPropagation();
      this._query = "";
    }
  }

  private _onGridFocus(): void {
    if (!this._active) this._activate(this._lineFrom(-1, 1), 0);
  }

  private _onGridKeydown(e: KeyboardEvent): void {
    const at = this._active;
    if (!at || e.altKey) return;
    const mod = e.ctrlKey || e.metaKey;
    const { row, col } = at;
    const cells = this._rows[row]?.cells?.length ?? 0;
    const page = Math.max(
      1,
      Math.floor((this._list?.clientHeight ?? 0) / (this._cellRem * this._rem)) - 1,
    );
    const rtl = resolveIsRtl(this);
    let key = e.key;
    if (rtl && key === "ArrowLeft") key = "ArrowRight";
    else if (rtl && key === "ArrowRight") key = "ArrowLeft";

    if (key === "ArrowRight") {
      const next = this._lineFrom(row, 1);
      if (col < cells - 1) this._activate(row, col + 1);
      else if (next !== row) this._activate(next, 0);
    } else if (key === "ArrowLeft") {
      const next = this._lineFrom(row, -1);
      if (col > 0) this._activate(row, col - 1);
      else if (next !== row) this._activate(next, this._columns);
    } else if (key === "ArrowDown") this._activate(this._lineFrom(row, 1), col);
    else if (key === "ArrowUp") {
      const next = this._lineFrom(row, -1);
      if (next === row) this.focus();
      else this._activate(next, col);
    } else if (key === "PageDown") this._activate(this._lineFrom(row, page), col);
    else if (key === "PageUp") this._activate(this._lineFrom(row, -page), col);
    else if (key === "Home") this._activate(mod ? this._lineFrom(-1, 1) : row, 0);
    else if (key === "End") {
      this._activate(mod ? this._lineFrom(this._rows.length, -1) : row, this._columns);
    } else if (key === "Enter" || key === " ") {
      if (this._activeCell) this._pick(this._activeCell);
    } else {
      /* Typing goes on in the search field. */
      if (key.length === 1 && !mod) this.focus();
      return;
    }
    e.preventDefault();
  }

  private _cellAt(e: Event): Active | null {
    const cell = (e.target as Element).closest<HTMLElement>('[part="emoji"]');
    const at = cell?.id.split("-");
    return at ? { row: Number(at[1]), col: Number(at[2]) } : null;
  }

  /** Move, not enter: scrolling with the keys under a resting mouse must not take the cell over. */
  private _onPointerMove(e: PointerEvent): void {
    const at = e.pointerType === "touch" || !pointerMoved(e) ? null : this._cellAt(e);
    if (at && (at.row !== this._active?.row || at.col !== this._active.col)) this._active = at;
  }

  private _onGridClick(e: Event): void {
    const at = this._cellAt(e);
    if (!at) return;
    this._active = at;
    if (this._activeCell) this._pick(this._activeCell);
  }

  private _pick({ entry, text }: EmojiCell): void {
    this.dispatchEvent(
      new CustomEvent<VuEmojiPickerChangeDetail>("vu-change", {
        detail: {
          emoji: text,
          label: entry.label,
          baseEmoji: entry.emoji,
          skinTone: skinToneOf(text),
        },
        bubbles: true,
        composed: true,
      }),
    );
    if (!this._limit) return;
    const recent = [text, ...(this.recent ?? []).filter((e) => e !== text)].slice(0, this._limit);
    if (this.recent?.length === recent.length && recent.every((e, i) => e === this.recent[i])) {
      return;
    }
    this._ownRecent = recent;
    this.recent = recent;
    this._store();
    this.dispatchEvent(
      new CustomEvent<VuEmojiPickerRecentDetail>("vu-recent-change", {
        detail: { recent },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _setTone(tone: VuEmojiSkinTone): void {
    if (tone === this._tone) return;
    this.skinTone = tone;
    this._store();
    this.dispatchEvent(
      new CustomEvent<VuEmojiPickerSkinToneDetail>("vu-skin-tone-change", {
        detail: { skinTone: tone },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _toggleTones(open: boolean): void {
    this._tonesOpen = open;
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector<HTMLElement>('.tone:not([tabindex="-1"])')?.focus(),
    );
  }

  private _onTonesKeydown(e: KeyboardEvent): void {
    const rtl = resolveIsRtl(this);
    const at = TONES.indexOf(this._tone);
    let next: number;
    if (e.key === (rtl ? "ArrowLeft" : "ArrowRight") || e.key === "ArrowDown") next = at + 1;
    else if (e.key === (rtl ? "ArrowRight" : "ArrowLeft") || e.key === "ArrowUp") next = at - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TONES.length - 1;
    else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      this._toggleTones(false);
      return;
    } else return;
    e.preventDefault();
    this._setTone(TONES[(next + TONES.length) % TONES.length]!);
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector<HTMLElement>('.tone[aria-checked="true"]')?.focus(),
    );
  }

  /** The row of category buttons is one tab stop; arrows move inside it. */
  private _onNavKeydown(e: KeyboardEvent): void {
    const buttons = [...this.renderRoot.querySelectorAll<HTMLElement>('[part="category"]')];
    const at = buttons.indexOf(e.target as HTMLElement);
    const rtl = resolveIsRtl(this);
    let next: number;
    if (e.key === (rtl ? "ArrowLeft" : "ArrowRight")) next = at + 1;
    else if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) next = at - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = buttons.length - 1;
    else return;
    e.preventDefault();
    buttons[(next + buttons.length) % buttons.length]?.focus();
  }

  private _groupName(group: number): string {
    switch (group) {
      case RECENT_GROUP:
        return msg("Recent", { desc: "Emoji picker category: emoji used lately." });
      case 0:
        return msg("Smileys and emotion", { desc: "Emoji picker category." });
      case 1:
        return msg("People and body", { desc: "Emoji picker category." });
      case 3:
        return msg("Animals and nature", { desc: "Emoji picker category." });
      case 4:
        return msg("Food and drink", { desc: "Emoji picker category." });
      case 5:
        return msg("Travel and places", { desc: "Emoji picker category." });
      case 6:
        return msg("Activities", { desc: "Emoji picker category." });
      case 7:
        return msg("Objects", { desc: "Emoji picker category." });
      case 8:
        return msg("Symbols", { desc: "Emoji picker category." });
      default:
        return msg("Flags", { desc: "Emoji picker category." });
    }
  }

  private _toneName(tone: VuEmojiSkinTone): string {
    switch (tone) {
      case 1:
        return msg("Light", { id: "vu-emoji-tone-light", desc: "Emoji skin tone." });
      case 2:
        return msg("Medium-light", { desc: "Emoji skin tone." });
      case 3:
        return msg("Medium", { desc: "Emoji skin tone." });
      case 4:
        return msg("Medium-dark", { desc: "Emoji skin tone." });
      case 5:
        return msg("Dark", { id: "vu-emoji-tone-dark", desc: "Emoji skin tone." });
      default:
        return msg("Default", { desc: "Emoji skin tone: the plain yellow one." });
    }
  }

  private _renderNav() {
    const icons: Record<number, string> = {
      [RECENT_GROUP]: ICONS.clock,
      0: ICONS.emojiSmileys,
      1: ICONS.emojiPeople,
      3: ICONS.emojiAnimals,
      4: ICONS.emojiFood,
      5: ICONS.emojiTravel,
      6: ICONS.emojiActivities,
      7: ICONS.emojiObjects,
      8: ICONS.emojiSymbols,
      9: ICONS.emojiFlags,
    };
    const searching = !!this._query.trim();
    const hasRecent = searching
      ? !!this._limit && this._shownRecent.length > 0
      : this._rows[0]?.group === RECENT_GROUP;
    const groups = [...(hasRecent ? [RECENT_GROUP] : []), 0, 1, 3, 4, 5, 6, 7, 8, 9];
    const current = groups.includes(this._group) ? this._group : groups[0];
    return html`<div
      part="nav"
      role="toolbar"
      aria-label=${msg("Emoji categories", { desc: "Name of the emoji picker category buttons." })}
      @keydown=${this._onNavKeydown}
    >
      ${groups.map(
        (group) =>
          html`<button
            part="category"
            type="button"
            title=${this._groupName(group)}
            aria-label=${this._groupName(group)}
            aria-current=${!searching && group === current ? "true" : nothing}
            tabindex=${group === current ? "0" : "-1"}
            @click=${(e: MouseEvent) => this._jump(group, e)}
          >
            <vu-icon icon=${icons[group]!}></vu-icon>
          </button>`,
      )}
    </div>`;
  }

  private _renderRow(row: Row, index: number) {
    const place = styleMap({
      "inset-block-start": `${row.top}rem`,
      "block-size": `${row.height}rem`,
    });
    if (!row.cells) {
      return html`<div class="row" role="row" aria-rowindex=${index + 1} style=${place}>
        <div part="heading" role="columnheader" aria-colspan=${this._columns}>
          ${this._groupName(row.group)}
        </div>
      </div>`;
    }
    return html`<div class="row" role="row" aria-rowindex=${index + 1} style=${place}>
      ${row.cells.map(({ entry, text }, col) => {
        const active = this._active?.row === index && this._active.col === col;
        return html`<div
          part="emoji"
          class=${classMap({ active })}
          id="e-${index}-${col}"
          role="gridcell"
          aria-label=${entry.label}
        >
          <span class="glyph">${text}</span>
        </div>`;
      })}
    </div>`;
  }

  private _renderList() {
    if (this._failed) {
      return html`<vu-empty-state
        size="sm"
        .headingLevel=${0}
        icon=${ICONS.intentWarning}
        heading=${msg("Emoji could not load", { desc: "Emoji picker: the emoji list failed." })}
      >
        <button slot="actions" class="retry" type="button" @click=${this._retry}>
          ${msg("Try again", { desc: "Loads failed content again." })}
        </button>
      </vu-empty-state>`;
    }
    const rows = this._rows;
    if (this._entries && !rows.length) {
      return html`<vu-empty-state
        size="sm"
        .headingLevel=${0}
        icon=${ICONS.search}
        heading=${msg("No emoji found", { desc: "Emoji picker search without a match." })}
        description=${msg("Try another word.", { desc: "Emoji picker search without a match." })}
      ></vu-empty-state>`;
    }
    const last = rows[rows.length - 1];
    const at = this._active;
    const drawn = !!at && at.row >= this._first && at.row <= this._last && !!this._activeCell;
    return html`<div
      part="grid"
      role="grid"
      tabindex="0"
      aria-label=${msg("Emoji", { desc: "Name of the emoji grid." })}
      aria-busy=${this._entries ? nothing : "true"}
      aria-rowcount=${rows.length || nothing}
      aria-colcount=${this._columns}
      aria-activedescendant=${drawn ? `e-${at.row}-${at.col}` : nothing}
      style=${styleMap({ "block-size": last ? `${last.top + last.height}rem` : "100%" })}
      @focus=${this._onGridFocus}
      @keydown=${this._onGridKeydown}
      @pointermove=${this._onPointerMove}
      @click=${this._onGridClick}
    >
      ${repeat(
        rows.slice(this._first, this._last + 1),
        (_row, i) => this._first + i,
        (row, i) => this._renderRow(row, this._first + i),
      )}
    </div>`;
  }

  private _renderTones() {
    const hand = "✋";
    if (!this._tonesOpen) {
      const name = this._toneName(this._tone);
      return html`<div part="skin-tones">
        <button
          class="tone"
          type="button"
          aria-label=${msg(str`Skin tone: ${name}`, {
            desc: "Button that opens the emoji skin tone choice, with the current tone.",
          })}
          aria-expanded="false"
          @click=${() => this._toggleTones(true)}
        >
          ${withSkinTone(hand, this._tone)}
        </button>
      </div>`;
    }
    return html`<div
      part="skin-tones"
      role="radiogroup"
      aria-label=${msg("Skin tone", { desc: "Name of the emoji skin tone choice." })}
      @keydown=${this._onTonesKeydown}
    >
      ${TONES.map(
        (tone) =>
          html`<button
            class="tone"
            type="button"
            role="radio"
            title=${this._toneName(tone)}
            aria-label=${this._toneName(tone)}
            aria-checked=${tone === this._tone ? "true" : "false"}
            tabindex=${tone === this._tone ? "0" : "-1"}
            @click=${() => {
              this._setTone(tone);
              this._toggleTones(false);
            }}
          >
            ${withSkinTone(hand, tone)}
          </button>`,
      )}
    </div>`;
  }

  private _renderPreview() {
    const cell = this._activeCell;
    return html`<div part="preview" aria-hidden="true">
      ${
        cell
          ? html`<span class="preview-glyph">${cell.text}</span>
              <span class="preview-label">${cell.entry.label}</span>`
          : html`<span class="preview-label empty"
              >${msg("Pick an emoji", { desc: "Emoji picker footer while no emoji is active." })}</span
            >`
      }
    </div>`;
  }

  override render() {
    const count = this._query.trim() && this._entries ? this._matchCount() : null;
    const placeholder =
      this.searchPlaceholder.trim() ||
      msg("Search emoji", { desc: "Emoji picker search field name and placeholder." });
    return html`<div
      part="base"
      style=${styleMap({ "--_cell": `${this._cellRem}rem`, "--_columns": String(this._columns) })}
    >
      <vu-input
        part="search"
        block
        clearable
        size="sm"
        type="search"
        placeholder=${placeholder}
        .ariaLabel=${placeholder}
        .value=${this._query}
        @vu-change=${this._setQuery}
        @vu-clear=${(e: Event) => e.stopPropagation()}
        @vu-invalid=${(e: Event) => e.stopPropagation()}
        @keydown=${this._onSearchKeydown}
      >
        <vu-icon slot="start" icon=${ICONS.search}></vu-icon>
      </vu-input>
      ${this._renderNav()}
      <div part="list" @scroll=${this._window}>${this._renderList()}</div>
      <div part="footer">
        ${this._tonesOpen ? nothing : this._renderPreview()} ${this._renderTones()}
      </div>
      <span class="visually-hidden" role="status"
        >${
          count === null
            ? nothing
            : count === 1
              ? msg("1 emoji found", { desc: "Emoji picker search result, for screen readers." })
              : msg(str`${count} emoji found`, {
                  desc: "Emoji picker search result count, for screen readers.",
                })
        }</span
      >
    </div>`;
  }

  private _matchCount(): number {
    return this._rows.reduce((sum, row) => sum + (row.cells?.length ?? 0), 0);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-emoji-picker": VuEmojiPicker;
  }
}
