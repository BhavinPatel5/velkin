import { resolveIsRtl } from "../../internals/utils/dir.js";
import type { VuStepNormalizedItem, VuStepsOrientation } from "../steps.types.js";
import { stepCanJump, stepNextIndex, stepPrevIndex } from "./steps-nav.js";

/** Keyboard surface the steps key handler coordinates. */
export type StepsKeyboardHost = {
  orientation: VuStepsOrientation;
  activeStep: number;
  items: VuStepNormalizedItem[];
  allowStepJump: boolean;
  lastCompletedStep: number;
  readonly: boolean;
  setCurrentStep(step: number, focus: boolean): void;
};

/** Handles arrow / Home / End navigation on the step list. */
export function onStepsKeydown(host: StepsKeyboardHost, event: KeyboardEvent): void {
  if (host.readonly) return;
  const count = host.items.length;
  if (!count) return;

  const horizontal = host.orientation === "horizontal";
  const { items, activeStep, allowStepJump, lastCompletedStep } = host;
  let next: number | null;
  const key = event.key;
  // The row runs right to left in RTL, so the next step sits on the left.
  const rtl = horizontal && resolveIsRtl(host as unknown as Element);
  const nextKey = rtl ? "ArrowLeft" : "ArrowRight";
  const prevKey = rtl ? "ArrowRight" : "ArrowLeft";

  if ((horizontal && key === nextKey) || (!horizontal && key === "ArrowDown")) {
    next = stepNextIndex(items, activeStep, allowStepJump, lastCompletedStep);
  } else if ((horizontal && key === prevKey) || (!horizontal && key === "ArrowUp")) {
    next = stepPrevIndex(items, activeStep, allowStepJump);
  } else if (key === "Home") {
    next = stepNextIndex(items, 0, true, 0);
  } else if (key === "End") {
    next = stepPrevIndex(items, count + 1, true);
  } else {
    return;
  }

  event.preventDefault();
  if (next === null) return;
  if (!stepCanJump(next, activeStep, allowStepJump, lastCompletedStep, count)) return;
  host.setCurrentStep(next, true);
}
