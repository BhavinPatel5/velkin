"use client";

// Experimental, so pin the exact Velkin version. @experimental-ok: vu-stat, vu-table, vu-empty-state

import { html } from "lit";
import type { ReactNode } from "react";
import { VuAlert } from "@velkin/react/alert";
import { VuButton } from "@velkin/react/button";
import "@velkin/react/chip";
import { VuEmptyState } from "@velkin/react/empty-state";
import { VuIcon } from "@velkin/react/icon";
import { VuSkeleton } from "@velkin/react/skeleton";
import { VuStat, type VuStatTrend } from "@velkin/react/stat";
import { VuTable, type VuTableColumn } from "@velkin/react/table";
import "./dashboard.css";

type Figure = {
  label: string;
  value: string;
  change: string;
  trend: VuStatTrend;
  description: string;
  /** A rise is bad, as for unpaid invoices. */
  inverted?: boolean;
};
type Invoice = { id: string; customer: string; due: string; amount: number; daysLate: number };

export type Overview = { figures: Figure[]; attention: Invoice[] };

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const day = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

const columns: VuTableColumn[] = [
  { key: "customer", header: "Customer", rowHeader: true, sortable: true },
  { key: "id", header: "Invoice" },
  { key: "due", header: "Due", sortable: true, format: (due) => day.format(new Date(String(due))) },
  {
    key: "daysLate",
    header: "Status",
    sortable: true,
    render: (daysLate) =>
      Number(daysLate) > 0
        ? html`<vu-chip size="sm" color="danger">${daysLate} days late</vu-chip>`
        : html`<vu-chip size="sm" color="warning">Due soon</vu-chip>`,
  },
  {
    key: "amount",
    header: "Amount",
    align: "end",
    sortable: true,
    format: (amount) => money.format(Number(amount)),
  },
];

type DashboardProps = {
  /** Leave it out while the figures load. */
  overview?: Overview;
  failed?: boolean;
  /** One chart that answers the main question. */
  chart?: ReactNode;
  onRetry: () => void;
  onNewInvoice: () => void;
  onOpenInvoice: (id: string) => void;
};

export function Dashboard(props: DashboardProps) {
  const { overview, failed, chart, onRetry, onNewInvoice, onOpenInvoice } = props;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Overview</h1>
        <VuButton color="primary" onClick={onNewInvoice}>
          <VuIcon slot="start" icon="ion:add" />
          New Invoice
        </VuButton>
      </header>

      {failed ? (
        <VuAlert
          color="danger"
          heading="Your figures could not be loaded"
          message="Nothing is lost. Check your connection, then try again."
        >
          <VuButton slot="actions" variant="soft" size="sm" onClick={onRetry}>
            Try Again
          </VuButton>
        </VuAlert>
      ) : (
        <>
          <section className="dashboard-figures" aria-label="Key figures">
            {overview
              ? overview.figures.map((figure) => <VuStat key={figure.label} {...figure} />)
              : [1, 2, 3, 4].map((n) => <VuSkeleton key={n} height="7.5rem" />)}
          </section>

          {chart}

          <section className="dashboard-section">
            <h2>Needs attention</h2>
            <VuTable
              label="Invoices that need attention"
              columns={columns}
              rows={overview?.attention ?? []}
              loading={!overview}
              interactive
              stacked
              onVuRowClick={(event) => onOpenInvoice(event.detail.key)}
            >
              <VuEmptyState
                slot="empty"
                icon="ion:checkmark-circle"
                heading="Everyone has paid on time"
                description="Invoices show up here a week before they are due."
              />
            </VuTable>
          </section>
        </>
      )}
    </div>
  );
}

/** Example data: replace it with an answer from your server. */
export const exampleOverview: Overview = {
  figures: [
    {
      label: "Paid this month",
      value: "$48,250",
      change: "+12%",
      trend: "up",
      description: "vs November",
    },
    {
      label: "Not paid yet",
      value: "$18,940",
      change: "−$2,310",
      trend: "down",
      inverted: true,
      description: "vs November",
    },
    {
      label: "Overdue",
      value: "$6,585",
      change: "+$1,120",
      trend: "up",
      inverted: true,
      description: "3 invoices",
    },
    {
      label: "Time until paid",
      value: "21 days",
      change: "−3 days",
      trend: "down",
      inverted: true,
      description: "on average",
    },
  ],
  attention: [
    { id: "INV-2041", customer: "Halden Studio", due: "2026-12-02", amount: 2480, daysLate: 23 },
    {
      id: "INV-2047",
      customer: "Brightwater Dental Group of Greater Portland",
      due: "2026-12-11",
      amount: 3260.5,
      daysLate: 14,
    },
    { id: "INV-2052", customer: "Okafor Catering", due: "2026-12-19", amount: 844.5, daysLate: 6 },
    { id: "INV-2058", customer: "Marlow Interiors", due: "2026-12-29", amount: 1975, daysLate: 0 },
    { id: "INV-2060", customer: "Juniper & Co.", due: "2026-12-31", amount: 5120, daysLate: 0 },
  ],
};
