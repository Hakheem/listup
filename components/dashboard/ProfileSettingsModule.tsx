'use client';

import React, { useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { WorkspaceSettings } from '@/lib/data/types';

interface ProfileSettingsModuleProps {
  settings: WorkspaceSettings;
  onSave: (next: WorkspaceSettings, toastMessage?: string) => void;
  onPasswordChanged: (input: {
    currentPassword: string;
    newPassword: string;
  }) => Promise<{ success: boolean; error?: string }>;
}

export default function ProfileSettingsModule({
  settings,
  onSave,
  onPasswordChanged,
}: ProfileSettingsModuleProps) {
  // Derive initial first/last name gracefully from existing settings
  const nameTokens = settings.studioName.trim().split(/\s+/);
  const initialFirst = settings.ownerFirstName || nameTokens[0] || '';
  const initialLast =
    settings.ownerLastName ??
    (nameTokens.length > 1 ? nameTokens.slice(1).join(' ') : '');

  const [firstName, setFirstName] = useState(initialFirst);
  const [lastName, setLastName] = useState(initialLast);
  const [phone, setPhone] = useState(settings.phone || '');
  const [avatarUrl, setAvatarUrl] = useState(settings.avatarUrl || '');
  const [photoError, setPhotoError] = useState('');

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoFile = (file: File) => {
    setPhotoError('');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setPhotoError('Please choose a JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError('Photo must be under 5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedFirst = firstName.trim() || settings.ownerFirstName;
    const trimmedLast = lastName.trim();
    const combinedName = trimmedLast
      ? `${trimmedFirst} ${trimmedLast}`
      : trimmedFirst;

    onSave(
      {
        ...settings,
        ownerFirstName: trimmedFirst,
        ownerLastName: trimmedLast,
        studioName: combinedName,
        phone: phone.trim(),
        avatarUrl: avatarUrl || undefined,
      },
      'Profile details saved'
    );
  };

  const handleToggleNotification = (
    key: 'emailAlerts' | 'enquiryAlerts' | 'weeklyDigest'
  ) => {
    const nextValue = !settings[key];
    onSave(
      { ...settings, [key]: nextValue },
      'Notification preference updated'
    );
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    if (!newPassword.trim()) {
      setPasswordError('Please enter a new password.');
      return;
    }
    if (newPassword.trim().length < 8) {
      setPasswordError('New password must be at least 8 characters.');
      return;
    }
    setIsUpdatingPassword(true);
    try {
      const res = await onPasswordChanged({
        currentPassword,
        newPassword,
      });
      if (!res.success) {
        setPasswordError(res.error || 'Failed to update password.');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const notificationItems: {
    key: 'emailAlerts' | 'enquiryAlerts' | 'weeklyDigest';
    label: string;
  }[] = [
    { key: 'emailAlerts', label: 'Listing approval & status emails' },
    { key: 'enquiryAlerts', label: 'Instant customer enquiry alerts' },
    { key: 'weeklyDigest', label: 'Weekly profile views digest' },
  ];

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div>
        <h1 className="text-[21px] sm:text-[23px] font-semibold tracking-[-0.02em] text-[#0f172a]">
          Profile &amp; Settings
        </h1>
        <p className="mt-0.5 text-[13px] text-[#475569]">
          Update your profile details and notification preferences.
        </p>
      </div>

      {/* Card 1: Profile */}
      <section className="rounded-2xl border border-[#e6ecf2] bg-white p-6">
        <h2 className="text-[16px] font-semibold text-[#0f172a]">Profile</h2>
        <p className="mt-0.5 text-[12.5px] text-[#64748b]">{settings.email}</p>

        <form
          onSubmit={handleSaveProfile}
          className="mt-5 flex flex-col md:flex-row gap-6 items-start"
        >
          {/* Left Photo Dropzone */}
          <div className="shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handlePhotoFile(file);
                e.target.value = '';
              }}
            />
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) handlePhotoFile(file);
              }}
              className="group relative flex h-[176px] w-[176px] flex-col items-center justify-center rounded-xl border border-dashed border-[#e2e8f0] bg-[#f8f9fb] text-center transition-colors hover:border-[#084b9a] hover:bg-[#f4f9ff] cursor-pointer overflow-hidden"
            >
              {avatarUrl ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={avatarUrl}
                    alt="Profile photo"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-3 bg-black/55 py-2 text-[11.5px] font-medium text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <span>Change</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setAvatarUrl('');
                      }}
                      className="inline-flex items-center gap-1 text-[#fca5a5] hover:text-white cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                      Remove
                    </button>
                  </div>
                </>
              ) : (
                <div className="px-4 flex flex-col items-center">
                  <ImagePlus className="h-5 w-5 text-[#64748b] mb-2" />
                  <p className="text-[13px] font-medium text-[#475569]">Photo</p>
                  <p className="mt-1 text-[11px] leading-snug text-[#64748b]">
                    JPEG, PNG or WebP, up to 5 MB
                  </p>
                </div>
              )}
            </div>
            {photoError && (
              <p className="mt-1.5 text-[11.5px] text-[#dc2626] max-w-[176px]">
                {photoError}
              </p>
            )}
          </div>

          {/* Right Form Fields */}
          <div className="flex-1 w-full space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                  First name
                </label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First name"
                  className="h-11 w-full rounded-xl border border-[#e2e8f0] bg-white px-3.5 text-[13.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#084b9a] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                  Last name
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Last name"
                  className="h-11 w-full rounded-xl border border-[#e2e8f0] bg-white px-3.5 text-[13.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#084b9a] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                Phone (for M-Pesa)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0712 345 678"
                className="h-11 w-full rounded-xl border border-[#e2e8f0] bg-white px-3.5 text-[13.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#084b9a] focus:outline-none tabular-nums"
              />
            </div>

            <div className="pt-1">
              <button
                type="submit"
                className="rounded-full bg-[#00449e] px-6 py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer"
              >
                Save profile
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Card 2: Notifications */}
      <section className="rounded-2xl border border-[#e6ecf2] bg-white p-6 space-y-4">
        <h2 className="text-[16px] font-semibold text-[#0f172a]">
          Notifications
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          {notificationItems.map(({ key, label }) => {
            const enabled = settings[key];
            return (
              <div
                key={key}
                className={`inline-flex items-center gap-3 rounded-full border px-4 py-2 transition-colors ${
                  enabled
                    ? 'border-[#0b52a1] bg-white'
                    : 'border-[#d6dfe8] bg-white'
                }`}
              >
                <span className="text-[13px] font-medium text-[#0f172a] whitespace-nowrap">
                  {label}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={label}
                  onClick={() => handleToggleNotification(key)}
                  className={`relative h-[22px] w-10 shrink-0 rounded-full transition-colors cursor-pointer ${
                    enabled ? 'bg-[#084b9a]' : 'bg-[#cbd5e1]'
                  }`}
                >
                  <span
                    className={`absolute top-[3px] h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                      enabled ? 'left-[21px]' : 'left-[3px]'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Card 3: Password */}
      <section className="rounded-2xl border border-[#e6ecf2] bg-white p-6 space-y-4">
        <h2 className="text-[16px] font-semibold text-[#0f172a]">Password</h2>

        <form onSubmit={handleChangePassword} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                Current password
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                className="h-11 w-full rounded-xl border border-[#e2e8f0] bg-white px-3.5 text-[13.5px] text-[#0f172a] focus:border-[#084b9a] focus:outline-none"
              />
              <p className="mt-1.5 text-[12px] text-[#64748b]">
                Leave empty if you signed up with Google.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                New password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoComplete="new-password"
                className="h-11 w-full rounded-xl border border-[#e2e8f0] bg-white px-3.5 text-[13.5px] text-[#0f172a] focus:border-[#084b9a] focus:outline-none"
              />
            </div>
          </div>

          {passwordError && (
            <p className="text-[12.5px] text-[#dc2626]">{passwordError}</p>
          )}

          <div>
            <button
              type="submit"
              disabled={isUpdatingPassword}
              className="rounded-full border border-[#d6dfe8] bg-white px-5 py-2.5 text-[13px] font-semibold text-[#0f172a] hover:bg-[#f8fafc] transition-colors cursor-pointer disabled:opacity-50"
            >
              {isUpdatingPassword ? 'Updating...' : 'Change password'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
