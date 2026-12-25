import React from 'react';
import { Link } from 'react-router-dom';
import InfoPageLayout from '../landing/InfoPageLayout.jsx';

export const TermsOfServicePage = () => {
  return (
    <InfoPageLayout
      eyebrow="Legal"
      title="Terms of Service"
      subtitle="Terms governing access to and use of the NavAI career preparation platform."
      lastUpdated="December 2026"
    >
      <div className="p-4 rounded-xl border border-[#DDE3DD] dark:border-white/10 bg-[#F7F8F3] dark:bg-[#111111] text-xs sm:text-sm text-[#4A554E] dark:text-[#B2ADA7]">
        <strong className="text-[#17221B] dark:text-[#F5F3F0] block mb-1">
          Platform Identity Notice
        </strong>
        NavAI is an independently developed platform and is not a registered or incorporated
        company. These terms are subject to legal review and verification of operator disclosures
        prior to commercial launch.
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          1. Overview of Services
        </h2>
        <p>
          NavAI provides software tools for career preparation, including an ATS Resume Builder,
          Resume Screener, Roadmap Studio (95 curated templates, AI generation, and custom builder),
          and Voice AI Interview simulator. By creating an account or using the platform, you agree
          to these Terms of Service and our{' '}
          <Link to="/privacy" className="text-[#2F6B4F] dark:text-[#FF7028] hover:underline">
            Privacy Policy
          </Link>
          .
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          2. Eligibility &amp; Account Responsibilities
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>You must provide accurate registration details and maintain the confidentiality of your login credentials.</li>
          <li>NavAI enforces single-device session controls; sharing accounts across multiple simultaneous devices is not permitted.</li>
          <li>You are responsible for all activity occurring under your account.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          3. Acceptable Use
        </h2>
        <p>You agree not to:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Use the platform for unlawful, fraudulent, or abusive purposes.</li>
          <li>Attempt to bypass credit limits, authentication checks, or session controls.</li>
          <li>Upload malicious files, automated scraping scripts, or content that infringes third-party rights.</li>
          <li>Reverse engineer, disrupt, or overload underlying APIs or AI endpoints.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          4. AI-Generated Output Limitations
        </h2>
        <p>
          NavAI uses third-party AI models to generate resume suggestions, screening scores, and
          interview feedback. AI outputs may contain inaccuracies, omissions, or
          biases and are provided solely as preparation assistance. NavAI does not guarantee job
          interviews, hiring outcomes, or ATS acceptance by any specific employer.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          5. User Responsibilities for Uploaded Resumes
        </h2>
        <p>
          You retain ownership of the resumes and content you upload. You are solely responsible for
          verifying the accuracy, truthfulness, and completeness of your resume, skills, and career
          history before submitting applications to employers.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          6. Plans &amp; Credit Usage
        </h2>
        <p>
          Access to AI features is metered by credits: Free accounts receive 100 credits every 7
          days, and paid one-time passes (Starter ₹39 for 12 days, Pro ₹69 for 30 days, Premium ₹99
          for 90 days) provide 500 credits every 24 hours for the pass duration with no automatic
          renewal. Feature usage deducts credits as displayed in the application (100 credits per
          AI Interview, 50 per Resume Screening, 10 per Resume Builder AI enhancement, and 0 credits
          currently for Roadmap Studio). See the{' '}
          <Link to="/refund-policy" className="text-[#2F6B4F] dark:text-[#FF7028] hover:underline">
            Refund Policy
          </Link>{' '}
          for billing and payment details.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          7. Service Availability &amp; Intellectual Property
        </h2>
        <p>
          We may update, modify, or temporarily pause features for maintenance or improvements.
          NavAI&apos;s interface, branding, code, and workflows remain the intellectual property of
          the platform creator. You are granted a limited, non-exclusive, non-transferable right to
          use the platform for personal career preparation.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          8. Suspension &amp; Termination
        </h2>
        <p>
          We may suspend or restrict access if an account violates these terms, attempts to abuse
          credit systems, or threatens platform security. You may stop using NavAI at any time and
          request account deletion via{' '}
          <a
            href="mailto:support@navai.workspace"
            className="text-[#2F6B4F] dark:text-[#FF7028] font-medium hover:underline"
          >
            support@navai.workspace
          </a>
          .
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          9. Complaints, Disputes &amp; Governing Law
        </h2>
        <p>
          If you have a complaint or dispute, please contact{' '}
          <a
            href="mailto:support@navai.workspace"
            className="text-[#2F6B4F] dark:text-[#FF7028] font-medium hover:underline"
          >
            support@navai.workspace
          </a>{' '}
          or raise a ticket through the in-app Help &amp; Support desk so we can review and resolve
          it. These terms are intended to be governed by the laws of India, subject to formal legal
          verification of jurisdiction. Nothing in these terms excludes or limits statutory rights
          that cannot be waived under applicable law.
        </p>
      </section>
    </InfoPageLayout>
  );
};

export default TermsOfServicePage;
