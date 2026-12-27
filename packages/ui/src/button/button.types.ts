/** Public type aliases for `<vu-button>`. Re-exported from the component file too. */

/** Visual treatment — the four button styles (prominent, tinted, bordered, plain). */
export type VuButtonVariant = "solid" | "soft" | "outline" | "ghost";

/** Token-driven intent palette. Custom CSS colors are not supported; consumers wrap a `<vu-button>` in their own surface to recolor. */
export type VuButtonColor = "default" | "primary" | "danger";

/** Discrete size scale matching `vu-alert` / `vu-avatar` / `vu-breadcrumb`. */
export type VuButtonSize = "sm" | "md" | "lg";

/** Corner shape: `full` is the capsule, `md` a rounded rectangle. */
export type VuButtonRadius = "full" | "md";

/** Outcome of the action, shown as a drawn tick or cross. */
export type VuButtonStatus = "idle" | "success" | "error";

/** Native `<button>` type values. */
export type VuButtonType = "button" | "submit" | "reset";

/** How a hold-to-confirm button was confirmed: a full hold, or two assistive-technology clicks. */
export type VuButtonHoldMethod = "hold" | "confirm";

/** Detail of `vu-hold`. */
export type VuButtonHoldDetail = { method: VuButtonHoldMethod };
