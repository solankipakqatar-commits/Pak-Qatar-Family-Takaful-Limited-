import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft, Calculator, CheckCircle2, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { TAKAFUL_PRODUCTS } from '../data/pqfsData';
import { FamilyProductCategory, TakafulProduct } from '../types/pqfs';
import { PQ_EASE, PqFloatingCategoryBar, PqSelect } from './MotionPrimitives';

export type PaymentFrequency = 'Monthly' | 'Quarterly' | 'Annual';

const FREQUENCY_MULTIPLIER: Record<PaymentFrequency, number> = {
  Monthly: 12,
  Quarterly: 4,
  Annual: 1,
};

const SUPPORTED_TERMS_BY_PRODUCT: Record<string, number[]> = {
  'ft-family-savings': [5, 10, 15, 20, 25],
  'ft-child-education': [10, 15, 20],
  'ft-mahana-bachat': [5, 10, 15, 20, 25],
  'ft-retirement-wealth': [10, 15, 20, 25],
  'ft-lifetime-kafalat': [5, 10, 15, 20, 25],
  'ft-vps-pension': [5, 10, 15, 20, 25],
  'ft-health-elaaj': [1],
  'ft-group-family': [1],
  'ft-group-health': [1],
};

function getSupportedFrequencies(product: TakafulProduct): PaymentFrequency[] {
  const freqLabel = product.illustrativeFrequency;
  const supported: PaymentFrequency[] = [];
  if (freqLabel.includes('Monthly')) supported.push('Monthly');
  if (freqLabel.includes('Quarterly')) supported.push('Quarterly');
  if (freqLabel.includes('Annual')) supported.push('Annual');
  return supported.length > 0 ? supported : ['Annual'];
}

function getSupportedTerms(product: TakafulProduct): number[] {
  return SUPPORTED_TERMS_BY_PRODUCT[product.id] ?? (product.isInvestmentLinked ? [5, 10, 15, 20, 25] : [1]);
}

function getQuickPresets(product: TakafulProduct): number[] {
  return product.isInvestmentLinked ? [5000, 10000, 20000, 50000] : [18000, 25000, 35000, 50000];
}

interface CalculatedSnapshot {
  productName: string;
  amountPkr: number;
  frequency: PaymentFrequency;
  paymentsPerYear: number;
  years: number;
  totalPkr: number;
}

interface ContributionCalculatorViewProps {
  calcProductId: string;
  onCalcProductIdChange: (id: string) => void;
  calcMonthlyPkr: number;
  onCalcMonthlyPkrChange: (val: number) => void;
  calcYears: number;
  onCalcYearsChange: (val: number) => void;
  onBack: () => void;
  onSelectProduct?: (product: TakafulProduct) => void;
  onStartApplication: (product: TakafulProduct) => void;
}

