import { html, LitElement, nothing, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { VuIcon } from "../icon/icon.js";
import { VuButton } from "../button/button.js";
import { VuTextShimmer } from "../text-shimmer/text-shimmer.js";
import { ICONS } from "../internals/icon.js";
import { msg, str } from "../internals/utils/localize.js";
import { isComposingKey } from "../internals/utils/composition.js";
import {
  FILE_KIND_LETTER,
  fileKindName,
  fileKindStyles,
  panelRowStyles,
  splitPath,
} from "../internals/ai/file-kind.js";
import { captureKeyed, glideKeyed, type KeyedRects } from "../internals/utils/keyed-glide.js";
import { readMotionDurationMs, readMotionEasing } from "../internals/utils/motion.js";
import type { VuScmCommitDetail, VuScmFile, VuScmFileDetail } from "./source-control.types.js";
import { sourceControlStyles } from "./source-control.style.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuFileKind,
  VuScmCommitDetail,
  VuScmFile,
  VuScmFileDetail,
} from "./source-control.types.js";

type Section = "staged" | "changes";

/** How long the commit button shows its tick. */
const COMMITTED_MS = 1600;

/**
 * @element vu-source-control
 * @summary A source control panel: branch, commit message with a generate action, and staged and unstaged files.
 * @status stable
 * @since 0.1.0
 * @documentation https://velkinui.com/docs/components/source-control
 * @dependency vu-icon
 * @dependency vu-button
 * @dependency vu-text-shimmer
 * @property {string} branch - Current branch.
 * @property {number} ahead - Commits not yet pushed. Default: `0`.
 * @property {number} behind - Commits not yet pulled. Default: `0`.
 * @property {string} message - Commit message.
 * @property {VuScmFile[]} staged - Files in the next commit.
 * @property {VuScmFile[]} changes - Changed files not staged.
 * @property {boolean} generating - A message is being written for the user. Default: `false`.
 * @fires {CustomEvent<VuScmCommitDetail>} vu-commit - Commit (button or Ctrl/⌘+Enter in the message).
 * @fires {CustomEvent<void>} vu-generate - Write a commit message from the staged changes.
 * @fires {CustomEvent<VuScmFileDetail>} vu-stage - Stage a file (`path` empty: all changes).
 * @fires {CustomEvent<VuScmFileDetail>} vu-unstage - Unstage a file (`path` empty: all staged).
 * @fires {CustomEvent<VuScmFileDetail>} vu-open - Open a file's changes.
 * @fires {CustomEvent<void>} vu-branch - The branch was pressed (switch or create a branch).
 * @fires {CustomEvent<void>} vu-sync - Push and pull.
 * @csspart base - The panel.
 * @csspart message - Commit message field.
 * @csspart commit - Commit button.
 * @csspart section - Staged or changes section.
 * @csspart file - One file row.
 */
@customElement("vu-source-control")
@localized()
@withComponentPresets
export class VuSourceControl extends LitElement {
  static override styles = [panelRowStyles, fileKindStyles, sourceControlStyles];
  static dependencies = {
    "vu-icon": VuIcon,
    "vu-button": VuButton,
    "vu-text-shimmer": VuTextShimmer,
  };

  /** Current branch. */
  @property({ type: String }) branch = "";
  /** Commits to push. */
  @property({ type: Number }) ahead = 0;
  /** Commits to pull. */
  @property({ type: Number }) behind = 0;
  /** Commit message. */
  @property({ type: String }) message = "";
  /** Staged files. */
  @property({ attribute: false }) staged: VuScmFile[] = [];
  /** Unstaged files. */
  @property({ attribute: false }) changes: VuScmFile[] = [];
  /** Writing a message. */
  @property({ type: Boolean, reflect: true }) generating = false;

  @state() private _collapsed = new Set<Section>();

  /** The focused element before an update, with its section and its place there (-1: the header). */
  private _focused: { el: Element; section: string; index: number } | null = null;

  /** Files in the commit the app is making, until they leave both lists. */
  private _committing: string[] | null = null;
  /** Size of the commit that has just succeeded: the button shows its tick. */
  @state() private _committed = 0;
  private _committedTimer = 0;

