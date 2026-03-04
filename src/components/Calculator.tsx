"use client";

import React, { useState, useMemo } from "react";
import ResultsPanel from "./ResultsPanel";
import {
  calculate,
  calcMinimumDown,
  type TorontoInputs,
} from "@/lib/calculator";
import * as ButtonUI from "@/components/ui/button";
import { RiCheckLine } from "@remixicon/react";

// ── Defaults ────────────────────────────────────────────────────────────────

const DEFAULTS: TorontoInputs = {
  purchasePrice: 900_000,
  downPayment: 180_000,
  propertyType: "resale",
  location: "toronto",
  interestRate: 4.79,
  amortizationYears: 30,
  applyOntarioLTTRebate: true,
  applyTorontoLTTRebate: true,
  applyFHBTC: true,
  applyFederalHSTRebate: true,
  applyOntarioHSTRebate: true,
};

// ── Shared helpers ───────────────────────────────────────────────────────────

function fmtCurrency(n: number): string {
  return "$" + Math.round(n).toLocaleString("en-CA");
}

// ── FormattedNumberInput ─────────────────────────────────────────────────────
// Shows thousands-separated value when blurred; raw digits when focused.

function FormattedNumberInput({
  value,
  onChange,
  onManualChange,
  prefix,
  suffix,
  allowDecimals = false,
  hasError = false,
}: {
  value: number;
  onChange: (n: number) => void;
  onManualChange?: () => void;
  prefix?: string;
  suffix?: string;
  allowDecimals?: boolean;
  hasError?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const [rawStr, setRawStr] = useState("");

  const displayValue = focused
    ? rawStr
    : value
    ? value.toLocaleString("en-CA", {
        minimumFractionDigits: 0,
        maximumFractionDigits: allowDecimals ? 3 : 0,
      })
    : "";

  return (
    <div
      className={`flex items-center rounded-10 border px-3 h-10 focus-within:ring-1 transition-shadow bg-(--color-bg-white-0) ${
        hasError
          ? "border-(--color-error-base) focus-within:ring-(--color-error-base)"
          : "border-(--color-stroke-soft-200) focus-within:ring-(--color-primary-base)"
      }`}
    >
      {prefix && (
        <span className="text-(--text-paragraph-sm) text-(--color-text-soft-400) mr-2 shrink-0">
          {prefix}
        </span>
      )}
      <input
        type="text"
        inputMode={allowDecimals ? "decimal" : "numeric"}
        value={displayValue}
        onFocus={(e) => {
          setFocused(true);
          setRawStr(value ? String(value) : "");
          setTimeout(() => e.target.select(), 0);
        }}
        onBlur={() => setFocused(false)}
        onChange={(e) => {
          const pattern = allowDecimals ? /[^0-9.]/g : /[^0-9]/g;
          let raw = e.target.value.replace(pattern, "");
          if (allowDecimals) {
            const parts = raw.split(".");
            if (parts.length > 2) raw = parts[0] + "." + parts.slice(1).join("");
          }
          setRawStr(raw);
          onChange(parseFloat(raw) || 0);
          onManualChange?.();
        }}
        className="flex-1 bg-transparent text-(--text-paragraph-sm) text-(--color-text-strong-950) outline-none min-w-0"
      />
      {suffix && (
        <span className="text-(--text-paragraph-sm) text-(--color-text-soft-400) ml-2 shrink-0">
          {suffix}
        </span>
      )}
    </div>
  );
}

// ── Sub-components ───────────────────────────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-(--text-subheading-xs) text-(--color-primary-base) uppercase tracking-widest mb-3">
      {children}
    </p>
  );
}

function Divider() {
  return <hr className="border-t border-(--color-stroke-soft-200) my-5" />;
}

function FieldLabel({ htmlFor, children }: { htmlFor?: string; children: React.ReactNode }) {
  return (
    <label
      htmlFor={htmlFor}
      className="block text-(--text-label-sm) font-medium text-(--color-text-strong-950) mb-1.5"
    >
      {children}
    </label>
  );
}

interface ToggleGroupProps {
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}

function ToggleGroup({ options, value, onChange }: ToggleGroupProps) {
  return (
    <div className="flex gap-2">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <ButtonUI.Root
            key={opt.value}
            variant={active ? "primary" : "neutral"}
            mode={active ? "filled" : "stroke"}
            size="small"
            className="flex-1"
            onClick={() => onChange(opt.value)}
          >
            {opt.label}
          </ButtonUI.Root>
        );
      })}
    </div>
  );
}

