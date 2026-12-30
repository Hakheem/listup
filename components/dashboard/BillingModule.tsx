'use client';

import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  CreditCard,
  Smartphone,
  Radio,
  Store,
  Lock,
  X,
  Loader2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BillingRecord, WorkspaceSettings } from '@/lib/data/types';
import { BILLING_HISTORY } from '@/lib/data/data';

export type PlanId = 'Starter' | 'Growth' | 'Business';
export type BillingCycle = 'monthly' | 'annual';
type PayMethod = 'mpesa' | 'mpesa_till' | 'airtel' | 'card';

interface PlanSpec {
  id: PlanId;
  tagline: string;
  monthlyPrice: number;
  featured?: boolean;
  features: string[];
}

const PLANS: PlanSpec[] = [
  {
    id: 'Starter',
    tagline: 'Ideal for small businesses getting started.',
    monthlyPrice: 50,
    features: [
      'Up to 3 Verified Business listing',
      'Basic profile view chart',
      '3 Business Portfolio Gallery',
      'Customer enquiry inbox',
      '30 days Business analytics',
      '1 Team member',
      '0 Featured listing',
      'Business Website',
    ],
  },
  {
    id: 'Growth',
    tagline: 'For growing local brands',
    monthlyPrice: 500,
    featured: true,
    features: [
      'Up to 10 Verified Business listing',
      'Advanced profile view chart',
      '10 Business Portfolio Gallery',
      'Direct whatsapp & booking link',
      '90 days performance analytics',
      'Add on Featured listing',
      'Priority approval & search placements',
      'Business website & Email setup',
    ],
  },
  {
    id: 'Business',
    tagline: 'For multi-branch teams',
    monthlyPrice: 1500,
    features: [
      'Unlimited Verified Business listing',
      'Advanced profile view chart',
      '20 Business Portfolio Gallery',
      'Dedicated onboarding support',
      'Quarterly visibility audit',
      'Unlimited Featured listing',
      '5 Team members access & roles',
      'Business website & Email setup',
    ],
  },
];

const PROMO_CODES: Record<string, { label: string; type: 'percent' | 'flat'; value: number }> = {
  BIZNA10: { label: '10% off promo', type: 'percent', value: 10 },
  WELCOME100: { label: 'KES 100 welcome credit', type: 'flat', value: 100 },
};

const formatKES = (n: number) => n.toLocaleString('en-KE');

const normalizePlanId = (plan: string): PlanId | 'Free trial' => {
  if (plan === 'Growth' || plan === 'Business' || plan === 'Starter') {
    return plan;
  }
  return 'Free trial';
};

interface BillingModuleProps {
  currentPlan: string;
  settings: WorkspaceSettings;
  billingHistory?: BillingRecord[];
  isCheckout: boolean;
  onCheckoutChange: (active: boolean) => void;
  onSelectPlan: (plan: PlanId, cycle: BillingCycle, amountPaid: number) => void;
}

