import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import { VuIcon } from "../icon/icon.js";
import { VuButton } from "../button/button.js";
import { VuCodeBlock } from "../code-block/code-block.js";
import { VuCodeDiff } from "../code-diff/code-diff.js";
import { VuTab } from "../tab/tab.js";
import { VuRegionSelect } from "../region-select/region-select.js";

import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import { resolveIsRtl } from "../internals/utils/dir.js";
import { prefersReducedMotion } from "../internals/utils/motion.js";
import { crossFadeViews, slideVersion } from "./internals/artifact-view-motion.js";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import type {
  VuArtifactDevice,
  VuArtifactVersion,
  VuArtifactVersionDetail,
  VuArtifactView,
  VuArtifactViewDetail,
} from "./artifact-panel.types.js";
import { artifactPanelStyles } from "./artifact-panel.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { ignoreNestedOpenEvents } from "../internals/utils/nested-open-events.js";

export type {
  VuArtifactDevice,
  VuArtifactVersion,
  VuArtifactVersionDetail,
  VuArtifactView,
  VuArtifactViewDetail,
} from "./artifact-panel.types.js";

/** In this order in the page, so that a view never moves in it: that would reload its content. */
const VIEWS: readonly VuArtifactView[] = ["preview", "code", "compare"];

/**
 * @element vu-artifact-panel
 * @summary An artifact panel for something an agent made, with preview and code views, version history, comparison and restore.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/artifact-panel
 * @dependency vu-icon
 * @dependency vu-button
 * @dependency vu-code-block
 * @dependency vu-code-diff
 * @dependency vu-tab
 * @slot - Preview of the shown version (the host swaps it on `vu-version-change`).
 * @property {string} heading - Artifact name.
 * @property {VuArtifactVersion[]} versions - Versions, oldest first; the last is current.
 * @property {string} value - Shown version id. Default: the latest.
 * @property {VuArtifactView} view - `preview`, `code` or `compare` (with the previous version). Default: `"preview"`.
 * @property {boolean} closable - Shows Close. Default: `true`.
 * @property {boolean} annotatable - Adds Annotate in Preview: drag over the preview to mark an area and ask about it (`vu-region-ask` bubbles up). Default: `false`.
 * @property {boolean} devices - Adds desktop / tablet / phone widths in Preview. Default: `false`.
 * @property {VuArtifactDevice} device - Preview width. Default: `"desktop"`.
 * @dependency vu-region-select
 * @fires {CustomEvent<VuArtifactVersionDetail>} vu-version-change - A different version is shown.
 * @fires {CustomEvent<VuArtifactViewDetail>} vu-view-change - The view changed.
 * @fires {CustomEvent<VuArtifactVersionDetail>} vu-restore - Make the shown older version current.
 * @fires {CustomEvent<void>} vu-close - Close the panel.
 * @csspart base - The panel.
 * @csspart header - Title and controls.
 * @csspart body - Preview, code or comparison.
 * @csspart banner - Older-version notice.
 */
@customElement("vu-artifact-panel")
@localized()
@withComponentPresets
export class VuArtifactPanel extends LitElement {
  static override styles = artifactPanelStyles;
  static dependencies = {
    "vu-icon": VuIcon,
    "vu-button": VuButton,
    "vu-code-block": VuCodeBlock,
    "vu-code-diff": VuCodeDiff,
    "vu-tab": VuTab,
    "vu-region-select": VuRegionSelect,
  };

  /** Artifact name. */
  @property({ type: String }) heading = "";
  /** Versions, oldest first. */
  @property({ attribute: false }) versions: VuArtifactVersion[] = [];
  /** Shown version id. */
  @property({ type: String }) value = "";
  /** View. */
  @property({ type: String, reflect: true }) view: VuArtifactView = "preview";
  /** Shows Close. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter }) closable = true;
  /** Adds Annotate in Preview. */
  @property({ type: Boolean }) annotatable = false;
  /** Adds preview widths. */
  @property({ type: Boolean }) devices = false;
  /** Preview width. */
  @property({ type: String, reflect: true }) device: VuArtifactDevice = "desktop";

  @state() private _annotating = false;

  /** The view that fades out, still rendered. */
  private _leaving: VuArtifactView | null = null;
  private _scrollTop = 0;
  /** The last view was picked with the pointer. */
  private _pointer = false;
  /** 1 while a newer version comes in, -1 for an older one. */
  private _slide = 0;

