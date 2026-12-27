import { html, LitElement, nothing, type PropertyValues, type TemplateResult } from "lit";
import { localized } from "@lit/localize";
import { str } from "@lit/localize";
import { customElement, property, queryAssignedElements, state } from "lit/decorators.js";
import { when } from "lit/directives/when.js";
import { classMap } from "lit/directives/class-map.js";
import { styleMap } from "lit/directives/style-map.js";
import { VuIcon } from "../icon/icon.js";
import { VuStepItem } from "../step-item/step-item.js";
import { ICONS } from "../internals/icon.js";
import { isClient } from "../internals/utils/env.js";
import { msg } from "../internals/utils/localize.js";
import { defaultTrueBooleanConverter } from "../internals/utils/boolean-attribute.js";
import { onStepsKeydown } from "./internals/steps-keyboard.js";
import {
  clampStep,
  normalizeStepItems,
  resolveStepStatus,
  stepCanJump,
  stepIsCompleted,
  stepNextIndex,
  stepPrevIndex,
} from "./internals/steps-nav.js";
import { renderStepLabels, renderStepNode } from "./internals/steps-node.js";
import {
  resolveStepSlotMembers,
  SLOT_MEMBER_SELECTOR,
  stepsFromSlot,
  stepsUsesSlotItems,
  syncStepSlotMembers,
} from "./internals/steps-slot.js";
import { playStepDone } from "./internals/steps-motion.js";
import {
  isExpressiveMotion,
  motionDurationMs,
  readMotionDurationMs,
} from "../internals/utils/motion.js";
import { waveDelays } from "../internals/utils/stagger.js";
import { stepsStyles } from "./steps.style.js";
import type {
  VuStepNormalizedItem,
  VuStepStateItem,
  VuStepsChangeDetail,
  VuStepsLabelPlacement,
  VuStepsOrientation,
  VuStepsPanelDirection,
  VuStepsSize,
  VuStepsVariant,
} from "./steps.types.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";

export type {
  VuStepNormalizedItem,
  VuStepStateItem,
  VuStepsChangeDetail,
  VuStepsLabelPlacement,
  VuStepsOrientation,
  VuStepsPanelDirection,
  VuStepsSize,
  VuStepsVariant,
  VuStepStatus,
} from "./steps.types.js";

/**
 * @element vu-steps
 *
 * @summary A steps component with horizontal or vertical multi-step navigation.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/steps
 * @dependency vu-icon
 * @dependency vu-step-item
 *
 * @uiVModel currentStep vu-change detail=step cancelable=true
 *
 * @slot before - Content before the step navigator.
 * @slot after - Content after the step navigator.
 * @slot - `<vu-step-item>` steps; when assigned, replaces the `steps` prop. Each item renders
 *   its own panel (`vu-step-item::part(panel)`); content is never moved out of the item.
 *
 * @csspart steps - Horizontal step navigator row (a grid of headers and panels in slot mode).
 * @csspart base - Step header button (prop mode).
 * @csspart node - Circular step indicator (prop mode).
 * @csspart labels - Label stack (prop mode).
 *
 * @cssproperty --steps-node-size - Diameter of the circular step indicator.
 * @cssproperty --steps-content-pad-inline - Vertical panel start pad (node/2 + label gap) to align with the header label.
 * @cssproperty --steps-anim-ms - Transition duration for connectors and panels.
 * @cssproperty --steps-anim-ease - Transition easing for connectors and panels.
 *
 * @property {VuStepStateItem[]} steps - Step list when the default slot has no `<vu-step-item>` children.
 * @property {number} currentStep - Active step index (1-based).
 * @property {number} defaultCurrentStep - Initial / reset step for `reset()`.
 * @property {number} lastCompletedStep - Furthest step the user may advance to when `allowStepJump` is false; `0` derives from `currentStep`.
 * @property {VuStepsOrientation} orientation - `horizontal` (default) or `vertical`.
 * @property {VuStepsLabelPlacement} labelPlacement - `inline` (default) or `below` the node.
 * @property {VuStepsSize} size - `sm`, `md` (default), or `lg`.
 * @property {VuStepsVariant} variant - `default`, `dots`, or `progress`.
 * @property {boolean} allowStepJump - When false, only adjacent / completed steps are reachable. Default: true; `allowstepjump="false"` turns it off from HTML.
 * @property {boolean} showNumbers - Show step numbers in the nodes; when false, bullets replace them (icons still win). Default: true; `shownumbers="false"` turns it off from HTML.
 * @property {boolean} showLabels - Show step labels beside indicators. Default: true; `showlabels="false"` turns it off from HTML.
 * @property {boolean} readonly - Progress display only; steps are not interactive.
 * @property {boolean} expandAll - Keep every vertical step panel open (docs / overview).
 * @property {string} label - Accessible name for the step navigator.
 * @property {number[] | null} completedSteps - Explicit completed indices; overrides auto completion.
 * @property {string} stepIcon - Default inactive icon for all steps.
 * @property {string} checkedIcon - Default completed icon for all steps.
 * @property {string} errorIcon - Default error icon for failed steps.
 *
 * @fires {CustomEvent<VuStepsChangeDetail>} vu-change - User-driven step changes; call `detail.cancel()` to block.
 * @method previous - Moves to the previous enabled step.
 * @method next - Moves to the next enabled step.
 * @method prevStep - Alias for `previous()`.
 * @method nextStep - Alias for `next()`.
 * @method goToStep - Navigates to a target step when allowed.
 * @method getCurrentStep - Returns the current 1-based step index.
 * @method focusStep - Focuses the header for the current step.
 * @method reset - Restores `currentStep` from `defaultCurrentStep`.
 */
