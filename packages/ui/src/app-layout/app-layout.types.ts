/** A side panel of the layout. */
export type VuAppLayoutPanel = "sidebar" | "aside";

/** The panel shown as a sheet over the page, or none. */
export type VuAppLayoutSheet = VuAppLayoutPanel | "";

/** `vu-panel-change` detail. */
export type VuAppLayoutPanelChangeDetail = {
  panel: VuAppLayoutPanel;
  /** The panel is showing now. */
  open: boolean;
  /** It shows as a sheet over the page (narrow layout) rather than beside it. Save `open` only when this is false. */
  sheet: boolean;
};

/** `vu-panel-resize` detail: the new width in pixels. */
export type VuAppLayoutPanelResizeDetail = {
  panel: VuAppLayoutPanel;
  size: number;
};
