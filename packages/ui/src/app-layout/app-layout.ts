import { localized } from "@lit/localize";
import { html, isServer, LitElement, nothing, type PropertyValues } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { when } from "lit/directives/when.js";
import { VuDrawer } from "../drawer/drawer.js";
import { VuSplitPane } from "../split-pane/split-pane.js";
import type { VuSplitPaneResizeDetail } from "../split-pane/split-pane.types.js";
import { matchesShortcut } from "../internals/ai/shortcut.js";
import { ElementWidthController } from "../internals/controllers/element-width.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { SlotPresenceController } from "../internals/controllers/slot-presence.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import { canUseResizeObserver } from "../internals/utils/env.js";
import { releaseFocusWithin } from "../internals/utils/focus.js";
import { msg } from "../internals/utils/localize.js";
import { reflectString } from "../internals/utils/reflect-string.js";
import { hasLightChildrenInSlot, lightChildElements } from "../internals/utils/slot.js";
import { PanelSlide } from "./internals/app-layout-motion.js";
import { appLayoutStyles } from "./app-layout.style.js";
import type {
  VuAppLayoutPanel,
  VuAppLayoutPanelChangeDetail,
  VuAppLayoutPanelResizeDetail,
  VuAppLayoutSheet,
} from "./app-layout.types.js";

export type {
  VuAppLayoutPanel,
  VuAppLayoutPanelChangeDetail,
  VuAppLayoutPanelResizeDetail,
  VuAppLayoutSheet,
} from "./app-layout.types.js";

const PANELS: readonly VuAppLayoutPanel[] = ["sidebar", "aside"];

const TEXT_FIELD =
  'input:not([type="button"], [type="submit"], [type="reset"], [type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="file"], [type="image"]), textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"]';

/** True when a key press goes into a text field, also one inside another component. */
function isTyping(event: KeyboardEvent): boolean {
  const target = event.composedPath()[0];
  return target instanceof Element && target.closest(TEXT_FIELD) !== null;
}

/** Keeps an event of a part of this layout inside it; the same event from the app's content passes. */
function stopOwn(event: Event): void {
  if (event.target === event.currentTarget) event.stopPropagation();
}

/**
 * @element vu-app-layout
 *
 * @summary An app layout component with a header, a page area and resizable side panels that become sheets.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/app-layout
 * @dependency vu-split-pane
 * @dependency vu-drawer
 *
 * @slot - Page content, in the `main` landmark.
 * @slot sidebar - Leading panel, usually a `vu-nav-panel`.
 * @slot header - Bar above the page, e.g. `vu-appbar`. It stays in view while the page scrolls.
 * @slot aside - Trailing panel with details about the page.
 * @slot footer - Below the page; it scrolls with it.
 *
 * @property {boolean} sidebarOpen - Shows the sidebar beside the page. Default: `true`.
 * @property {boolean} asideOpen - Shows the aside beside the page. Default: `true`.
 * @property {VuAppLayoutSheet} sheet - Panel shown as a sheet while the layout is narrow: `sidebar`, `aside` or `""`. Default: `""`.
 * @property {boolean} resizable - The user can drag the edge of a panel, or move it with the arrow keys; Enter or a double click on the edge closes and reopens the panel. Default: `false`.
 * @property {number} sidebarSize - Sidebar width in pixels. Default: `256`.
 * @property {number} sidebarMin - Smallest sidebar width in pixels. Default: `200`.
 * @property {number} sidebarMax - Largest sidebar width in pixels. Default: `400`.
 * @property {number} asideSize - Aside width in pixels. Default: `320`.
 * @property {number} asideMin - Smallest aside width in pixels. Default: `240`.
 * @property {number} asideMax - Largest aside width in pixels. Default: `480`.
 * @property {number} breakpoint - The sidebar becomes a sheet while the layout itself (not the window) is narrower than this, in pixels. Default: `768`.
 * @property {number} asideBreakpoint - The same for the aside, which needs more room. Default: `1024`.
 * @property {string} hotkey - Shortcut that opens and closes the sidebar, ignored while typing in a field; empty turns it off. Default: `"mod+b"`.
 * @property {string} sidebarLabel - Name of the sidebar for assistive technology, and title of its sheet. Default: localized "Sidebar".
 * @property {string} asideLabel - The same for the aside. Default: localized "Details".
 * @property {string} skipLabel - Text of the control that jumps over the sidebar and header. Default: localized "Skip to content".
 *
 * @method toggleSidebar - Opens or closes the sidebar, docked or as a sheet; pass `true` or `false` to force it.
 * @method toggleAside - The same for the aside.
 *
 * @fires {CustomEvent<VuAppLayoutPanelChangeDetail>} vu-panel-change - A panel opened or closed, or switched between docked and sheet. Not sent when the app sets the properties.
 * @fires {CustomEvent<VuAppLayoutPanelResizeDetail>} vu-panel-resize - The user resized a panel; save `size` to restore it later.
 *
 * @csspart skip-link - Control that moves focus to the page; visible while focused.
 * @csspart sidebar - Docked sidebar.
 * @csspart content - Scrolling column with the header, page and footer.
 * @csspart header - Sticky wrapper of the header slot.
 * @csspart main - Page area.
 * @csspart footer - Wrapper of the footer slot.
 * @csspart aside - Docked aside.
 *
 * @cssproperty --app-layout-bg - Page background.
 * @cssproperty --app-layout-sidebar-bg - Background of the docked sidebar.
 * @cssproperty --app-layout-aside-bg - Background of the docked aside.
 * @cssproperty --app-layout-header-bg - Fill behind header content other than `vu-appbar`.
 * @cssproperty --app-layout-divider-color - Line between a panel and the page.
 * @cssproperty --app-layout-sheet-width - Width of a panel shown as a sheet.
 */
