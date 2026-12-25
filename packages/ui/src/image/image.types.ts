/** Native `loading` attribute values. */
export type VuImageLoading = "lazy" | "eager";

/** Native `decoding` attribute values. */
export type VuImageDecoding = "async" | "sync" | "auto";

/** Object-fit preset for the rendered `<img>`. */
export type VuImageFit = "cover" | "contain" | "fill" | "none" | "scale-down";

/** `vu-load` / `vu-error` detail: the source that finished loading or failed. */
export type VuImageLoadDetail = { src: string };
