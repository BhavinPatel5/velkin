/** Drawing tool. */
export type VuMarkupTool = "pen" | "arrow" | "rect" | "ellipse" | "text" | "crop";

/** One mark, in image pixels. */
export type VuMarkupShape =
  | { type: "pen"; color: string; points: [number, number][] }
  | {
      type: "arrow" | "rect" | "ellipse";
      color: string;
      x1: number;
      y1: number;
      x2: number;
      y2: number;
    }
  | { type: "text"; color: string; x: number; y: number; text: string };

/** Crop rectangle in image pixels. */
export type VuMarkupCrop = { x: number; y: number; width: number; height: number };

/** `vu-done` detail: the marked-up image (PNG) and its marks. */
export type VuMarkupDoneDetail = {
  blob: Blob | null;
  shapes: VuMarkupShape[];
  crop: VuMarkupCrop | null;
};
