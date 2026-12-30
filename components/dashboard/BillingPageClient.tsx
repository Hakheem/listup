'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { recordPlanSelectionAction } from '@/app/actions/settings';
import type { BillingRecord, WorkspaceSettings } from '@/lib/data/types';
import { useBusinessWorkspace } from './BusinessShell';
import BillingModule from './BillingModule';

export default function BillingPageClient({
  initialSettings,
  initialBillingRecords,
}: {
  initialSettings: WorkspaceSettings;
  initialBillingRecords: BillingRecord[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    showToast,
    addActivity,
    setBreadcrumbSubLabel,
    setOnBackFromSubLabel,
  } = useBusinessWorkspace();

  const [settings, setSettings] = useState<WorkspaceSettings>(initialSettings);
  const [billingRecords, setBillingRecords] = useState<BillingRecord[]>(
    initialBillingRecords
  );
  const [isCheckout, setIsCheckout] = useState(false);
  const verifiedRef = useRef<string | null>(null);

  useEffect(() => {
    if (isCheckout) {
      setBreadcrumbSubLabel('Checkout');
      setOnBackFromSubLabel(() => () => setIsCheckout(false));
    } else {
      setBreadcrumbSubLabel(null);
      setOnBackFromSubLabel(undefined);
    }
  }, [isCheckout, setBreadcrumbSubLabel, setOnBackFromSubLabel]);

  // Verify Paystack callback reference when returning from Paystack
  useEffect(() => {
    const reference =
      searchParams.get('reference') || searchParams.get('trxref');
    if (!reference || verifiedRef.current === reference) return;
    verifiedRef.current = reference;

    (async () => {
      try {
        const res = await fetch(
          `/api/paystack/verify?reference=${encodeURIComponent(reference)}`
        );
        const data = await res.json();
        if (!res.ok || !data?.success) {
          showToast(data?.error || 'Could not verify Paystack payment');
          return;
        }
        setSettings((prev) => ({ ...prev, plan: data.plan }));
        if (data.record && !data.alreadyRecorded) {
          setBillingRecords((prev) => [data.record, ...prev]);
        }
        if (data.activity) {
          addActivity(data.activity);
        }
        showToast(`Payment confirmed — you're now on the ${data.plan} plan`);
        router.replace('/business/billing');
        router.refresh();
      } catch {
        showToast('Failed to verify payment with Paystack');
      }
    })();
  }, [searchParams, addActivity, router, showToast]);

  return (
    <BillingModule
      currentPlan={settings.plan}
      settings={settings}
      billingHistory={billingRecords}
      isCheckout={isCheckout}
      onCheckoutChange={setIsCheckout}
      onSelectPlan={async (plan, cycle, amountPaid) => {
        setSettings((prev) => ({ ...prev, plan }));
        try {
          const { record, activity } = await recordPlanSelectionAction({
            plan,
            cycle,
            amountPaid,
          });
          setBillingRecords((prev) => [record, ...prev]);
          addActivity(activity);
          showToast(`Payment confirmed — you're now on the ${plan} plan`);
          router.refresh();
        } catch {
          showToast('Failed to record plan selection');
        }
      }}
    />
  );
}
