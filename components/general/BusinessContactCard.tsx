"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Clock,
  Globe,
  Mail,
  MapPin,
  Navigation,
  Phone,
  X,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { RatingStars } from "@/components/general/RatingStars";
import type { Business } from "@/lib/data/businesses";
import { submitPublicEnquiryAction } from "@/app/actions/public-business";

export function BusinessContactCard({ business }: { business: Business }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [senderName, setSenderName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [senderPhone, setSenderPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentRef, setSentRef] = useState<string | null>(null);

  const address = business.address ?? business.location;
  const website = business.website.startsWith("http")
    ? business.website
    : `https://${business.website}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await submitPublicEnquiryAction({
        businessId: business.id,
        senderName,
        senderEmail,
        senderPhone,
        subject: subject || `Enquiry for ${business.name}`,
        message,
      });
      setSentRef(res.referenceNumber);
      setSenderName("");
      setSenderEmail("");
      setSenderPhone("");
      setSubject("");
      setMessage("");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to send enquiry."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <aside className="space-y-4">
        <div className="overflow-hidden rounded-xl border">
          <div className="bg-[#003366] p-5 text-white">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-3xl font-bold">
                  {business.rating.toFixed(1)}
                </p>
                <div className="mt-1">
                  <RatingStars rating={business.rating} />
                </div>
                <p className="mt-1 text-xs text-white/70">
                  {business.reviewsCount} reviews · {business.category}
                </p>
              </div>
              {business.openStatus && (
                <span
                  className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-0.5 text-xs font-medium text-white ring-1 ring-white/40 ${
                    business.openStatus.toLowerCase().includes("closed")
                      ? "bg-red-600"
                      : "bg-[#16a34a]"
                  }`}
                >
                  {business.openStatus}
                </span>
              )}
            </div>
          </div>

          <div className="space-y-2 p-4">
            <Button
              type="button"
              onClick={() => {
                setSentRef(null);
                setError(null);
                setModalOpen(true);
              }}
              className="w-full rounded-md"
            >
              Contact Business
            </Button>
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(address)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <Button variant="outline" className="w-full rounded-md">
                <Navigation className="size-4" /> Get Directions
              </Button>
            </a>
            <a
              href={website}
              target="_blank"
              rel="noopener noreferrer"
              className="block"
            >
              <Button variant="outline" className="w-full rounded-md">
                <Globe className="size-4" /> Visit Website
              </Button>
            </a>
          </div>
        </div>

        {/* Details */}
        <ul className="space-y-3 rounded-xl border p-5 text-sm text-primary/80">
          <li className="flex gap-2">
            <MapPin className="mt-0.5 size-4 shrink-0 text-secondary" />{" "}
            {address}
          </li>
          {business.email && (
            <li className="flex gap-2">
              <Mail className="mt-0.5 size-4 shrink-0 text-secondary" />{" "}
              {business.email}
            </li>
          )}
          <li className="flex gap-2">
            <Phone className="mt-0.5 size-4 shrink-0 text-secondary" />{" "}
            {business.phone}
          </li>
          <li className="flex gap-2">
            <Clock className="mt-0.5 size-4 shrink-0 text-secondary" />
            {business.hours?.[0]?.time ?? business.openStatus ?? "Hours not listed"}
          </li>
        </ul>

        {/* Follow us */}
        {business.socials && business.socials.length > 0 && (
          <div className="rounded-xl border p-5">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              Follow us
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {business.socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="flex size-8 items-center justify-center rounded-md border hover:border-secondary"
                  >
                    <Image
                      src={s.icon}
                      alt=""
                      width={16}
                      height={16}
                      unoptimized
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </aside>

      {/* Contact Business Enquiry Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="w-full max-w-md rounded-xl border bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-primary">
                  Contact {business.name}
                </h3>
                <p className="text-xs text-muted-foreground">
                  Send an enquiry directly to the business owner.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-md p-1 text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Close"
              >
                <X className="size-4" />
              </button>
            </div>

            {sentRef ? (
              <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-center space-y-2">
                <CheckCircle2 className="mx-auto size-8 text-emerald-600" />
                <p className="text-sm font-semibold text-emerald-900">
                  Enquiry Sent!
                </p>
                <p className="text-xs text-emerald-700">
                  Reference: <span className="font-mono font-semibold">{sentRef}</span>
                </p>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setModalOpen(false)}
                  className="mt-2 rounded-md"
                >
                  Done
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                {error && (
                  <p className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">
                    {error}
                  </p>
                )}
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Jane Wanjiku"
                    className="h-9 w-full rounded-md border px-3 text-sm focus:border-secondary focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="jane@example.com"
                      className="h-9 w-full rounded-md border px-3 text-sm focus:border-secondary focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      placeholder="+254 7..."
                      className="h-9 w-full rounded-md border px-3 text-sm focus:border-secondary focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Service pricing or booking"
                    className="h-9 w-full rounded-md border px-3 text-sm focus:border-secondary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    Message *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell them what you need..."
                    className="w-full rounded-md border p-3 text-sm focus:border-secondary focus:outline-none"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-md"
                >
                  {submitting ? "Sending..." : "Send Enquiry"}
                </Button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