export default function BillingModule({
  currentPlan,
  settings,
  billingHistory,
  isCheckout,
  onCheckoutChange,
  onSelectPlan: _onSelectPlan,
}: BillingModuleProps) {
  const activePlanId = normalizePlanId(currentPlan);
  const isFreeTrial = activePlanId === 'Free trial';

  const [nowMs] = useState(() => Date.now());

  const trialState = useMemo(() => {
    if (!settings.trialEndsAt) {
      return {
        isTrialActive: isFreeTrial,
        trialDaysLeft: isFreeTrial ? 14 : 0,
        trialEndsLabel: '',
      };
    }
    const endsAt = new Date(settings.trialEndsAt);
    const diffMs = endsAt.getTime() - nowMs;
    const isTrialActive = diffMs > 0;
    const trialDaysLeft = isTrialActive
      ? Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)))
      : 0;
    const trialEndsLabel = endsAt.toLocaleDateString('en-KE', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    return { isTrialActive, trialDaysLeft, trialEndsLabel };
  }, [settings.trialEndsAt, isFreeTrial, nowMs]);

  const isTrialExpired = isFreeTrial && !trialState.isTrialActive;
  const isPaidDuringTrial = !isFreeTrial && trialState.isTrialActive;

  const [cycle, setCycle] = useState<BillingCycle>('annual');
  const [selectedPlanId, setSelectedPlanId] = useState<PlanId>('Growth');
  const history = billingHistory ?? BILLING_HISTORY;

  // Checkout state
  const [fullName, setFullName] = useState(settings.studioName || 'System Studio');
  const [email, setEmail] = useState(settings.email || '');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoFeedback, setPromoFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  // Payment modal state
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [payMethod, setPayMethod] = useState<PayMethod>('mpesa');
  const [mobileMode, setMobileMode] = useState<'stk' | 'paybill'>('stk');
  const [phoneInput, setPhoneInput] = useState(settings.phone || '');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [payError, setPayError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const selectedPlan = useMemo(
    () => PLANS.find((p) => p.id === selectedPlanId) || PLANS[1],
    [selectedPlanId]
  );

  // Pricing calculations: annual pays for 10 months (2 months free)
  const getPlanPricing = (spec: PlanSpec, billingCycle: BillingCycle) => {
    const fullYearly = spec.monthlyPrice * 12;
    const annualDiscount = spec.monthlyPrice * 2;
    const yearlyBilled = spec.monthlyPrice * 10;

    if (billingCycle === 'annual') {
      return {
        displayMonthly: spec.monthlyPrice,
        baseAmount: fullYearly,
        annualDiscount,
        billedTotal: yearlyBilled,
        savingsLabel: `SAVE KES ${formatKES(annualDiscount)} PER YEAR`,
        billedLabel: `KES ${formatKES(yearlyBilled)} billed yearly`,
      };
    }
    return {
      displayMonthly: spec.monthlyPrice,
      baseAmount: spec.monthlyPrice,
      annualDiscount: 0,
      billedTotal: spec.monthlyPrice,
      savingsLabel: 'SAVE KES 0 PER YEAR',
      billedLabel: `KES ${formatKES(fullYearly)} billed yearly`,
    };
  };

  const checkoutPricing = useMemo(() => {
    const base = getPlanPricing(selectedPlan, cycle);
    let promoDiscount = 0;
    let promoLabel = '';

    if (appliedPromo && PROMO_CODES[appliedPromo]) {
      const rule = PROMO_CODES[appliedPromo];
      promoDiscount =
        rule.type === 'percent'
          ? Math.round((base.billedTotal * rule.value) / 100)
          : Math.min(rule.value, base.billedTotal);
      promoLabel = rule.label;
    }

    const total = Math.max(0, base.billedTotal - promoDiscount);
    return { ...base, promoDiscount, promoLabel, total };
  }, [selectedPlan, cycle, appliedPromo]);

  const handleOpenCheckout = (planId: PlanId) => {
    setSelectedPlanId(planId);
    setAppliedPromo(null);
    setPromoInput('');
    setPromoFeedback(null);
    onCheckoutChange(true);
  };

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoFeedback({ ok: false, msg: 'Enter a promo code to apply.' });
      return;
    }
    if (PROMO_CODES[code]) {
      setAppliedPromo(code);
      setPromoFeedback({ ok: true, msg: `${code} applied (${PROMO_CODES[code].label}).` });
    } else {
      setAppliedPromo(null);
      setPromoFeedback({ ok: false, msg: 'Code not recognized. Try BIZNA10.' });
    }
  };

  const handlePaystackCheckout = async () => {
    setPayError('');
    setIsProcessing(true);
    try {
      const res = await fetch('/api/paystack/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan: selectedPlan.id,
          cycle,
          email: email.trim() || settings.email,
          fullName: fullName.trim() || settings.studioName,
          amountKes: checkoutPricing.total,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.authorization_url) {
        setPayError(data?.error || 'Could not start Paystack checkout.');
        setIsProcessing(false);
        return;
      }
      window.location.assign(data.authorization_url);
    } catch {
      setPayError('Network error while connecting to Paystack.');
      setIsProcessing(false);
    }
  };

  /* ===================== CHECKOUT VIEW ===================== */
  if (isCheckout) {
    return (
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-[21px] sm:text-[23px] font-semibold tracking-[-0.02em] text-[#0f172a]">
              Checkout
            </h1>
            <p className="mt-0.5 text-[13px] text-[#475569]">
              Payment methods accepted: (M-Pesa, Airtel Money, Visa/Mastercard)
            </p>
          </div>

          <button
            type="button"
            onClick={() => onCheckoutChange(false)}
            className="inline-flex items-center gap-1.5 self-start sm:self-auto rounded-full border border-[#d6dfe8] bg-white px-4 py-2 text-[13px] font-medium text-[#084b9a] hover:bg-[#f4f9ff] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to plans</span>
          </button>
        </div>

        {/* 2-Column Checkout Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column */}
          <div className="lg:col-span-8 space-y-5">
            {/* Your Details Card */}
            <section className="rounded-xl border border-[#e6ecf2] bg-white p-6 space-y-4">
              <h2 className="text-[17px] font-semibold text-[#0f172a]">
                Your details
              </h2>

              <div className="space-y-3.5">
                <div>
                  <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                    Full name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your business or full name"
                    className="h-11 w-full rounded-lg border border-[#d6dfe8] bg-white px-3.5 text-[13.5px] text-[#0f172a] focus:border-[#00449e] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                    Email
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@business.co.ke"
                    className="h-11 w-full rounded-lg border border-[#d6dfe8] bg-white px-3.5 text-[13.5px] text-[#0f172a] focus:border-[#00449e] focus:outline-none"
                  />
                  <p className="mt-1.5 text-[12px] text-[#64748b]">
                    We&rsquo;ll email your receipt here.
                  </p>
                </div>
              </div>
            </section>

            {/* Payment Card */}
            <section className="rounded-xl border border-[#e6ecf2] bg-white p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[17px] font-semibold text-[#0f172a]">
                  Payment
                </h2>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-0.5 text-[12.5px] font-extrabold tracking-tight text-[#16a34a]">
                    M
                    <span className="inline-block h-2.5 w-1.5 rounded-[1px] bg-[#dc2626]" />
                    PESA
                  </span>
                  <span className="rounded-md border border-[#d6dfe8] bg-white px-2 py-0.5 text-[11.5px] font-semibold text-[#334155]">
                    Card
                  </span>
                </div>
              </div>

              <p className="text-[13px] leading-relaxed text-[#475569]">
                You&rsquo;ll pay on Paystack&rsquo;s secure page with M-Pesa
                (enter your number there) or a card, then come straight back to
                your admin dashboard. Payments are collected by{' '}
                <strong className="font-semibold text-[#0f172a]">
                  System Craft Studio Limited
                </strong>
                , the company behind BiznaMtaani, so that&rsquo;s the name
                you&rsquo;ll see on Paystack and on your M-Pesa or card
                statement.
              </p>

              {payError && (
                <p className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-[12.5px] font-medium text-[#dc2626]">
                  {payError}
                </p>
              )}

              <button
                type="button"
                disabled={isProcessing}
                onClick={handlePaystackCheckout}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#003c8f] px-6 text-[14px] font-semibold text-white hover:bg-[#002f70] disabled:opacity-70 transition-colors cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Redirecting to Paystack...</span>
                  </>
                ) : (
                  <span>Continue to payment · Ksh {formatKES(checkoutPricing.total)}</span>
                )}
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[12px] text-[#64748b]">
                <ShieldCheck className="h-4 w-4 text-[#64748b]" />
                <span>Payments are safely secured</span>
              </div>
            </section>
          </div>

          {/* Right Column: Order Summary */}
          <aside className="lg:col-span-4 rounded-xl border border-[#e6ecf2] bg-white overflow-hidden">
            <div className="bg-[#f0f7ff] p-5 border-b border-[#e6ecf2]">
              <p className="text-[12px] font-medium text-[#475569]">
                Plan Subscription
              </p>
              <p className="mt-1 text-[26px] font-bold tracking-[-0.02em] text-[#00a6e6]">
                {selectedPlan.id}
              </p>
              <p className="mt-1 text-[12px] text-[#475569]">
                {selectedPlan.tagline}
              </p>
            </div>

            <div className="p-5 space-y-4">
              <div className="divide-y divide-[#eef2f6] text-[12.5px] font-mono">
                <div className="flex items-center justify-between gap-2 pb-3">
                  <span className="text-[#475569]">Plan Amount:</span>
                  <span className="text-[#0f172a] font-medium tabular-nums">
                    Ksh {formatKES(checkoutPricing.baseAmount)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 py-3">
                  <span className="text-[#475569]">Type:</span>
                  <span className="text-[#0f172a] font-medium">
                    {cycle === 'annual' ? 'Annual plan' : 'Monthly plan'}
                  </span>
                </div>
                {checkoutPricing.annualDiscount > 0 && (
                  <div className="flex items-center justify-between gap-2 py-3">
                    <span className="text-[#475569]">Discount:</span>
                    <span className="text-right text-[#0f172a] font-medium tabular-nums">
                      Ksh {formatKES(checkoutPricing.annualDiscount)} (2 months free on us)
                    </span>
                  </div>
                )}
                {checkoutPricing.promoDiscount > 0 && (
                  <div className="flex items-center justify-between gap-2 py-3">
                    <span className="text-[#16a34a]">Promo ({appliedPromo}):</span>
                    <span className="text-[#16a34a] font-semibold tabular-nums">
                      -Ksh {formatKES(checkoutPricing.promoDiscount)}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#e6ecf2]">
                <span className="font-mono text-[14px] font-medium text-[#0f172a]">
                  Total
                </span>
                <span className="font-mono text-[22px] font-bold text-[#0f172a] tabular-nums">
                  Ksh {formatKES(checkoutPricing.total)}
                </span>
              </div>

              {trialState.isTrialActive && trialState.trialEndsLabel && (
                <div className="rounded-lg border border-[#bae6fd] bg-[#f0f9ff] px-3 py-2.5 text-[11.5px] leading-relaxed text-[#0369a1]">
                  Your free trial runs until <strong>{trialState.trialEndsLabel}</strong>. Paying now locks in your{' '}
                  <strong>{selectedPlan.id}</strong> plan, which will start counting once your trial expires.
                </div>
              )}

              {/* Promo Code Input */}
              <div className="pt-1">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code"
                    className="h-10 flex-1 min-w-0 rounded-lg border border-[#d6dfe8] px-3 text-[13px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#00449e] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="h-10 rounded-lg bg-[#edf4fc] px-4 text-[13px] font-semibold text-[#00449e] hover:bg-[#dceafb] transition-colors cursor-pointer shrink-0"
                  >
                    Apply
                  </button>
                </div>
                {promoFeedback && (
                  <p
                    className={`mt-1.5 text-[11.5px] ${
                      promoFeedback.ok ? 'text-[#16a34a]' : 'text-[#dc2626]'
                    }`}
                  >
                    {promoFeedback.msg}
                  </p>
                )}
              </div>
            </div>
          </aside>
        </div>

        {/* Paystack Secure Payment Modal */}
        <AnimatePresence>
          {payModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
              onClick={() => !isProcessing && setPayModalOpen(false)}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 10 }}
                transition={{ duration: 0.16 }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-[540px] overflow-hidden rounded-2xl bg-white shadow-2xl grid grid-cols-1 sm:grid-cols-12"
              >
                {/* Left Sidebar: PAY WITH */}
                <div className="sm:col-span-4 border-b sm:border-b-0 sm:border-r border-[#eef2f6] bg-[#f8fafc] p-4 space-y-2">
                  <p className="px-2 pb-1 text-[10.5px] font-bold tracking-[0.06em] text-[#64748b] uppercase">
                    Pay With
                  </p>

                  {(
                    [
                      ['mpesa', 'M-PESA', Smartphone],
                      ['mpesa_till', 'M-PESA Till', Store],
                      ['airtel', 'Airtel Money', Radio],
                      ['card', 'Card', CreditCard],
                    ] as [PayMethod, string, React.ElementType][]
                  ).map(([id, label, Icon]) => {
                    const active = payMethod === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        disabled={isProcessing}
                        onClick={() => {
                          setPayMethod(id);
                          setMobileMode('stk');
                          setPayError('');
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2.5 text-left text-[12.5px] font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-white text-[#15803d] shadow-xs ring-1 ring-[#e2e8f0]'
                            : 'text-[#475569] hover:bg-white/70'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${
                              active ? 'text-[#16a34a]' : 'text-[#64748b]'
                            }`}
                          />
                          <span className="truncate">{label}</span>
                        </span>
                        {active && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-[#22c55e]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Right Payment Form */}
                <div className="sm:col-span-8 flex flex-col justify-between p-5 min-h-[370px]">
                  <div>
                    {/* Modal Header */}
                    <div className="flex items-start justify-between gap-2 pb-4 border-b border-[#eef2f6]">
                      <div className="min-w-0 flex-1 text-right pr-2">
                        <p className="text-[12px] text-[#64748b] truncate">
                          {email || settings.email}
                        </p>
                        <p className="text-[13px] font-semibold text-[#334155]">
                          Pay{' '}
                          <span className="text-[#16a34a] font-bold tabular-nums">
                            KES {formatKES(checkoutPricing.total)}
                          </span>
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={() => setPayModalOpen(false)}
                        aria-label="Close payment window"
                        className="rounded-lg p-1 text-[#94a3b8] hover:bg-[#f1f5f9] hover:text-[#334155] cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Method Content */}
                    <div className="py-6 space-y-4 text-center">
                      {payMethod !== 'card' ? (
                        <>
                          <p className="text-[17px] font-extrabold tracking-tight text-[#16a34a]">
                            {payMethod === 'airtel' ? (
                              <span className="text-[#dc2626]">airtel money</span>
                            ) : (
                              <span className="inline-flex items-center gap-0.5">
                                M
                                <span className="inline-block h-3.5 w-2 rounded-[1px] bg-[#dc2626]" />
                                PESA
                              </span>
                            )}
                          </p>

                          {mobileMode === 'stk' ? (
                            <>
                              <p className="text-[12.5px] text-[#334155] leading-snug max-w-[230px] mx-auto">
                                {payMethod === 'mpesa_till'
                                  ? 'Enter your mobile number to confirm payment to Till 5482910'
                                  : 'Please enter your mobile money number to begin this payment'}
                              </p>

                              <div className="relative mx-auto max-w-[240px]">
                                <input
                                  type="tel"
                                  value={phoneInput}
                                  onChange={(e) => setPhoneInput(e.target.value)}
                                  placeholder="070 000 0000"
                                  className="h-10 w-full rounded-lg border border-[#d6dfe8] pl-3.5 pr-12 text-[13.5px] text-[#0f172a] focus:border-[#22c55e] focus:outline-none tabular-nums"
                                />
                                <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded bg-[#f1f5f9] px-1.5 py-0.5 text-[10px] font-bold text-[#334155]">
                                  KE
                                </span>
                              </div>
                            </>
                          ) : (
                            <div className="mx-auto max-w-[250px] rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3.5 text-left text-[12px] space-y-1.5">
                              <div className="flex justify-between">
                                <span className="text-[#64748b]">Paybill</span>
                                <span className="font-mono font-semibold text-[#0f172a]">
                                  400200
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#64748b]">Account</span>
                                <span className="font-mono font-semibold text-[#0f172a]">
                                  BIZNA-{selectedPlan.id.toUpperCase()}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#64748b]">Amount</span>
                                <span className="font-mono font-semibold text-[#16a34a]">
                                  KES {formatKES(checkoutPricing.total)}
                                </span>
                              </div>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="mx-auto max-w-[260px] space-y-3 text-left">
                          <div>
                            <label className="mb-1 block text-[11px] font-semibold text-[#475569]">
                              Card Number
                            </label>
                            <input
                              type="text"
                              value={cardNumber}
                              onChange={(e) => setCardNumber(e.target.value)}
                              placeholder="0000 0000 0000 0000"
                              className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13px] focus:border-[#22c55e] focus:outline-none tabular-nums"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2.5">
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#475569]">
                                Expiry
                              </label>
                              <input
                                type="text"
                                value={cardExpiry}
                                onChange={(e) => setCardExpiry(e.target.value)}
                                placeholder="MM/YY"
                                className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13px] focus:border-[#22c55e] focus:outline-none tabular-nums"
                              />
                            </div>
                            <div>
                              <label className="mb-1 block text-[11px] font-semibold text-[#475569]">
                                CVV
                              </label>
                              <input
                                type="password"
                                maxLength={4}
                                value={cardCvv}
                                onChange={(e) => setCardCvv(e.target.value)}
                                placeholder="123"
                                className="h-10 w-full rounded-lg border border-[#d6dfe8] px-3 text-[13px] focus:border-[#22c55e] focus:outline-none tabular-nums"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {payError && (
                        <p className="text-[12px] text-[#dc2626]">{payError}</p>
                      )}

                      <button
                        type="button"
                        disabled={isProcessing}
                        onClick={handlePaystackCheckout}
                        className="mx-auto flex h-10 w-full max-w-[240px] items-center justify-center gap-2 rounded-lg bg-[#52c478] text-[13px] font-semibold text-white hover:bg-[#43af67] disabled:opacity-70 transition-colors cursor-pointer"
                      >
                        {isProcessing ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>Confirming...</span>
                          </>
                        ) : (
                          <span>Pay KES {formatKES(checkoutPricing.total)}</span>
                        )}
                      </button>

                      {payMethod !== 'card' && (
                        <div className="pt-1 text-[11.5px] text-[#334155]">
                          <p>Prefer a different method?</p>
                          <button
                            type="button"
                            onClick={() =>
                              setMobileMode((m) => (m === 'stk' ? 'paybill' : 'stk'))
                            }
                            className="font-semibold text-[#00a6e6] hover:underline cursor-pointer"
                          >
                            {mobileMode === 'stk'
                              ? 'Switch to M-PESA Paybill'
                              : 'Switch back to STK Push'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Footer Security */}
                  <div className="flex items-center justify-center gap-1.5 pt-3 border-t border-[#eef2f6] text-[11.5px] text-[#475569]">
                    <Lock className="h-3.5 w-3.5 text-[#0f172a]" />
                    <span>
                      Secured by{' '}
                      <strong className="font-bold text-[#0f172a]">
                        paystack
                      </strong>
                    </span>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  /* ===================== PLANS OVERVIEW ===================== */
  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div>
        <h1 className="text-[21px] sm:text-[23px] font-semibold tracking-[-0.02em] text-[#0f172a]">
          Subscription &amp; Billing
        </h1>
        <p className="mt-0.5 text-[13px] text-[#475569]">
          Payment methods accepted: (M-Pesa, Airtel Money, Visa/Mastercard)
        </p>
      </div>

      {/* Deep Navy Current Plan Banner */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#002f78] to-[#002660] px-6 py-5 text-white">
        <div>
          <p className="text-[22px] sm:text-[25px] font-medium leading-tight tracking-[-0.015em]">
            Your Current Plan
          </p>
          <p className="mt-0.5 text-[22px] sm:text-[25px] font-semibold leading-tight text-[#f5b041]">
            {isTrialExpired ? 'Free trial ended' : activePlanId}
          </p>
          {isFreeTrial && trialState.isTrialActive && (
            <p className="mt-1.5 text-[12.5px] text-[#cbd5e1]">
              {trialState.trialDaysLeft} day{trialState.trialDaysLeft === 1 ? '' : 's'} left
              {trialState.trialEndsLabel ? ` · Ends ${trialState.trialEndsLabel}` : ''}. Pay early and your plan starts after the trial.
            </p>
          )}
          {isTrialExpired && (
            <p className="mt-1.5 text-[12.5px] text-[#fecaca]">
              Your free trial expired{trialState.trialEndsLabel ? ` on ${trialState.trialEndsLabel}` : ''}. Choose a plan below to continue.
            </p>
          )}
          {isPaidDuringTrial && trialState.trialEndsLabel && (
            <p className="mt-1.5 text-[12.5px] text-[#bae6fd]">
              Free trial active ({trialState.trialDaysLeft} day{trialState.trialDaysLeft === 1 ? '' : 's'} left) · {activePlanId} starts counting on {trialState.trialEndsLabel}.
            </p>
          )}
        </div>

        <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
          <div className="inline-flex items-center rounded-full bg-white p-1">
            {(
              [
                ['monthly', 'Monthly'],
                ['annual', 'Annual'],
              ] as [BillingCycle, string][]
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setCycle(val)}
                className={`rounded-full px-5 py-1.5 text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  cycle === val
                    ? 'bg-[#003c8f] text-white'
                    : 'text-[#003c8f] hover:bg-[#f0f7ff]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="text-[11px] font-medium text-[#00aeef]">
            Two months on us when you pay yearly.
          </p>
        </div>
      </section>

      {/* 3-Column Tier Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {PLANS.map((plan) => {
          const isCurrent = activePlanId === plan.id;
          const pricing = getPlanPricing(plan, cycle);

          return (
            <div
              key={plan.id}
              className={`flex flex-col rounded-2xl bg-white p-6 transition-shadow ${
                plan.featured
                  ? 'border-[1.5px] border-[#0b4ea2] shadow-xs'
                  : 'border border-[#e2e8f0]'
              }`}
            >
              <div>
                <h2 className="text-[24px] font-bold tracking-[-0.02em] text-[#0f172a]">
                  {plan.id}
                </h2>
                <p className="mt-1 text-[12px] leading-snug text-[#475569] min-h-[34px]">
                  {plan.tagline}
                </p>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="text-[11.5px] font-semibold text-[#475569]">
                    KES
                  </span>
                  <span className="text-[38px] font-medium leading-none tracking-[-0.03em] text-[#0f172a] tabular-nums">
                    {formatKES(
                      cycle === 'annual'
                        ? pricing.billedTotal
                        : pricing.displayMonthly
                    )}
                  </span>
                  <span className="text-[10.5px] font-semibold tracking-[0.06em] text-[#64748b] uppercase">
                    {cycle === 'annual' ? '/ Year' : '/ Month'}
                  </span>
                </div>

                {pricing.annualDiscount > 0 && (
                  <div className="mt-3">
                    <span className="inline-flex rounded-full bg-[#e3f4fd] px-3 py-1 text-[10px] font-semibold tracking-[0.04em] text-[#00a6e6] uppercase tabular-nums">
                      {pricing.savingsLabel}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-6 text-center space-y-2">
                <p className="text-[11px] font-medium text-[#334155] tabular-nums">
                  {pricing.billedLabel}
                </p>

                {isCurrent ? (
                  <button
                    type="button"
                    disabled
                    className="flex h-11 w-full items-center justify-center rounded-lg bg-[#ecf8ff] text-[13px] font-semibold text-[#00a6e6] cursor-default"
                  >
                    Current Plan
                  </button>
                ) : plan.featured ? (
                  <button
                    type="button"
                    onClick={() => handleOpenCheckout(plan.id)}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#003c8f] text-[13px] font-semibold text-white hover:bg-[#002f70] transition-colors cursor-pointer"
                  >
                    <span>{isFreeTrial ? `Subscribe to ${plan.id}` : `Switch to ${plan.id}`}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleOpenCheckout(plan.id)}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#4fc3f7] bg-white text-[13px] font-semibold text-[#00a6e6] hover:bg-[#f0f9ff] transition-colors cursor-pointer"
                  >
                    <span>{isFreeTrial ? `Subscribe to ${plan.id}` : `Switch to ${plan.id}`}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="mt-6 pt-1 space-y-3 flex-1">
                <p className="text-[10.5px] font-semibold tracking-[0.08em] text-[#64748b] uppercase">
                  What You Get
                </p>
                <ul className="space-y-2.5">
                  {plan.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-[12.5px] text-[#334155]"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00a6e6]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </section>

      {/* Billing History Table */}
      <section className="overflow-hidden rounded-2xl border border-[#e6ecf2] bg-white">
        <div className="px-6 py-4 border-b border-[#eef2f6]">
          <h2 className="text-[15.5px] font-semibold text-[#0f172a]">
            Billing history
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left">
            <thead>
              <tr className="bg-[#f8fafc] border-b border-[#eef2f6] text-[12.5px] font-medium text-[#64748b]">
                <th className="px-6 py-3">Invoice</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Description</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eef2f6] text-[13px]">
              {history.map((row) => (
                <tr key={row.id} className="hover:bg-[#fbfcfe] transition-colors">
                  <td className="px-6 py-4 font-semibold text-[#0f172a] tabular-nums whitespace-nowrap">
                    {row.id}
                  </td>
                  <td className="px-6 py-4 text-[#475569] tabular-nums whitespace-nowrap">
                    {row.date}
                  </td>
                  <td className="px-6 py-4 text-[#475569]">
                    {row.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={
                        row.status === 'Paid'
                          ? 'font-medium text-[#15803d]'
                          : 'text-[#64748b]'
                      }
                    >
                      {row.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-semibold text-[#0f172a] tabular-nums whitespace-nowrap">
                    {row.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

