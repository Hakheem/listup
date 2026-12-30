"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building,
  CheckCircle2,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogOut,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import {
  changeAccountPasswordAction,
  updateAccountProfileAction,
  upgradeToBusinessOwnerAction,
} from "@/app/actions/account";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Container } from "@/components/layout/Container";
import { roleHome } from "@/proxy";

interface AccountUser {
  id: string;
  name: string;
  email: string;
  role: string;
  image?: string | null;
  createdAt: string;
}

export default function AccountPageClient({ user }: { user: AccountUser }) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<string | null>(null);
  const [passwordErr, setPasswordErr] = useState<string | null>(null);

  const [upgrading, setUpgrading] = useState(false);

  const hasDedicatedDashboard =
    user.role !== "user" && user.role !== "customer";

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    setProfileErr(null);
    setSavingProfile(true);
    try {
      await updateAccountProfileAction({ name });
      setProfileMsg("Profile updated successfully.");
      router.refresh();
    } catch (err: unknown) {
      setProfileErr(
        err instanceof Error ? err.message : "Failed to update profile."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);
    setPasswordErr(null);
    if (newPassword.trim().length < 8) {
      setPasswordErr("New password must be at least 8 characters.");
      return;
    }
    setSavingPassword(true);
    try {
      const res = await changeAccountPasswordAction({
        currentPassword,
        newPassword,
      });
      if (!res.success) {
        setPasswordErr(res.error || "Failed to update password.");
        return;
      }
      setPasswordMsg("Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
    } catch {
      setPasswordErr("Failed to update password.");
    } finally {
      setSavingPassword(false);
    }
  };

  const handleUpgrade = async () => {
    setUpgrading(true);
    try {
      const res = await upgradeToBusinessOwnerAction();
      window.location.assign(res.redirectUrl);
    } catch {
      setUpgrading(false);
    }
  };

  const handleSignOut = async () => {
    await authClient.signOut();
    window.location.assign("/login");
  };

  return (
    <section className="py-12 bg-[#f8fbff] min-h-[75vh]">
      <Container className="max-w-3xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#003f88] to-[#00aeef] text-white text-xl font-bold">
              {user.name.slice(0, 2).toUpperCase() || "U"}
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#0f172a]">{user.name}</h1>
              <p className="text-sm text-[#64748b]">{user.email}</p>
              <div className="mt-1.5 flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-md bg-[#ebf4ff] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#00449e]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {user.role.replace("_", " ")}
                </span>
                <span className="text-xs text-[#64748b]">
                  Joined {user.createdAt}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasDedicatedDashboard && (
              <Link href={roleHome(user.role)}>
                <Button variant="outline" size="sm" className="gap-1.5">
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Button>
              </Link>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={handleSignOut}
              className="gap-1.5 text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
            >
              <LogOut className="h-4 w-4" />
              Log Out
            </Button>
          </div>
        </div>

        {/* Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-[#e2e8f0] bg-white p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <UserIcon className="h-4 w-4 text-[#00449e]" />
            <h2 className="text-base font-semibold text-[#0f172a]">
              Profile Details
            </h2>
          </div>

          {profileMsg && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{profileMsg}</span>
            </div>
          )}
          {profileErr && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {profileErr}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="acc-name">Full Name</Label>
              <Input
                id="acc-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="acc-email">Email Address</Label>
              <Input id="acc-email" value={user.email} disabled />
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={savingProfile} className="gap-2">
              {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </div>
        </form>

        {/* Upgrade to Business Owner (only for non-business/admin users) */}
        {!hasDedicatedDashboard && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[#bae6fd] bg-[#f0f9ff] p-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#00449e] font-semibold">
                <Building className="h-4 w-4" />
                <span>Own a Business in Kenya?</span>
              </div>
              <p className="text-xs text-[#475569]">
                Upgrade your account to Business Owner to list your business, manage enquiries, and track profile views.
              </p>
            </div>
            <Button
              type="button"
              onClick={handleUpgrade}
              disabled={upgrading}
              className="shrink-0 bg-[#00449e] hover:bg-[#00357c] text-white gap-2"
            >
              {upgrading && <Loader2 className="h-4 w-4 animate-spin" />}
              Upgrade to Business Owner
            </Button>
          </div>
        )}

        {/* Password Form */}
        <form
          onSubmit={handleSavePassword}
          className="rounded-2xl border border-[#e2e8f0] bg-white p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-[#00449e]" />
            <h2 className="text-base font-semibold text-[#0f172a]">
              Change Password
            </h2>
          </div>

          {passwordMsg && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{passwordMsg}</span>
            </div>
          )}
          {passwordErr && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {passwordErr}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="acc-curr-pass">Current Password</Label>
              <Input
                id="acc-curr-pass"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="acc-new-pass">New Password</Label>
              <Input
                id="acc-new-pass"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 8 characters"
                required
              />
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="outline"
              disabled={savingPassword}
              className="gap-2"
            >
              {savingPassword && <Loader2 className="h-4 w-4 animate-spin" />}
              Update Password
            </Button>
          </div>
        </form>
      </Container>
    </section>
  );
}
