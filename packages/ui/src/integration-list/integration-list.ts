import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { VuButton } from "../button/button.js";
import { VuSwitch } from "../switch/switch.js";
import { VuDropdown } from "../dropdown/dropdown.js";
import { VuDropdownItem } from "../dropdown-item/dropdown-item.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import type {
  VuIntegration,
  VuIntegrationDetail,
  VuIntegrationStatus,
  VuIntegrationToggleDetail,
} from "./integration-list.types.js";
import { integrationListStyles } from "./integration-list.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { drawMark, renderDrawnMark } from "../internals/styles/drawn-mark.css.js";
import { captureSwap } from "../internals/utils/content-swap.js";

export type {
  VuIntegration,
  VuIntegrationDetail,
  VuIntegrationStatus,
  VuIntegrationToggleDetail,
} from "./integration-list.types.js";

/**
 * @element vu-integration-list
 * @summary A settings list for integrations (MCP servers, skills, hooks, plugins): status, on/off, sign in, retry, edit and remove.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/integration-list
 * @dependency vu-icon
 * @dependency vu-button
 * @dependency vu-switch
 * @dependency vu-dropdown
 * @dependency vu-dropdown-item
 * @property {VuIntegration[]} items - Integrations.
 * @property {string} heading - Section title.
 * @property {string} addLabel - Shows an Add button with this text (fires `vu-add`).
 * @property {boolean} readonly - View only (for example set by an organization policy): no switches or actions. Default: `false`.
 * @fires {CustomEvent<VuIntegrationToggleDetail>} vu-toggle - Turned on or off.
 * @fires {CustomEvent<VuIntegrationDetail>} vu-sign-in - Sign in to an integration that needs it.
 * @fires {CustomEvent<VuIntegrationDetail>} vu-retry - Retry a failed connection.
 * @fires {CustomEvent<VuIntegrationDetail>} vu-edit - Edit an integration.
 * @fires {CustomEvent<VuIntegrationDetail>} vu-remove - Remove an integration.
 * @fires {CustomEvent<void>} vu-add - Add an integration.
 * @csspart base - The section.
 * @csspart item - One row.
 */
@customElement("vu-integration-list")
@localized()
@withComponentPresets
export class VuIntegrationList extends LitElement {
  static override styles = integrationListStyles;
  static dependencies = {
    "vu-icon": VuIcon,
    "vu-button": VuButton,
    "vu-switch": VuSwitch,
    "vu-dropdown": VuDropdown,
    "vu-dropdown-item": VuDropdownItem,
  };

  /** Integrations. */
  @property({ attribute: false }) items: VuIntegration[] = [];
  /** Section title. */
  @property({ type: String }) heading = "";
  /** Add button text. */
  @property({ type: String }) addLabel = "";
  /** View only. */
  @property({ type: Boolean, reflect: true }) readonly = false;

  private _swaps: (() => void)[] = [];

  /** A new status of a row that stays in its place changes there, as one movement. */
  protected override willUpdate(changed: PropertyValues<this>): void {
    const before = changed.get("items");
    if (!before || !this.hasUpdated) return;
    const boxes = this.renderRoot.querySelectorAll<HTMLElement>(".status");
    this._swaps = this.items.flatMap((it, i) => {
      const old = before[i];
      const box = boxes[i];
      if (!box || old?.id !== it.id || old.status === it.status) return [];
      const swap = captureSwap(box, { width: true });
      return () => {
        swap();
        if (it.status === "connected") drawMark(box);
      };
    });
  }

  protected override updated(): void {
    for (const play of this._swaps.splice(0)) play();
  }

  private _emit<T>(type: string, detail: T) {
    this.dispatchEvent(new CustomEvent<T>(type, { detail, bubbles: true, composed: true }));
  }

  private _statusText(s: VuIntegrationStatus): string {
    switch (s) {
      case "connected":
        return msg("Connected", { desc: "Integration status." });
      case "connecting":
        return msg("Connecting…", { desc: "Integration status." });
      case "needs-auth":
        return msg("Needs sign-in", { desc: "Integration status." });
      case "error":
        return msg("Couldn't connect", { desc: "Integration status." });
      default:
        return msg("Off", { desc: "Integration status." });
    }
  }

