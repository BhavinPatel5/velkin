/** Emphasis for a mode's trigger: `accent` for a mode that plans, `warning` for one that acts without asking. */
export type VuModeTone = "default" | "accent" | "warning";

/** One agent mode. */
export type VuModeOption = {
  value: string;
  label: string;
  description?: string;
  icon?: string;
  tone?: VuModeTone;
};

/** `vu-change` detail. */
export type VuModeChangeDetail = { value: string };
