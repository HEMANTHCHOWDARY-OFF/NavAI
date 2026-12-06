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
            Email address, display name, authentication identifiers managed through Supabase Auth,
            and optional career onboarding preferences (career stage, goals, target roles, and
            experience level).
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Resumes &amp; Uploaded Documents:</strong>{' '}
            Files you upload (PDF, DOC, DOCX, or TXT in interview setup) and resume content you
            enter in the Resume Builder, Resume Screener, or Question Generator.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">AI Interview Inputs &amp; Transcripts:</strong>{' '}
            Spoken or typed responses during mock interview sessions, session configuration (role,
            experience level), and generated evaluation feedback.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Credits, Plans &amp; Support Records:</strong>{' '}
            Credit balances, feature usage logs, plan activation history, and support tickets or
            feedback submitted through the workspace.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Session &amp; Device Control Data:</strong>{' '}
            Active session identifiers used to enforce single-device sign-in security, plus local
            browser storage (such as theme preference and cached UI/support state).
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
          <li>Generating, formatting, and exporting resumes in the Resume Builder.</li>
          <li>Analyzing resume-to-job-description alignment in the Resume Screener.</li>
          <li>Conducting AI mock interviews, generating practice questions, and producing feedback.</li>
          <li>Managing credit allowances, plan validity, and responding to support requests.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          3. Storage, Retention &amp; Voice Data Handling
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Private File Storage:</strong>{' '}
            Uploaded files saved through our storage service are placed in a private Supabase
            Storage bucket (<code className="text-xs font-mono">navai-files</code>) scoped to your
            authenticated user ID and accessed via short-lived signed URLs rather than public URLs.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Built-in Retention Caps:</strong>{' '}
            Per our storage service rules, Resume Builder retains at most the 2 most recent resumes
            per user and Interview Question Generator retains at most the 2 most recent generations,
            purging older stored files automatically.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">AI Interview &amp; Resume Screening:</strong>{' '}
            AI Interview and Resume Screening workflows are designed to store zero permanent raw
            files in the file storage bucket. Voice audio is processed during the active session to
            transcribe speech and synthesize responses.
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
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Supabase:</strong>{' '}
            Authentication, PostgreSQL database storage, Edge Functions, and private file storage.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">AI Model Providers:</strong>{' '}
            Prompts, resume text, job descriptions, and interview context may be transmitted to
            third-party AI providers configured in our provider layer—specifically{' '}
            <strong>OpenRouter</strong> (invoked via Supabase Edge Function{' '}
            <code className="text-xs font-mono">ai-gateway</code>, routing to open-weight models
            such as Qwen, Gemma, Nemotron, or Cohere), <strong>Google Gemini</strong>,{' '}
            <strong>Groq</strong>, and <strong>Qwen</strong>. These providers process inputs under
            their respective terms and privacy policies.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          5. Security Practices
        </h2>
        <p>
          NavAI uses Supabase Auth session verification, private storage buckets with short-lived
          signed download URLs, server-side Edge Function mediation for OpenRouter API keys, and
          single-device session enforcement. However, no internet-based system can guarantee
          absolute security.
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
