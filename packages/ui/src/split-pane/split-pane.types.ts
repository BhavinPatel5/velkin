/** `horizontal`: panes side by side (a vertical divider); `vertical`: stacked. */
export type VuSplitPaneOrientation = "horizontal" | "vertical";

/** What `size`, `min` and `max` count in. */
export type VuSplitPaneUnit = "percent" | "px";

/** The pane that `size` measures and that collapses; the other one takes the rest. */
export type VuSplitPanePrimary = "start" | "end";

/** `vu-resize` detail: the primary pane's size, in the `unit` of the split pane. */
export type VuSplitPaneResizeDetail = { size: number };

/** `vu-collapse-change` detail. */
export type VuSplitPaneCollapseDetail = { collapsed: boolean };
