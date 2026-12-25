import React from 'react';
import InfoPageLayout from '../landing/InfoPageLayout.jsx';

export const PrivacyPolicyPage = () => {
  return (
    <InfoPageLayout
      eyebrow="Legal"
      title="Privacy Policy"
      subtitle="How NavAI collects, processes, stores, and protects your information based on the current platform implementation."
      lastUpdated="December 2026"
    >
      <div className="p-4 rounded-xl border border-[#DDE3DD] dark:border-white/10 bg-[#F7F8F3] dark:bg-[#111111] text-xs sm:text-sm text-[#4A554E] dark:text-[#B2ADA7]">
        <strong className="text-[#17221B] dark:text-[#F5F3F0] block mb-1">
          Transparency &amp; Verification Notice
        </strong>
        NavAI is an independently developed platform and is not a registered company. Publishing this
        Privacy Policy does not by itself establish full legal compliance. Operator legal identity,
        grievance officer disclosures, and third-party AI data-processing terms are subject to
        ongoing verification prior to full commercial launch.
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          1. Information We Collect
        </h2>
        <p>Based on the current NavAI application implementation, we process the following categories of information:</p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Account &amp; Profile Information:</strong>{' '}
            Your email address, display name, sign-in credentials, and optional career onboarding
            preferences (such as career stage, goals, target roles, and experience level).
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Resumes, Drafts &amp; Screening Reports:</strong>{' '}
            Resume content you create or upload in the Resume Builder and Resume Screener, saved
            drafts, and generated screening reports (including pasted job descriptions and match
            feedback). Exported Resume Builder PDFs are kept up to the 2 most recent files per
            account.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">AI Interview Sessions &amp; Transcripts:</strong>{' '}
            Mock interview settings (target role, round type, and difficulty), conversation
            transcripts, and generated evaluation feedback. Raw voice audio recordings are not
            permanently stored.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Roadmaps &amp; Progress:</strong>{' '}
            Saved roadmaps, custom learning trees, and topic completion progress created in Roadmap
            Studio.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Credits, Plans &amp; Support Records:</strong>{' '}
            Your credit balance, feature usage history, plan validity, and any support tickets or
            feedback you submit.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Session &amp; Browser Preferences:</strong>{' '}
            Basic active-session identifiers used to enforce single-device sign-in security, plus
            local browser preferences (such as dark/light mode and temporary workspace caches).
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          2. Purpose of Processing
        </h2>
        <p>Your information is used strictly to operate and support the NavAI platform:</p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Authenticating your account and protecting against concurrent unauthorized sessions.</li>
          <li>Generating, saving, formatting, and exporting resumes in the Resume Builder.</li>
          <li>Analyzing resume-to-job-description alignment and persisting screening reports for later review.</li>
          <li>Saving custom and template-based career roadmaps and syncing topic completion progress.</li>
          <li>Conducting AI mock interviews and producing structured evaluation feedback.</li>
          <li>Managing credit allowances, plan validity, and responding to support requests.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          3. Storage, Retention &amp; Voice Data Handling
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Private Account Storage:</strong>{' '}
            Saved files are kept private to your account and accessed only through authenticated,
            time-limited download links rather than public URLs.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Resume Retention Limit:</strong>{' '}
            Exported Resume Builder PDFs are limited to your 2 most recent files; older copies are
            removed automatically when you export newer ones.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Screening &amp; Voice Data:</strong>{' '}
            Raw uploaded files from Resume Screener and AI Interview setup, as well as raw voice
            audio recordings, are not permanently stored. Completed screening reports and interview
            transcripts/feedback are saved so you can review them later.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Roadmaps &amp; Local Cache:</strong>{' '}
            Saved roadmaps sync to your account with temporary browser caching for faster reloads.
            Clearing your browser data removes only local caches.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          4. Third-Party Service Providers
        </h2>
        <p>
          To deliver platform functionality, NavAI integrates with external infrastructure and AI
          model providers:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Cloud Hosting, Auth &amp; Database Services:</strong>{' '}
            Trusted third-party cloud infrastructure providers handle user authentication, account
            data storage, private file storage, roadmap syncing, and request protection.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">AI &amp; Voice Processing Providers:</strong>{' '}
            When you use AI-powered features, relevant text inputs (such as resume content, job
            descriptions, roadmap prompts, or interview answers) are processed by external AI and
            speech-synthesis providers to generate your results, under those providers&apos; own
            terms and privacy policies.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          5. Security Practices
        </h2>
        <p>
          NavAI protects accounts with authenticated access controls, private account-scoped
          storage, encrypted HTTPS connections, rate limiting, server-side handling of sensitive
          service credentials, and single-device session limits. However, no internet-based service
          can guarantee absolute security.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          6. Your Rights &amp; Data Deletion Requests
        </h2>
        <p>
          NavAI does not currently offer an automated self-service account deletion button in the
          user interface. To request access, correction, or deletion of your account and associated
          personal data, email{' '}
          <a
            href="mailto:support@navai.workspace"
            className="text-[#2F6B4F] dark:text-[#FF7028] font-medium hover:underline"
          >
            support@navai.workspace
          </a>{' '}
          from your registered email address or submit a request via the in-app Help &amp; Support
          desk.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          7. Applicable Indian Data Protection Framework
        </h2>
        <p>
          For users in India, personal data processing is evaluated with reference to the{' '}
          <strong className="text-[#17221B] dark:text-[#F5F3F0]">
            Digital Personal Data Protection Act, 2023 (DPDP Act, 2023)
          </strong>{' '}
          and the{' '}
          <strong className="text-[#17221B] dark:text-[#F5F3F0]">
            Digital Personal Data Protection Rules, 2025
          </strong>{' '}
          (notified in November 2025 under G.S.R. 846(E)), which follow a phased commencement
          schedule (with initial administrative provisions effective November 2025, Consent Manager
          provisions effective November 2026, and substantive Data Fiduciary obligations—including
          Rules 3, 5–16, 22, and 23—scheduled to take effect in May 2027). Nothing in this policy
          limits any non-waivable rights you hold under applicable law.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          8. Privacy Contact
        </h2>
        <p>
          For privacy questions or data requests, contact{' '}
          <a
            href="mailto:support@navai.workspace"
            className="text-[#2F6B4F] dark:text-[#FF7028] font-medium hover:underline"
          >
            support@navai.workspace
          </a>
          . Formal Data Protection / Grievance Officer contact details will be published once
          verified prior to full commercial launch.
        </p>
      </section>
    </InfoPageLayout>
  );
};

export default PrivacyPolicyPage;
