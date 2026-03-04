"use client";

import React from "react";
import type { TorontoResults } from "@/lib/calculator";
import {
  RiBarChartBoxLine,
  RiHome2Line,
  RiGiftLine,
  RiInformationLine,
  RiBankLine,
} from "@remixicon/react";

interface ResultsPanelProps {
  results: TorontoResults;
}

function fmt(n: number, decimals = 0): string {
  return n.toLocaleString("en-CA", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function currency(n: number): string {
  return "$" + fmt(Math.round(n));
}

function currencyApprox(n: number): string {
  return "~$" + fmt(Math.round(n));
}

// ── Summary metric (inverted card) ───────────────────────────────────────────

function SummaryMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col items-center text-center px-4 py-5 flex-1">
      <p
        className="text-[11px] font-semibold uppercase tracking-[0.12em] mb-2"
        style={{ color: "rgba(240, 215, 160, 0.65)" }}
      >
        {label}
      </p>
      <p
        className="text-2xl font-semibold tracking-tight"
        style={{ color: "#F5E6C0" }}
      >
        {value}
      </p>
    </div>
  );
}

// ── Cost breakdown row ────────────────────────────────────────────────────────

function BreakdownRow({
  label,
  value,
  bold,
  green,
  indent,
}: {
  label: string;
  value: React.ReactNode;
  bold?: boolean;
  green?: boolean;
  indent?: boolean;
}) {
  return (
    <div className={`flex items-center justify-between py-2 border-b border-(--color-stroke-soft-200) last:border-0 ${indent ? "pl-3" : ""}`}>
      <span
        className={`${indent ? "text-xs" : "text-(--text-paragraph-sm)"} ${
          bold
            ? "font-semibold text-(--color-text-strong-950)"
            : indent
            ? "text-(--color-text-soft-400)"
            : "text-(--color-text-sub-600)"
        }`}
      >
        {label}
      </span>
      <span
        className={`shrink-0 ml-4 ${indent ? "text-xs" : "text-(--text-label-sm)"} ${
          green
            ? "text-(--color-success-dark) font-semibold"
            : "text-(--color-text-strong-950)"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

// ── Section card ─────────────────────────────────────────────────────────────

function SectionCard({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-white border border-(--color-stroke-soft-200) shadow-sm p-6">
      <div className="flex items-center gap-2.5 mb-5">
        <span className="text-(--color-primary-base)">{icon}</span>
        <h2 className="text-(--text-label-md) text-(--color-text-strong-950) font-semibold">
          {title}
        </h2>
      </div>
      {children}
    </div>
  );
}

// ── Rebate item — clear 3-level hierarchy ─────────────────────────────────────
// Title: large + bold | Description: small + muted | Savings: green badge

function RebateItem({
  title,
  description,
  savings,
  pending = false,
}: {
  title: string;
  description: string;
  savings: string;
  pending?: boolean;
}) {
  return (
    <div className="flex items-start justify-between py-3.5 border-b border-(--color-stroke-soft-200) first:pt-0 last:border-0 last:pb-0 gap-4">
      <div className="flex-1 min-w-0">
        <p className="text-(--text-label-md) font-semibold text-(--color-text-strong-950) leading-snug">
          {title}
        </p>
        <p className="text-xs leading-relaxed text-(--color-text-soft-400) mt-1">
          {description}
        </p>
      </div>
      <div className="shrink-0 text-right">
        {pending ? (
          <span className="inline-flex items-center rounded-full bg-(--color-warning-lighter) border border-(--color-warning-light) px-2.5 py-1 text-xs font-semibold text-(--color-warning-dark) whitespace-nowrap">
            Pending
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-(--color-success-lighter) border border-(--color-success-light) px-2.5 py-1 text-xs font-semibold text-(--color-success-dark) whitespace-nowrap">
            {savings}
          </span>
        )}
      </div>
    </div>
  );
}

// ── Program item — informational row with amber "Pending" badge ───────────────

function ProgramItem({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="py-3.5 border-b border-(--color-stroke-soft-200) first:pt-0 last:border-0 last:pb-0">
      <p className="text-(--text-label-md) font-semibold text-(--color-text-strong-950) leading-snug">
        {title}
      </p>
      <p className="text-xs leading-relaxed text-(--color-text-soft-400) mt-1">
        {description}
      </p>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function ResultsPanel({ results }: ResultsPanelProps) {
  const {
    totalSavings,
    cashNeededToClose,
    monthlyPayment,
    purchasePrice,
    downPaymentAmount,
    downPaymentPercent,
    provincialLTT,
    provincialLTTAfterRebate,
    municipalLTT,
    municipalLTTAfterRebate,
    legalFees,
    homeInspection,
    totalRebates,
    mortgageAmount,
    cmhcPremium,
    mortgageType,
    totalInterestEstimate,
    amortizationYears,
    ontarioLTTRebate,
    torontoLTTRebate,
    fhbtcAmount,
    federalHSTRebate,
    ontarioHSTRebate,
    isTorontoLocation,
  } = results;

  function lttCell(gross: number, afterRebate: number) {
    if (gross === afterRebate) return currency(gross);
    return (
      <span className="text-right">
        <span className="text-(--color-text-soft-400) line-through mr-1">
          {currency(gross)}
        </span>
        <span>→ {currency(afterRebate)} after rebate</span>
      </span>
    );
  }

  return (
    <div className="flex flex-col gap-4">

      {/* ── Summary header — inverted dark gold card ── */}
      <div
        className="rounded-2xl overflow-hidden shadow-sm"
        style={{ background: "#4A3920" }}
      >
        <div className="flex">
          <SummaryMetric label="Total Savings" value={currency(totalSavings)} />
          <SummaryMetric label="Cash Needed to Close" value={currency(cashNeededToClose)} />
          <SummaryMetric label="Est. Monthly Payment" value={currency(monthlyPayment)} />
        </div>
      </div>

      {/* ── Full Cost Breakdown ── */}
      <SectionCard
        icon={<RiBarChartBoxLine className="size-5" />}
        title="Full Cost Breakdown"
      >
        <BreakdownRow label="Purchase Price" value={currency(purchasePrice)} />
        <BreakdownRow
          label="Land Transfer Tax (Provincial)"
          value={lttCell(provincialLTT, provincialLTTAfterRebate)}
        />
        {isTorontoLocation && municipalLTT !== null && municipalLTTAfterRebate !== null && (
          <BreakdownRow
            label="Land Transfer Tax (Toronto Municipal)"
            value={lttCell(municipalLTT, municipalLTTAfterRebate)}
          />
        )}
        <BreakdownRow label="Legal Fees (est.)" value={currencyApprox(legalFees)} />
        {homeInspection > 0 && (
          <BreakdownRow
            label="Home Inspection (est.)"
            value={currencyApprox(homeInspection)}
          />
        )}
        {totalRebates > 0 && (
          <>
            {ontarioLTTRebate > 0 && (
              <BreakdownRow label="Ontario LTT Rebate" value={`−${currency(ontarioLTTRebate)}`} green indent />
            )}
            {isTorontoLocation && torontoLTTRebate !== null && torontoLTTRebate > 0 && (
              <BreakdownRow label="Toronto Municipal LTT Rebate" value={`−${currency(torontoLTTRebate)}`} green indent />
            )}
            {fhbtcAmount > 0 && (
              <BreakdownRow label="Federal Home Buyers' Tax Credit" value={`−${currency(fhbtcAmount)}`} green indent />
            )}
            {federalHSTRebate > 0 && (
              <BreakdownRow label="Federal GST/HST New Housing Rebate" value={`−${currency(federalHSTRebate)}`} green indent />
            )}
            {ontarioHSTRebate > 0 && (
              <BreakdownRow label="Ontario New Home HST Rebate (FTHB)" value={`−${currency(ontarioHSTRebate)}`} green indent />
            )}
            <BreakdownRow
              label="Total Rebates & Credits"
              value={`−${currency(totalRebates)}`}
              green
              bold
            />
          </>
        )}
        <BreakdownRow
          label="Cash Required at Closing"
          value={currency(cashNeededToClose)}
          bold
        />
      </SectionCard>

      {/* ── Mortgage Details ── */}
      <SectionCard
        icon={<RiHome2Line className="size-5" />}
        title="Mortgage Details"
      >
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "Mortgage Amount", value: currency(mortgageAmount) },
            { label: "Monthly Payment", value: `${currency(monthlyPayment)}/mo` },
            {
              label: "Down Payment",
              value: `${currency(downPaymentAmount)} (${downPaymentPercent.toFixed(1)}%)`,
            },
            { label: "Mortgage Type", value: mortgageType },
            { label: "Total Interest (Est.)", value: currency(totalInterestEstimate) },
            { label: "Amortization", value: `${amortizationYears} years` },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="rounded-10 bg-(--color-bg-weak-50) border border-(--color-stroke-soft-200) px-4 py-3"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-(--color-text-soft-400) mb-1.5">
                {label}
              </p>
              <p className="text-(--text-label-sm) text-(--color-primary-base) font-semibold">
                {value}
              </p>
            </div>
          ))}
        </div>
        {cmhcPremium > 0 && (
          <p className="text-(--text-paragraph-xs) text-(--color-text-soft-400) mt-4 leading-relaxed">
            Includes CMHC mortgage insurance premium of {currency(cmhcPremium)} added to mortgage principal.
          </p>
        )}
      </SectionCard>

      {/* ── Rebates & Incentives Guide ── */}
      <SectionCard
        icon={<RiGiftLine className="size-5" />}
        title="Rebates & Incentives Guide"
      >
        {ontarioLTTRebate === 0 && (torontoLTTRebate ?? 0) === 0 && fhbtcAmount === 0
          && federalHSTRebate === 0 && ontarioHSTRebate === 0 ? (
          <p className="text-xs text-(--color-text-soft-400)">
            No rebates selected. Enable credits in the left panel to see savings.
          </p>
        ) : (
          <div className="flex flex-col">
            {ontarioLTTRebate > 0 && (
              <RebateItem
                title="Ontario LTT Rebate"
                description="Provincial land transfer tax rebate for first-time buyers — max $4,000 credit applied at closing"
                savings={`${currency(ontarioLTTRebate)} savings`}
              />
            )}
            {isTorontoLocation && torontoLTTRebate !== null && torontoLTTRebate > 0 && (
              <RebateItem
                title="Toronto Municipal LTT Rebate"
                description="Additional rebate exclusive to City of Toronto — max $4,475 credit applied at closing"
                savings={`${currency(torontoLTTRebate)} savings`}
              />
            )}
            {fhbtcAmount > 0 && (
              <RebateItem
                title="Federal Home Buyers' Tax Credit"
                description="$10,000 × 15% = $1,500 non-refundable federal tax credit — claimed on your next tax return"
                savings="$1,500 savings"
              />
            )}
            {federalHSTRebate > 0 && (
              <RebateItem
                title="Federal GST/HST New Housing Rebate"
                description="100% of federal GST rebated for homes under $1M — phases out to $0 at $1.5M — assigned at closing"
                savings={`${currency(federalHSTRebate)} savings`}
                pending
              />
            )}
            {ontarioHSTRebate > 0 && (
              <RebateItem
                title="Ontario New Home HST Rebate (FTHB)"
                description="Up to $80,000 for new homes under $1M (100% of 8% provincial HST) — phases out to $0 at $1.5M — assigned at closing"
                savings={`${currency(ontarioHSTRebate)} savings`}
                pending
              />
            )}
          </div>
        )}
      </SectionCard>

      {/* ── Additional First-Time Buyer Programs ── */}
      <SectionCard
        icon={<RiBankLine className="size-5" />}
        title="Additional First-Time Buyer Programs"
      >
        <ProgramItem
          title="First Home Savings Account (FHSA)"
          description="Contribute up to $8,000/year ($40,000 lifetime) — tax-deductible like an RRSP and tax-free withdrawals for your first home purchase like a TFSA"
        />
        <ProgramItem
          title="Home Buyer's Plan (RRSP)"
          description="Withdraw up to $60,000 tax-free from your RRSP toward a first home — must be repaid over 15 years starting 2 years after purchase"
        />
      </SectionCard>

      {/* ── Disclaimer ── */}
      <div className="flex gap-3 rounded-10 bg-(--color-bg-weak-50) border border-(--color-stroke-soft-200) p-4">
        <RiInformationLine className="size-4 shrink-0 text-(--color-text-soft-400) mt-0.5" />
        <p className="text-(--text-paragraph-xs) text-(--color-text-sub-600) leading-relaxed">
          Estimates reflect 2025–2026 Ontario rules. Consult a licensed mortgage
          broker and real estate lawyer before making financial decisions.
        </p>
      </div>
    </div>
  );
}
