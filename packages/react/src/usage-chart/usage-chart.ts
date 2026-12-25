import * as React from "react";
import { createComponent } from "@lit/react";
import { VuUsageChart as VuUsageChartElement } from "@velkin/ui/usage-chart";

export const VuUsageChart = createComponent({
  displayName: "UsageChart",
  react: React,
  tagName: "vu-usage-chart",
  elementClass: VuUsageChartElement,
  events: {},
});
export type * from "@velkin/ui/usage-chart";
