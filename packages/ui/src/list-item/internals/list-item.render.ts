import { html, nothing, type TemplateResult } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { ICONS } from "../../internals/icon.js";
import { msg } from "../../internals/utils/localize.js";
import { safeUrl } from "../../internals/utils/safe-url.js";
import type { VuAvatarSize } from "../../avatar/avatar.types.js";
import type { VuListitem } from "../list-item.js";
import type { VuListitemSwipeSide } from "../list-item.types.js";

export type ListItemRenderHost = Pick<
  VuListitem,
  | "avatar"
  | "label"
  | "hint"
  | "href"
  | "target"
  | "disabled"
  | "selected"
  | "itemTabIndex"
  | "size"
> & {
  readonly _isLink: boolean;
  readonly _rowRole: "listitem" | "option" | "group";
  readonly _avatarSize: VuAvatarSize;
  readonly _effectiveRel: () => string | undefined;
  readonly _effectiveName: string;
  _onActivate: (event: Event) => void;
  _onKeydown: (event: KeyboardEvent) => void;
  _onActionsKeydown: (event: KeyboardEvent) => void;
  _onActionsClick: (event: Event) => void;
  _keepLinkClosed: () => void;
  readonly _swipeSide: VuListitemSwipeSide | "";
  _hasSwipe: (side: VuListitemSwipeSide) => boolean;
  _onSwipeToggle: (side: VuListitemSwipeSide, event: MouseEvent) => void;
  _onSwipeActionClick: (event: Event) => void;
  _onSwipeActionKeydown: (event: KeyboardEvent) => void;
};

function rowA11y(host: ListItemRenderHost) {
  const isOption = host._rowRole === "option";
  return {
    role: host._rowRole,
    tabindex: host.disabled ? nothing : String(host.itemTabIndex),
    ariaSelected: isOption ? (host.selected ? "true" : "false") : nothing,
    ariaDisabled: host.disabled ? "true" : "false",
  };
}

function renderStart(host: ListItemRenderHost): TemplateResult {
  const showFallback = !!host.avatar.trim();
  return html`
    <div part="start" class=${showFallback ? "has-fallback" : nothing}>
      <slot name="start">
        ${
          showFallback
            ? html`
                <vu-avatar
                  part="avatar"
                  .src=${host.avatar}
                  .name=${host._effectiveName}
                  .size=${host._avatarSize}
                  .alt=${""}
                ></vu-avatar>
              `
            : nothing
        }
      </slot>
    </div>
  `;
}

function renderStack(host: ListItemRenderHost): TemplateResult {
  return html`
    <div part="stack">
      <div part="label">
        ${
          /* `label` wins; the default slot is the label only when the prop is empty. As slot
             fallback, the prop would vanish behind the whitespace text nodes that markup around
             a slotted start / actions child assigns to the default slot. */
          host.label ? host.label : html`<slot></slot>`
        }
      </div>
      <div part="hint" class=${host.hint.trim() ? "has-text" : nothing}>
        <slot name="hint">${host.hint}</slot>
      </div>
    </div>
  `;
}

function renderActions(host: ListItemRenderHost): TemplateResult {
  return html`
    <div
      part="actions"
      @click=${host._onActionsClick}
      @auxclick=${host._keepLinkClosed}
      @keydown=${host._onActionsKeydown}
    >
      <slot name="actions"></slot>
    </div>
  `;
}

/** Actions that sit outside the row's edge until the row moves aside. */
function renderSwipeActions(
  host: ListItemRenderHost,
  side: VuListitemSwipeSide,
): TemplateResult | typeof nothing {
  if (!host._hasSwipe(side)) return nothing;
  return html`
    <div
      class="swipe-actions"
      part=${`swipe-${side}`}
      @click=${host._onSwipeActionClick}
      @auxclick=${host._keepLinkClosed}
      @keydown=${host._onSwipeActionKeydown}
    >
      <slot name=${`swipe-${side}`}></slot>
    </div>
  `;
}

function swipeToggleLabel(host: ListItemRenderHost, side: VuListitemSwipeSide): string {
  const both = host._hasSwipe("start") && host._hasSwipe("end");
  if (!both) return msg("Show actions", { desc: "Button that shows the actions of a list row." });
  return side === "start"
    ? msg("Show actions at the start", {
        desc: "Button that shows the first of two groups of actions of a list row.",
      })
    : msg("Show actions at the end", {
        desc: "Button that shows the second of two groups of actions of a list row.",
      });
}

