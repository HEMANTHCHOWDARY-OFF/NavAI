import React from 'react';
import InfoPageLayout from '../landing/InfoPageLayout.jsx';

export const RefundPolicyPage = () => {
  return (
    <InfoPageLayout
      eyebrow="Legal"
      title="Refund Policy"
      subtitle="Transparent explanation of NavAI plans, credit consumption, current payment status, and refund handling."
      lastUpdated="December 2026"
    >
      <div className="p-4 rounded-xl border border-[#DDE3DD] dark:border-white/10 bg-[#F7F8F3] dark:bg-[#111111] text-xs sm:text-sm text-[#4A554E] dark:text-[#B2ADA7]">
        <strong className="text-[#17221B] dark:text-[#F5F3F0] block mb-1">
          Current Payment Implementation Notice
        </strong>
        Per the current NavAI backend configuration, no external merchant payment gateway (such as
        Razorpay or Stripe) is connected for live monetary settlement yet. The checkout flow in the
        application currently records pass activations internally. This policy describes how
        passes, credits, and refunds work today and what must be finalized before live payment
        processing begins.
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          1. Plan Structure &amp; Validity
        </h2>
        <p>NavAI offers an ongoing Free tier and three fixed-duration, one-time validity passes:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Free (₹0):</strong>{' '}
            100 credits, resetting every 7 days.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Starter (₹39):</strong>{' '}
            500 daily credits (resetting every 24 hours), valid for 12 days.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Pro (₹69):</strong>{' '}
            500 daily credits (resetting every 24 hours), valid for 30 days.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Premium (₹99):</strong>{' '}
            500 daily credits (resetting every 24 hours), valid for 90 days.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          2. Credit Consumption
        </h2>
        <p>
          Credits are deducted when you run AI-powered actions (100 credits per AI Interview, 50 per
          Resume Screening, 10 per Resume Builder AI enhancement, and 0 credits currently for
          Roadmap Studio). Unused daily credits do not carry over past their 24-hour reset window
          (or 7-day window on the Free tier).
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          3. Cancellation Procedures
        </h2>
        <p>
          All paid plans on NavAI are one-time validity passes with <strong>no automatic renewal</strong>.
          When a pass expires at the end of its 12-, 30-, or 90-day period, your account
          automatically returns to the Free tier without recurring charges. There is no recurring
          subscription mandate to cancel.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          4. Refund Eligibility, Failed &amp; Duplicate Transactions
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Duplicate or Failed Transactions:</strong>{' '}
            Checkout requests include built-in duplicate-request protection to help prevent
            accidental double activations. Once a live payment gateway is connected, any verified
            duplicate charge or failed transaction where funds were debited without pass activation
            will be eligible for reversal or refund.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Active Pass Refund Requests:</strong>{' '}
            Formal refund eligibility rules and timelines for live commercial payments are pending
            finalization alongside merchant payment gateway onboarding. Once live payments are
            enabled, refund processing timelines will align with the connected payment
            gateway&apos;s settlement rules and applicable Indian consumer protection standards.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          5. Payment Complaints &amp; Consumer Protection
        </h2>
        <p>
          For billing questions, failed activations, or payment complaints, email{' '}
          <a
            href="mailto:support@navai.workspace"
            className="text-[#2F6B4F] dark:text-[#FF7028] font-medium hover:underline"
          >
            support@navai.workspace
          </a>{' '}
          or submit a ticket under the <em>Billing &amp; Credits</em> category in the in-app Help
          &amp; Support desk.
        </p>
        <p>
          Nothing in this policy is intended to waive or restrict consumer rights available under
          the Consumer Protection Act, 2019 or applicable Consumer Protection (E-Commerce) Rules,
          including the 2026 amendments scheduled to take effect on January 1, 2027 where
          applicable, subject to legal review prior to commercial launch.
        </p>
      </section>
    </InfoPageLayout>
  );
};

export default RefundPolicyPage;
