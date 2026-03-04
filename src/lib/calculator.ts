// Toronto, Ontario, Canada — First-Time Home Buyer Cost Calculator

export interface TorontoInputs {
  purchasePrice: number;
  downPayment: number;           // dollar amount
  propertyType: "resale" | "new_construction";
  location: "toronto" | "ontario";
  interestRate: number;          // annual %, monthly compounding
  amortizationYears: number;     // 25 or 30
  applyOntarioLTTRebate: boolean;
  applyTorontoLTTRebate: boolean;
  applyFHBTC: boolean;           // Federal First-Time Home Buyers' Tax Credit ($1,500)
  applyFederalHSTRebate: boolean; // Federal GST New Housing Rebate (new construction only)
  applyOntarioHSTRebate: boolean; // Ontario HST New Housing Rebate (new construction only)
}

export interface TorontoResults {
  // Summary header
  totalSavings: number;
  cashNeededToClose: number;
  monthlyPayment: number;

  // Cost breakdown
  purchasePrice: number;
  downPaymentAmount: number;
  downPaymentPercent: number;
  provincialLTT: number;
  provincialLTTAfterRebate: number;
  municipalLTT: number | null;        // null if not Toronto
  municipalLTTAfterRebate: number | null;
  legalFees: number;
  homeInspection: number;

  // Rebates
  ontarioLTTRebate: number;
  torontoLTTRebate: number | null;    // null if not Toronto; 0 if unchecked
  fhbtcAmount: number;
  federalHSTRebate: number;           // 0 unless new construction + eligible price
  ontarioHSTRebate: number;           // 0 unless new construction + eligible price
  totalRebates: number;

  // Mortgage
  baseMortgage: number;
  cmhcPremium: number;
  mortgageAmount: number;
  mortgageType: "Insured" | "Conventional";
  totalInterestEstimate: number;
  amortizationYears: number;

  // Validation
  minimumDownPayment: number;
  isValidDownPayment: boolean;
  isTorontoLocation: boolean;
}

/**
 * Ontario / Toronto Land Transfer Tax
 * Rates: 0.5% on first $55K · 1% to $250K · 1.5% to $400K · 2% to $2M · 2.5% above $2M
 */
function calcLTT(price: number): number {
  let tax = 0;
  tax += Math.min(price, 55_000) * 0.005;
  if (price > 55_000)    tax += (Math.min(price, 250_000) - 55_000) * 0.010;
  if (price > 250_000)   tax += (Math.min(price, 400_000) - 250_000) * 0.015;
  if (price > 400_000)   tax += (Math.min(price, 2_000_000) - 400_000) * 0.020;
  if (price > 2_000_000) tax += (price - 2_000_000) * 0.025;
  return tax;
}

/**
 * Minimum required down payment (Canada, 2024+ rules)
 * ≤$500K: 5% · $500K–$1.5M: $25K + 10% of excess · ≥$1.5M: 20%
 */
export function calcMinimumDown(price: number): number {
  if (price <= 500_000)   return price * 0.05;
  if (price < 1_500_000)  return 25_000 + (price - 500_000) * 0.10;
  return price * 0.20;
}

/** CMHC mortgage default insurance rate (only for homes < $1.5M and down < 20%) */
function cmhcRate(downPct: number, price: number): number {
  if (price >= 1_500_000) return 0; // 20% required; uninsurable
  if (downPct >= 0.20) return 0;
  if (downPct >= 0.15) return 0.028;
  if (downPct >= 0.10) return 0.031;
  return 0.040;
}

/**
 * Federal GST/HST New Housing Rebate — new construction only (Bill C-4, 2025)
 * 100% of 5% federal GST rebated for homes ≤ $1M (max $50,000)
 * Phase-out $1M–$1.5M: $50,000 × ($1.5M − price) / $500K · $0 at or above $1.5M
 * Example: $1.25M → $50,000 × 50% = $25,000 (per Canada.ca)
 */
function calcFederalGSTRebate(price: number): number {
  if (price <= 1_000_000) return price * 0.05;
  if (price <  1_500_000) return 50_000 * (1_500_000 - price) / 500_000;
  return 0;
}

/**
 * Ontario New Home HST Rebate (FTHB) — new construction only (Ontario 2025 proposal)
 * 100% of 8% provincial HST rebated for homes ≤ $1M (max $80,000)
 * Phase-out $1M–$1.5M: $80,000 × ($1.5M − price) / $500K · $0 at or above $1.5M
 * Example: $1.25M → $80,000 × 50% = $40,000
 * Combined federal + Ontario max: $50,000 + $80,000 = $130,000
 */