@customElement("vu-steps")
@localized()
@withComponentPresets
export class VuSteps extends LitElement {
  static override styles = stepsStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-icon": VuIcon,
    "vu-step-item": VuStepItem,
  };

  /** Step list when no `<vu-step-item>` children are assigned. */
  @property({ type: Array, attribute: false })
  steps: VuStepStateItem[] = [];

  /** Active step index (1-based). */
  @property({ type: Number, reflect: true })
  currentStep = 1;

  /** Initial / reset step index. */
  @property({ type: Number, reflect: true })
  defaultCurrentStep = 1;

  /** Furthest completable step when linear; `0` auto-derives. */
  @property({ type: Number, reflect: true })
  lastCompletedStep = 0;

  /** `horizontal` row (default) or `vertical` stack. */
  @property({ type: String, reflect: true })
  orientation: VuStepsOrientation = "horizontal";

  /** `inline` (default) or `below` the step node. */
  @property({ type: String, reflect: true })
  labelPlacement: VuStepsLabelPlacement = "inline";

  /** `sm`, `md` (default), or `lg`. */
  @property({ type: String, reflect: true })
  size: VuStepsSize = "md";

  /** `default`, `dots`, or `progress`. */
  @property({ type: String, reflect: true })
  variant: VuStepsVariant = "default";

  /** When false, only adjacent / completed steps are reachable (`allowstepjump="false"` in HTML). */
  @property({ reflect: true, converter: defaultTrueBooleanConverter })
  allowStepJump = true;

  /** Show step numbers in the nodes; bullets when false (`shownumbers="false"` in HTML). */
  @property({ reflect: true, converter: defaultTrueBooleanConverter })
  showNumbers = true;

  /** Show step labels beside indicators (`showlabels="false"` in HTML). */
  @property({ reflect: true, converter: defaultTrueBooleanConverter })
  showLabels = true;

  /** Progress display only — steps are not interactive. */
  @property({ type: Boolean, reflect: true })
  readonly = false;

  /** Keep every vertical step panel open at once. */
  @property({ type: Boolean, reflect: true })
  expandAll = false;

  /** Accessible name for the step navigator. */
  @property({ type: String }) label = "";

  /** Explicit completed indices; null means steps before `currentStep` count as completed. */
  @property({ type: Array, attribute: false })
  completedSteps: number[] | null = null;

  /** Default inactive icon for all steps. */
  @property({ type: String })
  stepIcon = "";

  /** Default completed icon for all steps. */
  @property({ type: String })
  checkedIcon = "";

  /** Default error icon for failed steps. */
  @property({ type: String })
  errorIcon = "";

  @state() private _itemsCache: VuStepNormalizedItem[] = [];

  @state() private _panelDir: VuStepsPanelDirection = "fwd";

  @state() private _leavingStep = 0;

  @queryAssignedElements({ flatten: true, selector: SLOT_MEMBER_SELECTOR })
  private _slotMembers!: VuStepItem[];

  #leaveTimer: number | undefined;
  /** Which steps were done at the last render; null before the first one. */
  #doneBefore: boolean[] | null = null;
  #byArrowKey = false;

  /** True when slotted `<vu-step-item>` children drive the step list. */
  get usesSlotItems(): boolean {
    return stepsUsesSlotItems(this, this._slotMembers ?? []);
  }

  /** Assigned or pending light-DOM slot members. */
  get slotMembers(): VuStepItem[] {
    return resolveStepSlotMembers(this, this._slotMembers ?? []);
  }

  get items(): VuStepNormalizedItem[] {
    return this._itemsCache;
  }

  /** Active 1-based step index. */
  get activeStep(): number {
    return this.currentStep;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this._itemsCache = this.#resolveItems();
    /* No items yet (async `steps` / unparsed children): keep the requested step until they arrive. */
    if (this._itemsCache.length) {
      this.currentStep = clampStep(this.currentStep, this._itemsCache.length);
    }
    this.addEventListener("click", this.#onTriggerClick, { capture: true });
    this.addEventListener("keydown", this.#onTriggerKey, { capture: true });
  }

  override disconnectedCallback(): void {
    this.removeEventListener("click", this.#onTriggerClick, { capture: true });
    this.removeEventListener("keydown", this.#onTriggerKey, { capture: true });
    if (this.#leaveTimer !== undefined) window.clearTimeout(this.#leaveTimer);
    this._leavingStep = 0;
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues): void {
    this._itemsCache = this.#resolveItems();
    const count = this._itemsCache.length;
    if (count === 0) return;

    if (changed.has("currentStep") || changed.has("steps")) {
      this.currentStep = clampStep(this.currentStep, count);
    }

    const previous = changed.get("currentStep");
    if (this.hasUpdated && typeof previous === "number" && previous !== this.currentStep) {
      this.#applyPanelDirection(previous, this.currentStep);
    }

    if (this.usesSlotItems) {
      this.#syncSlotMembers();
    }
  }

  protected override updated(): void {
    const done = this.items.map((item, i) => this.#stepStatus(i + 1, item) === "finish");
    const before = this.#doneBefore;
    const byArrowKey = this.#byArrowKey;
    this.#doneBefore = done;
    this.#byArrowKey = false;
    if (before?.length !== done.length || byArrowKey || this.variant !== "default") return;
    const steps = done.flatMap((is, i) => (is && !before[i] ? [i] : []));
    if (steps.length && isExpressiveMotion(this)) this.#playDone(steps, done);
  }

  /** The line fills, then the number turns into the mark. */
  #playDone(steps: number[], done: boolean[]): void {
    const wave = waveDelays(steps.length, "start", { stepMs: readMotionDurationMs(this, "step") });
    const fillMs = readMotionDurationMs(this, "normal");
    const members = this.usesSlotItems ? this.slotMembers : null;
    const nodes = this.renderRoot.querySelectorAll<HTMLElement>(".node");
    steps.forEach((i, n) => {
      const line =
        i < done.length - 1 &&
        (this.orientation === "vertical" || done[i + 1] || this.currentStep > i + 1);
      const waitMs = wave[n]! + (line ? fillMs : 0);
      const member = members?.[i];
      if (!member) return playStepDone(nodes[i], waitMs);
      void member.updateComplete.then(() =>
        playStepDone(member.renderRoot.querySelector<HTMLElement>(".node"), waitMs),
      );
    });
  }

  #resolveItems(): VuStepNormalizedItem[] {
    return this.usesSlotItems ? stepsFromSlot(this.slotMembers) : normalizeStepItems(this.steps);
  }

  #syncSlotMembers(): void {
    syncStepSlotMembers(this.slotMembers, {
      currentStep: this.currentStep,
      completedSteps: this.completedSteps,
      lastCompletedStep: this.lastCompletedStep,
      orientation: this.orientation,
      showNumbers: this.showNumbers,
      showLabels: this.showLabels,
      labelPlacement: this.labelPlacement,
      readonly: this.readonly,
      expandAll: this.expandAll,
      size: this.size,
      variant: this.variant,
      stepIcon: this.stepIcon || undefined,
      checkedIcon: this.checkedIcon || undefined,
      errorIcon: this.errorIcon.trim() || ICONS.stepError,
      leavingStep: this._leavingStep,
      panelDirection: this._panelDir,
      items: this.items,
    });
  }

  #onDefaultSlotChange = (): void => {
    this._itemsCache = stepsFromSlot(this.slotMembers);
    if (this._itemsCache.length) {
      this.currentStep = clampStep(this.currentStep, this._itemsCache.length);
    }
    this.#syncSlotMembers();
    /* Item count drives the header grid columns; re-render even when the cache is equal. */
    this.requestUpdate();
  };

  #onTriggerClick = (event: MouseEvent): void => {
    const el = this.#findNavTrigger(event.composedPath());
    if (!el) return;
    event.preventDefault();
    this.#activateNavTrigger(el);
  };

  #onTriggerKey = (event: KeyboardEvent): void => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const el = this.#findNavTrigger(event.composedPath());
    if (!el) return;
    event.preventDefault();
    this.#activateNavTrigger(el);
  };

  /**
   * `data-vu-steps="back|next"` triggers in this host's own light DOM. Elements
   * that merely carry `slot="next"` for another component, or that belong to a
   * nested `<vu-steps>`, are ignored.
   */
  #findNavTrigger(path: EventTarget[]): HTMLElement | null {
    for (const target of path) {
      if (target === this) return null;
      if (!(target instanceof HTMLElement)) continue;
      const marker = target.getAttribute("data-vu-steps");
      if (marker !== "back" && marker !== "next") continue;
      if (!this.contains(target) || target.parentElement?.closest("vu-steps") !== this) return null;
      return target;
    }
    return null;
  }

  #activateNavTrigger(el: HTMLElement): void {
    const marker = el.getAttribute("data-vu-steps");
    if (marker === "back") this.previous();
    else if (marker === "next") this.next();
  }

  /** True when the event came from inside a step panel (consumer content), not a header. */
  #fromPanel(event: Event): boolean {
    for (const node of event.composedPath()) {
      if (node === this) return false;
      if (node instanceof Element && node.getAttribute("part") === "panel") return true;
    }
    return false;
  }

  #stepStatus(index1: number, item: VuStepNormalizedItem) {
    return resolveStepStatus(
      index1,
      this.currentStep,
      item,
      this.completedSteps,
      this.lastCompletedStep,
    );
  }

  #isCompleted(index1: number): boolean {
    return stepIsCompleted(index1, this.currentStep, this.completedSteps, this.lastCompletedStep);
  }

  #onWrapClick = (event: MouseEvent): void => {
    if (this.readonly || this.#fromPanel(event)) return;

    const dot = (event.target as HTMLElement).closest?.(".dot-btn") as HTMLButtonElement | null;
    if (dot?.id) {
      const index1 = Number.parseInt(dot.id.replace("steps-dot-", ""), 10);
      if (index1 > 0) this.#onStepClick(index1 - 1);
      return;
    }

    if (this.usesSlotItems) {
      const item = event
        .composedPath()
        .find((node): node is VuStepItem => node instanceof VuStepItem);
      if (!item) return;
      const index0 = this.slotMembers.indexOf(item);
      if (index0 < 0) return;
      this.#onStepClick(index0);
      return;
    }

    const button = (event.target as HTMLElement).closest?.(".step-btn") as HTMLButtonElement | null;
    if (!button?.id) return;
    const index1 = Number.parseInt(button.id.replace("steps-trigger-", ""), 10);
    if (index1 < 1) return;
    this.#onStepClick(index1 - 1);
  };

  #onKeydown = (event: KeyboardEvent): void => {
    /* Arrow keys inside panel content (inputs, textareas) belong to that content. */
    if (this.#fromPanel(event)) return;
    const step = this.currentStep;
    onStepsKeydown(this, event);
    this.#byArrowKey = this.currentStep !== step;
  };

  setCurrentStep(next: number, focus = false): void {
    const count = this.items.length;
    if (!count || this.readonly) return;
    const clamped = clampStep(next, count);
    const item = this.items[clamped - 1];
    if (!item || item.disabled) return;
    if (!stepCanJump(clamped, this.currentStep, this.allowStepJump, this.lastCompletedStep, count))
      return;
    if (clamped === this.currentStep) return;

    const previous = this.currentStep;
    let cancelled = false;
    const detail: VuStepsChangeDetail = {
      step: clamped,
      previous,
      cancel: () => {
        cancelled = true;
        event.preventDefault();
      },
    };

    const event = new CustomEvent<VuStepsChangeDetail>("vu-change", {
      detail,
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    this.dispatchEvent(event);

    if (cancelled || event.defaultPrevented) return;

    if (focus) this.focusStep(clamped);
    this.currentStep = clamped;
  }

  #onStepClick(index0: number): void {
    this.setCurrentStep(index0 + 1);
  }

  /** Restores `currentStep` from `defaultCurrentStep`. */
  reset(): void {
    const next = clampStep(this.defaultCurrentStep, this.items.length);
    this.currentStep = next;
  }

  /** Moves to the previous enabled step. */
  previous(): void {
    const idx = stepPrevIndex(this.items, this.currentStep, this.allowStepJump);
    if (
      idx &&
      stepCanJump(
        idx,
        this.currentStep,
        this.allowStepJump,
        this.lastCompletedStep,
        this.items.length,
      )
    ) {
      this.setCurrentStep(idx);
    }
  }

  /** Moves to the next enabled step. */
  next(): void {
    const idx = stepNextIndex(
      this.items,
      this.currentStep,
      this.allowStepJump,
      this.lastCompletedStep,
    );
    if (
      idx &&
      stepCanJump(
        idx,
        this.currentStep,
        this.allowStepJump,
        this.lastCompletedStep,
        this.items.length,
      )
    ) {
      this.setCurrentStep(idx);
    }
  }

  prevStep(): void {
    this.previous();
  }

  nextStep(): void {
    this.next();
  }

  goToStep(step: number): boolean {
    const target = clampStep(step, this.items.length);
    if (
      !stepCanJump(
        target,
        this.currentStep,
        this.allowStepJump,
        this.lastCompletedStep,
        this.items.length,
      )
    )
      return false;
    this.setCurrentStep(target, true);
    return true;
  }

  getCurrentStep(): number {
    return this.currentStep;
  }

  focusStep(step = this.currentStep): void {
    if (this.variant === "dots") {
      this.renderRoot?.querySelector<HTMLButtonElement>(`#steps-dot-${step}`)?.focus();
      return;
    }
    if (this.usesSlotItems && this.variant === "default") {
      this.slotMembers[step - 1]?.focusStep();
      return;
    }
    this.renderRoot?.querySelector<HTMLButtonElement>(`#steps-trigger-${step}`)?.focus();
  }

  #applyPanelDirection(prev: number, next: number): void {
    if (this.orientation !== "horizontal" || !this.usesSlotItems) return;

    this._panelDir = next > prev ? "fwd" : "back";
    this._leavingStep = prev;
    const duration = motionDurationMs(280);
    if (!isClient()) return;
    window.clearTimeout(this.#leaveTimer);
    this.#leaveTimer = window.setTimeout(() => {
      this._leavingStep = 0;
    }, duration || 260);
  }

  #iconTag = (icon: string) => html`<vu-icon .icon=${icon} aria-hidden="true"></vu-icon>`;

  #stepLabel(index1: number, label: string): string {
    return (
      label.trim() ||
      msg(str`Step ${index1}`, {
        desc: "Fallback label for a step without a custom title.",
      })
    );
  }

  #optionalLabel = () =>
    msg("Optional", {
      desc: "Hint that a step may be skipped.",
    });

  #stepOfLabel(current: number, count: number) {
    return msg(str`Step ${current} of ${count}`, {
      desc: "Progress caption for dots and progress variants.",
    });
  }

  #renderStepButton(index0: number, options?: { withPanel?: boolean }): TemplateResult {
    const index1 = index0 + 1;
    const item = this.items[index0];
    const status = this.#stepStatus(index1, item);
    const isCurrent = this.currentStep === index1;
    const label = this.#stepLabel(index1, item.label);
    const withPanel = options?.withPanel ?? false;
    const panelId = withPanel ? `panel-${index1}-content` : undefined;
    const below = this.labelPlacement === "below";
    const errorIcon = this.errorIcon.trim() || ICONS.stepError;

    const node = renderStepNode({
      index1,
      status,
      showNumbers: this.showNumbers,
      icon: item.icon,
      checkedIcon: item.checkedIcon,
      errorIcon,
      stepIconDefault: this.stepIcon || undefined,
      checkedIconDefault: this.checkedIcon || undefined,
      iconTag: this.#iconTag,
    });

    const labels = this.showLabels
      ? renderStepLabels(label, {
          hint: item.hint,
          optional: item.optional,
          optionalLabel: this.#optionalLabel(),
          labelPlacement: this.labelPlacement,
        })
      : null;

    return html`<button
      class=${classMap({
        "step-btn": true,
        "step-btn-below": below,
        "step-btn-readonly": this.readonly && !item.disabled,
      })}
      part="base"
      type="button"
      id=${`steps-trigger-${index1}`}
      aria-current=${isCurrent ? "step" : "false"}
      aria-disabled=${item.disabled || this.readonly ? "true" : "false"}
      aria-expanded=${withPanel ? String(isCurrent) : nothing}
      aria-controls=${panelId ?? nothing}
      tabindex=${item.disabled || this.readonly ? "-1" : isCurrent ? "0" : "-1"}
    >
      ${node}${labels}
    </button>`;
  }

  #renderPropStep(index0: number): TemplateResult[] {
    const index1 = index0 + 1;
    const btn = this.#renderStepButton(index0);
    const showConnector = index0 < this.items.length - 1;
    const connectorActive =
      this.#isCompleted(index1) && (this.#isCompleted(index1 + 1) || this.currentStep > index1);

    return [
      btn,
      when(
        showConnector,
        () =>
          html`<div
            class=${classMap({ connector: true, active: connectorActive })}
            aria-hidden="true"
          ></div>`,
      ),
    ];
  }

  #renderVerticalPropItem(index0: number): TemplateResult {
    const index1 = index0 + 1;
    const completed = this.#isCompleted(index1);

    return html`
      <div class=${classMap({ "v-item": true, completed, last: index0 === this.items.length - 1 })}>
        <div class="v-header">${this.#renderStepButton(index0)}</div>
      </div>
    `;
  }

  #renderDotsNav(): TemplateResult {
    const count = this.items.length;
    return html`
      <div class="dots-caption" aria-live="polite">
        ${this.#stepOfLabel(this.currentStep, count)}
      </div>
      <div class="dots-nav" part="steps">
        ${this.items.map((item, i) => {
          const index1 = i + 1;
          const isCurrent = index1 === this.currentStep;
          const stepLabel = this.#stepLabel(index1, item.label);
          return html`<button
            class="dot-btn"
            type="button"
            part="base"
            id=${`steps-dot-${index1}`}
            aria-current=${isCurrent ? "step" : "false"}
            aria-label=${stepLabel}
            aria-disabled=${item.disabled || this.readonly ? "true" : "false"}
            ?disabled=${item.disabled || this.readonly}
          ></button>`;
        })}
      </div>
    `;
  }

  #renderProgressNav(): TemplateResult {
    const count = this.items.length;
    const percent = count <= 1 ? 100 : ((this.currentStep - 1) / (count - 1)) * 100;
    const active = this.items[this.currentStep - 1];
    const activeLabel = active ? this.#stepLabel(this.currentStep, active.label) : "";

    return html`
      <div class="progress-nav" part="steps">
        <div class="progress-track" aria-hidden="true">
          <div class="progress-fill" style=${styleMap({ "--steps-progress": `${percent}%` })}></div>
        </div>
        <div class="progress-caption" aria-live="polite">
          ${this.#stepOfLabel(this.currentStep, count)}${activeLabel ? ` — ${activeLabel}` : ""}
        </div>
      </div>
    `;
  }

  /**
   * Slot mode: each `<vu-step-item>` is `display: contents`, so its header,
   * connector and panel are items of this grid — headers / connectors in row 1,
   * panels in row 2 spanning every column.
   */
  #slotGridColumns(count: number): string {
    const header = "max-content";
    const connector = "minmax(var(--steps-connector-min, var(--vu-space-6)), 1fr)";
    return count > 1 ? `repeat(${count - 1}, ${header} ${connector}) ${header}` : header;
  }

  #renderDefaultNav(slotMode: boolean): TemplateResult {
    return html`
      <div
        class=${classMap({ "h-steps": true, "h-grid": slotMode })}
        part="steps"
        style=${styleMap(slotMode ? { gridTemplateColumns: this.#slotGridColumns(this.items.length) } : {})}
      >
        ${slotMode ? [] : this.items.flatMap((_, i) => this.#renderPropStep(i))}
        <slot
          @slotchange=${this.#onDefaultSlotChange}
          ?hidden=${this.hasUpdated && !slotMode}
        ></slot>
      </div>
    `;
  }

  #renderNav(slotMode: boolean): TemplateResult {
    if (this.variant === "dots") return this.#renderDotsNav();
    if (this.variant === "progress") return this.#renderProgressNav();
    return this.#renderDefaultNav(slotMode);
  }

  override render() {
    const count = this.items.length;
    const slotMode = this.usesSlotItems;
    const navLabel =
      this.label.trim() ||
      msg("Progress", {
        id: "nu.steps.navLabel",
        desc: "Accessible name for the step navigator.",
      });

    if (this.orientation === "vertical") {
      return html`
        <slot name="before"></slot>
        <nav class="steps-nav" aria-label=${navLabel} ?hidden=${!count && !slotMode}>
          <div class="v-list" @keydown=${this.#onKeydown} @click=${this.#onWrapClick}>
            ${
              this.variant === "default"
                ? html`
                    ${slotMode ? [] : this.items.map((_, i) => this.#renderVerticalPropItem(i))}
                    <slot
                      @slotchange=${this.#onDefaultSlotChange}
                      ?hidden=${this.hasUpdated && !slotMode}
                    ></slot>
                  `
                : this.#renderNav(false)
            }
          </div>
        </nav>
        <slot name="after"></slot>
      `;
    }

    const defaultVariant = this.variant === "default";
    return html`
      <slot name="before"></slot>
      <nav class="steps-nav" aria-label=${navLabel} ?hidden=${!count && !slotMode}>
        <div class="h-wrap" @keydown=${this.#onKeydown} @click=${this.#onWrapClick}>
          ${this.#renderNav(slotMode)}
        </div>
      </nav>
      ${
        defaultVariant
          ? nothing
          : html`<div class="h-panels" ?hidden=${!slotMode}>
              <slot @slotchange=${this.#onDefaultSlotChange}></slot>
            </div>`
      }
      <slot name="after"></slot>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-steps": VuSteps;
  }
}
