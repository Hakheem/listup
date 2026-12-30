'use client';

import React from 'react';
import { submitSupportTicket } from '@/app/actions/dashboard';
import { useBusinessWorkspace } from './BusinessShell';
import { HelpView } from './SecondaryViews';

export default function HelpPageClient() {
  const { showToast, addActivity } = useBusinessWorkspace();

  return (
    <HelpView
      onSubmitTicket={async (subject, message) => {
        try {
          const activity = await submitSupportTicket({ subject, message });
          addActivity(activity);
          showToast('Support request submitted');
        } catch {
          showToast('Failed to submit support request');
        }
      }}
    />
  );
}
