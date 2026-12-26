import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ORDERED_SUBSCRIPTION_PLANS } from '../../config/creditConfig';

export const PricingSection = () => {
  const navigate = useNavigate();

  return (
    <section
      id="pricing"
      className="py-20 sm:py-28 px-6 sm:px-10 lg:px-16 relative bg-transparent font-['Inter',sans-serif] border-t border-[#DDE3DD] dark:border-white/10"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 sm:mb-14">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-[#667168] dark:text-[#969491] mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E7B65A]" />
              Pricing
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.035em] text-[#17221B] dark:text-[#F0EEEC] leading-[1.05]">
              Predictable pricing.{' '}
              <span className="text-[#2F6B4F] dark:text-[#F0584D] italic font-normal">
                No hidden traps.
              </span>
            </h2>
          </div>

          <p className="text-sm sm:text-base text-[#667168] dark:text-[#A8A6A3] max-w-md leading-relaxed">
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
                  ? 'bg-[#FFFFFF] dark:bg-[#131316] border-2 border-[#2F6B4F] dark:border-[#F0584D] shadow-[0_12px_32px_rgba(47,107,79,0.08)] dark:shadow-[0_12px_32px_rgba(236,76,69,0.14)]'
                  : 'bg-[#FFFFFF] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 shadow-[0_2px_12px_rgba(23,34,27,0.02)] dark:shadow-none hover:border-[#2F6B4F]/40 dark:hover:border-white/25'
              }`}
            >
              {/* Badge */}
              {plan.badge && (
                <div className="absolute -top-3 left-6">
                  <span
                    className={`text-[10px] font-semibold tracking-wide uppercase px-3 py-0.5 rounded-full border ${
                      plan.popular
                        ? 'bg-[#2F6B4F] dark:bg-[#DC443C] text-white border-[#2F6B4F] dark:border-[#F0584D]'
                        : 'bg-[#D8E8DC] dark:bg-[#1C1C20] text-[#2F6B4F] dark:text-[#E5E3E1] border-[#2F6B4F]/25 dark:border-white/15'
                    }`}
                  >
                    {plan.badge}
                  </span>
                </div>
              )}

              <div>
                <span className="text-[11px] font-mono tracking-wider text-[#667168] dark:text-[#969491] uppercase font-medium block mb-1">
                  {plan.category}
                </span>
                <h3 className="text-xl font-bold text-[#17221B] dark:text-[#F0EEEC] mb-1.5 tracking-tight">
                  {plan.name}
                </h3>

                <p className="text-xs text-[#667168] dark:text-[#A8A6A3] leading-relaxed mb-5 min-h-[34px]">
                  {plan.description}
                </p>

                <div className="flex items-baseline gap-1.5 pb-4 border-b border-[#DDE3DD] dark:border-white/10 mb-4">
                  <span className="text-3xl sm:text-4xl font-bold font-mono text-[#17221B] dark:text-[#F0EEEC] tracking-tight">
                    {plan.priceDisplay}
                  </span>
                  <span className="text-xs text-[#667168] dark:text-[#969491] font-medium">
                    / {plan.durationDisplay}
                  </span>
                </div>

                <div className="bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD]/80 dark:border-white/10 rounded-xl p-3 mb-5 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#667168] dark:text-[#969491]">Allowance</span>
                    <span className="font-mono font-semibold text-[#2F6B4F] dark:text-[#F47167]">
                      {plan.creditsDisplay}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#667168] dark:text-[#969491]">
                    {plan.resetPeriodDisplay}
                  </div>
                </div>

                <div className="space-y-2.5 mb-6">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#667168] dark:text-[#969491] font-semibold block">
                    What&apos;s included
                  </span>
                  <ul className="space-y-2">
                    {plan.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2 text-xs text-[#17221B] dark:text-[#E5E3E1]">
                        <span className="w-4 h-4 rounded-full bg-[#D8E8DC] dark:bg-[#F0584D]/20 text-[#2F6B4F] dark:text-[#F47167] flex items-center justify-center text-[10px] font-bold mt-0.5 flex-shrink-0">
                          ✓
                        </span>
                        <span className="leading-snug text-[#4A554E] dark:text-[#B5B3B0]">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/register')}
                data-cursor="PLAN"
                className={`w-full py-2.5 px-4 rounded-full text-xs font-semibold tracking-tight transition-colors duration-200 text-center block cursor-pointer ${
                  plan.id === 'free'
                    ? 'bg-[#F7F8F3] dark:bg-[#1A1A1E] hover:bg-[#D8E8DC] dark:hover:bg-white/10 text-[#17221B] dark:text-[#F0EEEC] border border-[#DDE3DD] dark:border-white/15'
                    : plan.popular
                    ? 'bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] hover:bg-[#25563e] dark:hover:opacity-95 text-white shadow-xs'
                    : 'bg-[#17221B] dark:bg-[#242428] hover:bg-[#2F6B4F] dark:hover:bg-[#DC443C] text-white'
                }`}
              >
                {plan.id === 'free' ? 'Start Free' : `${plan.ctaText} · ${plan.priceDisplay}`} →
              </button>
            </div>
          ))}
        </div>

        {/* Bottom Trust Guarantee Note */}
        <div className="mt-10 p-5 rounded-2xl bg-[#D8E8DC]/40 dark:bg-[#131316] border border-[#2F6B4F]/20 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-[#2F6B4F] dark:bg-[#DC443C] text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
              ₹
            </span>
            <div>
              <strong className="text-[#17221B] dark:text-[#F0EEEC] block">Transparent One-Time Passes</strong>
              <p className="text-[#667168] dark:text-[#A8A6A3]">
                UPI, debit/credit cards, and netbanking accepted. No auto-renewal traps.
              </p>
            </div>
          </div>
          <span className="text-[11px] font-mono text-[#2F6B4F] dark:text-[#F47167] font-semibold whitespace-nowrap">
            INSTANT ACTIVATION
          </span>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
