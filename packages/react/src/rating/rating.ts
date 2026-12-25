import * as React from "react";
import { createComponent, EventName } from "@lit/react";
import {
  VuRating as VuRatingElement,
  VuRatingChangeDetail,
  VuRatingValidationErrorDetail,
} from "@velkin/ui/rating";

const component = createComponent({
  displayName: "Rating",
  react: React,
  tagName: "vu-rating",
  elementClass: VuRatingElement,
  events: {
    onVuChange: "vu-change" as EventName<CustomEvent<VuRatingChangeDetail>>,
    onVuInvalid: "vu-invalid" as EventName<CustomEvent<VuRatingValidationErrorDetail>>,
  },
});

/** Adds the props @lit/react omits because they share a name with a native HTMLElement member. */
export const VuRating = component as React.ForwardRefExoticComponent<
  React.ComponentPropsWithRef<typeof component> & Partial<Pick<VuRatingElement, "ariaLabel">>
>;
export type * from "@velkin/ui/rating";
