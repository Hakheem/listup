'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Eye, EyeOff, CheckCircle2, Info } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

const TESTIMONIALS = [
  {
    id: 't1',
    image: '/images/glow-beauty.jpg',
    quote:
      'Getting our studio listed on BiznaMtaani made it effortless for new clients in Westlands to discover us, check our services, and book directly from our profile.',
    name: 'Wanjiku Mwangi',
    role: 'Founder, Glow Beauty Studio',
  },
  {
    id: 't2',
    image: '/images/taste-hub.jpg',
    quote:
      'Managing enquiries across our branches used to be scattered. Now every booking request lands cleanly in one BiznaMtaani dashboard with full visibility.',
    name: 'Brian Ochieng',
    role: 'Director, Taste Hub Restaurant',
  },
  {
    id: 't3',
    image: '/images/tech-solutions.jpg',
    quote:
      'Our verified BiznaMtaani listing builds instant trust with corporate clients across Nairobi, Nakuru, and Mombasa before they even pick up the phone.',
    name: 'Faith Njeri',
    role: 'Operations Lead, Tech Solutions Ltd',
  },
];

type AuthMode = 'signin' | 'signup' | 'verify' | 'forgot' | 'otp' | 'reset';
type ListingRole = 'owner' | 'representative' | 'both';

function maskEmail(raw: string): string {
  const clean = raw.trim();
  const atIdx = clean.indexOf('@');
  if (atIdx <= 0) return 'j*********.com'; 
  const domain = clean.slice(atIdx + 1);
  const dotIdx = domain.lastIndexOf('.');
  const tld = dotIdx >= 0 ? domain.slice(dotIdx) : '.com';
  return `${clean[0]}*********${tld}`;
}

const ROLE_OPTIONS: { id: ListingRole; title: string; description: string }[] = [
  {
    id: 'owner',
    title: 'I own or co-own businesses',
    description: "I'll list businesses that I own or jointly own.",
  },
  {
    id: 'representative',
    title: 'I represent other business owners',
    description: 'I have permission to list businesses on behalf of their owners.',
  },
  {
    id: 'both',
    title: "I'll do both",
    description: "I'll list my own businesses and businesses I'm authorized to represent.",
  },
];