@customElement("vu-app-layout")
@localized()
@withComponentPresets
export class VuAppLayout extends LitElement {
  static override styles = appLayoutStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-split-pane": VuSplitPane,
    "vu-drawer": VuDrawer,
  };

  /** Shows the sidebar beside the page. */
  @property({ type: Boolean, reflect: true, converter: defaultTruePresenceConverter })
  sidebarOpen = true;
  /** Shows the aside beside the page. */
  @property({ type: Boolean, reflect: true, converter: defaultTruePresenceConverter })
  asideOpen = true;
  /** Panel shown as a sheet while the layout is narrow. */
  @property(reflectString) sheet: VuAppLayoutSheet = "";
  /** The user can resize the panels. */
  @property({ type: Boolean, reflect: true }) resizable = false;
  /** Sidebar width in pixels. */
  @property({ type: Number }) sidebarSize = 256;
  /** Smallest sidebar width in pixels. */
  @property({ type: Number }) sidebarMin = 200;
  /** Largest sidebar width in pixels. */
  @property({ type: Number }) sidebarMax = 400;
  /** Aside width in pixels. */
  @property({ type: Number }) asideSize = 320;
  /** Smallest aside width in pixels. */
  @property({ type: Number }) asideMin = 240;
  /** Largest aside width in pixels. */
  @property({ type: Number }) asideMax = 480;
  /** Layout width in pixels under which the sidebar becomes a sheet. */
  @property({ type: Number }) breakpoint = 768;
  /** Layout width in pixels under which the aside becomes a sheet. */
  @property({ type: Number }) asideBreakpoint = 1024;
  /** Shortcut that opens and closes the sidebar. */
  @property({ type: String }) hotkey = "mod+b";
  /** Name of the sidebar. */
  @property({ type: String }) sidebarLabel = "";
  /** Name of the aside. */
  @property({ type: String }) asideLabel = "";
  /** Text of the skip control. */
  @property({ type: String }) skipLabel = "";

  @query('[part="main"]') private _main?: HTMLElement;
  @query('[part="header"]') private _header?: HTMLElement;
  @query('[part="content"]') private _content?: HTMLElement;

  /* Marks filled slots on the host so empty regions hide in every engine. */
  private readonly _slots = new SlotPresenceController(this);
  /** Measured layout width; until then the panels are docked. */
  private _width = Infinity;
  private _headerObserver: ResizeObserver | null = null;

  private readonly _slide = new PanelSlide(() => this.renderRoot);
  /** Slides that wait for the new layout. */
  private _plays: (() => void)[] = [];
  /** False until the first layout has painted: a restored panel must not slide on page load. */
  private _painted = false;
  /** The open change comes from the keyboard or from dragging the edge: no slide. */
  private _instant = false;

  constructor() {
    super();
    new ElementWidthController(this, (width) => this._onWidth(width));
  }

  override connectedCallback(): void {
    super.connectedCallback();
    if (isServer) return;
    window.addEventListener("keydown", this._onHotkey);
    if (this.hasUpdated) this._observeHeader();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("keydown", this._onHotkey);
    this._headerObserver?.disconnect();
    this._headerObserver = null;
    this._slide.stopAll();
  }

  override willUpdate(changed: PropertyValues<this>): void {
    for (const panel of PANELS) {
      const key = panel === "sidebar" ? "sidebarOpen" : "asideOpen";
      if (!changed.has(key)) continue;
      const slides = this._painted && !this._instant && !this._isSheet(panel) && this._has(panel);
      if (slides) this._plays.push(this._slide.capture(panel, this[key]));
      else this._slide.stop(panel);
    }
    this._instant = false;
  }

  override firstUpdated(): void {
    this._observeHeader();
    requestAnimationFrame(() => requestAnimationFrame(() => (this._painted = true)));
  }

  override updated(): void {
    if (!this._plays.length) return;
    const plays = this._plays;
    this._plays = [];
    const panes = [...this.renderRoot.querySelectorAll<VuSplitPane>("vu-split-pane")];
    void Promise.all(panes.map((pane) => pane.updateComplete)).then(() => {
      if (this.isConnected) for (const play of plays) play();
    });
  }

  /** Opens or closes the sidebar, docked or as a sheet. */
  toggleSidebar(open?: boolean): void {
    this._toggle("sidebar", open);
  }

  /** Opens or closes the aside, docked or as a sheet. */
  toggleAside(open?: boolean): void {
    this._toggle("aside", open);
  }

  /** The server cannot see the slotted content, so it lays out every panel. */
  private _has(panel: VuAppLayoutPanel): boolean {
    return isServer || hasLightChildrenInSlot(this, panel);
  }

  private _isSheet(panel: VuAppLayoutPanel, width = this._width): boolean {
    return width < (panel === "sidebar" ? this.breakpoint : this.asideBreakpoint);
  }

  private _isOpen(panel: VuAppLayoutPanel): boolean {
    if (this._isSheet(panel)) return this.sheet === panel;
    return panel === "sidebar" ? this.sidebarOpen : this.asideOpen;
  }

  private _label(panel: VuAppLayoutPanel): string {
    if (panel === "sidebar") {
      return (
        this.sidebarLabel.trim() ||
        msg("Sidebar", { id: "vu-app-layout-sidebar", desc: "Name of the side panel of an app." })
      );
    }
    return (
      this.asideLabel.trim() ||
      msg("Details", {
        id: "vu-app-layout-details",
        desc: "Name of the trailing panel of an app, about the current page.",
      })
    );
  }

  private _toggle(panel: VuAppLayoutPanel, open = !this._isOpen(panel), instant = false): void {
    if (!this._has(panel) || open === this._isOpen(panel)) return;
    if (this._isSheet(panel)) {
      const other = this.sheet;
      this.sheet = open ? panel : "";
      if (open && other) this._emitChange(other);
    } else {
      /* The pane turns inert: focus would be lost with it. */
      if (!open) releaseFocusWithin(this.renderRoot.querySelector(`[part="${panel}"]`), this._main);
      this._instant = instant;
      if (panel === "sidebar") this.sidebarOpen = open;
      else this.asideOpen = open;
    }
    this._emitChange(panel);
  }

  private _emitChange(panel: VuAppLayoutPanel): void {
    this.dispatchEvent(
      new CustomEvent<VuAppLayoutPanelChangeDetail>("vu-panel-change", {
        detail: { panel, open: this._isOpen(panel), sheet: this._isSheet(panel) },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _onWidth(width: number): void {
    /* No width: the layout is hidden, not narrow. */
    if (!width) return;
    const switched = PANELS.filter((p) => this._isSheet(p) !== this._isSheet(p, width));
    this._width = width;
    if (!switched.length) return;
    this._slide.stopAll();
    if (this.sheet && !this._isSheet(this.sheet)) this.sheet = "";
    this.requestUpdate();
    for (const panel of switched) if (this._has(panel)) this._emitChange(panel);
  }

  private _observeHeader(): void {
    const header = this._header;
    if (!header || !canUseResizeObserver()) return;
    this._headerObserver ??= new ResizeObserver(() => {
      this._content?.style.setProperty("--app-layout-header-size", `${header.offsetHeight}px`);
    });
    this._headerObserver.observe(header);
  }

  private _onHotkey = (event: KeyboardEvent): void => {
    if (!this.hotkey || event.defaultPrevented || event.repeat || isTyping(event)) return;
    if (!matchesShortcut(event, this.hotkey) || !this._has("sidebar")) return;
    event.preventDefault();
    this._toggle("sidebar", undefined, true);
  };

  private _onResize(panel: VuAppLayoutPanel, event: CustomEvent<VuSplitPaneResizeDetail>): void {
    if (event.target !== event.currentTarget) return;
    event.stopPropagation();
    const { size } = event.detail;
    if (size === (panel === "sidebar" ? this.sidebarSize : this.asideSize)) return;
    if (panel === "sidebar") this.sidebarSize = size;
    else this.asideSize = size;
    this.dispatchEvent(
      new CustomEvent<VuAppLayoutPanelResizeDetail>("vu-panel-resize", {
        detail: { panel, size },
        bubbles: true,
        composed: true,
      }),
    );
  }

  private _onCollapse(panel: VuAppLayoutPanel, event: Event): void {
    if (event.target !== event.currentTarget) return;
    event.stopPropagation();
    this._toggle(panel, !(event.currentTarget as VuSplitPane).collapsed, true);
  }

  private _onSheetClose(panel: VuAppLayoutPanel, event: Event): void {
    if (event.target !== event.currentTarget) return;
    event.stopPropagation();
    this._toggle(panel, false);
  }

  /** Following a link in the sidebar sheet shows the page it leads to. */
  private _onSheetClick(panel: VuAppLayoutPanel, event: MouseEvent): void {
    if (panel !== "sidebar" || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const onLink = event
      .composedPath()
      .some((node) => node instanceof HTMLAnchorElement && node.hasAttribute("href"));
    if (onLink) this._toggle(panel, false);
  }

  /** `role`, unless the slotted content already brings that landmark. */
  private _landmark(slot: string, role: string, own: string): string | typeof nothing {
    /* First render matches the server, which has no light DOM; `slotchange` settles it. */
    if (!this.hasUpdated) return role;
    const provided = lightChildElements(this).some(
      (child) =>
        (child.getAttribute("slot") ?? "") === slot &&
        (child.matches(own) || child.querySelector(own) !== null),
    );
    return provided ? nothing : role;
  }

  private _panelRole(panel: VuAppLayoutPanel): string | typeof nothing {
    if (!this.hasUpdated) return "complementary";
    const content = lightChildElements(this).filter((child) => child.slot === panel);
    const landmark = 'nav, aside, [role="navigation"], [role="complementary"]';
    if (content.some((child) => child.matches(landmark))) return nothing;
    /* vu-nav-panel lists destinations but is no landmark itself. */
    const navigates = content.some(
      (child) => child.matches("vu-nav-panel") || child.querySelector("vu-nav-panel"),
    );
    const marked = content.some((child) => child.querySelector('nav, [role="navigation"]'));
    return navigates && !marked ? "navigation" : "complementary";
  }

  private _onSlotChange = (): void => {
    this.requestUpdate();
  };

  private _renderSlot(panel: VuAppLayoutPanel) {
    return html`<slot name=${panel} @slotchange=${this._onSlotChange}></slot>`;
  }

  private _renderDocked(panel: VuAppLayoutPanel, slot: string) {
    const docked = !this._isSheet(panel);
    const landmark = docked && this._has(panel) ? this._panelRole(panel) : nothing;
    return html`
      <div
        slot=${slot}
        class="panel"
        part=${panel}
        role=${landmark}
        aria-label=${landmark === nothing ? nothing : this._label(panel)}
      >
        ${docked ? this._renderSlot(panel) : nothing}
      </div>
    `;
  }

  /* eslint-disable lit-a11y/click-events-have-key-events -- delegated click from slotted links, which the keyboard activates; the drawer stops clicks at its panel */
  private _renderSheet(panel: VuAppLayoutPanel) {
    return when(
      this._isSheet(panel) && this._has(panel),
      () => html`
        <vu-drawer
          side=${panel === "sidebar" ? "left" : "right"}
          closable
          .open=${this.sheet === panel}
          @vu-close=${(event: Event) => this._onSheetClose(panel, event)}
          @vu-open=${stopOwn}
          @vu-afteropen=${stopOwn}
          @vu-afterclose=${stopOwn}
        >
          <span slot="header">${this._label(panel)}</span>
          <div
            slot="body"
            class="panel"
            @click=${(event: MouseEvent) => this._onSheetClick(panel, event)}
          >
            ${this._renderSlot(panel)}
          </div>
        </vu-drawer>
      `,
    );
  }
  /* eslint-enable lit-a11y/click-events-have-key-events */

  override render() {
    const docked = (panel: VuAppLayoutPanel) => !this._isSheet(panel) && this._has(panel);
    const sidebarShown = docked("sidebar") && this.sidebarOpen;
    const asideShown = docked("aside") && this.asideOpen;
    return html`
      <button type="button" part="skip-link" @click=${() => this._main?.focus()}>
        ${
          this.skipLabel.trim() ||
          msg("Skip to content", {
            desc: "Control that moves keyboard focus past the navigation to the page.",
          })
        }
      </button>
      <vu-split-pane
        class=${classMap({ bare: !docked("sidebar") || !(sidebarShown || this.resizable) })}
        unit="px"
        collapsible
        .size=${this.sidebarSize}
        .min=${this.sidebarMin}
        .max=${this.sidebarMax}
        .collapsed=${!sidebarShown}
        .disabled=${!this.resizable}
        .label=${msg("Resize sidebar", { desc: "Name of the edge that resizes the sidebar." })}
        @vu-resize=${(event: CustomEvent<VuSplitPaneResizeDetail>) => this._onResize("sidebar", event)}
        @vu-collapse-change=${(event: Event) => this._onCollapse("sidebar", event)}
      >
        ${this._renderDocked("sidebar", "start")}
        <vu-split-pane
          slot="end"
          class=${classMap({ bare: !docked("aside") || !(asideShown || this.resizable) })}
          unit="px"
          primary="end"
          collapsible
          .size=${this.asideSize}
          .min=${this.asideMin}
          .max=${this.asideMax}
          .collapsed=${!asideShown}
          .disabled=${!this.resizable}
          .label=${msg("Resize details", { desc: "Name of the edge that resizes the trailing panel." })}
          @vu-resize=${(event: CustomEvent<VuSplitPaneResizeDetail>) => this._onResize("aside", event)}
          @vu-collapse-change=${(event: Event) => this._onCollapse("aside", event)}
        >
          <div slot="start" part="content">
            <div
              part="header"
              role=${this._landmark("header", "banner", 'header, [role="banner"]')}
            >
              <slot name="header" @slotchange=${this._onSlotChange}></slot>
            </div>
            <div
              part="main"
              role=${this._landmark("", "main", 'main, [role="main"]')}
              tabindex="-1"
            >
              <slot @slotchange=${this._onSlotChange}></slot>
            </div>
            <div
              part="footer"
              role=${this._landmark("footer", "contentinfo", 'footer, [role="contentinfo"]')}
            >
              <slot name="footer" @slotchange=${this._onSlotChange}></slot>
            </div>
          </div>
          ${this._renderDocked("aside", "end")}
        </vu-split-pane>
      </vu-split-pane>
      ${this._renderSheet("sidebar")} ${this._renderSheet("aside")}
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-app-layout": VuAppLayout;
  }
}
