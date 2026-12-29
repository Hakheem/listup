'use client'

import { ArrowRight, ChevronDown, ChevronUp, HelpCircle } from "lucide-react";
import Link from "next/link";
import React, { useState } from 'react'
import {
 HOME_FAQS,
} from '@/lib/data/public-data';
import Container from "../layout/Container";

const FAQ = () => {
    const [openFaqIdx, setOpenFaqIdx] = useState<number>(0);

    return (

      <Container id="faq" className="py-16 sm:py-20">
        <div className="mx-auto container px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ebf5ff] px-3 py-1 text-[11.5px] font-semibold text-[#0070cc]">
              <HelpCircle className="h-3.5 w-3.5" />
              FAQ&rsquo;s
            </span>
            <h2 className="text-[32px] sm:text-[36px] font-bold leading-[1.1] tracking-[-0.025em] text-[#0f172a]">
              Frequently Asked Questions
            </h2>
            <p className="text-[13.5px] leading-relaxed text-[#475569]">
              Everything you need to know about listing your business, reaching
              more customers, and choosing a subscription plan. Still have more
              questions?
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-md bg-[#0070cc] px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#005aa8] transition-colors"
            >
              <span>Contact us</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#e2e8f0] px-6">
            {HOME_FAQS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 py-4.5 text-left text-[14px] font-semibold text-[#0f172a] hover:text-[#00449e] transition-colors cursor-pointer"
                  >
                    <span>{item.q}</span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-[#0070cc]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#64748b]" />
                    )}
                  </button>
                  {isOpen && (
                    <p className="pb-4.5 pr-8 text-[13px] leading-relaxed text-[#475569]">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Container>


  )
}


export default FAQ