export default function AuthPageView({ initialMode = 'signin' }: { initialMode?: 'signin' | 'signup' }) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [slideIdx, setSlideIdx] = useState(0);

  // Sign in / Sign up form fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  // Forgot password 3-step fields
  const [otpCode, setOtpCode] = useState('');
  const [otpResent, setOtpResent] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Account verification role step
  const [selectedRole, setSelectedRole] = useState<ListingRole | null>(null);

  // Read optional ?mode=signup query param client-side
  useEffect(() => {
    const id = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      if (params.get('mode') === 'signup') {
        setMode('signup');
      }
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  // Gentle auto-rotation for testimonial slides
  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const currentSlide = TESTIMONIALS[slideIdx];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'forgot') {
      if (!email.trim() || !email.includes('@')) {
        setError('Please enter a valid email address.');
        return;
      }
      setOtpCode('');
      setOtpResent(false);
      setMode('otp');
      return;
    }

    if (mode === 'otp') {
      const digits = otpCode.replace(/\D/g, '');
      if (digits.length !== 6) {
        setError('Please enter the 6-digit verification code.');
        return;
      }
      setNewPassword('');
      setConfirmPassword('');
      setResetSent(false);
      setMode('reset');
      return;
    }

    if (mode === 'reset') {
      if (newPassword.trim().length < 6) {
        setError('New password must be at least 6 characters.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setError('Passwords do not match. Please re-enter carefully.');
        return;
      }
      setResetSent(true);
      return;
    }

    if (mode === 'signup') {
      if (!firstName.trim() || !lastName.trim()) {
        setError('Please enter both your first and last name.');
        return;
      }
      if (!email.trim() || !email.includes('@')) {
        setError('Please enter a valid email address.');
        return;
      }
      if (password.trim().length < 6) {
        setError('Please enter a password (at least 6 characters).');
        return;
      }
      if (!agreeTerms) {
        setError('Please agree to the Terms of Service and Privacy Policy to continue.');
        return;
      }
      setMode('verify');
      return;
    }

    // Sign in
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.trim().length < 4) {
      setError('Please enter your password (at least 4 characters).');
      return;
    }
    router.push('/dashboard');
  };

  const handleFinishSetup = () => {
    if (!selectedRole) return;
    try {
      window.localStorage.setItem(
        'biznamtaani_onboarding_profile',
        JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          listingRole: selectedRole,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-white p-3 sm:p-4 lg:p-5">
      <div className="mx-auto grid min-h-[calc(100vh-2.5rem)] max-w-[1440px] grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* LEFT: Full-height Photo Testimonial Carousel */}
        <div className="hidden lg:block lg:col-span-6 relative overflow-hidden rounded-2xl bg-[#0f172a]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide.id}
              initial={{ opacity: 0.4, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.4 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0"
            >
              <Image
                src={currentSlide.image}
                alt={currentSlide.role}
                fill
                priority
                sizes="(max-width: 1024px) 0px, 50vw"
                referrerPolicy="no-referrer"
                className="object-cover object-center"
              />
            </motion.div>
          </AnimatePresence>

          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
          />

          <div className="absolute inset-x-0 bottom-0 p-10 text-center text-white space-y-4">
            <p className="mx-auto max-w-[440px] text-[15px] leading-relaxed font-medium text-white/95">
              &ldquo;{currentSlide.quote}&rdquo;
            </p>
            <div className="space-y-0.5">
              <p className="text-[13.5px] font-semibold text-white">
                {currentSlide.name}
              </p>
              <p className="text-[11.5px] text-white/75">{currentSlide.role}</p>
            </div>

            <div className="flex items-center justify-center gap-2 pt-2">
              {TESTIMONIALS.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  aria-label={`View testimonial from ${t.name}`}
                  onClick={() => setSlideIdx(i)}
                  className={`h-2 w-2 rotate-45 transition-all cursor-pointer ${
                    i === slideIdx
                      ? 'bg-white scale-110'
                      : 'bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: Form or Account Verification Column */}
        <div className="lg:col-span-6 flex flex-col px-4 sm:px-8 lg:px-14 py-4">
          {/* Top-right Back link */}
          <div className="flex justify-end">
            {mode === 'verify' ? (
              <button
                type="button"
                onClick={() => setMode('signup')}
                className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#00449e] hover:text-[#002f70] transition-colors cursor-pointer"
              >
                <span>Back</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : mode === 'forgot' ? (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setMode('signin');
                }}
                className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#00449e] hover:text-[#002f70] transition-colors cursor-pointer"
              >
                <span>Back</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : mode === 'otp' ? (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setMode('forgot');
                }}
                className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#00449e] hover:text-[#002f70] transition-colors cursor-pointer"
              >
                <span>Back</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : mode === 'reset' ? (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setMode('otp');
                }}
                className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#00449e] hover:text-[#002f70] transition-colors cursor-pointer"
              >
                <span>Back</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#00449e] hover:text-[#002f70] transition-colors"
              >
                <span>Back</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>

          {mode === 'verify' ? (
            /* ================= STEP 2: ACCOUNT VERIFICATION ================= */
            <motion.div
              key="verify-step"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="mx-auto my-auto w-full max-w-[520px] py-10 space-y-6"
            >
              <div className="space-y-2.5">
                <p className="text-[11px] font-bold tracking-[0.08em] text-[#0057b8] uppercase">
                  Account Verification
                </p>
                <h1 className="text-[30px] sm:text-[34px] font-bold leading-tight tracking-[-0.025em] text-[#0f172a]">
                  How will you list businesses?
                </h1>
                <p className="text-[14px] leading-relaxed text-[#475569]">
                  Tell us whether you&rsquo;re listing your own businesses, acting on
                  behalf of others, or both.
                </p>
              </div>

              <div className="space-y-3">
                <p className="text-[13px] font-semibold text-[#0f172a]">
                  What&rsquo;s your role?
                </p>

                <div className="space-y-3">
                  {ROLE_OPTIONS.map((role) => {
                    const active = selectedRole === role.id;
                    return (
                      <button
                        key={role.id}
                        type="button"
                        onClick={() => setSelectedRole(role.id)}
                        className={`flex w-full items-center justify-between gap-4 rounded-xl border px-5 py-4 text-left transition-all cursor-pointer ${
                          active
                            ? 'border-[#00449e] bg-[#f8fbff] shadow-[0_0_0_1px_#00449e]'
                            : 'border-[#dce6f2] bg-white hover:border-[#94a3b8]'
                        }`}
                      >
                        <div className="space-y-0.5 min-w-0">
                          <p className="text-[13.5px] font-bold text-[#0f172a]">
                            {role.title}
                          </p>
                          <p className="text-[12.5px] text-[#475569]">
                            {role.description}
                          </p>
                        </div>

                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                            active ? 'border-[#00449e]' : 'border-[#cbd5e1]'
                          }`}
                        >
                          {active && (
                            <span className="h-2.5 w-2.5 rounded-full bg-[#00449e]" />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Info Box: What we may verify */}
              <div className="flex items-start gap-3 rounded-xl bg-[#f4f8ff] border border-[#e3eefb] p-4">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#dbeafe] text-[#0057b8]">
                  <Info className="h-3.5 w-3.5" />
                </span>
                <div className="space-y-1">
                  <p className="text-[12.5px] font-bold text-[#0f172a]">
                    What we may verify
                  </p>
                  <p className="text-[12.5px] leading-relaxed text-[#475569]">
                    We may ask for ID and proof of ownership or permission from the owner
                    before a listing goes live. You&rsquo;ll confirm your role for each
                    business when you add it.
                  </p>
                </div>
              </div>

              {/* Footer Action Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#e6ecf2] pt-5">
                <div>
                  <p className="text-[13px] font-semibold text-[#0f172a]">
                    {selectedRole ? 'Ready to continue' : 'Select a role to continue'}
                  </p>
                  <p className="text-[11.5px] text-[#64748b]">
                    You can add businesses from your dashboard after setup.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!selectedRole}
                  onClick={handleFinishSetup}
                  className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-7 py-3 text-[13px] font-semibold transition-colors whitespace-nowrap ${
                    selectedRole
                      ? 'bg-[#00449e] text-white hover:bg-[#00357c] cursor-pointer'
                      : 'bg-[#e6effc] text-[#475569] cursor-not-allowed'
                  }`}
                >
                  <span>Finish Setup</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          ) : (
            /* ================= STEP 1: SIGN IN / SIGN UP / FORGOT ================= */
            <div className="mx-auto my-auto w-full max-w-[460px] py-6 space-y-5">
              {/* Brand Logo */}
              <Link href="/" className="flex flex-col items-center gap-1">
                <div className="relative h-14 w-22">
                  <Image
                    src="/images/biznamtaani-mark.png"
                    alt="BiznaMtaani logo"
                    fill
                    sizes="88px"
                    referrerPolicy="no-referrer"
                    className="object-contain"
                    priority
                  />
                </div>
                <span className="text-[17px] font-bold tracking-[-0.02em] text-[#00449e]">
                  BiznaMtaani
                </span>
              </Link>

              {(mode === 'signin' || mode === 'signup') && (
                <div className="grid grid-cols-2 rounded-full bg-[#e6effc] p-1 text-[13.5px] font-semibold">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signin');
                      setError('');
                    }}
                    className={`rounded-full py-2.5 transition-all cursor-pointer ${
                      mode === 'signin'
                        ? 'bg-white text-[#00449e] shadow-xs'
                        : 'text-[#334155] hover:text-[#0f172a]'
                    }`}
                  >
                    Sign in
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signup');
                      setError('');
                    }}
                    className={`rounded-full py-2.5 transition-all cursor-pointer ${
                      mode === 'signup'
                        ? 'bg-white text-[#00449e] shadow-xs'
                        : 'text-[#334155] hover:text-[#0f172a]'
                    }`}
                  >
                    Sign up
                  </button>
                </div>
              )}

              {/* Heading */}
              <div className="text-center space-y-1">
                <h1 className="text-[26px] font-bold tracking-[-0.02em] text-[#0f172a]">
                  {mode === 'signin'
                    ? 'Welcome Back!'
                    : mode === 'signup'
                    ? 'Sign up'
                    : mode === 'forgot'
                    ? 'Forgot Password'
                    : mode === 'otp'
                    ? 'One Time Password'
                    : 'Reset Password'}
                </h1>
                <p className="text-[13.5px] text-[#475569]">
                  {mode === 'signin'
                    ? 'Sign in to continue your journey.'
                    : mode === 'signup'
                    ? 'Create an account to start listing your businesses'
                    : mode === 'forgot'
                    ? "Don't worry, we'll get you right back on track"
                    : mode === 'otp'
                    ? `Enter the 6-digit code sent to the email provided ${maskEmail(email)}`
                    : 'Choose a strong new password for your BiznaMtaani account'}
                </p>
              </div>

              {mode === 'reset' && resetSent ? (
                <div className="rounded-2xl border border-[#b7e4c7] bg-[#f4fbf6] p-6 text-center space-y-3">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#dcfce7] text-[#15803d]">
                    <CheckCircle2 className="h-6 w-6" />
                  </span>
                  <p className="text-[15px] font-bold text-[#0f172a]">
                    Password Updated
                  </p>
                  <p className="text-[12.5px] text-[#475569]">
                    Your BiznaMtaani password has been reset. You can now sign in with
                    your new password.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setResetSent(false);
                      setPassword('');
                      setError('');
                      setMode('signin');
                    }}
                    className="mt-2 inline-flex h-10 w-full items-center justify-center rounded-full bg-[#00449e] text-[13.5px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer"
                  >
                    Sign In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {mode === 'signup' ? (
                    <>
                      {/* First Name | Last Name */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                            First Name
                          </label>
                          <input
                            type="text"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            placeholder="e.g. Nekesa"
                            className="h-10.5 w-full rounded-lg border border-[#d6dfe8] px-3.5 text-[13.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#00449e] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                            Last Name
                          </label>
                          <input
                            type="text"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            placeholder="e.g. Audrey"
                            className="h-10.5 w-full rounded-lg border border-[#d6dfe8] px-3.5 text-[13.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#00449e] focus:outline-none"
                          />
                        </div>
                      </div>

                      {/* Email Address | Phone Number */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                            Email Address
                          </label>
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@business.co.ke"
                            className="h-10.5 w-full rounded-lg border border-[#d6dfe8] px-3.5 text-[13.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#00449e] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                            Phone Number
                          </label>
                          <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+254719991326"
                            className="h-10.5 w-full rounded-lg border border-[#d6dfe8] px-3.5 text-[13.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#00449e] focus:outline-none"
                          />
                        </div>
                      </div>
                    </>
                  ) : mode === 'otp' ? (
                    <div>
                      <label className="mb-1.5 block text-[13px] font-semibold text-[#1e293b]">
                        OTP
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) =>
                          setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                        }
                        placeholder="·  ·  ·  ·  ·  ·"
                        className="h-12 w-full rounded-lg border border-[#d6dfe8] px-4 text-[18px] font-semibold tracking-[0.5em] text-[#0f172a] placeholder:text-[#64748b] placeholder:tracking-[0.35em] focus:border-[#00449e] focus:outline-none tabular-nums"
                      />
                      <div className="mt-2 flex items-center justify-between text-[12px]">
                        <span className="text-[#64748b]">
                          Enter any 6-digit code to continue
                        </span>
                        <button
                          type="button"
                          onClick={() => setOtpResent(true)}
                          className="font-medium text-[#00a6e6] hover:underline cursor-pointer"
                        >
                          {otpResent ? 'Code resent!' : 'Resend code'}
                        </button>
                      </div>
                    </div>
                  ) : mode === 'reset' ? (
                    <>
                      <div>
                        <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                          New Password
                        </label>
                        <div className="relative">
                          <input
                            type={showNewPassword ? 'text' : 'password'}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="••••••••••"
                            className="h-11 w-full rounded-lg border border-[#d6dfe8] px-3.5 pr-11 text-[14px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#00449e] focus:outline-none"
                          />
                          <button
                            type="button"
                            aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                            onClick={() => setShowNewPassword((v) => !v)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748b] hover:text-[#0f172a] cursor-pointer"
                          >
                            {showNewPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                          Confirm Password
                        </label>
                        <div className="relative">
                          <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="••••••••••"
                            className="h-11 w-full rounded-lg border border-[#d6dfe8] px-3.5 pr-11 text-[14px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#00449e] focus:outline-none"
                          />
                          <button
                            type="button"
                            aria-label={
                              showConfirmPassword ? 'Hide password' : 'Show password'
                            }
                            onClick={() => setShowConfirmPassword((v) => !v)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748b] hover:text-[#0f172a] cursor-pointer"
                          >
                            {showConfirmPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div>
                      <label className="mb-1.5 block text-[13px] font-semibold text-[#1e293b]">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@business.co.ke"
                        className="h-11 w-full rounded-lg border border-[#d6dfe8] px-3.5 text-[14px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#00449e] focus:outline-none"
                      />
                    </div>
                  )}

                  {(mode === 'signin' || mode === 'signup') && (
                    <div>
                      <label className="mb-1.5 block text-[12.5px] font-semibold text-[#1e293b]">
                        Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••••"
                          className="h-10.5 w-full rounded-lg border border-[#d6dfe8] px-3.5 pr-11 text-[13.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#00449e] focus:outline-none"
                        />
                        <button
                          type="button"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          onClick={() => setShowPassword((v) => !v)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#64748b] hover:text-[#0f172a] cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      {mode === 'signin' && (
                        <div className="mt-2 flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              setError('');
                              setResetSent(false);
                              setMode('forgot');
                            }}
                            className="text-[12.5px] font-medium text-[#00a6e6] hover:underline cursor-pointer"
                          >
                            Forgot password?
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {mode === 'signup' && (
                    <label className="flex items-center gap-2.5 text-[12px] text-[#475569] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={agreeTerms}
                        onChange={(e) => setAgreeTerms(e.target.checked)}
                        className="h-4 w-4 rounded border-[#cbd5e1] accent-[#00449e] cursor-pointer"
                      />
                      <span>
                        I agree to the{' '}
                        <Link
                          href="/faq"
                          className="font-medium text-[#00a6e6] hover:underline"
                        >
                          Terms of Service
                        </Link>{' '}
                        and{' '}
                        <Link
                          href="/faq"
                          className="font-medium text-[#00a6e6] hover:underline"
                        >
                          Privacy Policy
                        </Link>
                        .
                      </span>
                    </label>
                  )}

                  {error && <p className="text-[12.5px] text-[#dc2626]">{error}</p>}

                  <button
                    type="submit"
                    className="h-11.5 w-full rounded-full bg-[#00449e] text-[14px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer"
                  >
                    {mode === 'signin'
                      ? 'Log In'
                      : mode === 'signup'
                      ? 'Create Account'
                      : mode === 'forgot' || mode === 'otp'
                      ? 'Submit'
                      : 'Reset Password'}
                  </button>
                </form>
              )}

              {(mode === 'signin' || mode === 'signup') && (
                <>
                  <div className="flex items-center gap-3 text-[12.5px] text-[#64748b]">
                    <span className="h-px flex-1 bg-[#e2e8f0]" />
                    <span>Or</span>
                    <span className="h-px flex-1 bg-[#e2e8f0]" />
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      mode === 'signup' ? setMode('verify') : router.push('/dashboard')
                    }
                    className="flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-[#d6dfe8] bg-white text-[13.5px] font-semibold text-[#0f172a] hover:bg-[#f8fafc] transition-colors cursor-pointer"
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-tr from-[#4285f4] via-[#34a853] to-[#fbbc05] text-[11px] font-extrabold text-white"
                    >
                      G
                    </span>
                    <span>
                      {mode === 'signin' ? 'Login with Google' : 'Continue with Google'}
                    </span>
                  </button>
                </>
              )}

              {(mode === 'signin' || mode === 'signup' || mode === 'forgot') && (
                <p className="text-center text-[13px] text-[#475569]">
                  {mode === 'signin' ? (
                    <>
                      Don&rsquo;t have an account?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setMode('signup');
                          setError('');
                        }}
                        className="font-semibold text-[#00a6e6] hover:underline cursor-pointer"
                      >
                        Sign Up
                      </button>
                    </>
                  ) : mode === 'forgot' ? (
                    <>
                      Remember password?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setMode('signin');
                          setError('');
                        }}
                        className="font-semibold text-[#00a6e6] hover:underline cursor-pointer"
                      >
                        Sign In
                      </button>
                    </>
                  ) : (
                    <>
                      Already have an account?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setMode('signin');
                          setError('');
                          setResetSent(false);
                        }}
                        className="font-semibold text-[#00a6e6] hover:underline cursor-pointer"
                      >
                        Sign In
                      </button>
                    </>
                  )}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
