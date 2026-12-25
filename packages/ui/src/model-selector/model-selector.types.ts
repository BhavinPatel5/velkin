/** One reasoning-effort level a model offers. */
export type VuModelEffort = { value: string; label: string };

/** A model capability shown in the menu. */
export type VuModelCapability = "tools" | "vision" | "reasoning";

/** One selectable model. */
export type VuModelOption = {
  /** Stable id (sent in `vu-change`). */
  value: string;
  /** Display name. */
  label: string;
  /** One line on what it is good for. */
  description?: string;
  /** Section heading the model is listed under (e.g. the provider or a tier). */
  group?: string;
  /** Short tag after the name (e.g. "New", "Beta"). */
  badge?: string;
  /** Listed but not selectable. */
  disabled?: boolean;
  /** Context window shown in the menu, e.g. "200K". */
  context?: string;
  /** What the model can do; shown in the menu after its description. */
  capabilities?: VuModelCapability[];
  /** Effort levels; two or more show the effort picker. */
  efforts?: VuModelEffort[];
  /** Effort chosen when the model is picked; defaults to the first level. */
  defaultEffort?: string;
};

/** Trigger density. */
export type VuModelSelectorSize = "sm" | "md";

/** `vu-change` / `vu-effort-change` detail. */
export type VuModelSelectorChangeDetail = { value: string };