  private _row(it: VuIntegration) {
    const id = it.id;
    return html`<li part="item" data-status=${it.status}>
      <span class="icon" aria-hidden="true"><vu-icon icon=${it.icon || ICONS.plug}></vu-icon></span>
      <div class="body">
        <span class="name" title=${it.name}>${it.name}</span>
        ${it.description ? html`<span class="description" title=${it.description}>${it.description}</span>` : nothing}
        <span class="meta">
          <span class="status"
            ><span class="state" data-status=${it.status}
              ><span class="dot" aria-hidden="true"
                >${it.status === "connected" ? renderDrawnMark("check", true) : nothing}</span
              >${this._statusText(it.status)}</span
            ></span
          >
          ${it.detail ? html`<span class="detail">${it.detail}</span>` : nothing}
        </span>
        ${it.status === "error" && it.errorText ? html`<span class="error">${it.errorText}</span>` : nothing}
      </div>
      ${
        this.readonly
          ? nothing
          : html`<div class="actions">
              ${
                it.status === "needs-auth"
                  ? html`<vu-button
                      size="sm"
                      variant="soft"
                      @click=${() => this._emit<VuIntegrationDetail>("vu-sign-in", { id })}
                      >${msg("Sign In", { desc: "Sign in to an integration." })}</vu-button
                    >`
                  : it.status === "error"
                    ? html`<vu-button
                        size="sm"
                        variant="soft"
                        @click=${() => this._emit<VuIntegrationDetail>("vu-retry", { id })}
                        >${msg("Retry", { desc: "Retry chat message." })}</vu-button
                      >`
                    : nothing
              }
              <vu-switch
                size="sm"
                label=${msg(str`Use ${it.name}`, { desc: "Turn an integration on or off." })}
                ?checked=${it.enabled}
                @vu-change=${(e: CustomEvent<{ checked: boolean }>) =>
                  this._emit<VuIntegrationToggleDetail>("vu-toggle", {
                    id,
                    enabled: e.detail.checked,
                  })}
              ></vu-switch>
              <vu-dropdown
                size="sm"
                align="end"
                @vu-select=${(e: CustomEvent<{ value: string }>) => {
                  e.stopPropagation();
                  this._emit<VuIntegrationDetail>(
                    e.detail.value === "remove" ? "vu-remove" : "vu-edit",
                    { id },
                  );
                }}
              >
                <vu-button
                  slot="trigger"
                  size="sm"
                  variant="ghost"
                  iconOnly
                  label=${msg(str`More for ${it.name}`, { desc: "Integration actions menu." })}
                >
                  <vu-icon icon=${ICONS.ellipsis} aria-hidden="true"></vu-icon>
                </vu-button>
                <vu-dropdown-item
                  value="edit"
                  label=${msg("Edit", { desc: "Edit the plan steps." })}
                  startIcon=${ICONS.edit}
                ></vu-dropdown-item>
                <vu-dropdown-item
                  value="remove"
                  color="danger"
                  label=${msg("Remove", { desc: "Label for removing a file from the paired picker selection." })}
                  startIcon=${ICONS.trash}
                ></vu-dropdown-item>
              </vu-dropdown>
            </div>`
      }
    </li>`;
  }

  override render() {
    return html`
      <section part="base" aria-label=${this.heading || nothing}>
        ${
          this.heading || (this.addLabel && !this.readonly)
            ? html`<div class="head">
                ${this.heading ? html`<h3>${this.heading}</h3>` : html`<span></span>`}
                ${
                  this.addLabel && !this.readonly
                    ? html`<vu-button
                        size="sm"
                        variant="soft"
                        @click=${() => this.dispatchEvent(new CustomEvent("vu-add", { bubbles: true, composed: true }))}
                      >
                        <vu-icon slot="start" icon=${ICONS.increment} aria-hidden="true"></vu-icon
                        >${this.addLabel}
                      </vu-button>`
                    : nothing
                }
              </div>`
            : nothing
        }
        ${
          this.items.length
            ? html`<ul>
                ${this.items.map((it) => this._row(it))}
              </ul>`
            : html`<p class="empty">
                ${msg("Nothing added yet.", { desc: "Integration list is empty." })}
              </p>`
        }
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-integration-list": VuIntegrationList;
  }
}
