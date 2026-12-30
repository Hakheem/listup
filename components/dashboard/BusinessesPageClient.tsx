'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import type { Business } from '@/lib/data/types';
import { BusinessesView } from './SecondaryViews';

export default function BusinessesPageClient({
  businesses,
}: {
  businesses: Business[];
}) {
  const router = useRouter();
  return (
    <BusinessesView
      businesses={businesses}
      onAddBusiness={() => router.push('/business/businesses/new')}
      onSelectBusiness={(b) => router.push(`/business/businesses/${b.id}`)}
    />
  );
}
