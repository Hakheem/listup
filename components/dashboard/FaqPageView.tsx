'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Search,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { PublicFooter, PublicNavbar } from './public/PublicLayoutChrome';

interface FaqItem {
  id: string;
  q: string;
  a: string;
}

const POPULAR_QUESTIONS_LEFT: FaqItem[] = [
  {
    id: 'pop-l1',
    q: 'How do I find a business or service?',
    a: 'Use the Businesses directory or search by industry, service, and county. You can filter results by sub-category, rating, open status, and verification badge.',
  },
  {
    id: 'pop-l2',
    q: 'How do I verify my business listing?',
    a: 'After submitting your business details and contact information in the dashboard, our moderation team reviews and assigns a verified badge within 24 business hours.',
  },
  {
    id: 'pop-l3',
    q: 'Can I claim an existing listing?',
    a: 'Yes. Open the business profile and click Claim Listing in the sidebar, then sign in or register to confirm ownership and manage the page.',
  },
  {
    id: 'pop-l4',
    q: 'How do I contact a business directly?',
    a: 'Open any business profile to call, WhatsApp, email, get Google Maps directions, or send a structured request through the Contact Business form.',
  },
  {
    id: 'pop-l5',
    q: 'Can I save or bookmark my favourite businesses?',
    a: 'Yes. Click the Save button on the top-right corner of any business cover image to bookmark listings you want to revisit quickly.',
  },
];

const POPULAR_QUESTIONS_RIGHT: FaqItem[] = [
  {
    id: 'pop-r1',
    q: 'How do I create a business profile?',
    a: 'Select List Your Business in the top navigation bar and complete the guided five-step onboarding wizard with your logo, services, hours, and photos.',
  },
  {
    id: 'pop-r2',
    q: 'What subscription plans are available?',
    a: 'BiznaMtaani offers Starter, Growth, and Business plans billed monthly or annually (with two months free on annual billing). M-Pesa, Airtel Money, and cards are accepted.',
  },
  {
    id: 'pop-r3',
    q: 'How do I respond to customer reviews?',
    a: 'Sign in to your Business Owner Dashboard to monitor incoming ratings, track customer enquiries, and keep your business information fresh.',
  },
  {
    id: 'pop-r4',
    q: 'What is the Business Data Hub?',
    a: 'The Business Data Hub is a clean, table-based database of over 246,000 Kenyan business contacts designed to help teams discover suppliers, distributors, and partners quickly.',
  },
];

const FAQ_CATEGORIES = [
  'Businesses',
  'Billing & Plans',
  'Verification',
  'Business Data Hub',
  'Reviews & Accounts',
] as const;

type FaqCategory = (typeof FAQ_CATEGORIES)[number];