// CheckboxRow — clear two-level hierarchy: title (prominent) + description (subdued)
function CheckboxRow({
  checked,
  onChange,
  label,
  description,
  savings,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description: string;
  savings: string;
}) {
  return (
    <div
      className="flex items-start gap-3 cursor-pointer"
      onClick={() => onChange(!checked)}
    >
      {/* Checkbox */}
      <div
        className={`mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded border transition-colors ${
          checked
            ? "bg-(--color-primary-base) border-(--color-primary-base)"
            : "bg-(--color-bg-white-0) border-(--color-stroke-sub-300)"
        }`}
      >
        {checked && <RiCheckLine className="size-3 text-white" />}
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        {/* Primary label — prominent */}
        <p className="text-(--text-label-sm) font-semibold text-(--color-text-strong-950) leading-snug">
          {label}
        </p>
        {/* Secondary description — clearly subordinate */}
        <p className="text-xs leading-relaxed text-(--color-text-soft-400) mt-0.5">
          {description}
        </p>
      </div>

      {/* Savings badge */}
      <span className="shrink-0 text-xs font-semibold text-(--color-success-dark) mt-0.5 leading-snug">
        {savings}
      </span>
    </div>
  );
}

// ── Main component ───────────────────────────────────────────────────────────

export default function Calculator() {
  const [inputs, setInputs] = useState<TorontoInputs>(DEFAULTS);
  // Tracks which % preset is locked (5 | 10 | 20 | null = manual)
  const [activePreset, setActivePreset] = useState<number | null>(20);

  // ── Setters ──────────────────────────────────────────────────────────────

  function handlePriceChange(price: number) {
    const preset = activePreset;
    setInputs((prev) => ({
      ...prev,
      purchasePrice: price,
      // Auto-recalculate down payment if a preset is pinned
      downPayment: preset !== null ? Math.round(price * preset / 100) : prev.downPayment,
    }));
  }

  function handleDownPaymentChange(dp: number) {
    setActivePreset(null); // manual override clears preset
    setInputs((prev) => ({ ...prev, downPayment: dp }));
  }

  function handlePresetClick(pct: number) {
    setActivePreset(pct);
    setInputs((prev) => ({
      ...prev,
      downPayment: Math.round(prev.purchasePrice * pct / 100),
    }));
  }

  function set<K extends keyof TorontoInputs>(field: K, value: TorontoInputs[K]) {
    setInputs((prev) => ({ ...prev, [field]: value }));
  }

  function setLocation(loc: string) {
    setInputs((prev) => ({
      ...prev,
      location: loc as TorontoInputs["location"],
      applyTorontoLTTRebate: loc === "toronto" ? prev.applyTorontoLTTRebate : false,
    }));
  }

  // ── Derived values ───────────────────────────────────────────────────────

  const results = useMemo(() => calculate(inputs), [inputs]);
  const downPct = inputs.purchasePrice > 0
    ? (inputs.downPayment / inputs.purchasePrice) * 100
    : 0;
  const minDown = calcMinimumDown(inputs.purchasePrice);
  const downValid = inputs.downPayment >= minDown;

  const ontarioRebateDisplay = fmtCurrency(Math.min(4_000, results.provincialLTT));
  const torontoRebateDisplay = inputs.location === "toronto"
    ? fmtCurrency(Math.min(4_475, results.provincialLTT))
    : "";
  const federalHSTDisplay = fmtCurrency(results.federalHSTRebate);
  const ontarioHSTDisplay = fmtCurrency(results.ontarioHSTRebate);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-6 items-start">
      {/* ── Left: Inputs ── */}
      <div className="rounded-2xl bg-white p-6 shadow-sm border border-(--color-stroke-soft-200)">

        {/* PROPERTY DETAILS */}
        <SectionLabel>Property Details</SectionLabel>

        {/* Purchase Price */}
        <div className="mb-4">
          <FieldLabel>Purchase Price</FieldLabel>
          <FormattedNumberInput
            value={inputs.purchasePrice}
            onChange={handlePriceChange}
            prefix="$"
          />
        </div>

        {/* Down Payment */}
        <div className="mb-3">
          <FieldLabel>Down Payment</FieldLabel>
          <FormattedNumberInput
            value={inputs.downPayment}
            onChange={handleDownPaymentChange}
            prefix="$"
            hasError={!downValid && inputs.downPayment > 0}
          />
          {inputs.purchasePrice > 0 && (
            <p className={`text-xs mt-1 ${
              downValid ? "text-(--color-primary-base)" : "text-(--color-error-base)"
            }`}>
              {downValid
                ? `${downPct.toFixed(1)}% down payment`
                : `Minimum ${fmtCurrency(minDown)} required (${((minDown / inputs.purchasePrice) * 100).toFixed(1)}%)`}
            </p>
          )}
        </div>

        {/* Quick % presets */}
        <div className="flex gap-2 mb-3">
          {[5, 10, 20].map((pct) => {
            const active = activePreset === pct;
            return (
              <ButtonUI.Root
                key={pct}
                variant={active ? "primary" : "neutral"}
                mode={active ? "lighter" : "stroke"}
                size="xsmall"
                className="flex-1"
                onClick={() => handlePresetClick(pct)}
              >
                {pct}%
              </ButtonUI.Root>
            );
          })}
        </div>
        <p className="text-xs text-(--color-text-soft-400) mb-4">
          Min 5% for homes ≤$500K; 5% on first $500K + 10% on remainder up to $1.5M; 20% required above $1.5M.
        </p>

        {/* Property Type */}
        <div className="mb-4">
          <FieldLabel>Property Type</FieldLabel>
          <ToggleGroup
            options={[
              { value: "resale", label: "Resale" },
              { value: "new_construction", label: "New Construction" },
            ]}
            value={inputs.propertyType}
            onChange={(v) => set("propertyType", v as TorontoInputs["propertyType"])}
          />
        </div>

        {/* Location */}
        <div>
          <FieldLabel>Location</FieldLabel>
          <ToggleGroup
            options={[
              { value: "toronto", label: "City of Toronto" },
              { value: "ontario", label: "Rest of Ontario" },
            ]}
            value={inputs.location}
            onChange={setLocation}
          />
          {inputs.location === "toronto" && (
            <p className="text-xs text-(--color-text-soft-400) mt-1.5">
              Includes Etobicoke, North York, Scarborough, East York.
            </p>
          )}
        </div>

        <Divider />

        {/* MORTGAGE ESTIMATE */}
        <SectionLabel>Mortgage Estimate</SectionLabel>

        <div className="mb-4">
          <FieldLabel>Interest Rate (%)</FieldLabel>
          <FormattedNumberInput
            value={inputs.interestRate}
            onChange={(n) => set("interestRate", n)}
            allowDecimals
          />
        </div>

        <div>
          <FieldLabel>Amortization (Yrs)</FieldLabel>
          <ToggleGroup
            options={[
              { value: "25", label: "25 years" },
              { value: "30", label: "30 years" },
            ]}
            value={String(inputs.amortizationYears)}
            onChange={(v) => set("amortizationYears", parseInt(v))}
          />
          {inputs.amortizationYears === 30 && (
            <p className="text-xs text-(--color-text-soft-400) mt-1.5">
              30-year amortization available for first-time buyers (since Dec 15, 2024).
            </p>
          )}
        </div>

        <Divider />

        {/* APPLY REBATES & CREDITS */}
        <SectionLabel>Apply Rebates &amp; Credits</SectionLabel>
        <div className="flex flex-col gap-4">
          <CheckboxRow
            checked={inputs.applyOntarioLTTRebate}
            onChange={(v) => set("applyOntarioLTTRebate", v)}
            label="Ontario LTT Rebate"
            description="Provincial first-time buyer land transfer tax rebate — up to $4,000"
            savings={`${ontarioRebateDisplay} savings`}
          />
          {inputs.location === "toronto" && (
            <CheckboxRow
              checked={inputs.applyTorontoLTTRebate}
              onChange={(v) => set("applyTorontoLTTRebate", v)}
              label="Toronto Municipal LTT Rebate"
              description="City of Toronto only — additional municipal land transfer tax rebate — up to $4,475"
              savings={`${torontoRebateDisplay} savings`}
            />
          )}
          <CheckboxRow
            checked={inputs.applyFHBTC}
            onChange={(v) => set("applyFHBTC", v)}
            label="Federal Home Buyers' Tax Credit"
            description="$10,000 non-refundable credit × 15% — claimed on your next tax return"
            savings="$1,500 savings"
          />
          {inputs.propertyType === "new_construction" && (
            <>
              <CheckboxRow
                checked={inputs.applyFederalHSTRebate}
                onChange={(v) => set("applyFederalHSTRebate", v)}
                label="Federal GST/HST New Housing Rebate"
                description="100% of federal GST (5%) rebated for homes under $1M — gradually reduced to $0 at $1.5M"
                savings={`${federalHSTDisplay} savings`}
              />
              <CheckboxRow
                checked={inputs.applyOntarioHSTRebate}
                onChange={(v) => set("applyOntarioHSTRebate", v)}
                label="Ontario New Home HST Rebate (FTHB)"
                description="Up to $80,000 for new homes under $1M (100% of 8% provincial HST) — gradually reduced to $0 at $1.5M"
                savings={`${ontarioHSTDisplay} savings`}
              />
            </>
          )}
        </div>
      </div>

      {/* ── Right: Results ── */}
      <div className="lg:sticky lg:top-6">
        <ResultsPanel results={results} />
      </div>
    </div>
  );
}