  constructor() {
    super();
    ignoreNestedOpenEvents(this);
  }

  private get _bodyEl(): HTMLElement | null {
    return this.renderRoot?.querySelector<HTMLElement>('[part="body"]') ?? null;
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (!changed.has("view")) return;
    /* A view set from code shows at once. */
    if (changed.get("view") !== this._leaving) this._leaving = null;
    this._scrollTop = this._bodyEl?.scrollTop ?? 0;
  }

  protected override updated(changed: PropertyValues<this>): void {
    const slide = this._slide;
    this._slide = 0;
    const body = this._bodyEl!;
    const layer = body.querySelector<HTMLElement>(".layer:not(.leaving)")!;
    if (changed.has("view") && this._leaving) {
      const leaving = body.querySelector<HTMLElement>(".leaving")!;
      crossFadeViews(body, leaving, layer, this._scrollTop, () => this._endLeaving());
    } else if (slide) slideVersion(body, layer, resolveIsRtl(this) ? -slide : slide);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._endLeaving();
  }

  private _endLeaving(): void {
    if (!this._leaving) return;
    this._leaving = null;
    this.requestUpdate();
  }

  private get _index(): number {
    const i = this.versions.findIndex((v) => v.id === this.value);
    return i < 0 ? this.versions.length - 1 : i;
  }

  private _emit<T>(type: string, detail?: T) {
    this.dispatchEvent(new CustomEvent<T>(type, { detail, bubbles: true, composed: true }));
  }

  private _go(i: number, press: MouseEvent) {
    const v = this.versions[i];
    if (!v || i === this._index) return;
    /* From the keyboard it changes at once. */
    const moves = press.detail > 0 && !prefersReducedMotion();
    this._pointer = moves;
    this._slide = moves ? Math.sign(i - this._index) : 0;
    this.value = v.id;
    if (this.view === "compare" && i === 0) this._setView("code");
    this._emit<VuArtifactVersionDetail>("vu-version-change", { id: v.id });
  }

  private _setView(view: VuArtifactView) {
    if (view === this.view) return;
    this._leaving = this._pointer && !prefersReducedMotion() ? this.view : null;
    this.view = view;
    this._emit<VuArtifactViewDetail>("vu-view-change", { view });
  }

  private _iconButton(
    icon: string,
    name: string,
    onClick: (e: MouseEvent) => void,
    disabled = false,
  ) {
    return html`<button
      type="button"
      class="icon-btn"
      aria-label=${name}
      title=${name}
      ?disabled=${disabled}
      @click=${onClick}
    >
      <vu-icon icon=${icon} aria-hidden="true"></vu-icon>
    </button>`;
  }

  private _body(
    view: VuArtifactView,
    current: VuArtifactVersion | undefined,
    previous: VuArtifactVersion | undefined,
  ) {
    if (view === "code") {
      return current?.code != null
        ? html`<vu-code-block
            plain
            lineNumbers
            language=${current.language ?? ""}
            .code=${current.code}
          ></vu-code-block>`
        : html`<p class="empty">
            ${msg("No code for this version.", { desc: "Artifact has no code." })}
          </p>`;
    }
    if (view === "compare") {
      return previous?.code != null && current?.code != null
        ? html`<vu-code-diff
            language=${current.language ?? ""}
            .original=${previous.code}
            .modified=${current.code}
          ></vu-code-diff>`
        : html`<p class="empty">
            ${msg("Nothing to compare with.", { desc: "No previous version." })}
          </p>`;
    }
    return html`<div class="screen">
      <vu-region-select
        .active=${this._annotating}
        @vu-region-ask=${() => (this._annotating = false)}
        @vu-region-cancel=${() => (this._annotating = false)}
        ><slot></slot
      ></vu-region-select>
    </div>`;
  }