const CATEGORY_FAQS: Record<FaqCategory, { left: FaqItem[]; right: FaqItem[] }> = {
  Businesses: {
    left: [
      {
        id: 'biz-l1',
        q: 'How do I list my business?',
        a: 'Select List Your Business and provide the requested business information, operating hours, services, and photos to create your public profile.',
      },
      {
        id: 'biz-l2',
        q: 'What information can I include in my listing?',
        a: 'You can include your logo, cover image, tagline, full description, county address, phone, WhatsApp, email, website, opening hours, priced services, and photo gallery.',
      },
      {
        id: 'biz-l3',
        q: 'Can I update my business information?',
        a: 'Yes. Log in to your Business Owner Dashboard at any time to edit profile details, add or remove services, adjust hours, or upload new photos.',
      },
      {
        id: 'biz-l4',
        q: 'What does verification mean?',
        a: 'Verification confirms that BiznaMtaani has reviewed your business contact details and location so customers can discover and contact you with confidence.',
      },
      {
        id: 'biz-l5',
        q: 'Can customers review my business?',
        a: 'Yes. Customers can leave star ratings and written reviews on your public listing, helping build trust with prospective clients across Kenya.',
      },
    ],
    right: [
      {
        id: 'biz-r1',
        q: 'Can I manage multiple businesses under one account?',
        a: 'Yes. Depending on your active plan, you can list and manage multiple branches or separate businesses from a single BiznaMtaani workspace.',
      },
      {
        id: 'biz-r2',
        q: 'How long does listing approval take?',
        a: 'Most submitted listings are reviewed and published within 24 business hours. Complete profiles with clear imagery and accurate phone numbers are approved fastest.',
      },
      {
        id: 'biz-r3',
        q: 'How do enquiries from customers reach me?',
        a: 'Every inquiry submitted through your public profile appears inside your unified Enquiries inbox in the Business Owner Dashboard, tagged with the specific business.',
      },
      {
        id: 'biz-r4',
        q: 'Can I temporarily pause or deactivate a listing?',
        a: 'Yes. From My Businesses in your dashboard, open the listing and choose to deactivate it temporarily. You can reactivate it anytime with one click.',
      },
      {
        id: 'biz-r5',
        q: 'How do I get featured at the top of search results?',
        a: 'Growth and Business plans include Featured listing placements and priority review so your business stands out in category searches and on the homepage.',
      },
    ],
  },
  'Billing & Plans': {
    left: [
      {
        id: 'bil-l1',
        q: 'Which payment methods do you accept?',
        a: 'We accept M-Pesa STK Push, M-Pesa Paybill/Till, Airtel Money, and Visa/Mastercard payments securely processed through Paystack.',
      },
      {
        id: 'bil-l2',
        q: 'Do you offer a discount for annual billing?',
        a: 'Yes. Switching from monthly to annual billing gives you two months free on Starter, Growth, and Business plans.',
      },
      {
        id: 'bil-l3',
        q: 'Where can I download my invoices?',
        a: 'Go to Subscription & Billing in your Business Owner Dashboard to view your full billing history and receipt statuses anytime.',
      },
    ],
    right: [
      {
        id: 'bil-r1',
        q: 'Can I upgrade or change my plan later?',
        a: 'Yes. You can switch between Starter, Growth, and Business plans from Subscription & Billing whenever your needs change.',
      },
      {
        id: 'bil-r2',
        q: 'Is there a free way to get started?',
        a: 'You can create your BiznaMtaani account, explore the dashboard, and prepare your business profile before selecting a paid visibility tier.',
      },
      {
        id: 'bil-r3',
        q: 'Are promo codes supported at checkout?',
        a: 'Yes. Enter your promo code on the right-hand summary panel during checkout to apply eligible discounts before paying.',
      },
    ],
  },
  Verification: {
    left: [
      {
        id: 'ver-l1',
        q: 'Why should I verify my business?',
        a: 'Verified listings earn higher customer trust, display the green Verified badge on their profile and blue check in search cards, and convert more enquiries.',
      },
      {
        id: 'ver-l2',
        q: 'What details are reviewed during verification?',
        a: 'Our team checks your business name, category, physical county location, active phone/WhatsApp number, and email or website accuracy.',
      },
    ],
    right: [
      {
        id: 'ver-r1',
        q: 'What happens if my listing is marked Pending Review?',
        a: 'Pending Review means your listing is queued for quality verification. Once approved, it switches automatically to Active and becomes visible publicly.',
      },
      {
        id: 'ver-r2',
        q: 'How can I speed up verification?',
        a: 'Upload crisp photos, provide complete opening hours, list your core services, and double-check that your contact phone number is reachable.',
      },
    ],
  },
  'Business Data Hub': {
    left: [
      {
        id: 'hub-l1',
        q: 'What data is included in the Business Data Hub?',
        a: 'Structured records for over 246,000 Kenyan businesses including industry category, county, location, and verified contact channels.',
      },
      {
        id: 'hub-l2',
        q: 'Who is the Business Data Hub built for?',
        a: 'Sales teams, procurement officers, researchers, and SMEs looking to connect directly with suppliers, distributors, and service partners across Kenya.',
      },
    ],
    right: [
      {
        id: 'hub-r1',
        q: 'How do I get access to the Business Data Hub?',
        a: 'Contact our team through the Contact Us page or choose a Growth/Business plan to learn about full database access options.',
      },
      {
        id: 'hub-r2',
        q: 'How frequently are business records updated?',
        a: 'Records are continuously refreshed as business owners update their profiles and our moderation team completes routine checks.',
      },
    ],
  },
  'Reviews & Accounts': {
    left: [
      {
        id: 'rev-l1',
        q: 'How do customers post a review?',
        a: 'Visitors can open any public business profile, switch to the Reviews tab, and click Write a Review to share a rating and written feedback.',
      },
      {
        id: 'rev-l2',
        q: 'How do I report a suspicious or unfair review?',
        a: 'Click Report directly beneath any review card to flag it for review by our moderation team.',
      },
    ],
    right: [
      {
        id: 'rev-r1',
        q: 'How do I update my profile photo or password?',
        a: 'Open Profile & Settings in your Business Owner Dashboard to upload a JPEG, PNG, or WebP photo, adjust notification toggles, or change your password.',
      },
      {
        id: 'rev-r2',
        q: 'Can I turn off email alerts?',
        a: 'Yes. Toggle approval emails, instant enquiry alerts, and weekly digest notifications individually under Profile & Settings.',
      },
    ],
  },
};

