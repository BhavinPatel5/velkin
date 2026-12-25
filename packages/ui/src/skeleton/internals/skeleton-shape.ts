import type { VuSkeletonVariant } from "../skeleton.types.js";

export type SkeletonDimensions = {
  width: string;
  height: string;
  borderRadius: string;
};

const VARIANT_DEFAULTS: Record<VuSkeletonVariant, SkeletonDimensions> = {
  text: {
    width: "100%",
    height: "0.875em",
    borderRadius: "var(--vu-radius-sm)",
  },
  circular: {
    width: "var(--vu-space-10)",
    height: "var(--vu-space-10)",
    borderRadius: "var(--vu-radius-full)",
  },
  rectangular: {
    width: "100%",
    height: "var(--vu-space-10)",
    borderRadius: "var(--vu-radius-md)",
  },
};

/** Merges variant defaults with author width / height overrides for inline skeleton styles. */
export function resolveSkeletonDimensions(
  variant: VuSkeletonVariant,
  width: string | null | undefined,
  height: string | null | undefined,
): SkeletonDimensions {
  /* Unknown variants (typos such as "circle") fall back instead of throwing in render. */
  const defaults = VARIANT_DEFAULTS[variant] ?? VARIANT_DEFAULTS.rectangular;
  return {
    width: String(width ?? "").trim() || defaults.width,
    height: String(height ?? "").trim() || defaults.height,
    borderRadius: defaults.borderRadius,
  };
}
