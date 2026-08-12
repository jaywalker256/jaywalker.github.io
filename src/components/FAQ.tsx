import React, { useState } from 'react';
import { FAQItem } from '../types';
import { Plus, Minus, HelpCircle } from 'lucide-react';

interface FAQProps {
  faq: FAQItem[];
}

export const FAQ: React.FC<FAQProps> = ({ faq }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section id="faq" className="py-20 border-t border-[var(--rule)] bg-[var(--paper-raised)]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <span className="font-mono-custom text-xs font-bold uppercase tracking-widest text-[var(--moss)] flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4" /> Got Questions?
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-medium brand-text mt-1">
            Shipping, Returns & FAQ
          </h2>
        </div>

        <div className="divide-y divide-[var(--rule)] border-y border-[var(--rule)] font-body">
          {faq.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={idx} className="py-4">
                <button
                  onClick={() => toggle(idx)}
                  className="w-full flex items-center justify-between text-left font-semibold text-base sm:text-lg text-[var(--ink)] hover:text-[var(--iron)] transition-colors py-2 gap-4"
                >
                  <span>{item.q}</span>
                  <span className="font-mono-custom text-xl text-[var(--steel)] shrink-0">
                    {isOpen ? <Minus className="w-5 h-5 text-[var(--iron)]" /> : <Plus className="w-5 h-5" />}
                  </span>
                </button>

                {isOpen && (
                  <p className="mt-2 text-sm text-[var(--steel)] leading-relaxed pr-8 animate-fadeIn">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
