import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ORDERED_SUBSCRIPTION_PLANS } from '../../config/creditConfig';

export const PricingSection = () => {
  const navigate = useNavigate();

  return (
    <section id="pricing" className="py-20 sm:py-24 px-4 sm:px-6 relative bg-transparent font-['Inter',sans-serif] border-t border-[#DDE3DD]">
      <div className="max-w-7xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#17221B] leading-tight">
            Predictable Pricing.{' '}
            <span className="text-[#2F6B4F] font-semibold">No Hidden Traps.</span>
          </h2>

          <p className="mt-3 text-sm sm:text-base text-[#667168] leading-relaxed">
            Start free, or choose Starter (₹39), Pro (₹69), or Premium (₹99) for 500 daily credits and full interview preparation.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch">
          {ORDERED_SUBSCRIPTION_PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`relative rounded-2xl p-6 flex flex-col justify-between transition-all duration-200 ${
                plan.popular
                  ? 'bg-[#FFFFFF] border-2 border-[#2F6B4F] shadow-[0_12px_32px_rgba(47,107,79,0.08)]'
                  : 'bg-[#FFFFFF] border border-[#DDE3DD] shadow-[0_2px_12px_rgba(23,34,27,0.02)] hover:border-[#2F6B4F]/40'
              }`}
            >
              {/* Badge */}
              {plan.badge && (
                <div className="absolute -top-3 left-6">
                  <span
                    className={`text-[10px] font-semibold tracking-wide uppercase px-3 py-0.5 rounded-full border ${
                      plan.popular
                        ? 'bg-[#2F6B4F] text-white border-[#2F6B4F]'
                        : 'bg-[#D8E8DC] text-[#2F6B4F] border-[#2F6B4F]/25'
                    }`}
                  >
                    {plan.badge}
                  </span>
                </div>
              )}

              <div>
                {/* 1. Plan Category & 2. Plan Name */}
                <span className="text-[11px] font-mono tracking-wider text-[#667168] uppercase font-medium block mb-1">
                  {plan.category}
                </span>
                <h3 className="text-xl font-bold text-[#17221B] mb-1.5 tracking-tight">
                  {plan.name}
                </h3>

                {/* 3. Description */}
                <p className="text-xs text-[#667168] leading-relaxed mb-5 min-h-[34px]">
                  {plan.description}
                </p>

                {/* 4. Price & 5. Validity */}
                <div className="flex items-baseline gap-1.5 pb-4 border-b border-[#DDE3DD] mb-4">
                  <span className="text-3xl sm:text-4xl font-bold font-mono text-[#17221B] tracking-tight">
                    {plan.priceDisplay}
                  </span>
                  <span className="text-xs text-[#667168] font-medium">
                    / {plan.durationDisplay}
                  </span>
                </div>

                {/* 6. Credit Allowance & 7. Reset Info */}
                <div className="bg-[#F7F8F3] border border-[#DDE3DD]/80 rounded-xl p-3 mb-5 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#667168]">Allowance</span>
                    <span className="font-mono font-semibold text-[#2F6B4F]">{plan.creditsDisplay}</span>
                  </div>
                  <div className="text-[11px] text-[#667168]">
                    {plan.resetPeriodDisplay}
                  </div>
                </div>

                {/* 8. Features List */}
                <div className="space-y-2.5 mb-6">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#667168] font-semibold block">
                    What&apos;s included
                  </span>
                  <ul className="space-y-2">
                    {plan.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2 text-xs text-[#17221B]">
                        <span className="w-4 h-4 rounded-full bg-[#D8E8DC] text-[#2F6B4F] flex items-center justify-center text-[10px] font-bold mt-0.5 flex-shrink-0">
                          ✓
                        </span>
                        <span className="leading-snug text-[#4A554E]">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* 9. Action Button */}
              <button
                type="button"
                onClick={() => navigate('/register')}
                data-cursor="PLAN"
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold tracking-tight transition-colors duration-200 text-center block cursor-pointer ${
                  plan.id === 'free'
                    ? 'bg-[#F7F8F3] hover:bg-[#D8E8DC] text-[#17221B] border border-[#DDE3DD]'
                    : plan.popular
                    ? 'bg-[#2F6B4F] hover:bg-[#25563e] text-white shadow-xs'
                    : 'bg-[#17221B] hover:bg-[#2F6B4F] text-white'
                }`}
              >
                {plan.id === 'free' ? 'Start Free' : `${plan.ctaText} · ${plan.priceDisplay}`} →
              </button>
            </div>
          ))}
        </div>

        {/* Bottom Trust Guarantee Note */}
        <div className="mt-10 p-5 rounded-2xl bg-[#D8E8DC]/40 border border-[#2F6B4F]/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-[#2F6B4F] text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
              ₹
            </span>
            <div>
              <strong className="text-[#17221B] block">Transparent One-Time Passes</strong>
              <p className="text-[#667168]">
                UPI, Google Pay, PhonePe, Paytm, and major debit/credit cards accepted. No auto-renewal traps.
              </p>
            </div>
          </div>
          <span className="text-[11px] font-mono text-[#2F6B4F] font-semibold whitespace-nowrap">
            INSTANT ACTIVATION
          </span>
        </div>

      </div>
    </section>
  );
};

export default PricingSection;
