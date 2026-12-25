import type { ComplexAttributeConverter } from "lit";

/** For props that default to `true`: `attr="false"` turns them off; `false` reflects as `"false"`. */
export const defaultTrueBooleanConverter: ComplexAttributeConverter<boolean> = {
  fromAttribute: (value: string | null): boolean =>
    value !== null && value.trim().toLowerCase() !== "false",
  toAttribute: (value: boolean): string => (value ? "" : "false"),
};

/** Same parsing, but `false` reflects as a missing attribute, so `[attr]` selectors keep working. */
export const defaultTruePresenceConverter: ComplexAttributeConverter<boolean> = {
  fromAttribute: defaultTrueBooleanConverter.fromAttribute,
  toAttribute: (value: boolean): string | null => (value ? "" : null),
};