function calcOntarioHSTRebate(price: number): number {
  if (price <= 1_000_000) return price * 0.08;
  if (price <  1_500_000) return 80_000 * (1_500_000 - price) / 500_000;
  return 0;
}

/**
 * Monthly mortgage payment — Canadian semi-annual compounding (required by law)
 * Effective monthly rate = (1 + annualRate/200)^(1/6) − 1
 */
function monthlyMortgagePayment(principal: number, annualRate: number, years: number): number {
  if (principal <= 0) return 0;
  if (annualRate === 0) return principal / (years * 12);
  const r = Math.pow(1 + annualRate / 200, 1 / 6) - 1; // semi-annual compounding
  const n = years * 12;
  return (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}

export function calculate(inputs: TorontoInputs): TorontoResults {
  const {
    purchasePrice,
    downPayment,
    propertyType,
    location,
    interestRate,
    amortizationYears,
    applyOntarioLTTRebate,
    applyTorontoLTTRebate,
    applyFHBTC,
    applyFederalHSTRebate,
    applyOntarioHSTRebate,
  } = inputs;

  const isNewConstruction = propertyType === "new_construction";

  const isTorontoLocation = location === "toronto";
  const downPaymentPercent = purchasePrice > 0 ? (downPayment / purchasePrice) * 100 : 0;
  const minimumDownPayment = calcMinimumDown(Math.max(purchasePrice, 0));
  const isValidDownPayment = downPayment >= minimumDownPayment && downPayment <= purchasePrice;

  // ── Land Transfer Taxes ──────────────────────────────────────────────
  const provincialLTT = calcLTT(purchasePrice);
  const municipalLTT = isTorontoLocation ? calcLTT(purchasePrice) : null;

  // First-time buyer rebates (capped at max)
  const ontarioLTTRebate   = applyOntarioLTTRebate ? Math.min(4_000, provincialLTT) : 0;
  const torontoLTTRebate   = isTorontoLocation
    ? (applyTorontoLTTRebate ? Math.min(4_475, municipalLTT!) : 0)
    : null;
  const fhbtcAmount        = applyFHBTC ? 1_500 : 0;
  const federalHSTRebate   = isNewConstruction && applyFederalHSTRebate
    ? calcFederalGSTRebate(purchasePrice) : 0;
  const ontarioHSTRebate   = isNewConstruction && applyOntarioHSTRebate
    ? calcOntarioHSTRebate(purchasePrice) : 0;

  const provincialLTTAfterRebate  = provincialLTT - ontarioLTTRebate;
  const municipalLTTAfterRebate   = municipalLTT !== null
    ? municipalLTT - (torontoLTTRebate ?? 0)
    : null;

  const totalRebates = ontarioLTTRebate + (torontoLTTRebate ?? 0) + fhbtcAmount
    + federalHSTRebate + ontarioHSTRebate;

  // ── Closing Costs ────────────────────────────────────────────────────
  const legalFees      = 2_000;
  const homeInspection = propertyType === "new_construction" ? 0 : 500;

  // Cash needed = down + gross LTTs + fixed costs − all rebates
  const grossClosingCosts =
    downPayment
    + provincialLTT
    + (municipalLTT ?? 0)
    + legalFees
    + homeInspection;
  const cashNeededToClose = grossClosingCosts - totalRebates;

  // ── Mortgage ─────────────────────────────────────────────────────────
  const baseMortgage     = Math.max(purchasePrice - downPayment, 0);
  const downPct          = purchasePrice > 0 ? downPayment / purchasePrice : 0;
  const premiumRate      = cmhcRate(downPct, purchasePrice);
  const cmhcPremium      = baseMortgage * premiumRate;
  const mortgageAmount   = baseMortgage + cmhcPremium;
  const mortgageType     = premiumRate > 0 ? "Insured" : "Conventional";

  const payment              = monthlyMortgagePayment(mortgageAmount, interestRate, amortizationYears);
  const totalInterestEstimate = Math.max(payment * amortizationYears * 12 - mortgageAmount, 0);

  return {
    totalSavings: totalRebates,
    cashNeededToClose,
    monthlyPayment: payment,
    purchasePrice,
    downPaymentAmount: downPayment,
    downPaymentPercent,
    provincialLTT,
    provincialLTTAfterRebate,
    municipalLTT,
    municipalLTTAfterRebate,
    legalFees,
    homeInspection,
    ontarioLTTRebate,
    torontoLTTRebate,
    fhbtcAmount,
    federalHSTRebate,
    ontarioHSTRebate,
    totalRebates,
    baseMortgage,
    cmhcPremium,
    mortgageAmount,
    mortgageType,
    totalInterestEstimate,
    amortizationYears,
    minimumDownPayment,
    isValidDownPayment,
    isTorontoLocation,
  };
}
