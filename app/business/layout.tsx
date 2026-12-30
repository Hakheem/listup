import React from 'react';
import BusinessShell from '@/components/dashboard/BusinessShell';
import { getDashboardData } from '@/app/actions/dashboard';

export const dynamic = 'force-dynamic';

export default async function BusinessLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialData = await getDashboardData();
  return <BusinessShell initialData={initialData}>{children}</BusinessShell>;
}