export default function FaqPageView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FaqCategory>('Businesses');
  const [openPopularIds, setOpenPopularIds] = useState<Record<string, boolean>>({});
  const [openCategoryIds, setOpenCategoryIds] = useState<Record<string, boolean>>({
    'biz-l1': true,
    'biz-r1': true,
  });

  const q = searchQuery.trim().toLowerCase();

  const popularLeft = useMemo(
    () =>
      q
        ? POPULAR_QUESTIONS_LEFT.filter(
            (item) => item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
          )
        : POPULAR_QUESTIONS_LEFT,
    [q]
  );
  const popularRight = useMemo(
    () =>
      q
        ? POPULAR_QUESTIONS_RIGHT.filter(
            (item) => item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
          )
        : POPULAR_QUESTIONS_RIGHT,
    [q]
  );

  const catFaqs = CATEGORY_FAQS[selectedCategory];
  const categoryLeft = useMemo(
    () =>
      q
        ? catFaqs.left.filter(
            (item) => item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
          )
        : catFaqs.left,
    [catFaqs.left, q]
  );
  const categoryRight = useMemo(
    () =>
      q
        ? catFaqs.right.filter(
            (item) => item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q)
          )
        : catFaqs.right,
    [catFaqs.right, q]
  );

  const togglePopular = (id: string) => {
    setOpenPopularIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleCategory = (id: string) => {
    setOpenCategoryIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCategoryChange = (cat: FaqCategory) => {
    setSelectedCategory(cat);
    const next = CATEGORY_FAQS[cat];
    setOpenCategoryIds({
      ...(next.left[0] ? { [next.left[0].id]: true } : {}),
      ...(next.right[0] ? { [next.right[0].id]: true } : {}),
    });
  };

  const noResults =
    q.length > 0 &&
    popularLeft.length === 0 &&
    popularRight.length === 0 &&
    categoryLeft.length === 0 &&
    categoryRight.length === 0;

  return (
    <div className="min-h-screen bg-white text-[#0f172a]">
      <PublicNavbar active="faq" />

      {/* Top Search Hero Band */}
      <section className="bg-gradient-to-b from-[#edf6ff] via-[#f5faff] to-white pt-14 pb-12 text-center">
        <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
          <h1 className="text-[30px] sm:text-[38px] font-semibold tracking-[-0.025em] text-[#0f172a]">
            What can we help you with?
          </h1>

          <div className="mx-auto mt-5 flex max-w-[660px] items-center gap-3 rounded-xl border border-[#dce6f2] bg-white px-4 py-3 shadow-xs focus-within:border-[#00449e] transition-colors">
            <Search className="h-4.5 w-4.5 shrink-0 text-[#00a6e6]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search BiznaMtaani help..."
              className="w-full bg-transparent text-[14px] text-[#0f172a] placeholder:text-[#94a3b8] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[12px] font-semibold text-[#0070cc] hover:underline cursor-pointer whitespace-nowrap"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8 pb-20 space-y-12">
        {noResults ? (
          <div className="rounded-2xl border border-[#e6ecf2] bg-[#f9fbfe] py-14 text-center space-y-3">
            <p className="text-[16px] font-semibold text-[#0f172a]">
              No help articles matched &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="text-[13px] text-[#64748b]">
              Try a different keyword or reach out directly to our support team.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#00449e] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#00357c] transition-colors"
            >
              <span>Contact Us</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            {/* Popular Questions */}
            {(popularLeft.length > 0 || popularRight.length > 0) && (
              <div className="space-y-4">
                <h2 className="text-[22px] sm:text-[24px] font-bold tracking-[-0.02em] text-[#0f172a]">
                  Popular questions
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10">
                  <div className="divide-y divide-[#e6ecf2] border-b border-[#e6ecf2]">
                    {popularLeft.map((item) => (
                      <AccordionRow
                        key={item.id}
                        item={item}
                        isOpen={Boolean(openPopularIds[item.id]) || Boolean(q)}
                        onToggle={() => togglePopular(item.id)}
                        subtle
                      />
                    ))}
                  </div>
                  <div className="divide-y divide-[#e6ecf2] border-b border-[#e6ecf2]">
                    {popularRight.map((item) => (
                      <AccordionRow
                        key={item.id}
                        item={item}
                        isOpen={Boolean(openPopularIds[item.id]) || Boolean(q)}
                        onToggle={() => togglePopular(item.id)}
                        subtle
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Can't find what you need? CTA Banner */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#b7e4c7] bg-[#f4fbf6] px-5 py-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#053b2c] text-[#4ade80]">
                  <Sparkles className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[16px] font-bold text-[#0f172a]">
                    Can&rsquo;t find what you need?
                  </p>
                  <p className="text-[12.5px] text-[#475569]">
                    Send us an enquiry and we&rsquo;ll help point you in the right
                    direction.
                  </p>
                </div>
              </div>

              <Link
                href="/contact"
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#0057b8] px-5 py-2.5 text-[12.5px] font-semibold text-white hover:bg-[#00449e] transition-colors whitespace-nowrap"
              >
                <span>Contact Us</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {/* Frequently Asked Questions with Category Selector */}
            {(categoryLeft.length > 0 || categoryRight.length > 0) && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <h2 className="text-[22px] sm:text-[24px] font-bold tracking-[-0.02em] text-[#0f172a]">
                    Frequently asked questions
                  </h2>

                  <div className="relative inline-flex items-center rounded-lg border border-[#d6dfe8] bg-white px-3.5 py-2 text-[12.5px] self-start sm:self-auto">
                    <span className="text-[#64748b] mr-2 whitespace-nowrap">
                      FAQ category:
                    </span>
                    <select
                      aria-label="FAQ category"
                      value={selectedCategory}
                      onChange={(e) =>
                        handleCategoryChange(e.target.value as FaqCategory)
                      }
                      className="appearance-none bg-transparent pr-5 font-semibold text-[#0f172a] focus:outline-none cursor-pointer"
                    >
                      {FAQ_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#475569]" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10">
                  <div className="divide-y divide-[#e6ecf2] border-b border-[#e6ecf2]">
                    {categoryLeft.map((item) => (
                      <AccordionRow
                        key={item.id}
                        item={item}
                        isOpen={Boolean(openCategoryIds[item.id]) || Boolean(q)}
                        onToggle={() => toggleCategory(item.id)}
                      />
                    ))}
                  </div>
                  <div className="divide-y divide-[#e6ecf2] border-b border-[#e6ecf2]">
                    {categoryRight.map((item) => (
                      <AccordionRow
                        key={item.id}
                        item={item}
                        isOpen={Boolean(openCategoryIds[item.id]) || Boolean(q)}
                        onToggle={() => toggleCategory(item.id)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      <PublicFooter />
    </div>
  );
}

function AccordionRow({
  item,
  isOpen,
  onToggle,
  subtle = false,
}: {
  item: FaqItem;
  isOpen: boolean;
  onToggle: () => void;
  subtle?: boolean;
}) {
  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        className={`flex w-full items-center justify-between gap-4 py-4 text-left text-[13.5px] transition-colors cursor-pointer ${
          subtle
            ? 'font-medium text-[#1e293b] hover:text-[#00449e]'
            : 'font-bold text-[#0f172a] hover:text-[#00449e]'
        }`}
      >
        <span>{item.q}</span>
        {isOpen ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-[#0070cc]" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-[#64748b]" />
        )}
      </button>
      {isOpen && (
        <p className="pb-4 pr-6 text-[13px] leading-relaxed text-[#475569]">
          {item.a}
        </p>
      )}
    </div>
  );
}