export const ContributionCalculatorView: React.FC<ContributionCalculatorViewProps> = ({
  calcProductId,
  onCalcProductIdChange,
  calcMonthlyPkr,
  onCalcMonthlyPkrChange,
  calcYears,
  onCalcYearsChange,
  onBack,
  onStartApplication,
}) => {
  const prefersReduced = useReducedMotion();
  const resultSectionRef = useRef<HTMLDivElement | null>(null);
  const amountInputRef = useRef<HTMLInputElement | null>(null);

  const calcProduct =
    TAKAFUL_PRODUCTS.find((p) => p.id === calcProductId) ?? TAKAFUL_PRODUCTS[0];

  const [categoryFilter, setCategoryFilter] = useState<FamilyProductCategory>('all');
  const [frequency, setFrequency] = useState<PaymentFrequency>(() => {
    const supported = getSupportedFrequencies(calcProduct);
    return supported[0];
  });
  const [amountInput, setAmountInput] = useState<string>(() =>
    String(Math.max(calcMonthlyPkr, calcProduct.illustrativeMinContributionPkr))
  );
  const [durationYears, setDurationYears] = useState<number>(() => {
    const terms = getSupportedTerms(calcProduct);
    return terms.includes(calcYears) ? calcYears : terms[0];
  });
  const [inputError, setInputError] = useState<string>('');
  const [calculatedResult, setCalculatedResult] = useState<CalculatedSnapshot | null>(null);

  const filteredProducts = useMemo(() => {
    if (categoryFilter === 'all') return TAKAFUL_PRODUCTS;
    return TAKAFUL_PRODUCTS.filter((p) => p.category === categoryFilter);
  }, [categoryFilter]);

  const supportedFrequencies = useMemo(
    () => getSupportedFrequencies(calcProduct),
    [calcProduct]
  );
  const supportedTerms = useMemo(() => getSupportedTerms(calcProduct), [calcProduct]);
  const quickPresets = useMemo(() => getQuickPresets(calcProduct), [calcProduct]);

  const activeFrequency: PaymentFrequency = supportedFrequencies.includes(frequency)
    ? frequency
    : supportedFrequencies[0];

  const activeDurationYears = supportedTerms.includes(durationYears)
    ? durationYears
    : supportedTerms[0];

  const syncParentEstimatorState = (
    product: TakafulProduct,
    rawAmount: number,
    freq: PaymentFrequency,
    years: number
  ) => {
    const validAmount = Number.isFinite(rawAmount) && rawAmount > 0 ? Math.round(rawAmount) : product.illustrativeMinContributionPkr;
    const perYear = FREQUENCY_MULTIPLIER[freq];
    const monthlyEquivalent = product.isInvestmentLinked
      ? Math.round((validAmount * perYear) / 12)
      : validAmount;
    onCalcMonthlyPkrChange(monthlyEquivalent);
    onCalcYearsChange(years);
  };

  const reconcileForProduct = (nextProduct: TakafulProduct) => {
    const nextFreqs = getSupportedFrequencies(nextProduct);
    const nextFreq = nextFreqs.includes(frequency) ? frequency : nextFreqs[0];
    const nextTerms = getSupportedTerms(nextProduct);
    const nextTerm = nextTerms.includes(durationYears) ? durationYears : nextTerms[0];
    const parsed = Number(amountInput);
    const nextAmount =
      !Number.isFinite(parsed) || parsed <= 0 || !nextProduct.isInvestmentLinked
        ? nextProduct.illustrativeMinContributionPkr
        : Math.max(parsed, nextProduct.illustrativeMinContributionPkr);

    setFrequency(nextFreq);
    setDurationYears(nextTerm);
    setAmountInput(String(nextAmount));
    setInputError('');
    setCalculatedResult(null);
    onCalcProductIdChange(nextProduct.id);
    syncParentEstimatorState(nextProduct, nextAmount, nextFreq, nextTerm);
  };

  const handleCategoryChange = (nextCategory: FamilyProductCategory) => {
    if (nextCategory === categoryFilter) return;
    setCategoryFilter(nextCategory);
    setCalculatedResult(null);

    if (nextCategory !== 'all' && calcProduct.category !== nextCategory) {
      const firstMatch = TAKAFUL_PRODUCTS.find((p) => p.category === nextCategory);
      if (firstMatch) {
        reconcileForProduct(firstMatch);
      }
    }
  };

  const handlePlanChange = (nextProductId: string) => {
    const matched = TAKAFUL_PRODUCTS.find((p) => p.id === nextProductId);
    if (matched) {
      reconcileForProduct(matched);
    }
  };

  const handleAmountChange = (raw: string) => {
    const sanitized = raw.replace(/[^\d]/g, '');
    setAmountInput(sanitized);
    setInputError('');
    setCalculatedResult(null);

    const numeric = Number(sanitized);
    if (Number.isFinite(numeric) && numeric > 0) {
      syncParentEstimatorState(calcProduct, numeric, activeFrequency, activeDurationYears);
    }
  };

  const handlePresetClick = (presetAmount: number) => {
    setAmountInput(String(presetAmount));
    setInputError('');
    setCalculatedResult(null);
    syncParentEstimatorState(calcProduct, presetAmount, activeFrequency, activeDurationYears);
  };

  const handleFrequencyChange = (nextFreq: PaymentFrequency) => {
    setFrequency(nextFreq);
    setCalculatedResult(null);
    const numeric = Number(amountInput);
    syncParentEstimatorState(calcProduct, numeric, nextFreq, activeDurationYears);
  };

  const handleDurationChange = (nextYearsStr: string) => {
    const nextYears = Number(nextYearsStr);
    if (!Number.isFinite(nextYears)) return;
    setDurationYears(nextYears);
    setCalculatedResult(null);
    const numeric = Number(amountInput);
    syncParentEstimatorState(calcProduct, numeric, activeFrequency, nextYears);
  };

  const handleCalculate = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const numericAmount = Number(amountInput);

    if (!amountInput.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setInputError('Please enter a contribution amount greater than PKR 0.');
      setCalculatedResult(null);
      amountInputRef.current?.focus();
      return;
    }

    const cleanAmount = Math.round(numericAmount);
    const paymentsPerYear = FREQUENCY_MULTIPLIER[activeFrequency];
    const totalPkr = cleanAmount * paymentsPerYear * activeDurationYears;

    syncParentEstimatorState(calcProduct, cleanAmount, activeFrequency, activeDurationYears);
    setInputError('');
    setCalculatedResult({
      productName: calcProduct.name,
      amountPkr: cleanAmount,
      frequency: activeFrequency,
      paymentsPerYear,
      years: activeDurationYears,
      totalPkr,
    });

    window.setTimeout(() => {
      resultSectionRef.current?.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'nearest',
      });
    }, 80);
  };

  const handleStartApplication = () => {
    const numericAmount = Number(amountInput);
    syncParentEstimatorState(calcProduct, numericAmount, activeFrequency, activeDurationYears);
    onStartApplication(calcProduct);
  };

  const parsedDraftAmount = Number(amountInput);
  const showMinNote =
    amountInput.trim().length > 0 &&
    Number.isFinite(parsedDraftAmount) &&
    parsedDraftAmount > 0 &&
    parsedDraftAmount < calcProduct.illustrativeMinContributionPkr;

  return (
    <div className="space-y-5 pb-12 max-w-3xl mx-auto">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] inline-flex items-center gap-2 text-sm font-medium text-[#5C6066] hover:text-[#A32035] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Explore Plans</span>
        </button>
      </div>

      {/* Header */}
      <header className="rounded-3xl pq-glass-emerald pq-fractal-facets px-5 py-5 sm:px-7 sm:py-6">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#007A48] text-white flex items-center justify-center shrink-0 shadow-xs">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#1E2022] tracking-tight text-balance">
              Family Takaful Contribution Calculator
            </h1>
            <p className="text-xs sm:text-sm text-[#5C6066] mt-1">
              Calculate an estimated contribution for your Family Takaful plan.
            </p>
          </div>
        </div>
      </header>

      {/* Single-Column Three-Step Calculator Card */}
      <form
        onSubmit={handleCalculate}
        className="rounded-3xl pq-glass-panel p-5 sm:p-7 space-y-6"
      >
        {/* Step 1 — Select Your Plan */}
        <section aria-labelledby="calc-step-1" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="calc-step-1" className="text-sm sm:text-base font-bold text-[#1E2022]">
              Step 1 — Select Your Plan
            </h2>
            <span className="text-xs font-medium text-[#5C6066]">
              PQFTL · Verified Plans
            </span>
          </div>

          <PqFloatingCategoryBar
            ariaLabel="Filter plans by Family Takaful category"
            layoutId="calc-simple-category-float"
            activeKey={categoryFilter}
            onChange={handleCategoryChange}
            options={[
              {
                key: 'all',
                label: 'All Plans',
                activeTextClass: 'text-[#A32035]',
                hoverTextClass: 'hover:text-[#007A48]',
                accentColor: '#A32035',
              },
              {
                key: 'savings-retirement',
                label: 'Savings & Retirement',
                activeTextClass: 'text-[#A32035]',
                hoverTextClass: 'hover:text-[#007A48]',
                accentColor: '#A32035',
              },
              {
                key: 'health-group',
                label: 'Health & Group',
                activeTextClass: 'text-[#007A48]',
                hoverTextClass: 'hover:text-[#A32035]',
                accentColor: '#007A48',
              },
            ]}
          />

          <PqSelect
            id="calc-plan-select"
            ariaLabel="Select Family Takaful Plan"
            value={calcProduct.id}
            onChange={handlePlanChange}
            options={filteredProducts.map((p) => ({
              value: p.id,
              label: p.name,
              subLabel: p.category === 'savings-retirement' ? 'Savings & Retirement' : 'Health & Group',
            }))}
            buttonClassName="min-h-[48px] bg-white/85 font-semibold"
          />

          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5C6066]">
            <span>Selected Plan:</span>
            <span className="font-bold text-[#1E2022]">{calcProduct.name}</span>
          </div>
        </section>

        {/* Step 2 — Enter Your Contribution */}
        <section
          aria-labelledby="calc-step-2"
          className="pt-6 border-t border-black/10 space-y-4"
        >
          <h2 id="calc-step-2" className="text-sm sm:text-base font-bold text-[#1E2022]">
            Step 2 — Enter Your Contribution
          </h2>

          <div>
            <label
              htmlFor="calc-contribution-input"
              className="block text-xs font-semibold text-[#5C6066] mb-1.5"
            >
              Contribution Amount (PKR)
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-3.5 text-xs sm:text-sm font-bold text-[#5C6066] pointer-events-none select-none">
                PKR
              </span>
              <input
                ref={amountInputRef}
                id="calc-contribution-input"
                type="number"
                inputMode="numeric"
                min={1}
                step={500}
                value={amountInput}
                onChange={(e) => handleAmountChange(e.target.value)}
                placeholder="Enter amount in PKR"
                aria-invalid={Boolean(inputError)}
                className={`w-full min-h-[48px] pl-14 pr-4 rounded-xl border bg-white/85 backdrop-blur-sm text-base font-bold text-[#1E2022] tabular-nums transition-colors focus:outline-none ${
                  inputError
                    ? 'border-[#A32035] ring-2 ring-[#A32035]/15'
                    : 'border-black/15 focus:border-[#007A48] focus:ring-2 focus:ring-[#007A48]/15'
                }`}
              />
            </div>

            {inputError && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-[#A32035]">
                {inputError}
              </p>
            )}

            {!inputError && showMinNote && (
              <p className="mt-1.5 text-xs text-[#5C6066]">
                Note: Illustrative starting contribution for {calcProduct.name} is PKR{' '}
                {calcProduct.illustrativeMinContributionPkr.toLocaleString()}.
              </p>
            )}
          </div>

          {/* Optional Quick-Selection Amounts */}
          <div className="flex flex-wrap items-center gap-2">
            {quickPresets.map((preset) => {
              const active = Number(amountInput) === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handlePresetClick(preset)}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold tabular-nums border transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#A32035] text-white border-[#A32035]'
                      : 'bg-white/75 text-[#1E2022] border-black/10 hover:border-[#007A48]'
                  }`}
                >
                  PKR {preset.toLocaleString()}
                </button>
              );
            })}
          </div>

          {/* Payment Frequency Selector (Only Supported Frequencies) */}
          <div>
            <div className="text-xs font-semibold text-[#5C6066] mb-1.5">
              Payment Frequency
            </div>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Payment Frequency">
              {supportedFrequencies.map((freq) => {
                const selected = activeFrequency === freq;
                return (
                  <button
                    key={freq}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => handleFrequencyChange(freq)}
                    className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                      selected
                        ? 'bg-[#007A48] text-white border-[#007A48] shadow-xs'
                        : 'bg-white/75 text-[#1E2022] border-black/10 hover:border-[#007A48]'
                    }`}
                  >
                    {freq}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Step 3 — Select Your Duration */}
        <section
          aria-labelledby="calc-step-3"
          className="pt-6 border-t border-black/10 space-y-3"
        >
          <h2 id="calc-step-3" className="text-sm sm:text-base font-bold text-[#1E2022]">
            Step 3 — Select Your Duration
          </h2>

          <PqSelect
            id="calc-duration-select"
            ariaLabel="Select Plan Duration"
            value={String(activeDurationYears)}
            onChange={handleDurationChange}
            options={supportedTerms.map((yr) => ({
              value: String(yr),
              label: yr === 1 ? '1 Year (Annual Plan)' : `${yr} Years`,
            }))}
            buttonClassName="min-h-[48px] bg-white/85 font-semibold"
          />
        </section>

        {/* Two Clear Action Buttons */}
        <div className="pt-6 border-t border-black/10 flex flex-col sm:flex-row gap-3">
          <button
            type="submit"
            className="flex-1 min-h-[48px] px-6 py-3 rounded-xl bg-[#A32035] hover:opacity-95 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-opacity whitespace-nowrap"
          >
            <Calculator className="w-4 h-4" />
            <span>Calculate Contribution</span>
          </button>

          <button
            type="button"
            onClick={handleStartApplication}
            className="flex-1 min-h-[48px] px-6 py-3 rounded-xl border border-[#007A48] bg-white/85 hover:bg-[#007A48] text-[#007A48] hover:text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <span>Start an Application</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </form>

      {/* Result Section — Shown only after clicking Calculate Contribution */}
      <div ref={resultSectionRef}>
        <AnimatePresence>
          {calculatedResult && (
            <motion.section
              key={`${calculatedResult.productName}-${calculatedResult.amountPkr}-${calculatedResult.frequency}-${calculatedResult.years}`}
              aria-live="polite"
              aria-label="Estimated Contribution Summary"
              initial={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: 12, scale: 0.985, filter: 'blur(4px)' }
              }
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={
                prefersReduced
                  ? { opacity: 0 }
                  : { opacity: 0, y: -6, scale: 0.99, filter: 'blur(2px)' }
              }
              transition={{ duration: prefersReduced ? 0.14 : 0.28, ease: PQ_EASE }}
              className="rounded-3xl pq-glass-emerald pq-fractal-facets p-5 sm:p-7 space-y-5 relative overflow-hidden"
            >
              <div
                className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-[#A32035] via-[#F5B335] to-[#007A48]"
                aria-hidden="true"
              />

              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-[#007A48] shrink-0" />
                <h2 className="text-base sm:text-lg font-bold text-[#1E2022]">
                  Estimated Contribution Summary
                </h2>
              </div>

              <dl className="divide-y divide-black/10 text-sm">
                <div className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                  <dt className="text-xs font-medium text-[#5C6066]">
                    Selected Family Takaful Plan
                  </dt>
                  <dd className="font-bold text-[#1E2022]">{calculatedResult.productName}</dd>
                </div>

                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-xs font-medium text-[#5C6066]">Contribution Amount</dt>
                  <dd className="font-bold text-[#1E2022] tabular-nums">
                    PKR {calculatedResult.amountPkr.toLocaleString()}
                  </dd>
                </div>

                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-xs font-medium text-[#5C6066]">Payment Frequency</dt>
                  <dd className="font-semibold text-[#1E2022]">{calculatedResult.frequency}</dd>
                </div>

                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-xs font-medium text-[#5C6066]">Selected Duration</dt>
                  <dd className="font-semibold text-[#1E2022] tabular-nums">
                    {calculatedResult.years === 1
                      ? '1 Year (Annual Plan)'
                      : `${calculatedResult.years} Years`}
                  </dd>
                </div>
              </dl>

              <div className="pt-4 border-t border-[#007A48]/20 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
                <div>
                  <div className="text-xs sm:text-sm font-bold text-[#007A48]">
                    Estimated Total Contributions
                  </div>
                  <div className="text-xs text-[#5C6066] mt-0.5 tabular-nums">
                    PKR {calculatedResult.amountPkr.toLocaleString()} ×{' '}
                    {calculatedResult.paymentsPerYear}{' '}
                    {calculatedResult.paymentsPerYear === 1 ? 'payment' : 'payments'}/year ×{' '}
                    {calculatedResult.years}{' '}
                    {calculatedResult.years === 1 ? 'year' : 'years'}
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-bold text-[#A32035] tabular-nums">
                  PKR {calculatedResult.totalPkr.toLocaleString()}
                </div>
              </div>

              <p className="text-[11px] text-[#5C6066] leading-relaxed">
                This figure is an illustrative estimate of your total scheduled contributions based on your selections. It is not a guaranteed financial outcome, investment return, or official underwriting offer.
              </p>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