/** The way to the actions without a swipe; in a list it shares the row's roving tab stop. */
function renderSwipeToggle(
  host: ListItemRenderHost,
  side: VuListitemSwipeSide,
): TemplateResult | typeof nothing {
  if (!host._hasSwipe(side)) return nothing;
  const reachable = host._rowRole === "group" || host.itemTabIndex === 0;
  return html`
    <button
      type="button"
      class="swipe-toggle"
      part="swipe-toggle"
      tabindex=${reachable ? nothing : "-1"}
      aria-label=${swipeToggleLabel(host, side)}
      aria-expanded=${host._swipeSide === side ? "true" : "false"}
      ?disabled=${host.disabled}
      @click=${(event: MouseEvent) => host._onSwipeToggle(side, event)}
      @auxclick=${host._keepLinkClosed}
      @keydown=${host._onSwipeActionKeydown}
    >
      <vu-icon aria-hidden="true" .icon=${ICONS.ellipsis}></vu-icon>
    </button>
  `;
}

export function renderListItemRow(host: ListItemRenderHost): TemplateResult {
  const a11y = rowA11y(host);
  /* Link rows navigate: they end with a decorative disclosure chevron (list accessory). */
  const chevron = host._isLink
    ? html`<vu-icon class="chevron" aria-hidden="true" .icon=${ICONS.chevronRight}></vu-icon>`
    : nothing;
  /* A selected option ends with a checkmark (choice lists), not just a tint. The other options
     keep its place free, so nothing in the row moves on selection. */
  const selected = a11y.ariaSelected === "true";
  const check =
    selected || a11y.ariaSelected === "false"
      ? html`<vu-icon
          class="check"
          part=${selected ? "check" : nothing}
          aria-hidden="true"
          .icon=${ICONS.check}
        ></vu-icon>`
      : nothing;
  const content = html`
    ${renderSwipeActions(host, "start")} ${renderSwipeToggle(host, "start")} ${renderStart(host)}
    ${renderStack(host)} ${renderActions(host)} ${check} ${chevron}
    ${renderSwipeToggle(host, "end")} ${renderSwipeActions(host, "end")}
  `;

  /* Plain lists: the row role lives on a wrapper so the anchor keeps its native link
     semantics; outside a list there is no role and the link is a normal tab stop. Listbox options keep the role on the anchor (option children are
     presentational, and focus must sit on the option). */
  if (host._isLink && host._rowRole !== "option") {
    const inList = host._rowRole === "listitem";
    return html`
      <div class="row" role=${inList ? "listitem" : nothing}>
        <a
          part="base"
          href=${ifDefined(
            host.disabled ? undefined : safeUrl(host.href, { source: "vu-listitem href" }),
          )}
          target=${host.target || nothing}
          rel=${host._effectiveRel() ?? nothing}
          tabindex=${inList ? a11y.tabindex : nothing}
          aria-disabled=${host.disabled ? "true" : nothing}
          @click=${host._onActivate}
          @keydown=${host._onKeydown}
        >
          ${content}
        </a>
      </div>
    `;
  }

  if (host._isLink) {
    return html`
      <a
        part="base"
        role=${a11y.role}
        href=${ifDefined(
          host.disabled ? undefined : safeUrl(host.href, { source: "vu-listitem href" }),
        )}
        target=${host.target || nothing}
        rel=${host._effectiveRel() ?? nothing}
        tabindex=${a11y.tabindex}
        aria-selected=${a11y.ariaSelected}
        aria-disabled=${a11y.ariaDisabled}
        @click=${host._onActivate}
        @keydown=${host._onKeydown}
      >
        ${content}
      </a>
    `;
  }

  return html`
    <div
      part="base"
      role=${a11y.role}
      tabindex=${a11y.tabindex}
      aria-selected=${a11y.ariaSelected}
      aria-disabled=${a11y.ariaDisabled}
      @click=${host._onActivate}
      @keydown=${host._onKeydown}
    >
      ${content}
    </div>
  `;
}
