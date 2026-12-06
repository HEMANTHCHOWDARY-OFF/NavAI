import React from 'react';
import { Link } from 'react-router-dom';
import InfoPageLayout from '../landing/InfoPageLayout.jsx';

export const AboutPage = ({ defaultSection = 'about' }) => {
  const isMission = defaultSection === 'mission';

  return (
    <InfoPageLayout
      eyebrow="About NavAI"
      title={isMission ? 'Our Mission' : 'About NavAI'}
      subtitle="An independently developed career preparation platform focused on practical resume tools and interview readiness."
      lastUpdated="December 2026"
    >
      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          What NavAI Is
        </h2>
        <p>
          NavAI is an independently developed software platform built to help job seekers and students
          organize their career preparation in one workspace. Rather than splitting resume drafting,
          job-description checks, and interview practice across disconnected tools, NavAI brings four
          core workflows together:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">ATS Resume Builder:</strong>{' '}
            Structured, single-column resume creation with live preview and PDF/DOCX export.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Resume Screener:</strong>{' '}
            Comparison of your resume against a target job description to surface keyword gaps and
            structural feedback.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">Voice AI Interview:</strong>{' '}
            Conversational mock interview sessions with spoken turn-taking and post-session feedback.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F5F3F0]">AI Question Generator:</strong>{' '}
            Role-tailored technical and behavioral practice prompts with structured guidance.
          </li>
        </ul>
      </section>

      <section id="mission" className="space-y-3 pt-4 border-t border-[#DDE3DD] dark:border-white/10">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          Our Mission
        </h2>
        <p>
          Our mission is to make structured interview and resume preparation accessible, transparent,
          and straightforward—starting with a usable free tier and predictable, one-time validity
          passes without hidden recurring charges.
        </p>
        <p>
          NavAI is designed as a preparation aid. It does not guarantee job placement, interview
          outcomes, or hiring decisions; instead, it helps candidates practice clearly, identify
          gaps early, and approach applications with better preparation.
        </p>
      </section>

      <section className="space-y-3 pt-4 border-t border-[#DDE3DD] dark:border-white/10">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F5F3F0]">
          Platform Status &amp; Contact
        </h2>
        <p>
          NavAI is currently an independently developed platform and is not a registered or
          incorporated company. We are committed to being transparent about how the platform works,
          how data is handled, and what features are active today.
        </p>
        <p>
          For questions, feedback, or support requests, contact{' '}
          <a
            href="mailto:support@navai.workspace"
            className="text-[#2F6B4F] dark:text-[#FF7028] font-medium hover:underline"
          >
            support@navai.workspace
          </a>
          . You can also review our{' '}
          <Link to="/privacy" className="text-[#2F6B4F] dark:text-[#FF7028] hover:underline">
            Privacy Policy
          </Link>
          ,{' '}
          <Link to="/terms" className="text-[#2F6B4F] dark:text-[#FF7028] hover:underline">
            Terms of Service
          </Link>
          , and{' '}
          <Link to="/refund-policy" className="text-[#2F6B4F] dark:text-[#FF7028] hover:underline">
            Refund Policy
          </Link>
          .
        </p>
      </section>
    </InfoPageLayout>
  );
};

export default AboutPage;
