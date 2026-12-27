import { localized } from "@lit/localize";
import { LitElement, type PropertyValues } from "lit";
import { customElement, property, query, state } from "lit/decorators.js";
import { ElementWidthController } from "../internals/controllers/element-width.js";
import { PopoverController } from "../internals/controllers/popover-controller.js";
import { VuIcon } from "../icon/icon.js";
import { VuSpinner } from "../spinner/spinner.js";
import {
  buildPaginationPages,
  paginationFitSlots,
  paginationSlotCount,
} from "./internals/pagination-pages.js";
import {
  paginationCanActivatePage,
  paginationClampPage,
  paginationNextAvailablePage,
} from "./internals/pagination-navigation.js";
import { renderPagination, type PaginationRenderHost } from "./internals/pagination.render.js";
import { paginationStyles } from "./pagination.style.js";
import type {
  VuPaginationChangeDetail,
  VuPaginationLayout,
  VuPaginationSize,
  PaginationPageToken,
  VuPaginationRadius,
} from "./pagination.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { devWarnInvalidPropValue } from "../internals/utils/dev-warn.js";
import { isComposingKey } from "../internals/utils/composition.js";
import { MovingMark } from "../internals/utils/moving-mark.js";

const PAGINATION_RADII: readonly VuPaginationRadius[] = ["full", "md"];

export type {
  VuPaginationChangeDetail,
  VuPaginationLayout,
  VuPaginationSize,
  PaginationPageToken,
  VuPaginationRadius,
} from "./pagination.types.js";

/**
 * @element vu-pagination
 *
 * @summary A pagination component with page numbers and optional jump field.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/pagination
 * @dependency vu-icon
 * @dependency vu-spinner
 *
 * @uiVModel currentPage vu-change
 *
 * @csspart base - Outer wrapper.
 * @csspart overlay - Loading scrim over the controls.
 * @csspart spinner - Spinner centered in the overlay.
 * @csspart block - Interactive region dimmed while loading.
 * @csspart bar - Numbered bar layout container.
 * @csspart pages - Row of page buttons and decorative ellipsis markers.
 * @csspart ellipsis - Decorative truncated-range marker (`aria-hidden`).
 * @csspart prev - Previous-page control.
 * @csspart next - Next-page control.
 * @csspart page - Numbered page control.
 * @csspart jump - Jump-to-page field group.
 * @csspart jump-label - Visible label for the jump field.
 * @csspart jump-input - Jump-to-page number input.
 * @csspart jump-go - Jump submit control.
 * @csspart picker - Menu layout container.
 * @csspart trigger - Current-page trigger for the picker menu.
 * @csspart menu - Popover menu listing all pages.
 * @csspart progress - Optional progress track under the controls.
 * @csspart fill - Filled portion of the progress track.
 *
 * @cssproperty --pg-control-size - Page control inline/block size.
 * @cssproperty --pg-picker-width - Menu trigger and popover width.
 * @cssproperty --pg-picker-max-height - Menu popover max block size.
 *
 * @property {number} totalPages - Total number of pages.
 * @property {number} currentPage - Selected page (1-based). Non-integer or out-of-range values are
 *   coerced to the nearest valid page once `totalPages >= 1` (no `vu-change` for the coercion).
 * @property {number[]} disabledPages - Page numbers that cannot be selected.
 * @property {boolean} loading - Blocks interaction and shows the overlay spinner.
 * @property {boolean} progress - Renders a progress track under the controls.
 * @property {VuPaginationLayout} layout - `bar` numbered buttons or `menu` page picker.
 * @property {boolean} jump - Shows the jump-to-page field when `true` and `totalPages > 1`.
 * @property {VuPaginationSize} size - Control density (`sm`, `md`, `lg`).
 * @property {VuPaginationRadius} radius - Corner shape (`full` capsule / `md` rounded rectangle). Default: `full` (capsule page items).
 * @property {number} maxVisiblePages - Max numbered buttons before ellipsis collapse.
 * @property {string} label - Accessible name for the navigation region.
 * @property {string} prevLabel - Accessible name for the previous-page control.
 * @property {string} nextLabel - Accessible name for the next-page control.
 * @property {string} jumpLabel - Visible label for the jump field (`Page` by default).
 * @property {string} jumpGoLabel - Label for the jump submit control (`Go` by default).
 *
 * @method nextPage - Moves to the next enabled page.
 * @method prevPage - Moves to the previous enabled page.
 * @method setPage - Moves to a specific enabled page.
 *
 * @fires {CustomEvent<VuPaginationChangeDetail>} vu-change - When `currentPage` changes.
 */
