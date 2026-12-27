import { canUseResizeObserver } from "../../internals/utils/env.js";
import { glideMark } from "../../internals/utils/mark-glide.js";
import { prefersReducedMotion } from "../../internals/utils/motion.js";
import { glideRowsFrom, MAX_GLIDE_ROWS, MAX_NEW_ROWS } from "../../internals/utils/row-glide.js";
import { staggerEnter } from "../../internals/utils/stagger.js";

const CURRENT = '[selected], [aria-current="true"]';
/** A click that opens nothing in this time (ms) is no longer the reason for a change. */
const PATIENCE = 1000;

/**
 * The app owns the rows and says which one is open, so the list only hears of a change
 * afterwards: it remembers where each row was, and glides rows and highlight from there.
 */
export class ConversationRows {
  private _rows: HTMLElement[] = [];
  private _tops = new Map<HTMLElement, number>();
  private _sizes: ResizeObserver | null = null;
  private _pick: MutationObserver | null = null;
  private _pickTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly _host: HTMLElement) {}

  private get _list(): HTMLElement | null {
    return this._host.shadowRoot?.querySelector<HTMLElement>('[part="list"]') ?? null;
  }

  connect(): void {
    if (this._sizes || !canUseResizeObserver()) return;
    this._sizes = new ResizeObserver(() => (this._tops = this._measure()));
    for (const row of this._rows) this._sizes.observe(row);
  }

  disconnect(): void {
    this._sizes?.disconnect();
    this._sizes = null;
    this._tops.clear();
    this._endPick();
    this._land();
  }

  /** Call when rows came, went or changed places. */
  changed(rows: HTMLElement[]): void {
    const before = this._tops;
    for (const row of this._rows) if (!rows.includes(row)) this._sizes?.unobserve(row);
    for (const row of rows) if (!this._rows.includes(row)) this._sizes?.observe(row);
    this._rows = rows;
    const now = (this._tops = this._measure());
    if (!before.size || !now.size || prefersReducedMotion()) return;
    const kept = rows.filter((row) => before.has(row));
    const added = rows.filter((row) => !before.has(row));
    const removed = before.size - kept.length;
    if (!kept.length || added.length + removed > MAX_NEW_ROWS) return;
    glideRowsFrom(kept, (row) => before.get(row)! - now.get(row)!, this._host);
    staggerEnter(added, { scope: this._host, scale: 1 });
  }

  /** A row was clicked: if the app opens it, the highlight goes there from the open one. */
  picked(click: MouseEvent): void {
    this._endPick();
    const old = this._rows.find((row) => row.matches(CURRENT));
    /* `detail` is 0 for a click made with the keyboard. */
    if (!click.detail || !old || typeof MutationObserver === "undefined") return;
    const from = old.getBoundingClientRect();
    const scrolled = this._list?.scrollTop ?? 0;
    this._pick = new MutationObserver(() => {
      const next = this._rows.find((row) => row !== old && row.matches(CURRENT));
      if (!next || old.matches(CURRENT)) return;
      this._endPick();
      const list = this._list;
      if (!list || list.scrollTop !== scrolled) return;
      if (glideMark(list, "mark", from, next.getBoundingClientRect(), () => this._land()))
        list.setAttribute("data-gliding", "");
      else this._land();
    });
    for (const row of this._rows) {
      this._pick.observe(row, { attributeFilter: ["selected", "aria-current"] });
    }
    this._pickTimer = setTimeout(() => this._endPick(), PATIENCE);
  }

  private _endPick(): void {
    clearTimeout(this._pickTimer);
    this._pick?.disconnect();
    this._pick = null;
  }

  private _land(): void {
    const list = this._list;
    list?.querySelector(":scope > [data-mark-glide]")?.remove();
    list?.removeAttribute("data-gliding");
  }

  /** Layout positions: a row that is still gliding counts where it will end. */
  private _measure(): Map<HTMLElement, number> {
    /* A hidden list has no positions. */
    if (this._rows.length > MAX_GLIDE_ROWS || !this._host.offsetHeight) return new Map();
    const top = this._host.offsetTop;
    return new Map(
      this._rows.map((row) => [row, row.offsetTop - (row.offsetParent === this._host ? 0 : top)]),
    );
  }
}
