/** Track thickness and text size. */
export type VuMeterSize = "sm" | "md" | "lg";

/** Fill colour: `auto` follows `low` / `high` / `optimum` (accent without them); the rest are fixed. */
export type VuMeterColor = "auto" | "default" | "primary" | "success" | "warning" | "danger";

/** Where the value falls between `low`, `high` and `optimum`, as in the HTML `meter` element. */
export type VuMeterStatus = "none" | "good" | "warning" | "critical";

/** Number format for the value and segments (`Intl.NumberFormat` options); `percent` shows the share of the range. */
// An interface, not an alias, so wrapper generators can name it.
export interface VuMeterValueFormat extends Intl.NumberFormatOptions {}

/** One part of a stacked meter. */
export interface VuMeterSegment {
  /** What this part is, e.g. "Photos". */
  label: string;
  /** Its amount, on the same scale as `max`. */
  value: number;
  /** An intent (`success`, `danger`…) or any CSS colour. Default: the next chart colour. */
  color?: string;
}
