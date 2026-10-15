import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FREE_BASE_CREDITS, PAID_BASE_CREDITS } from '../../config/creditConfig';

export const PricingSection = () => {
  const navigate = useNavigate();

  const plans = [
    {
      id: 'free',
      name: 'Free Tier',
      tag: '01 // FOUNDATION',
      price: '₹0',
      period: 'forever',
      description: 'Essential single-column ATS generation and initial diagnostic benchmarking for early-stage seekers.',
      features: [
        `${FREE_BASE_CREDITS} Base credits renewed every 7 days`,
        '1 Voice AI Mock Rehearsal per cycle',
        '2 Deep Neural Resume Screenings / mo',
        'Tailored Question Prompts',
        'Zero-retention client privacy',
        'Community Discord access'
      ],
      ctaText: 'Start Free',
      popular: false,
      accent: '#667168',
      buttonClass: 'bg-[#F7F8F3] hover:bg-[#D8E8DC] text-[#17221B] border border-[#DDE3DD]',
    },
    {
      id: 'spirit',
      name: 'Spirit Pass',
      tag: '02 // SPRINT PREP',
      badge: 'MOST POPULAR',
      price: '₹100',
      period: 'for 12 days',
      description: 'The high-intensity 12-day sprint pass designed specifically for candidate interview cycles.',
      features: [
        `${PAID_BASE_CREDITS} Credits refreshed every 24 hours`,
        '12-day strict sprint duration pass',
        'Up to 5 Voice AI sessions daily',
        '10 Deep Neural Resume Screenings daily',
        'Unlimited Question Bank Synthesis',
        'Turn-by-turn speech & filler word critique',
        'Zero auto-renew traps (12-day sovereign pass)'
      ],
      ctaText: 'Activate Spirit Pass',
      popular: true,
      accent: '#2F6B4F',
      buttonClass: 'bg-[#2F6B4F] hover:bg-[#25563e] text-white shadow-sm hover:shadow-md',
    },
    {
      id: 'pro',
      name: 'Pro Architecture',
      tag: '03 // CONTINUOUS',
      badge: 'EXECUTIVE',
      price: '₹200',
      period: 'for 30 days',
      description: 'Full autonomous career intelligence for staff, principal, and executive career architects.',
      features: [
        `${PAID_BASE_CREDITS} Credits refreshed every 24 hours`,
        'Full 30-day continuous readiness',
        'Daily Voice AI Mock Drills',
        'Executive Readiness Index scoring',
        'Seniority & niche tech stack calibration',
        'Early access to next-gen agents',
        'Dedicated 1-on-1 career support'
      ],
      ctaText: 'Subscribe to Pro',
      popular: false,
      accent: '#17221B',
      buttonClass: 'bg-[#17221B] hover:bg-[#2F6B4F] text-white shadow-sm hover:shadow-md',
    },
    {
      id: 'executive_500',
      name: 'Executive Pass',
      tag: '04 // QUARTERLY',
      badge: 'BEST VALUE',
      price: '₹500',
      period: 'for 90 days',
      description: 'Full 3-month comprehensive career transformation pass with extended runway.',
      features: [
        `${PAID_BASE_CREDITS} Credits refreshed every 24 hours`,
        'Full 90-day comprehensive pass duration',
        'Unlimited Voice AI Simulator drills',
        'Unlimited Neural Document Screenings',
        'Seniority & executive calibration',
        'Direct priority route to next-gen agents',
        'Dedicated 1-on-1 career assistance'
      ],
      ctaText: 'Activate 90-Day Pass',
      popular: false,
      accent: '#17221B',
      buttonClass: 'bg-[#17221B] hover:bg-[#2F6B4F] text-white shadow-sm hover:shadow-md',
    },
  ];

  return (
    <section id="pricing" className="py-28 px-4 sm:px-6 relative bg-transparent font-['Inter',sans-serif] border-t border-[#DDE3DD]">
      <div className="max-w-6xl mx-auto">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#17221B] leading-[0.98]">
            Predictable Pricing. <br />
            <span className="text-[#2F6B4F] italic font-normal">No Hidden Traps.</span>
          </h2>

          <p className="mt-4 text-sm sm:text-base text-[#667168] leading-relaxed">
            Choose the 12-day Spirit sprint pass for your active interview week, or subscribe to Pro or Executive for continuous career readiness.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {plans.map((plan, idx) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: idx * 0.1 }}
              whileHover={{ y: -6 }}
              className={`relative rounded-3xl p-8 flex flex-col justify-between transition-all duration-300 ${
                plan.popular
                  ? 'bg-[#FFFFFF] border-2 border-[#2F6B4F] shadow-[0_16px_40px_rgba(47,107,79,0.08)] ring-1 ring-[#2F6B4F]/20'
                  : 'bg-[#FFFFFF] border border-[#DDE3DD] shadow-[0_4px_24px_rgba(23,34,27,0.02)] hover:border-[#2F6B4F]/40'
              }`}
            >
              {/* Popular Badge */}
              {plan.badge && (
                <div className="absolute -top-3.5 left-8">
                  <span className={`text-[10px] font-mono font-bold tracking-wider px-3 py-1 rounded-full border ${
                    plan.popular
                      ? 'bg-[#2F6B4F] text-white border-[#2F6B4F]'
                      : 'bg-[#D8E8DC] text-[#2F6B4F] border-[#2F6B4F]/30'
                  }`}>
                    {plan.badge}
                  </span>
                </div>
              )}

              <div>
                {/* Plan Tag & Name */}
                <span className="text-xs font-mono tracking-widest text-[#667168] uppercase font-semibold block mb-2">
                  {plan.tag}
                </span>
                <h3 className="text-2xl font-bold text-[#17221B] mb-2">
                  {plan.name}
                </h3>
                <p className="text-xs text-[#667168] leading-relaxed mb-6 min-h-[36px]">
                  {plan.description}
                </p>

                {/* Price Display */}
                <div className="flex items-baseline gap-2 pb-6 border-b border-[#DDE3DD] mb-6">
                  <span className="text-4xl sm:text-5xl font-bold font-mono text-[#17221B] tracking-tight">
                    {plan.price}
                  </span>
                  <span className="text-xs font-mono text-[#667168] font-medium">
                    / {plan.period}
                  </span>
                </div>

                {/* Features List */}
                <div className="space-y-3 mb-8">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#17221B] font-bold block mb-1">
                    INCLUDED CAPABILITIES:
                  </span>
                  {plan.features.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2.5 text-xs text-[#17221B]">
                      <span className="w-4 h-4 rounded-full bg-[#D8E8DC] text-[#2F6B4F] flex items-center justify-center text-[10px] font-bold mt-0.5 flex-shrink-0">
                        ✓
                      </span>
                      <span className="leading-snug text-[#4A554E]">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={() => navigate('/register')}
                data-cursor="PLAN"
                className={`w-full py-3.5 px-4 rounded-2xl text-xs font-semibold tracking-tight transition-all duration-200 text-center block ${plan.buttonClass}`}
              >
                {plan.ctaText} →
              </button>
            </motion.div>
          ))}
        </div>

        {/* Bottom Trust Guarantee Note */}
        <div className="mt-12 p-6 rounded-2xl bg-[#D8E8DC]/40 border border-[#2F6B4F]/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-[#2F6B4F] text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
              ₹
            </span>
            <div>
              <strong className="text-[#17221B] block">Candidate-First Pricing Sovereignty</strong>
              <p className="text-[#667168]">
                UPI, Google Pay, PhonePe, Paytm, and major debit/credit cards accepted. Zero auto-renew traps on the Spirit Pass.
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
