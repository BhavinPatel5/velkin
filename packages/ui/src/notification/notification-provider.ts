import { css, html, LitElement } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { provide } from "@lit/context";
import {
  createNotificationApi,
  registerNotificationProvider,
  unregisterNotificationProvider,
} from "./internals/notification-api.js";
import {
  notificationContext,
  type NotificationContextValue,
} from "./internals/notification-context.js";
import "./notification.js";
import type { VuNotification } from "./notification.js";
import type { VuNotificationLayout, VuNotificationPosition } from "./notification.types.js";

export type { NotificationApi } from "./internals/notification-api.js";
export {
  notificationContext,
  type NotificationContextValue,
} from "./internals/notification-context.js";
export {
  notify,
  registerNotificationProvider,
  unregisterNotificationProvider,
} from "./internals/notification-api.js";
import { hiddenHost } from "../internals/styles/hidden-host.css.js";
import { reflectString } from "../internals/utils/reflect-string.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";

type ProviderRegistration = {
  api: ReturnType<typeof createNotificationApi>;
  getHost: () => VuNotification | null;
};

/**
 * @element vu-notification-provider
 *
 * @summary A notification provider component with global toast API.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/notification
 * @dependency vu-notification
 *
 * @slot - Application content rendered above the toast host.
 *
 * @cssproperty --nt-viewport-offset - Fixed toast inset from the viewport edge (inherited by the inner `vu-notification`). Default: `var(--vu-space-2-5)`.
 * @cssproperty --nt-list-gap - Gap between toasts in list layout (inherited). Default: `var(--vu-space-2)`.
 *
 * @property {string} providerId - Routes `notify({ toasterId })` to this viewport; empty is the default provider. Default: `""`.
 * @property {VuNotificationPosition} position - Screen corner or center for the toast region. Default: `"bottom-end"`.
 * @property {VuNotificationLayout} layout - List or stack presentation. Default: `"list"`.
 * @property {number} defaultDuration - Auto-dismiss ms when toast duration is omitted; `0` disables. Default: `4000`.
 * @property {number} maxVisible - Max simultaneous toasts before oldest are dropped. Default: `5`.
 * @property {number} visibleToasts - Collapsed stack layers shown before overflow. Default: `3`.
 * @property {boolean} closable - Shows per-toast dismiss controls. Default: `true`.
 * @property {boolean} mergeDuplicates - Merges duplicate toasts and increments count. Default: `false`.
 * @property {boolean} showProgress - Shows auto-dismiss countdown bar on timed toasts. Default: `false`.
 * @property {boolean} pauseOnHover - Pauses auto-dismiss while the list is hovered. Default: `false`.
 * @property {boolean} pauseWhenHidden - Pauses auto-dismiss while the document is hidden. Default: `true`.
 * @property {boolean} expandOnClick - Pins stack expansion after clicking the pile. Default: `false`.
 * @property {boolean} showOverflowCount - Shows overflow count badge in stack layout. Default: `false`.
 * @property {boolean} swipeDismiss - Enables swipe-to-dismiss on each toast. Default: `false`.
 */
@customElement("vu-notification-provider")
export class VuNotificationProvider extends LitElement {
  static override styles = [
    css`
      :host {
        display: block;
        position: relative;
      }
    `,
    hiddenHost,
  ];

  /** Routes `notify({ toasterId })` to this viewport; empty is the default provider. */
  @property(reflectString) providerId = "";
  /** Screen corner or center for the toast region. */
  @property({ type: String, reflect: true }) position: VuNotificationPosition = "bottom-end";
  /** List or stack presentation. */
  @property({ type: String, reflect: true }) layout: VuNotificationLayout = "list";
  /** Auto-dismiss ms when toast duration is omitted; `0` disables. */
  @property({ type: Number }) defaultDuration = 4000;
  /** Max simultaneous toasts before oldest are dropped. */
  @property({ type: Number }) maxVisible = 5;
  /** Collapsed stack layers shown before overflow. */
  @property({ type: Number }) visibleToasts = 3;
  /** Shows per-toast dismiss controls. */
  @property({ type: Boolean, reflect: true, converter: defaultTruePresenceConverter }) closable =
    true;
  /** Merges duplicate toasts and increments count. */
  @property({ type: Boolean, reflect: true }) mergeDuplicates = false;
  /** Shows auto-dismiss countdown bar on timed toasts. */
  @property({ type: Boolean, reflect: true }) showProgress = false;
  /** Pauses auto-dismiss while the list is hovered. */
  @property({ type: Boolean, reflect: true }) pauseOnHover = false;
  /** Pauses auto-dismiss while the document is hidden. */
  @property({ type: Boolean, reflect: true, converter: defaultTruePresenceConverter })
  pauseWhenHidden = true;
  /** Pins stack expansion after clicking the pile. */
  @property({ type: Boolean, reflect: true }) expandOnClick = false;
  /** Shows overflow count badge in stack layout. */
  @property({ type: Boolean, reflect: true }) showOverflowCount = false;
  /** Enables swipe-to-dismiss on each toast. */
  @property({ type: Boolean, reflect: true }) swipeDismiss = false;

  @query("vu-notification")
  private _host?: VuNotification;

  @provide({ context: notificationContext })
  private _ctx!: NotificationContextValue;

  /** One object for the whole life: the registry keeps the order in which providers connected. */
  private readonly _registration: ProviderRegistration = {
    api: createNotificationApi(() => this._host ?? null),
    getHost: () => this._host ?? null,
  };
  /** Id this provider is currently registered under (null when not registered). */
  private _registeredId: string | null = null;

  override connectedCallback(): void {
    super.connectedCallback();
    this._bindApi();
  }

  override updated(): void {
    this._bindApi();
  }

  override disconnectedCallback(): void {
    if (this._registeredId !== null) {
      unregisterNotificationProvider(this._registeredId, this._registration);
      this._registeredId = null;
    }
    super.disconnectedCallback();
  }

  private _bindApi(): void {
    if (!this.isConnected) return;
    const id = (this.providerId ?? "").trim();
    // `providerId` changed: stop routing the old id to this provider.
    if (this._registeredId !== null && this._registeredId !== id) {
      unregisterNotificationProvider(this._registeredId, this._registration);
    }
    this._ctx = { notify: this._registration.api, host: this._host ?? null };
    registerNotificationProvider(id, this._registration);
    this._registeredId = id;
  }

  override render() {
    return html`
      <slot></slot>
      <vu-notification
        .position=${this.position}
        .layout=${this.layout}
        .defaultDuration=${this.defaultDuration}
        .maxVisible=${this.maxVisible}
        .visibleToasts=${this.visibleToasts}
        .closable=${this.closable}
        .mergeDuplicates=${this.mergeDuplicates}
        .showProgress=${this.showProgress}
        .pauseOnHover=${this.pauseOnHover}
        .pauseWhenHidden=${this.pauseWhenHidden}
        .expandOnClick=${this.expandOnClick}
        .showOverflowCount=${this.showOverflowCount}
        .swipeDismiss=${this.swipeDismiss}
      ></vu-notification>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-notification-provider": VuNotificationProvider;
  }
}
