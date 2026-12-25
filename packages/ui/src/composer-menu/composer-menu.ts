import { html, LitElement, nothing } from "lit";
import { localized } from "@lit/localize";
import { customElement, property } from "lit/decorators.js";
import { VuButton } from "../button/button.js";
import { VuDropdown } from "../dropdown/dropdown.js";
import { VuDropdownItem } from "../dropdown-item/dropdown-item.js";
import { VuDivider } from "../divider/divider.js";
import { VuIcon } from "../icon/icon.js";
import { ICONS } from "../internals/icon.js";
import { msg } from "../internals/utils/localize.js";
import type {
  VuComposerAction,
  VuComposerActionDetail,
  VuComposerMenuChangeDetail,
  VuComposerSubmenu,
} from "./composer-menu.types.js";
import { composerMenuStyles } from "./composer-menu.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuComposerAction,
  VuComposerActionDetail,
  VuComposerChoice,
  VuComposerMenuChangeDetail,
  VuComposerSubmenu,
} from "./composer-menu.types.js";

/**
 * @element vu-composer-menu
 * @summary The composer's "+" menu: actions such as adding files, and submenus such as mode, agent and permissions.
 * @status experimental
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/composer-menu
 * @dependency vu-button
 * @dependency vu-dropdown
 * @dependency vu-dropdown-item
 * @dependency vu-divider
 * @dependency vu-icon
 * @property {VuComposerAction[]} actions - Direct actions at the top.
 * @property {VuComposerSubmenu[]} menus - Submenus below a divider; each row shows its current choice.
 * @property {string} label - Accessible name of the button. Default: localized "Add".
 * @property {boolean} disabled - Blocks the menu. Default: `false`.
 * @fires {CustomEvent<VuComposerActionDetail>} vu-action - An action was chosen.
 * @fires {CustomEvent<VuComposerMenuChangeDetail>} vu-menu-change - A submenu choice changed.
 * @csspart trigger - The "+" button.
 */
@customElement("vu-composer-menu")
@localized()
@withComponentPresets
export class VuComposerMenu extends LitElement {
  static override styles = composerMenuStyles;
  static dependencies = {
    "vu-button": VuButton,
    "vu-dropdown": VuDropdown,
    "vu-dropdown-item": VuDropdownItem,
    "vu-divider": VuDivider,
    "vu-icon": VuIcon,
  };

  /** Direct actions. */
  @property({ attribute: false }) actions: VuComposerAction[] = [];
  /** Submenus. */
  @property({ attribute: false }) menus: VuComposerSubmenu[] = [];
  /** Accessible name. */
  @property({ type: String }) label = "";
  /** Blocks the menu. */
  @property({ type: Boolean }) disabled = false;

  private _emit<T>(type: string, detail: T) {
    this.dispatchEvent(new CustomEvent<T>(type, { detail, bubbles: true, composed: true }));
  }

  private _choose(menu: VuComposerSubmenu, value: string) {
    if (menu.selected === value) return;
    this.menus = this.menus.map((m) => (m.value === menu.value ? { ...m, selected: value } : m));
    this._emit<VuComposerMenuChangeDetail>("vu-menu-change", { menu: menu.value, value });
  }

  override render() {
    const name = this.label || msg("Add", { desc: "Composer plus menu name." });
    /* No layout during server rendering: assume left-to-right until the browser renders. */
    const rtl =
      typeof getComputedStyle === "function" && getComputedStyle(this).direction === "rtl";
    return html`
      <vu-dropdown
        size="sm"
        width="16rem"
        placement="top"
        align="start"
        ?disabled=${this.disabled}
        @vu-select=${(e: CustomEvent<{ value: string }>) => {
          e.stopPropagation();
          if (this.actions.some((a) => a.value === e.detail.value)) {
            this._emit<VuComposerActionDetail>("vu-action", { value: e.detail.value });
          }
        }}
      >
        <vu-button
          slot="trigger"
          part="trigger"
          variant="ghost"
          size="sm"
          iconOnly
          radius="full"
          label=${name}
          ?disabled=${this.disabled}
        >
          <vu-icon icon=${ICONS.increment} aria-hidden="true"></vu-icon>
        </vu-button>
        ${this.actions.map(
          (a) =>
            html`<vu-dropdown-item
              value=${a.value}
              label=${a.label}
              startIcon=${a.icon ?? ""}
              shortcut=${a.shortcut ?? ""}
              ?disabled=${!!a.disabled}
            ></vu-dropdown-item>`,
        )}
        ${this.actions.length && this.menus.length ? html`<vu-divider></vu-divider>` : nothing}
        ${this.menus.map((m) => {
          const current = m.options.find((o) => o.value === m.selected) ?? m.options[0];
          return html`<vu-dropdown-item
            label=${m.label}
            hint=${current?.label ?? ""}
            startIcon=${m.icon ?? ""}
          >
            <vu-dropdown
              slot="submenu"
              placement=${rtl ? "left" : "right"}
              align="start"
              size="sm"
              width="18rem"
              @vu-select=${(e: CustomEvent<{ value: string }>) => {
                e.stopPropagation();
                this._choose(m, e.detail.value);
              }}
            >
              ${m.options.map(
                (o) =>
                  html`<vu-dropdown-item
                    kind="radio"
                    value=${o.value}
                    label=${o.label}
                    hint=${o.description ?? ""}
                    ?checked=${o.value === current?.value}
                  ></vu-dropdown-item>`,
              )}
            </vu-dropdown>
          </vu-dropdown-item>`;
        })}
      </vu-dropdown>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-composer-menu": VuComposerMenu;
  }
}
