import { html, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { when } from "lit/directives/when.js";
import { ICONS } from "../../internals/icon.js";
import { msg, str } from "../../internals/utils/localize.js";
import type { PopoverController } from "../../internals/controllers/popover-controller.js";
import type { PaginationPageToken } from "../pagination.types.js";
import type { VuPagination } from "../pagination.js";

const JUMP_INPUT_ID = "vu-pagination-jump-input";
const PICKER_MENU_ID = "vu-pagination-picker-menu";

/** Host surface for pagination shadow markup. */
export type PaginationRenderHost = Pick<
  VuPagination,
  | "totalPages"
  | "currentPage"
  | "disabledPages"
  | "loading"
  | "progress"
  | "layout"
  | "maxVisiblePages"
  | "jump"
  | "label"
  | "prevLabel"
  | "nextLabel"
  | "jumpLabel"
  | "jumpGoLabel"
> & {
  readonly _dropdownOpen: boolean;
  readonly _menuActivePage: number;
  readonly _jumpInputValue: string;
  readonly _progressPercent: number;
  readonly _pageNumbers: number[];
  readonly _pages: PaginationPageToken[];
  readonly _narrowedFrom: number | null;
  readonly _prevDisabled: boolean;
  readonly _nextDisabled: boolean;
  readonly _focusedPart: string | null;
  requestUpdate(): void;
  readonly _showJump: boolean;
  _isPageDisabled(page: number): boolean;
  _onArrowClick(direction: number, event?: Event, press?: MouseEvent): void;
  _onPageClick(page: number, event?: Event, press?: MouseEvent): void;
  _onJumpInput(event: InputEvent): void;
  _onJumpKeydown(event: KeyboardEvent): void;
  _onJumpGo(event: Event): void;
  _toggleDropdown(event: Event): void;
  _onTriggerKeydown(event: KeyboardEvent): void;
  _onMenuKeydown(event: KeyboardEvent): void;
  readonly _dropdownPop: PopoverController;
};

function navLabel(host: PaginationRenderHost): string {
  return (
    host.label.trim() ||
    String(msg("Pagination", { desc: "Accessible name for pagination navigation." }))
  );
}

function prevLabel(host: PaginationRenderHost): string {
  return (
    host.prevLabel.trim() ||
    String(msg("Previous page", { desc: "Accessible name for the previous-page control." }))
  );
}

function nextLabel(host: PaginationRenderHost): string {
  return (
    host.nextLabel.trim() ||
    String(msg("Next page", { desc: "Accessible name for the next-page control." }))
  );
}

function jumpFieldLabel(host: PaginationRenderHost): string {
  return (
    host.jumpLabel.trim() ||
    String(msg("Page", { desc: "Visible label for the jump-to-page field." }))
  );
}

function jumpGoLabel(host: PaginationRenderHost): string {
  return (
    host.jumpGoLabel.trim() ||
    String(msg("Go", { desc: "Label for the jump-to-page submit control." }))
  );
}

function pickerLabel(host: PaginationRenderHost): string {
  return String(
    msg(str`Page ${host.currentPage} of ${host.totalPages}`, {
      desc: "Accessible name for the page-picker trigger.",
    }),
  );
}

function pageLabel(page: number): string {
  return String(msg(str`Page ${page}`, { desc: "Accessible name for a page control." }));
}

/**
 * An arrow at its end is disabled, but not while it has the focus: a disabled button drops it to
 * the page. Until focus moves on it is only marked, and its handler has no page to go to.
 */
function renderArrow(
  host: PaginationRenderHost,
  part: "prev" | "next",
  onClick: (event: MouseEvent) => void,
): TemplateResult {
  const isPrev = part === "prev";
  const atEnd = isPrev ? host._prevDisabled : host._nextDisabled;
  const disabled = atEnd && host._focusedPart !== part;
  return html`
    <button
      type="button"
      part=${part}
      aria-label=${isPrev ? prevLabel(host) : nextLabel(host)}
      @click=${onClick}
      @blur=${() => host.requestUpdate()}
      ?disabled=${disabled}
      aria-disabled=${(host.loading || atEnd) && !disabled ? "true" : nothing}
    >
      <vu-icon
        .icon=${isPrev ? ICONS.chevronLeft : ICONS.chevronRight}
        aria-hidden="true"
      ></vu-icon>
    </button>
  `;
}

function renderPageToken(host: PaginationRenderHost, page: PaginationPageToken) {
  if (page === "ellipsis") {
    return html`
      <span part="ellipsis" aria-hidden="true">
        <vu-icon .icon=${ICONS.ellipsis} aria-hidden="true"></vu-icon>
      </span>
    `;
  }

  const pageNumber = page;
  const active = host.currentPage === pageNumber;
  const disabled = host._isPageDisabled(pageNumber);
  return html`
    <button
      type="button"
      part="page"
      aria-current=${active ? "page" : nothing}
      aria-label=${pageLabel(pageNumber)}
      aria-disabled=${host.loading && !disabled ? "true" : nothing}
      @click=${(event: MouseEvent) => host._onPageClick(pageNumber, undefined, event)}
      ?disabled=${disabled}
    >
      ${pageNumber}
    </button>
  `;
}

function renderJumpField(host: PaginationRenderHost): TemplateResult {
  return html`
    <div part="jump">
      <label part="jump-label" for=${JUMP_INPUT_ID}> ${jumpFieldLabel(host)} </label>
      <input
        id=${JUMP_INPUT_ID}
        type="number"
        part="jump-input"
        min="1"
        max=${host.totalPages}
        inputmode="numeric"
        .value=${host._jumpInputValue}
        @input=${host._onJumpInput}
        @keydown=${host._onJumpKeydown}
        ?readonly=${host.loading}
        aria-disabled=${host.loading ? "true" : nothing}
      />
      <button
        type="button"
        part="jump-go"
        @click=${host._onJumpGo}
        aria-disabled=${host.loading ? "true" : nothing}
      >
        ${jumpGoLabel(host)}
      </button>
    </div>
  `;
}

function renderBarLayout(host: PaginationRenderHost): TemplateResult {
  return html`
    <div
      part="bar"
      data-narrow=${host._narrowedFrom === null ? nothing : ""}
      style=${host._narrowedFrom === null ? nothing : `--pg-slots: ${host._narrowedFrom};`}
      aria-busy=${host.loading ? "true" : nothing}
      aria-disabled=${host.loading ? "true" : nothing}
    >
      ${renderArrow(host, "prev", (event) => host._onArrowClick(-1, event, event))}

      <div part="pages">
        ${repeat(
          host._pages,
          (page, index) => `${index}-${String(page)}`,
          (page) => renderPageToken(host, page),
        )}
      </div>

      ${renderArrow(host, "next", (event) => host._onArrowClick(1, event, event))}
      ${when(host._showJump, () => renderJumpField(host))}
    </div>
  `;
}

function renderMenuLayout(host: PaginationRenderHost): TemplateResult {
  return html`
    <div
      part="picker"
      aria-busy=${host.loading ? "true" : nothing}
      aria-disabled=${host.loading ? "true" : nothing}
    >
      ${renderArrow(host, "prev", () => host._onArrowClick(-1))}

      <button
        type="button"
        part="trigger"
        @click=${host._toggleDropdown}
        @keydown=${host._onTriggerKeydown}
        aria-disabled=${host.loading ? "true" : nothing}
        aria-expanded=${host._dropdownOpen ? "true" : "false"}
        aria-haspopup="listbox"
        aria-controls=${PICKER_MENU_ID}
        aria-label=${pickerLabel(host)}
      >
        <span class="trigger-value">${host.currentPage}</span>
        <span class="trigger-total" aria-hidden="true"
          >${msg(str`of ${host.totalPages}`, {
            desc: 'Visible total after the current page in the compact page picker ("4 of 12").',
          })}</span
        >
        <vu-icon class="trigger-chevron" .icon=${ICONS.selectChevron} aria-hidden="true"></vu-icon>
      </button>

      <div
        part="menu"
        id=${PICKER_MENU_ID}
        popover="manual"
        role="listbox"
        aria-label=${navLabel(host)}
        @toggle=${host._dropdownPop.onToggle}
        @click=${(event: Event) => event.stopPropagation()}
        @keydown=${host._onMenuKeydown}
      >
        ${
          host._dropdownOpen
            ? repeat(
                host._pageNumbers,
                (page) => String(page),
                (page) => {
                  const active = host.currentPage === page;
                  const disabled = host._isPageDisabled(page);
                  return html`
                    <button
                      type="button"
                      part="page"
                      role="option"
                      data-page=${page}
                      tabindex=${page === host._menuActivePage ? "0" : "-1"}
                      aria-selected=${active ? "true" : "false"}
                      aria-disabled=${disabled ? "true" : nothing}
                      aria-label=${pageLabel(page)}
                      @click=${(event: Event) => host._onPageClick(page, event)}
                      ?disabled=${disabled}
                    >
                      ${page}
                    </button>
                  `;
                },
              )
            : nothing
        }
      </div>

      ${renderArrow(host, "next", () => host._onArrowClick(1))}
      ${when(host._showJump, () => renderJumpField(host))}
    </div>
  `;
}

/** Full shadow tree for `<vu-pagination>`. */
export function renderPagination(host: PaginationRenderHost): TemplateResult {
  return html`
    <div part="base" role="navigation" aria-label=${navLabel(host)}>
      ${when(
        host.loading,
        () => html`
          <div part="overlay" aria-hidden="false">
            <vu-spinner part="spinner" .size=${"sm"}></vu-spinner>
          </div>
        `,
      )}

      <div part="block">
        ${host.layout === "menu" ? renderMenuLayout(host) : renderBarLayout(host)}
      </div>

      ${when(
        host.progress,
        () => html`
          <div part="progress" aria-hidden="true">
            <div part="fill" style=${`--pg-progress: ${host._progressPercent.toFixed(2)}%;`}></div>
          </div>
        `,
      )}
    </div>
  `;
}