  override render() {
    const i = this._index;
    const n = this.versions.length;
    const current = this.versions[i];
    const previous = i > 0 ? this.versions[i - 1] : undefined;
    const latest = i === n - 1;
    const title = this.heading || msg("Artifact", { desc: "Artifact panel name." });
    const views: [VuArtifactView, string][] = [
      ["preview", msg("Preview", { desc: "Artifact view." })],
      ["code", msg("Code", { desc: "Artifact view." })],
      ["compare", msg("Changes", { desc: "Artifact view: compare with the previous version." })],
    ];
    return html`
      <section part="base" aria-label=${title}>
        <div part="header">
          <span class="title">${title}</span>
          ${
            n > 1
              ? html`<div
                  class="versions"
                  role="group"
                  aria-label=${msg("Versions", { desc: "Artifact versions group." })}
                >
                  ${this._iconButton(ICONS.chevronLeft, msg("Previous Version", { desc: "Previous AI reply version." }), (e) => this._go(i - 1, e), i === 0)}
                  <span class="version" aria-live="polite"
                    >${msg(str`Version ${i + 1} of ${n}`, { desc: "Artifact version position." })}</span
                  >
                  ${this._iconButton(ICONS.chevronRight, msg("Next Version", { desc: "Next AI reply version." }), (e) => this._go(i + 1, e), latest)}
                </div>`
              : nothing
          }
          <div class="tools">
            ${
              this.view === "preview" && this.devices
                ? html`<vu-tab
                    class="devices"
                    size="sm"
                    iconOnly
                    label=${msg("Preview width", { desc: "Preview width options group." })}
                    .states=${[
                      {
                        value: "desktop",
                        icon: ICONS.deviceDesktop,
                        ariaLabel: msg("Desktop Width", { desc: "Preview width option." }),
                      },
                      {
                        value: "tablet",
                        icon: ICONS.deviceTablet,
                        ariaLabel: msg("Tablet Width", { desc: "Preview width option." }),
                      },
                      {
                        value: "mobile",
                        icon: ICONS.devicePhone,
                        ariaLabel: msg("Phone Width", { desc: "Preview width option." }),
                      },
                    ]}
                    .value=${this.device}
                    @vu-change=${(e: CustomEvent<{ value: string }>) => {
                      e.stopPropagation();
                      this.device = e.detail.value as VuArtifactDevice;
                    }}
                  ></vu-tab>`
                : nothing
            }
            ${
              this.view === "preview" && this.annotatable
                ? html`<button
                    type="button"
                    class="icon-btn annotate"
                    aria-pressed=${this._annotating ? "true" : "false"}
                    aria-label=${msg("Annotate", { desc: "Mark an area of the preview to ask about." })}
                    title=${msg("Annotate", { desc: "Mark an area of the preview to ask about." })}
                    @click=${() => (this._annotating = !this._annotating)}
                  >
                    <vu-icon icon=${ICONS.region} aria-hidden="true"></vu-icon>
                  </button>`
                : nothing
            }
            <vu-tab
              class="views"
              size="sm"
              label=${msg("View", { desc: "Label for opening a full-size file preview." })}
              .states=${views.map(([v, label]) => ({ value: v, label, disabled: v === "compare" && !previous }))}
              .value=${this.view}
              @pointerdown=${() => (this._pointer = true)}
              @keydown=${() => (this._pointer = false)}
              @vu-change=${(e: CustomEvent<{ value: string }>) => {
                e.stopPropagation();
                this._setView(e.detail.value as VuArtifactView);
              }}
            ></vu-tab>
          </div>
          ${
            this.closable
              ? this._iconButton(
                  ICONS.close,
                  msg("Close", { desc: "Tutorial close button label." }),
                  () => this._emit("vu-close"),
                )
              : nothing
          }
        </div>
        ${
          !latest && current
            ? html`<div part="banner">
                <span
                  >${msg(str`You're viewing version ${i + 1}.`, { desc: "Older artifact version notice." })}
                  ${current.note ? html`<span class="note">${current.note}</span>` : nothing}</span
                >
                <vu-button
                  size="sm"
                  variant="soft"
                  @click=${() => this._emit<VuArtifactVersionDetail>("vu-restore", { id: current.id })}
                  >${msg("Restore This Version", { desc: "Make an older artifact version current." })}</vu-button
                >
                <vu-button size="sm" variant="ghost" @click=${(e: MouseEvent) => this._go(n - 1, e)}
                  >${msg("Back to Latest", { desc: "Show the newest artifact version." })}</vu-button
                >
              </div>`
            : current?.note
              ? html`<div class="latest-note">${current.note}</div>`
              : nothing
        }
        <div part="body">
          ${repeat(
            VIEWS.filter((view) => view === this.view || view === this._leaving),
            (view) => view,
            (view) =>
              html`<div
                class="layer ${view === this.view ? "" : "leaving"}"
                data-view=${view}
                ?inert=${view !== this.view}
              >
                ${this._body(view, current, previous)}
              </div>`,
          )}
        </div>
      </section>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-artifact-panel": VuArtifactPanel;
  }
}
