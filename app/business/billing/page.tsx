import React, { Suspense } from 'react';
import BillingPageClient from '@/components/dashboard/BillingPageClient';
import { getDashboardData } from '@/app/actions/dashboard';

export const dynamic = 'force-dynamic';

export default async function BillingPage() {
  const data = await getDashboardData();
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading billing...</div>}>
      <BillingPageClient
        initialSettings={data.settings}
        initialBillingRecords={data.billingRecords}
      />
    </Suspense>
  );
}
