'use client';

import React, { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

export type InquiryRequestType = 'General Inquiry' | 'Book service' | 'Request quotation';

interface BusinessInquiryModalProps {
  open: boolean;
  onClose: () => void;
  businessName: string;
  initialRequestType?: InquiryRequestType;
  initialServiceName?: string;
}

const REQUEST_TYPES: InquiryRequestType[] = [
  'General Inquiry',
  'Book service',
  'Request quotation',
];

export default function BusinessInquiryModal({
  open,
  onClose,
  businessName,
  initialRequestType = 'General Inquiry',
  initialServiceName = '',
}: BusinessInquiryModalProps) {
  const [requestType, setRequestType] = useState<InquiryRequestType>(initialRequestType);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [serviceName, setServiceName] = useState(initialServiceName);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => {
      setRequestType(initialRequestType);
      setServiceName(initialServiceName);
      setSubmitted(false);
      setError('');
    }, 0);
    return () => window.clearTimeout(id);
  }, [open, initialRequestType, initialServiceName]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!phone.trim() && !email.trim()) {
      setError('Please provide a phone number or email address.');
      return;
    }
    if (!message.trim()) {
      setError('Please write a short message so the business can respond.');
      return;
    }
    setSubmitted(true);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[540px] rounded-2xl bg-white p-6 sm:p-7 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[20px] font-bold text-[#0f172a]">Business Inquiry</h2>
                {submitted && (
                  <p className="mt-0.5 text-[12.5px] text-[#64748b]">
                    Sent to {businessName}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#94a3b8] hover:bg-[#f1f5f9] hover:text-[#334155] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {submitted ? (
              <div className="py-8 text-center space-y-4">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#dcfce7] text-[#15803d]">
                  <CheckCircle2 className="h-7 w-7" />
                </span>
                <div className="space-y-1.5">
                  <h3 className="text-[18px] font-bold text-[#0f172a]">
                    Inquiry Submitted
                  </h3>
                  <p className="mx-auto max-w-[360px] text-[13px] leading-relaxed text-[#475569]">
                    Your {requestType.toLowerCase()}
                    {serviceName ? ` for "${serviceName}"` : ''} has been sent to{' '}
                    <span className="font-semibold text-[#0f172a]">{businessName}</span>.
                    Expect a reply via phone or email shortly.
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full bg-[#00449e] px-8 py-2.5 text-[13px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                {/* Request type radio cards */}
                <div>
                  <label className="mb-2 block text-[12.5px] font-medium text-[#334155]">
                    Request type
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {REQUEST_TYPES.map((type) => {
                      const active = requestType === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setRequestType(type)}
                          className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-[12px] font-medium transition-colors cursor-pointer ${
                            active
                              ? 'border-[#00449e] bg-[#f4f8ff] text-[#0f172a]'
                              : 'border-[#d6dfe8] bg-white text-[#334155] hover:border-[#94a3b8]'
                          }`}
                        >
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                              active ? 'border-[#00449e]' : 'border-[#cbd5e1]'
                            }`}
                          >
                            {active && (
                              <span className="h-2 w-2 rounded-full bg-[#00449e]" />
                            )}
                          </span>
                          <span className="truncate">{type}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Name */}
                <div>
                  <label className="mb-1.5 block text-[12.5px] font-medium text-[#334155]">
                    Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Angela Wamalwa"
                    className="h-10.5 w-full rounded-lg border border-[#d6dfe8] px-3.5 text-[13.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#00449e] focus:outline-none"
                  />
                </div>

                {/* Phone & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-medium text-[#334155]">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="07 xxxxxxx"
                      className="h-10.5 w-full rounded-lg border border-[#d6dfe8] px-3.5 text-[13.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#00449e] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-medium text-[#334155]">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="business@example.com"
                      className="h-10.5 w-full rounded-lg border border-[#d6dfe8] px-3.5 text-[13.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#00449e] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Service Name */}
                <div>
                  <label className="mb-1.5 block text-[12.5px] font-medium text-[#334155]">
                    Service Name
                  </label>
                  <input
                    type="text"
                    value={serviceName}
                    onChange={(e) => setServiceName(e.target.value)}
                    placeholder={`e.g. Consultation at ${businessName}`}
                    className="h-10.5 w-full rounded-lg border border-[#d6dfe8] px-3.5 text-[13.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#00449e] focus:outline-none"
                  />
                </div>

                {/* Message */}
                <div>
                  <label className="mb-1.5 block text-[12.5px] font-medium text-[#334155]">
                    Your message here
                  </label>
                  <textarea
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="e.g write your message here"
                    className="w-full rounded-lg border border-[#d6dfe8] px-3.5 py-2.5 text-[13.5px] text-[#0f172a] placeholder:text-[#94a3b8] focus:border-[#00449e] focus:outline-none resize-none"
                  />
                </div>

                {error && <p className="text-[12px] text-[#dc2626]">{error}</p>}

                {/* Buttons */}
                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full border border-[#cbd5e1] bg-white px-7 py-2.5 text-[13.5px] font-medium text-[#334155] hover:bg-[#f8fafc] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-full bg-[#00449e] py-2.5 text-[13.5px] font-semibold text-white hover:bg-[#00357c] transition-colors cursor-pointer"
                  >
                    Submit Inquiry
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
