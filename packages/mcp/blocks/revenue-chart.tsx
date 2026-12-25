"use client";

// Experimental, so pin the exact Velkin version. @experimental-ok: vu-line-chart

import { useState } from "react";
import { VuSkeleton } from "@velkin/react/skeleton";
import { VuTab } from "@velkin/react/tab";
import { VuTabItem } from "@velkin/react/tab-item";
import { VuLineChart } from "@velkin/react-pro/line-chart";

export type Month = { month: string; thisYear: number; lastYear: number };

/** The `chart` of the dashboard. Needs a Pro license. Leave `months` out while they load. */
export function RevenueChart({ months }: { months?: Month[] }) {
  const [shown, setShown] = useState("12");

  return (
    <section className="dashboard-section">
      <div className="dashboard-header">
        <h2>Revenue</h2>
        <VuTab
          label="Period"
          size="sm"
          value={shown}
          onVuChange={(event) => setShown(event.detail.value)}
        >
          <VuTabItem value="6" label="6 Months" />
          <VuTabItem value="12" label="12 Months" />
        </VuTab>
      </div>
      {months ? (
        <VuLineChart
          aria-label="Revenue per month in dollars"
          data={months.slice(-Number(shown))}
          x="month"
          series={[
            { key: "thisYear", label: "This year" },
            { key: "lastYear", label: "Last year", dashed: true },
          ]}
          valueFormat={{ style: "currency", currency: "USD", compact: true }}
        />
      ) : (
        <VuSkeleton height="18rem" />
      )}
    </section>
  );
}

/** Example data: replace it with an answer from your server. */
export const exampleMonths: Month[] = [
  { month: "Jan", thisYear: 31200, lastYear: 27400 },
  { month: "Feb", thisYear: 29800, lastYear: 28100 },
  { month: "Mar", thisYear: 34650, lastYear: 30250 },
  { month: "Apr", thisYear: 36100, lastYear: 29900 },
  { month: "May", thisYear: 33900, lastYear: 31800 },
  { month: "Jun", thisYear: 38700, lastYear: 33100 },
  { month: "Jul", thisYear: 35200, lastYear: 30600 },
  { month: "Aug", thisYear: 32800, lastYear: 29300 },
  { month: "Sep", thisYear: 40100, lastYear: 34700 },
  { month: "Oct", thisYear: 42600, lastYear: 36900 },
  { month: "Nov", thisYear: 43080, lastYear: 38200 },
  { month: "Dec", thisYear: 48250, lastYear: 41500 },
];