  /** The pointer staged or unstaged something: the next lists glide. */
  private _pressed = false;
  private _before: { rects: KeyedRects; staged: Set<string> } | null = null;

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    clearTimeout(this._committedTimer);
    this._committed = 0;
  }

  private _settleCommit(): void {
    const files = this._committing;
    if (!files) return;
    const has = (list: VuScmFile[]) => list.some((f) => files.includes(f.path));
    if (has(this.staged)) return;
    this._committing = null;
    /* Back among the changes: unstaged, not committed. */
    if (has(this.changes)) return;
    this._committed = files.length;
    clearTimeout(this._committedTimer);
    this._committedTimer = window.setTimeout(() => (this._committed = 0), COMMITTED_MS);
  }

  private _capture(staged: VuScmFile[]): void {
    const rects = this._pressed ? captureKeyed(this.renderRoot) : null;
    this._pressed = false;
    this._before = rects && { rects, staged: new Set(staged.map((f) => f.path)) };
  }

  private _glide(): void {
    const before = this._before;
    this._before = null;
    if (!before) return;
    const timing = {
      duration: readMotionDurationMs(this, "normal"),
      easing: readMotionEasing(this, "interactive"),
    };
    const staged = new Set(this.staged.map((f) => f.path));
    for (const el of glideKeyed(this.renderRoot, before.rects)) {
      const path = el.dataset["key"]!;
      if (staged.has(path) === before.staged.has(path)) continue;
      /* Passes over the rows between its old and its new place. */
      const over: Keyframe = { zIndex: 1, background: "var(--vu-color-surface)" };
      el.animate([over, over], timing);
    }
    for (const head of this.renderRoot.querySelectorAll<HTMLElement>(".section-head")) {
      if (!before.rects.has(head.dataset["key"]!)) head.animate?.([{ opacity: 0 }, {}], timing);
    }
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (this._committed && this._canCommit) this._committed = 0;
    if (this.hasUpdated && (changed.has("staged") || changed.has("changes"))) {
      this._settleCommit();
      this._capture(changed.get("staged") ?? this.staged);
    }
    this._focused = null;
    const el = this.shadowRoot?.activeElement;
    this._action = el?.matches('[part="commit"], .generate') ? (el as HTMLButtonElement) : null;
    if (!changed.has("staged") && !changed.has("changes")) return;
    const section = el?.closest<HTMLElement>('[part="section"]');
    if (!el || !section) return;
    const files = [...section.querySelectorAll('[part="file"]')];
    this._focused = {
      el,
      section: section.dataset.section!,
      index: files.indexOf(el.closest('[part="file"]')!),
    };
  }

  /** "Commit" or "Write Message" has the focus; both can be disabled by their own press. */
  private _action: HTMLButtonElement | null = null;

  protected override updated(): void {
    this._glide();
    /* The commit button is not disabled yet while it shows its tick. */
    if (this._action?.disabled || (this._committed && this._action?.matches('[part="commit"]'))) {
      this.renderRoot.querySelector<HTMLElement>('[part="message"]')?.focus();
    }
    const focused = this._focused;
    this._focused = null;
    if (!focused || focused.el.isConnected) return;
    /* The file moved: go on with the one that took its place, else with the other section. */
    const { section, index } = focused;
    const files = this.renderRoot.querySelectorAll<HTMLElement>(
      `[data-section="${section}"] [part="file"] .icon-btn`,
    );
    const next =
      files[Math.min(index, files.length - 1)] ??
      this.renderRoot.querySelector<HTMLElement>(".section-head .row-btn") ??
      this.renderRoot.querySelector<HTMLElement>('[part="message"]');
    next?.focus();
  }

  private _emit<T>(type: string, detail?: T) {
    this.dispatchEvent(new CustomEvent<T>(type, { detail, bubbles: true, composed: true }));
  }

  private get _canCommit(): boolean {
    return !!this.message.trim() && this.staged.length > 0 && !this.generating;
  }

  private _commit() {
    if (!this._canCommit) return;
    this._committing = this.staged.map((f) => f.path);
    this._emit<VuScmCommitDetail>("vu-commit", { message: this.message.trim() });
  }

  private _move(e: MouseEvent, stage: boolean, path: string) {
    this._pressed = e.detail > 0;
    this._emit<VuScmFileDetail>(stage ? "vu-stage" : "vu-unstage", { path });
  }

  private _file(f: VuScmFile, section: Section) {
    const kind = f.kind ?? "modified";
    const { base, dir } = splitPath(f.path);
    const stage = section === "changes";
    const actionName = stage
      ? msg(str`Stage ${base}`, { desc: "Stage one file." })
      : msg(str`Unstage ${base}`, { desc: "Unstage one file." });
    const both = [this.staged, this.changes].every((list) => list.some((o) => o.path === f.path));
    return html`<li part="file" data-key=${both ? `${section}/${f.path}` : f.path}>
      <button
        type="button"
        class="row-btn"
        @click=${() => this._emit<VuScmFileDetail>("vu-open", { path: f.path })}
      >
        <span class="kind" data-kind=${kind} aria-hidden="true">${FILE_KIND_LETTER[kind]}</span>
        <span class="visually-hidden">${fileKindName(kind)}: </span>
        <span class="name ellipsis ${kind === "deleted" ? "deleted" : ""}">${base}</span>
        ${dir ? html`<span class="dir ellipsis muted">${dir}</span>` : nothing}
        ${
          f.added != null || f.removed != null
            ? html`<span class="lines"
                ><span class="add">+${f.added ?? 0}</span>
                <span class="del">−${f.removed ?? 0}</span></span
              >`
            : nothing
        }
      </button>
      <button
        type="button"
        class="icon-btn"
        aria-label=${actionName}
        title=${actionName}
        @click=${(e: MouseEvent) => this._move(e, stage, f.path)}
      >
        <vu-icon icon=${stage ? ICONS.increment : ICONS.decrement} aria-hidden="true"></vu-icon>
      </button>
    </li>`;
  }

  private _section(section: Section, title: string, files: VuScmFile[]) {
    if (!files.length) return nothing;
    const open = !this._collapsed.has(section);
    const stage = section === "changes";
    const allName = stage
      ? msg("Stage All Changes", { desc: "Stage every file." })
      : msg("Unstage All", { desc: "Unstage every file." });
    return html`<section part="section" data-section=${section}>
      <div class="section-head" data-key=${`:${section}`}>
        <button
          type="button"
          class="row-btn"
          aria-expanded=${open ? "true" : "false"}
          @click=${() => {
            const next = new Set(this._collapsed);
            if (open) next.add(section);
            else next.delete(section);
            this._collapsed = next;
          }}
        >
          <vu-icon
            class="chevron ${open ? "open" : ""}"
            icon=${ICONS.chevronRight}
            aria-hidden="true"
          ></vu-icon>
          <span class="section-title">${title}</span>
          <span class="count">${files.length}</span>
        </button>
        <button
          type="button"
          class="icon-btn"
          aria-label=${allName}
          title=${allName}
          @click=${(e: MouseEvent) => this._move(e, stage, "")}
        >
          <vu-icon icon=${stage ? ICONS.increment : ICONS.decrement} aria-hidden="true"></vu-icon>
        </button>
      </div>
      ${
        open
          ? html`<ul class="files">
              ${files.map((f) => this._file(f, section))}
            </ul>`
          : nothing
      }
    </section>`;
  }

  override render() {
    const sync =
      this.ahead || this.behind
        ? msg(str`Sync: ${this.behind} to pull, ${this.ahead} to push`, {
            desc: "Sync button name.",
          })
        : msg("Sync", { desc: "Push and pull." });
    const commitCount = this._committed || this.staged.length;
    const commitText =
      commitCount === 1
        ? msg("Commit 1 file", { desc: "Commit button." })
        : msg(str`Commit ${commitCount} files`, { desc: "Commit button." });
    return html`
      <div part="base">
        <div class="branch-row">
          <button
            type="button"
            class="row-btn branch"
            aria-label=${msg(str`Branch: ${this.branch}`, { desc: "Current branch button." })}
            @click=${() => this._emit("vu-branch")}
          >
            <vu-icon icon=${ICONS.branch} aria-hidden="true"></vu-icon>
            <span class="ellipsis">${this.branch}</span>
          </button>
          <button
            type="button"
            class="row-btn sync"
            aria-label=${sync}
            title=${sync}
            @click=${() => this._emit("vu-sync")}
          >
            <vu-icon icon=${ICONS.sync} aria-hidden="true"></vu-icon>
            ${this.behind ? html`<span aria-hidden="true">${this.behind}↓</span>` : nothing}
            ${this.ahead ? html`<span aria-hidden="true">${this.ahead}↑</span>` : nothing}
          </button>
        </div>
        <div class="message-box">
          <textarea
            part="message"
            rows="3"
            aria-label=${msg("Commit message", { desc: "Commit message field." })}
            placeholder=${this.generating ? "" : msg("Commit message", { desc: "Commit message field." })}
            .value=${this.message}
            ?readonly=${this.generating}
            @input=${(e: Event) => (this.message = (e.target as HTMLTextAreaElement).value)}
            @keydown=${(e: KeyboardEvent) => {
              if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && !isComposingKey(e)) {
                e.preventDefault();
                this._commit();
              }
            }}
          ></textarea>
          ${
            this.generating
              ? html`<vu-text-shimmer class="writing" aria-hidden="true"
                  >${msg("Writing a message…", { desc: "Generating a commit message." })}</vu-text-shimmer
                >`
              : nothing
          }
          <button
            type="button"
            class="icon-btn generate"
            ?disabled=${!this.staged.length || this.generating}
            aria-label=${msg("Write Message from Staged Changes", { desc: "Generate a commit message." })}
            title=${msg("Write Message from Staged Changes", { desc: "Generate a commit message." })}
            @click=${() => this._emit("vu-generate")}
          >
            <vu-icon icon=${ICONS.sparkles} aria-hidden="true"></vu-icon>
          </button>
        </div>
        <vu-button
          part="commit"
          size="sm"
          color="primary"
          block
          status=${this._committed ? "success" : "idle"}
          ?disabled=${!this._canCommit && !this._committed}
          @click=${this._commit}
        >
          <vu-icon slot="start" icon=${ICONS.check} aria-hidden="true"></vu-icon>${commitText}
        </vu-button>
        ${this._section("staged", msg("Staged", { desc: "Staged files section." }), this.staged)}
        ${this._section("changes", msg("Changes", { desc: "Artifact view: compare with the previous version." }), this.changes)}
        ${
          !this.staged.length && !this.changes.length
            ? html`<p class="empty muted">${msg("No changes.", { desc: "Nothing to commit." })}</p>`
            : nothing
        }
      </div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-source-control": VuSourceControl;
  }
}
