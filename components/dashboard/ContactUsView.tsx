'use client';

import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, ChevronDown, CheckCircle2, Send } from 'lucide-react';
import { PublicFooter, PublicNavbar } from './public/PublicLayoutChrome';

const SUBJECT_OPTIONS = [
  'Listing & Verification',
  'Subscription & Billing',
  'Business Data Hub',
  'Claiming an Existing Listing',
  'Technical Support',
  'Partnerships & Media',
  'General Enquiry',
];

export default function ContactUsView() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!firstName.trim() || !lastName.trim()) {
      setError('Please enter both your first and last name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!subject) {
      setError('Please select a subject for your enquiry.');
      return;
    }
    if (!message.trim()) {
      setError('Please tell us how we can help.');
      return;
    }
    setSubmitted(true);
  };

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setPhone('');
    setEmail('');
    setSubject('');
    setMessage('');
    setError('');
    setSubmitted(false);
  };

  return (
    <div className="min-h-screen bg-white text-[#0f172a]">
      <PublicNavbar active="contact" />

      {/* Hero Band */}
      <section className="bg-gradient-to-b from-[#edf6ff] via-[#f6faff] to-white pt-16 pb-12 text-center">
        <div className="mx-auto max-w-[1040px] px-4 sm:px-6 lg:px-8">
          <h1 className="text-[40px] sm:text-[52px] font-semibold tracking-[-0.03em] text-[#00449e]">
            Contact Us
          </h1>
          <p className="mt-2.5 text-[15px] text-[#334155]">
            Choose what you need help with and we&rsquo;ll point you in the right direction.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-[1060px] px-4 sm:px-6 lg:px-8 pb-24 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left: Get in Touch */}
          <div className="lg:col-span-5 space-y-6 lg:pt-8">
            <div className="space-y-1.5">
              <h2 className="text-[30px] font-medium tracking-[-0.02em] text-[#334155]">
                Get in Touch
              </h2>
              <p className="text-[13.5px] text-[#64748b]">
                Prefer direct contact? Use any of the options below.
              </p>
            </div>

            <div className="space-y-5 pt-1">
              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef6ff] text-[#0070cc]">
                  <Mail className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="text-[10.5px] font-semibold tracking-[0.06em] text-[#64748b] uppercase">
                    Email
                  </p>
                  <a
                    href="mailto:support@biznamtaani.co.ke"
                    className="mt-0.5 block text-[14px] font-medium text-[#1e293b] hover:text-[#00449e] transition-colors"
                  >
                    support@biznamtaani.co.ke
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef6ff] text-[#0070cc]">
                  <Phone className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="text-[10.5px] font-semibold tracking-[0.06em] text-[#64748b] uppercase">
                    Phone
                  </p>
                  <a
                    href="tel:+254719991326"
                    className="mt-0.5 block text-[14px] font-medium text-[#1e293b] hover:text-[#00449e] transition-colors tabular-nums"
                  >
                    +254 719 991 326
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef6ff] text-[#0070cc]">
                  <MapPin className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="text-[10.5px] font-semibold tracking-[0.06em] text-[#64748b] uppercase">
                    Location
                  </p>
                  <p className="mt-0.5 text-[14px] font-medium text-[#1e293b]">
                    Nairobi, Kenya
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eef6ff] text-[#0070cc]">
                  <Clock className="h-4.5 w-4.5" />
                </span>
                <div>
                  <p className="text-[10.5px] font-semibold tracking-[0.06em] text-[#64748b] uppercase">
                    Support Hours
                  </p>
                  <p className="mt-0.5 text-[14px] font-medium leading-snug text-[#1e293b]">
                    Monday – Friday
                    <br />
                    8:00 AM – 5:00 PM
                  </p>
                </div>
              </div>
            </div>

            {/* Subtle Send Accent */}
            <div className="hidden lg:flex items-center justify-end pr-4 pt-6 text-[#cbd5e1]">
              <span className="w-24 border-t border-dashed border-[#cbd5e1]" />
              <span className="ml-2 flex h-10 w-10 items-center justify-center rounded-full bg-[#f4f8ff] text-[#60a5fa]">
                <Send className="h-5 w-5 -rotate-12" />
              </span>
            </div>
          </div>

          {/* Right: Send an Enquiry Card */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#edf2f7] bg-white p-6 sm:p-8 shadow-[0_12px_40px_-16px_rgba(15,23,42,0.12)]">
              <h2 className="text-[24px] font-semibold tracking-[-0.02em] text-[#0f172a]">
                Send an Enquiry
              </h2>

              {submitted ? (
                <div className="py-12 text-center space-y-4">
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#dcfce7] text-[#15803d]">
                    <CheckCircle2 className="h-7 w-7" />
                  </span>
                  <div className="space-y-1.5">
                    <h3 className="text-[19px] font-bold text-[#0f172a]">
                      Enquiry Received
                    </h3>
                    <p className="mx-auto max-w-[380px] text-[13.5px] leading-relaxed text-[#475569]">
                      Thanks, {firstName}. Our BiznaMtaani support team has received your{' '}
                      <span className="font-semibold text-[#0f172a]">{subject}</span>{' '}
                      message and will get back to{' '}
                      <span className="font-semibold text-[#0f172a]">{email}</span> within
                      one business day.
                    </p>
                  </div>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={resetForm}
                      className="rounded-lg border border-[#d6dfe8] bg-white px-6 py-2.5 text-[13px] font-semibold text-[#00449e] hover:bg-[#f4f8ff] transition-colors cursor-pointer"
                    >
                      Send Another Enquiry
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1.5 block text-[12px] font-semibold text-[#1e293b]">
                        First Name
                      </label>
                      <input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="Enter First Name"
                        className="h-10.5 w-full rounded-lg border border-[#d6dfe8] px-3.5 text-[13.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#00449e] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[12px] font-semibold text-[#1e293b]">
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="Enter Last Name"
                        className="h-10.5 w-full rounded-lg border border-[#d6dfe8] px-3.5 text-[13.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#00449e] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="mb-1.5 block text-[12px] font-semibold text-[#1e293b]">
                        Phone Number{' '}
                        <span className="font-normal text-[#94a3b8]">(optional)</span>
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+254 7XX XXX XXX"
                        className="h-10.5 w-full rounded-lg border border-[#d6dfe8] px-3.5 text-[13.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#00449e] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-[12px] font-semibold text-[#1e293b]">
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
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[12px] font-semibold text-[#1e293b]">
                      Subject
                    </label>
                    <div className="relative">
                      <select
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className={`h-10.5 w-full appearance-none rounded-lg border border-[#d6dfe8] bg-white px-3.5 pr-10 text-[13.5px] focus:border-[#00449e] focus:outline-none ${
                          subject ? 'text-[#0f172a]' : 'text-[#94a3b8]'
                        }`}
                      >
                        <option value="" disabled>
                          What is your enquiry about?
                        </option>
                        {SUBJECT_OPTIONS.map((opt) => (
                          <option key={opt} value={opt} className="text-[#0f172a]">
                            {opt}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748b]" />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[12px] font-semibold text-[#1e293b]">
                      Message
                    </label>
                    <textarea
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us how we can help"
                      className="w-full rounded-lg border border-[#d6dfe8] px-3.5 py-2.5 text-[13.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#00449e] focus:outline-none resize-y"
                    />
                  </div>

                  {error && <p className="text-[12.5px] text-[#dc2626]">{error}</p>}

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      className="rounded-lg bg-[#0057b8] px-7 py-2.5 text-[13px] font-semibold text-white hover:bg-[#00449e] transition-colors cursor-pointer shadow-xs"
                    >
                      Send Enquiry
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