@customElement("vu-pagination")
@localized()
@withComponentPresets
export class VuPagination extends LitElement {
  static override styles = paginationStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-icon": VuIcon,
    "vu-spinner": VuSpinner,
  };

  /** Total number of pages. */
  @property({ type: Number }) totalPages = 5;
  /**
   * Selected page (1-based). Non-integer or out-of-range values are coerced to the nearest valid
   * page once `totalPages >= 1` (the coercion does not fire `vu-change`).
   */
  @property({ type: Number }) currentPage = 1;
  /** Page numbers that cannot be selected. */
  @property({ type: Array, attribute: false }) disabledPages: number[] = [];
  /** Blocks interaction and shows the overlay spinner. */
  @property({ type: Boolean, reflect: true }) loading = false;
  /** Renders a progress track under the controls. */
  @property({ type: Boolean }) progress = false;
  /** `bar` numbered buttons or `menu` page picker. */
  @property({ type: String, reflect: true }) layout: VuPaginationLayout = "bar";
  /** Control density (`sm`, `md`, `lg`). */
  @property({ type: String, reflect: true }) size: VuPaginationSize = "md";

  /** Corner shape; `full` is capsule ends, `md` a rounded rectangle. */
  @property({ type: String, reflect: true })
  radius: VuPaginationRadius = "full";
  /** Max numbered buttons before ellipsis collapse. */
  @property({ type: Number }) maxVisiblePages = 5;
  /** Shows the jump-to-page field when `true` and `totalPages > 1`. */
  @property({ type: Boolean }) jump = false;
  /** Accessible name for the navigation region. */
  @property({ type: String }) label = "";
  /** Accessible name for the previous-page control. */
  @property({ type: String }) prevLabel = "";
  /** Accessible name for the next-page control. */
  @property({ type: String }) nextLabel = "";
  /** Visible label for the jump field (`Page` by default). */
  @property({ type: String }) jumpLabel = "";
  /** Label for the jump submit control (`Go` by default). */
  @property({ type: String }) jumpGoLabel = "";

  @state() private _jumpInputValue = "";
  @state() private _dropdownOpen = false;
  /** Roving-tabindex page inside the open menu listbox. */
  @state() private _menuActivePage = 1;

  /** Page slots the row has room for; `Infinity` until measured. */
  @state() private _fitSlots = Infinity;

  constructor() {
    super();
    /* Narrow the numbered bar with the host so the arrows never cover a page. */
    new ElementWidthController(this, () => this._measureFitSlots());
  }

  private _typeaheadBuffer = "";
  private _typeaheadTimer: ReturnType<typeof setTimeout> | undefined;

  @query('[part="trigger"]')
  private _pickerTrigger?: HTMLElement;

  @query('[part="menu"]')
  private _pickerMenu?: HTMLElement;

  private readonly _dropdownPop = new PopoverController(this, {
    getAnchor: () => this._pickerTrigger ?? null,
    getPopover: () => this._pickerMenu ?? null,
    cssVarLeft: "--pg-picker-left",
    cssVarTop: "--pg-picker-top",
    cssVarWidth: "--pg-menu-width",
    placement: "bottom",
    align: "center",
    /* Content-sized with the chrome flyout floor (3-digit pages fit); never the 40px trigger width. */
    matchAnchorWidth: false,
    maxWidthToViewport: true,
    maxWidthMode: "cap",
    restoreFocusOnClose: true,
    closeOnEscape: true,
    closeOnOutside: true,
    /* Not in `updated`: the menu is still hidden while it is measured and ignores `focus()`. */
    focusOnOpen: () => this._focusMenuPage(this._menuActivePage),
    onOpenChange: (open) => {
      if (this._dropdownOpen !== open) this._dropdownOpen = open;
    },
  });

  private readonly _mark = new MovingMark(this, {
    track: '[part="pages"]',
    marked: "[aria-current]",
    className: "mark",
  });

  private get _renderHost(): PaginationRenderHost {
    return this as unknown as PaginationRenderHost;
  }

  private get _progressPercent(): number {
    if (this.totalPages <= 0) return 0;
    return Math.min(100, Math.max(0, (this.currentPage / this.totalPages) * 100));
  }

  /** Every page number; only materialized while the menu is open (see render). */
  private get _pageNumbers(): number[] {
    const total = Number.isFinite(this.totalPages) ? Math.max(0, Math.floor(this.totalPages)) : 0;
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  private get _pages(): PaginationPageToken[] {
    return buildPaginationPages(
      this.totalPages,
      this.currentPage,
      this.maxVisiblePages,
      this._fitSlots,
    );
  }

  /**
   * Native-disabled state of the previous control. `loading` is not included: the control keeps
   * focus and is marked `aria-disabled` instead (handlers ignore activation while loading).
   */
  private get _prevDisabled(): boolean {
    const page = paginationClampPage(this.currentPage, this.totalPages);
    return paginationNextAvailablePage(page, this.totalPages, this.disabledPages, -1) === page;
  }

  /** Native-disabled state of the next control (see `_prevDisabled`). */
  private get _nextDisabled(): boolean {
    const page = paginationClampPage(this.currentPage, this.totalPages);
    return paginationNextAvailablePage(page, this.totalPages, this.disabledPages, 1) === page;
  }

  /** Part name of the control that has the focus. */
  get _focusedPart(): string | null {
    return this.shadowRoot?.activeElement?.getAttribute("part") ?? null;
  }

  private get _showJump(): boolean {
    return this.jump && this.totalPages > 1;
  }

  override willUpdate(changed: PropertyValues): void {
    if (changed.has("radius") && !PAGINATION_RADII.includes(this.radius)) {
      devWarnInvalidPropValue(this, "radius", this.radius, PAGINATION_RADII, "full");
      this.radius = "full";
    }
    if (changed.has("currentPage") || changed.has("totalPages")) {
      const page = paginationClampPage(this.currentPage, this.totalPages);
      if (page !== this.currentPage) this.currentPage = page;
    }
    if (changed.has("_dropdownOpen") && this._dropdownOpen) {
      this._menuActivePage = this._initialMenuPage();
    }
  }

  /** Slot count the bar wants when it is narrowed, else null. */
  private get _narrowedFrom(): number | null {
    const full = paginationSlotCount(this.totalPages, this.maxVisiblePages);
    return this._fitSlots < full ? full : null;
  }

  private _measureFitSlots(): void {
    const part = (name: string) => this.renderRoot.querySelector(`[part="${name}"]`);
    const [base, bar, pages, prev] = ["base", "bar", "pages", "prev"].map(part);
    if (!base || !bar || !pages || !prev) return;
    const px = (value: string) => parseFloat(value) || 0;
    this._fitSlots = paginationFitSlots({
      width: px(getComputedStyle(base).width),
      control: px(getComputedStyle(prev).width),
      pagesGap: px(getComputedStyle(pages).columnGap),
      barGap: px(getComputedStyle(bar).columnGap),
    });
  }

  override firstUpdated(): void {
    this._dropdownPop.refreshTargets();
  }

  override updated(changed: PropertyValues): void {
    /* Everything that can shift the row of numbers. */
    if (
      changed.has("currentPage") ||
      changed.has("totalPages") ||
      changed.has("maxVisiblePages") ||
      changed.has("_fitSlots") ||
      changed.has("size")
    ) {
      this._mark.settle();
    }
    /* These can change what fits without resizing the host. */
    if (changed.has("layout") || changed.has("size")) {
      void this.updateComplete.then(() => this._measureFitSlots());
    }
    if (changed.has("_dropdownOpen") && this._dropdownOpen) {
      this._scrollMenuToPage(this._menuActivePage);
      this._dropdownPop.position?.();
    }
  }

  override disconnectedCallback(): void {
    /* The browser hides the menu of a removed element without a `toggle` event. */
    if (this._dropdownPop.open) void this._dropdownPop.closePopover("api");
    super.disconnectedCallback();
    if (this._typeaheadTimer !== undefined) clearTimeout(this._typeaheadTimer);
    this._typeaheadTimer = undefined;
    this._typeaheadBuffer = "";
  }

  /** Moves to the next enabled page. */
  nextPage(): void {
    this._goToPage(
      paginationNextAvailablePage(this.currentPage, this.totalPages, this.disabledPages, 1),
    );
  }

  /** Moves to the previous enabled page. */
  prevPage(): void {
    this._goToPage(
      paginationNextAvailablePage(this.currentPage, this.totalPages, this.disabledPages, -1),
    );
  }

  /** Moves to a specific enabled page. */
  setPage(page: number): void {
    this._goToPage(page);
  }

  /**
   * Native-disabled state of a page control. `loading` is not included so the focused control
   * stays focusable; the render marks it `aria-disabled` and `_goToPage` ignores it while loading.
   */
  _isPageDisabled(page: number): boolean {
    return this.disabledPages.includes(page);
  }

  /** Page that receives the roving tab stop when the menu opens. */
  private _initialMenuPage(): number {
    const current = paginationClampPage(this.currentPage, this.totalPages);
    if (!this.disabledPages.includes(current)) return current;
    const forward = paginationNextAvailablePage(current, this.totalPages, this.disabledPages, 1);
    if (forward !== current) return forward;
    return paginationNextAvailablePage(current, this.totalPages, this.disabledPages, -1);
  }

  private _menuPageButton(page: number): HTMLButtonElement | null {
    return this._pickerMenu?.querySelector(`button[data-page="${page}"]`) ?? null;
  }

  private _focusMenuPage(page: number): void {
    this._menuPageButton(page)?.focus();
  }

  /** The list opens at the current page instead of jumping there when it gets the focus. */
  private _scrollMenuToPage(page: number): void {
    const menu = this._pickerMenu;
    const button = this._menuPageButton(page);
    if (!menu || !button) return;
    menu.scrollTop = button.offsetTop - (menu.clientHeight - button.offsetHeight) / 2;
  }

  private _moveMenuFocus(page: number): void {
    this._menuActivePage = page;
    this._focusMenuPage(page);
    void this.updateComplete.then(() => this._focusMenuPage(page));
  }

  private _lastEnabledPage(): number {
    const total = Math.max(0, Math.floor(this.totalPages));
    for (let page = total; page >= 1; page--) {
      if (!this.disabledPages.includes(page)) return page;
    }
    return this._menuActivePage;
  }

  private _firstEnabledPage(): number {
    const total = Math.max(0, Math.floor(this.totalPages));
    for (let page = 1; page <= total; page++) {
      if (!this.disabledPages.includes(page)) return page;
    }
    return this._menuActivePage;
  }

  /** APG listbox keyboard model for the menu layout: arrows, Home/End, and digit typeahead. */
  _onMenuKeydown(event: KeyboardEvent): void {
    if (event.key === "Tab" && !event.defaultPrevented) {
      // APG: focus parks on the trigger, then the browser's own Tab moves on from there.
      this._pickerTrigger?.focus();
      this._dropdownPop.closeForTab();
      return;
    }
    if (event.key === "Escape" || event.key === "Tab") return;
    event.stopPropagation();
    const active = this._menuActivePage;
    let target: number | null = null;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowRight":
        target = paginationNextAvailablePage(active, this.totalPages, this.disabledPages, 1);
        break;
      case "ArrowUp":
      case "ArrowLeft":
        target = paginationNextAvailablePage(active, this.totalPages, this.disabledPages, -1);
        break;
      case "Home":
        target = this._firstEnabledPage();
        break;
      case "End":
        target = this._lastEnabledPage();
        break;
      default:
        if (/^[0-9]$/.test(event.key)) {
          if (this._typeaheadTimer !== undefined) clearTimeout(this._typeaheadTimer);
          this._typeaheadBuffer += event.key;
          this._typeaheadTimer = setTimeout(() => {
            this._typeaheadBuffer = "";
            this._typeaheadTimer = undefined;
          }, 800);
          const typed = Number(this._typeaheadBuffer);
          if (paginationCanActivatePage(typed, this.totalPages, this.disabledPages)) target = typed;
        }
    }
    if (target === null) return;
    event.preventDefault();
    this._moveMenuFocus(target);
  }

  _onArrowClick(direction: number, event?: Event, press?: MouseEvent): void {
    if (this.loading) return;
    const nextPage = paginationNextAvailablePage(
      this.currentPage,
      this.totalPages,
      this.disabledPages,
      direction,
    );
    this._goToPage(nextPage, event, press);
  }

  _onPageClick(page: number, event?: Event, press?: MouseEvent): void {
    this._goToPage(page, event, press);
  }

  _onJumpInput(event: InputEvent): void {
    this._jumpInputValue = (event.target as HTMLInputElement).value;
  }

  _onJumpKeydown(event: KeyboardEvent): void {
    if (event.key === "Enter" && !isComposingKey(event)) {
      event.preventDefault();
      if (this.loading) return;
      this._commitJump();
    }
  }

  _onJumpGo(event: Event): void {
    event.preventDefault();
    if (this.loading) return;
    this._commitJump();
  }

  /** The menu is still opening and has not taken the focus yet: Tab closes it as it does inside. */
  _onTriggerKeydown(event: KeyboardEvent): void {
    if (event.key === "Tab" && this._dropdownPop.open) this._dropdownPop.closeForTab();
  }

  _toggleDropdown(event: Event): void {
    if (this.loading) return;
    event.stopPropagation();
    this._dropdownPop.refreshTargets();
    if (this._dropdownPop.open) this._dropdownPop.closePopover("api");
    else this._dropdownPop.openPopover();
    requestAnimationFrame(() => this._dropdownPop.position?.());
  }

  private _goToPage(page: number, event?: Event, press?: MouseEvent): void {
    if (this.loading) return;
    event?.stopPropagation();
    if (!paginationCanActivatePage(page, this.totalPages, this.disabledPages)) return;
    if (this.currentPage === page) {
      if (this._dropdownOpen) this._dropdownPop.closePopover("api");
      return;
    }

    if (press) this._mark.capture(press);
    this.currentPage = page;
    this._dropdownPop.closePopover("api");
    this._resetJump();
    this._emitChange();
  }

  private _commitJump(): void {
    const page = Number(this._jumpInputValue);
    if (paginationCanActivatePage(page, this.totalPages, this.disabledPages)) {
      this._goToPage(page);
    }
    this._resetJump();
  }

  private _resetJump(): void {
    this._jumpInputValue = "";
  }

  private _emitChange(): void {
    this.dispatchEvent(
      new CustomEvent<VuPaginationChangeDetail>("vu-change", {
        detail: { currentPage: this.currentPage },
        bubbles: true,
        composed: true,
      }),
    );
  }

  override render() {
    return renderPagination(this._renderHost);
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-pagination": VuPagination;
  }
}
