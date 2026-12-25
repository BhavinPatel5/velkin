"use client";

// Experimental, so pin the exact Velkin version. @experimental-ok: vu-link, vu-table

import { html, nothing } from "lit";
import { useState } from "react";
import { VuAccordion } from "@velkin/react/accordion";
import { VuAccordionItem } from "@velkin/react/accordion-item";
import { VuButton } from "@velkin/react/button";
import { VuCard } from "@velkin/react/card";
import { VuChip } from "@velkin/react/chip";
import { VuIcon } from "@velkin/react/icon";
import { VuLink } from "@velkin/react/link";
import { VuNavbar, type VuNavbarItem } from "@velkin/react/navbar";
import { VuTab } from "@velkin/react/tab";
import { VuTabItem } from "@velkin/react/tab-item";
import { VuTable, type VuTableColumn } from "@velkin/react/table";
import "./pricing.css";

type Plan = {
  id: string;
  name: string;
  audience: string;
  /** Dollars per month. */
  price: { monthly: number; yearly: number };
  features: string[];
  /** One plan at most: it gets the primary button. */
  recommended?: boolean;
};

const plans: Plan[] = [
  {
    id: "solo",
    name: "Solo",
    audience: "For one person who sends a few invoices a month.",
    price: { monthly: 12, yearly: 10 },
    features: ["1 user", "50 invoices a month", "Card and bank payments"],
  },
  {
    id: "team",
    name: "Team",
    audience: "For a small company that wants to be paid on time.",
    price: { monthly: 29, yearly: 24 },
    features: ["Up to 10 users", "Unlimited invoices", "Automatic reminders", "Your own logo"],
    recommended: true,
  },
  {
    id: "business",
    name: "Business",
    audience: "For several teams with their own approval rules.",
    price: { monthly: 79, yearly: 65 },
    features: ["Unlimited users", "Approval steps", "Single sign-on", "Help by phone"],
  },
];

const mark = (value: unknown) => {
  if (value === true) return html`<vu-icon icon="ion:checkmark" label="Included"></vu-icon>`;
  if (value === false) return html`<span role="img" aria-label="Not included">–</span>`;
  return value ? String(value) : nothing;
};
const columns: VuTableColumn[] = [
  { key: "feature", header: "Feature", rowHeader: true, width: "40%" },
  ...plans.map(({ id, name }) => ({ key: id, header: name, width: "20%", render: mark })),
];
const comparison = [
  { feature: "Users", solo: "1", team: "10", business: "Unlimited" },
  { feature: "Invoices a month", solo: "50", team: "Unlimited", business: "Unlimited" },
  { feature: "Card and bank payments", solo: true, team: true, business: true },
  { feature: "Automatic reminders", solo: false, team: true, business: true },
  { feature: "Approval steps", solo: false, team: false, business: true },
  { feature: "Single sign-on", solo: false, team: false, business: true },
  { feature: "Help", solo: "Email", team: "Email and chat", business: "Phone" },
];

const questions = [
  {
    question: "What happens after the trial?",
    answer:
      "After 14 days you choose a plan. If you do nothing, your account becomes read-only: you can still open and download every invoice.",
  },
  {
    question: "Can I change my plan later?",
    answer:
      "Yes, at any time. A larger plan starts at once and you pay the difference. A smaller one starts with your next payment.",
  },
  {
    question: "Do you take a share of each payment?",
    answer:
      "No. You only pay the fee of the card company, which we show before you send an invoice.",
  },
];

const pages: VuNavbarItem[] = [
  { label: "Product", route: "/product" },
  { label: "Pricing", route: "/pricing" },
  { label: "Help", route: "/help" },
];

export function Pricing({ onChoose }: { onChoose: (plan: string, yearly: boolean) => void }) {
  const [period, setPeriod] = useState<"monthly" | "yearly">("yearly");

  return (
    <div className="pricing">
      <VuNavbar items={pages} activeRoute="/pricing" contained sticky>
        <a slot="prepend" className="pricing-name" href="/">
          Northwind Billing
        </a>
        <a slot="prepend-mobile" className="pricing-name" href="/">
          Northwind Billing
        </a>
        <VuLink slot="append" href="/sign-in" color="default" underline="hover">
          Sign in
        </VuLink>
        <VuLink slot="append-mobile" href="/sign-in" color="default" underline="hover">
          Sign in
        </VuLink>
      </VuNavbar>

      <main className="pricing-main">
        <header className="pricing-intro">
          <h1>Get paid on time, for one clear price</h1>
          <p>Every plan starts with 14 free days. No card needed.</p>
          <VuTab
            label="Pay"
            value={period}
            onVuChange={(event) => setPeriod(event.detail.value as typeof period)}
          >
            <VuTabItem value="monthly" label="Monthly" />
            <VuTabItem value="yearly" label="Yearly" />
          </VuTab>
        </header>

        <section className="pricing-plans" aria-label="Plans">
          {plans.map((plan) => (
            <VuCard key={plan.id} size="lg" variant={plan.recommended ? "elevated" : "soft"}>
              <div slot="header" className="pricing-plan-name">
                <h2>{plan.name}</h2>
                {plan.recommended ? <VuChip color="primary">Most popular</VuChip> : null}
              </div>
              <div className="pricing-plan">
                <p>{plan.audience}</p>
                <p>
                  <strong className="pricing-price">${plan.price[period]}</strong> a month
                  {period === "yearly" ? ", paid yearly" : ""}
                </p>
                <VuButton
                  block
                  size="lg"
                  color={plan.recommended ? "primary" : "default"}
                  variant={plan.recommended ? "solid" : "outline"}
                  onClick={() => onChoose(plan.id, period === "yearly")}
                >
                  Try {plan.name} Free
                </VuButton>
                <ul>
                  {plan.features.map((feature) => (
                    <li key={feature}>
                      <VuIcon icon="ion:checkmark" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </VuCard>
          ))}
        </section>

        <section className="pricing-section">
          <h2>Compare the plans</h2>
          <VuTable
            label="What each plan includes"
            columns={columns}
            rows={comparison}
            rowKey="feature"
            variant="ghost"
            stacked
          />
        </section>

        <section className="pricing-section pricing-questions">
          <h2>Questions</h2>
          <VuAccordion variant="light">
            {questions.map(({ question, answer }) => (
              <VuAccordionItem key={question}>
                <span slot="title">{question}</span>
                <div slot="body">{answer}</div>
              </VuAccordionItem>
            ))}
          </VuAccordion>
        </section>
      </main>
    </div>
  );
}
