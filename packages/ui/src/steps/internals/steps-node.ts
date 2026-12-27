import { html, type TemplateResult } from "lit";
import { classMap } from "lit/directives/class-map.js";
import { when } from "lit/directives/when.js";
import { ICONS } from "../../internals/icon.js";
import { renderDrawnMark } from "../../internals/styles/drawn-mark.css.js";
import type { VuStepStatus, VuStepsLabelPlacement } from "../steps.types.js";

/** Resolves which node inner variant to show. */
export function stepNodeShowClass(options: {
  status: VuStepStatus;
  showNumbers: boolean;
  hasCheckedIcon: boolean;
  hasRegularIcon: boolean;
}): string {
  const { status, showNumbers, hasCheckedIcon, hasRegularIcon } = options;
  /* Error always shows its own glyph (it renders the error icon, never the check). */
  if (status === "error") return "show-error-icon";
  if (status === "finish") {
    if (hasCheckedIcon) return "show-checked-icon";
    if (hasRegularIcon) return "show-regular-icon";
    return showNumbers ? "show-number" : "show-bullet";
  }
  if (hasRegularIcon && status !== "wait") return "show-regular-icon";
  /* Upcoming steps keep their (muted) number; bullets only when showNumbers is off. */
  if (!showNumbers) return "show-bullet";
  return "show-number";
}

/** Renders the circular step indicator. */
export function renderStepNode(options: {
  index1: number;
  status: VuStepStatus;
  showNumbers: boolean;
  icon?: string;
  checkedIcon?: string;
  errorIcon?: string;
  stepIconDefault?: string;
  checkedIconDefault?: string;
  iconTag: (icon: string) => TemplateResult;
}): TemplateResult {
  const stepIcon = options.icon ?? options.stepIconDefault;
  /* Completed steps show a check by default (complete = fill + check; current = ring + number). */
  const checkedIcon = options.checkedIcon ?? options.checkedIconDefault;
  const errorIcon = options.errorIcon ?? ICONS.stepError;
  const hasChecked = checkedIcon === undefined || Boolean(checkedIcon);
  const hasRegular = Boolean(stepIcon);

  const showClass = stepNodeShowClass({
    status: options.status,
    showNumbers: options.showNumbers,
    hasCheckedIcon: hasChecked,
    hasRegularIcon: hasRegular,
  });

  const inner =
    options.status === "error"
      ? html`<span class="icon error-icon" aria-hidden="true">${options.iconTag(errorIcon)}</span>`
      : options.status === "finish" && hasChecked
        ? html`<span class=${classMap({ before: true, icon: hasRegular })} aria-hidden="true"
              >${stepIcon ? options.iconTag(stepIcon) : options.showNumbers ? options.index1 : "•"}</span
            ><span class="icon checked-icon" aria-hidden="true"
              >${checkedIcon ? options.iconTag(checkedIcon) : renderDrawnMark("check", true)}</span
            >`
        : stepIcon && options.status !== "wait"
          ? html`<span class="icon regular-icon" aria-hidden="true"
              >${options.iconTag(stepIcon)}</span
            >`
          : !options.showNumbers
            ? html`<span class="bullet index" aria-hidden="true">•</span>`
            : html`<span class="number index" aria-hidden="true">${options.index1}</span>`;

  return html`<span
    class=${classMap({
      node: true,
      completed: options.status === "finish",
      error: options.status === "error",
      process: options.status === "process",
      wait: options.status === "wait",
      [showClass]: true,
    })}
    part="node"
    >${inner}</span
  >`;
}

/** Renders label + optional hint / optional-step marker stack. */
export function renderStepLabels(
  label: string,
  options?: {
    hint?: string;
    optional?: boolean;
    optionalLabel?: string;
    labelPlacement?: VuStepsLabelPlacement;
  },
): TemplateResult | null {
  const placement = options?.labelPlacement ?? "inline";
  const optionalLabel = options?.optionalLabel ?? "Optional";
  return html`<span
    class=${classMap({ labels: true, "labels-below": placement === "below" })}
    part="labels"
  >
    <span class="label">${label}</span>
    ${when(options?.hint, () => html`<span class="sub">${options!.hint}</span>`)}
    ${when(options?.optional, () => html`<span class="optional">${optionalLabel}</span>`)}
  </span>`;
}
