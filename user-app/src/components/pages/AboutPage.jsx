import React from 'react';
import { Link } from 'react-router-dom';
import InfoPageLayout from '../landing/InfoPageLayout.jsx';

export const AboutPage = ({ defaultSection = 'about' }) => {
  const isMission = defaultSection === 'mission';

  return (
    <InfoPageLayout
      eyebrow="About NavAI"
      title={isMission ? 'Our Mission' : 'About NavAI'}
      subtitle="An independently developed career preparation platform bringing resume tools, roadmaps, and mock interviews into one workspace."
      lastUpdated="December 2026"
    >
      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F0EEEC]">
          What NavAI Is
        </h2>
        <p>
          NavAI is an independently developed software platform built to help job seekers and students
          organize their career preparation in one workspace. Rather than splitting resume drafting,
          job-description checks, learning roadmaps, and interview practice across disconnected tools,
          NavAI brings four core workflows together:
        </p>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong className="text-[#17221B] dark:text-[#F0EEEC]">ATS Resume Builder:</strong>{' '}
            Structured, single-column resume creation with customizable sections, AI summary and
            bullet enhancement, live preview, and PDF/DOCX export.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F0EEEC]">Resume Screener:</strong>{' '}
            Comparison of your resume against a target job description to compute Job Match, ATS
            Compatibility, and Resume Quality scores alongside missing keywords and rewrite tips.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F0EEEC]">Roadmap Studio:</strong>{' '}
            95 curated roadmaps across 10 categories, an AI roadmap generator, and a custom visual
            tree builder split into Core Concepts and Practice &amp; Application with progress tracking.
          </li>
          <li>
            <strong className="text-[#17221B] dark:text-[#F0EEEC]">Voice AI Interview:</strong>{' '}
            Technical, Behavioral, or Combined mock interview sessions using Ryan (UK) or Emma (US)
            voices, adaptive follow-ups, and deterministic rubric evaluation (plus STAR breakdown
            for behavioral rounds).
          </li>
        </ul>
      </section>

      <section id="mission" className="space-y-3 pt-4 border-t border-[#DDE3DD] dark:border-white/10">
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F0EEEC]">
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
        <h2 className="text-xl font-semibold text-[#17221B] dark:text-[#F0EEEC]">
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
            className="text-[#2F6B4F] dark:text-[#F0584D] font-medium hover:underline"
          >
            support@navai.workspace
          </a>
          . You can also review our{' '}
          <Link to="/privacy" className="text-[#2F6B4F] dark:text-[#F0584D] hover:underline">
            Privacy Policy
          </Link>
          ,{' '}
          <Link to="/terms" className="text-[#2F6B4F] dark:text-[#F0584D] hover:underline">
            Terms of Service
          </Link>
          , and{' '}
          <Link to="/refund-policy" className="text-[#2F6B4F] dark:text-[#F0584D] hover:underline">
            Refund Policy
          </Link>
          .
        </p>
      </section>
    </InfoPageLayout>
  );
};

export default AboutPage;
