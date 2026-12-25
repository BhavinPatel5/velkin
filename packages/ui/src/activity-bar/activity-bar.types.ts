/** One view in the activity bar. */
export type VuActivityItem = {
  value: string;
  label: string;
  icon: string;
  badge?: number | string;
};

/** `vu-change` detail: the shown view, or `""` when the side panel was closed. */
export type VuActivityChangeDetail = { value: string };
