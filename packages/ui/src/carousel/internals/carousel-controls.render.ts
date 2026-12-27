import { html, nothing, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import { ICONS } from "../../internals/icon.js";
import { msg, str } from "../../internals/utils/localize.js";
import type { VuCarouselControls, VuCarouselOrientation } from "../carousel.types.js";

export type CarouselControlsRenderContext = {
  controls: VuCarouselControls;
  orientation: VuCarouselOrientation;
  index: number;
  maxIndex: number;
  loop: boolean;
  slidesPerView: number;
  slidesToScroll: number;
  slideCount: number;
  isStatic: boolean;
  loading: boolean;
  /** Autoplay timer is running: the live region goes quiet (APG `aria-live="off"`). */
  autoplayRunning: boolean;
  /** Part name of the control that has the focus. */
  focusedPart: string | null;
  prevLabel: string;
  nextLabel: string;
  dotsLabel: string;
  prev(): void;
  next(): void;
  goTo(target: number): void;
  onArrowBlur(): void;
};

export function carouselLiveText(ctx: CarouselControlsRenderContext): string {
  if (!ctx.slideCount) return "";
  if (ctx.slidesPerView > 1) {
    return String(
      msg(
        str`Slide ${ctx.index + 1} to ${Math.min(ctx.index + ctx.slidesPerView, ctx.slideCount)} of ${ctx.slideCount}`,
        { desc: "Live region when multiple slides are visible." },
      ),
    );
  }
  return String(
    msg(str`Slide ${ctx.index + 1} of ${ctx.slideCount}`, {
      desc: "Live region announcing the active carousel slide.",
    }),
  );
}

export function renderCarouselArrows(
  ctx: CarouselControlsRenderContext,
): TemplateResult | typeof nothing {
  const showArrows = ctx.controls === "arrows" || ctx.controls === "both";
  if (!showArrows) return nothing;

  const atStart = ctx.isStatic || (!ctx.loop && ctx.index <= 0);
  const atEnd = ctx.isStatic || (!ctx.loop && ctx.index >= ctx.maxIndex);
  /* A disabled button drops its focus to the page: while focused it is only marked. */
  const prevHeld = atStart && ctx.focusedPart === "prev";
  const nextHeld = atEnd && ctx.focusedPart === "next";

  return html`
    <button
      type="button"
      part="prev"
      aria-label=${
        ctx.prevLabel.trim() ||
        msg("Previous slide", {
          desc: "Accessible name for the previous-slide control.",
        })
      }
      ?disabled=${atStart && !prevHeld}
      aria-disabled=${prevHeld ? "true" : nothing}
      @click=${ctx.prev}
      @blur=${ctx.onArrowBlur}
    >
      <slot name="prev-icon">
        <vu-icon
          icon=${ctx.orientation === "horizontal" ? ICONS.chevronLeft : ICONS.chevronUp}
          aria-hidden="true"
        ></vu-icon>
      </slot>
    </button>
    <button
      type="button"
      part="next"
      aria-label=${
        ctx.nextLabel.trim() ||
        msg("Next slide", {
          desc: "Accessible name for the next-slide control.",
        })
      }
      ?disabled=${atEnd && !nextHeld}
      aria-disabled=${nextHeld ? "true" : nothing}
      @click=${ctx.next}
      @blur=${ctx.onArrowBlur}
    >
      <slot name="next-icon">
        <vu-icon
          icon=${ctx.orientation === "horizontal" ? ICONS.chevronRight : ICONS.chevronDown}
          aria-hidden="true"
        ></vu-icon>
      </slot>
    </button>
  `;
}

/**
 * Dot targets: one per `slidesToScroll` page, plus a final dot for `maxIndex` when it is not on a
 * page boundary (otherwise the last page had no dot and none showed active there).
 */
export function carouselDotTargets(maxIndex: number, slidesToScroll: number): number[] {
  const step = Math.max(1, slidesToScroll);
  if (maxIndex <= 0) return [0];
  const count = Math.ceil(maxIndex / step) + 1;
  return Array.from({ length: count }, (_, i) => Math.min(i * step, maxIndex));
}

/** Index of the dot whose range `[target, nextTarget)` contains `index` (the last dot is open-ended). */
export function carouselActiveDot(targets: number[], index: number): number {
  for (let i = targets.length - 1; i >= 0; i--) {
    if (index >= targets[i]!) return i;
  }
  return 0;
}

export function renderCarouselDots(
  ctx: CarouselControlsRenderContext,
): TemplateResult | typeof nothing {
  const showDots = ctx.controls === "dots" || ctx.controls === "both";
  if (!showDots || ctx.isStatic) return nothing;

  const targets = carouselDotTargets(ctx.maxIndex, ctx.slidesToScroll);
  const activeDot = carouselActiveDot(targets, ctx.index);
  const dotIndices = targets.map((_, i) => i);

  /* APG "basic" carousel: slide pickers are plain buttons in a labelled group with
     `aria-current` (slides are `role="group"`, not tabpanels). */
  return html`
    <div
      part="dots"
      role="group"
      aria-label=${
        ctx.dotsLabel.trim() ||
        msg("Choose slide", {
          desc: "Accessible name for the carousel dot indicators.",
        })
      }
    >
      ${repeat(
        dotIndices,
        (i) => i,
        (i) => {
          const target = targets[i]!;
          const active = i === activeDot;
          return html`
            <button
              type="button"
              part=${active ? "dot dot-active" : "dot"}
              aria-label=${msg(str`Go to slide ${target + 1}`, {
                desc: "Accessible name for a carousel dot indicator.",
              })}
              aria-current=${active ? "true" : nothing}
              @click=${() => ctx.goTo(target)}
            ></button>
          `;
        },
      )}
      <span class="dot-mark" aria-hidden="true"></span>
    </div>
  `;
}

export function renderCarouselLive(ctx: CarouselControlsRenderContext): TemplateResult {
  return html`
    <div part="live" aria-live=${ctx.autoplayRunning ? "off" : "polite"} aria-atomic="true">
      ${carouselLiveText(ctx)}
    </div>
  `;
}
