/** Preview width. */
export type VuPreviewDevice = "desktop" | "tablet" | "mobile";

/** `vu-navigate` detail. */
export type VuPreviewNavigateDetail = { url: string };

/** `vu-device-change` detail. */
export type VuPreviewDeviceDetail = { device: VuPreviewDevice };
