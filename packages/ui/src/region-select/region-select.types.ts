/** A region as fractions (0–1) of the content's width and height, so it survives resizing. */
export type VuRegion = { x: number; y: number; width: number; height: number };

/** `vu-region-ask` detail. */
export type VuRegionAskDetail = { region: VuRegion; prompt: string };
