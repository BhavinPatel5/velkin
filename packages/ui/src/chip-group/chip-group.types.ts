import type { VuChip } from "../chip/chip.js";
import type { VuChipSize } from "../chip/chip.types.js";

/** How many chips can be chosen: none (labels, links), one, or any number. */
export type VuChipGroupSelection = "none" | "single" | "multiple";

/** Chip and label scale; same names as `vu-chip`. */
export type VuChipGroupSize = VuChipSize;

/** `vu-change`: the chosen chips after the user picked or cleared one. */
export type VuChipGroupChangeDetail = { value: string[]; source: VuChip };

/** `vu-remove`: the user asked to remove this chip; the app takes it out of its list. */
export type VuChipGroupRemoveDetail = { value: string; label: string; source: VuChip };

/** Payload for `vu-invalid` after a validation run. */
export type VuChipGroupValidationErrorDetail = { errors: string[] };
