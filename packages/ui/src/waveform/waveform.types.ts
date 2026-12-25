/** Height of the bars. */
export type VuWaveformSize = "sm" | "md" | "lg";

/** Detail for `vu-input` and `vu-seek`. */
export type VuWaveformSeekDetail = {
  /** New position as 0–1. */
  progress: number;
  /** New position in seconds; `null` without a `duration`. */
  currentTime: number | null;
};
