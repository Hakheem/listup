'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  changePasswordAction,
  updateWorkspaceSettingsAction,
} from '@/app/actions/settings';
import type { WorkspaceSettings } from '@/lib/data/types';
import { useBusinessWorkspace } from './BusinessShell';
import ProfileSettingsModule from './ProfileSettingsModule';

export default function SettingsPageClient({
  initialSettings,
}: {
  initialSettings: WorkspaceSettings;
}) {
  const router = useRouter();
  const { showToast, addActivity } = useBusinessWorkspace();
  const [settings, setSettings] = useState<WorkspaceSettings>(initialSettings);

  return (
    <ProfileSettingsModule
      settings={settings}
      onSave={async (next, toastMessage) => {
        setSettings(next);
        try {
          const saved = await updateWorkspaceSettingsAction(next);
          setSettings(saved);
          showToast(toastMessage || 'Profile & settings saved');
          router.refresh();
        } catch {
          showToast('Failed to save profile settings');
        }
      }}
      onPasswordChanged={async (input) => {
        const res = await changePasswordAction(input);
        if (res.success && res.activity) {
          addActivity(res.activity);
          showToast('Password updated successfully');
        }
        return { success: res.success, error: res.error };
      }}
    />
  );
}
