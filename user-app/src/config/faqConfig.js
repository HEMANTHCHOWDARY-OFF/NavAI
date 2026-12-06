/**
 * NavAI - Shared Frequently Asked Questions
 *
 * Single source of truth used by both the landing page FAQSection
 * and the in-app Help & FAQ section in MainContent.
 */

export const NAVAI_FAQS = [
  {
    q: 'What is NavAI and how does it work?',
    a: 'NavAI is a career preparation platform with four integrated tools: an ATS Resume Builder, an AI Resume Screener, a Voice AI Interview simulator, and an AI Question Generator. You can draft or upload your resume, compare it against a target job description, generate role-specific practice questions, and rehearse spoken interviews with AI feedback.',
  },
  {
    q: 'Is NavAI free to use?',
    a: 'Yes. NavAI includes an ongoing Free plan at ₹0 with 100 credits that reset every 7 days. That allowance lets you try the core tools—such as 1 AI voice interview per cycle or 2 resume screenings—without entering payment details.',
  },
  {
    q: 'How does the AI interview feature work?',
    a: 'You select your target role, experience level, and optional resume or job description context. During the session, the AI interviewer conducts a spoken conversation with real-time voice synthesis and speech recognition, asks follow-up questions based on your answers, and provides an evaluation afterward. Each AI interview session uses 100 credits.',
  },
  {
    q: 'What speech synthesis engine powers the Voice AI Simulator?',
    a: 'The Voice AI Simulator uses ultra-low latency (~140ms) full-duplex neural speech models with conversational turn-taking, enabling natural interruptions and cadence feedback.',
  },
  {
    q: 'Can I upload my existing resume?',
    a: 'Yes. You can upload an existing resume in PDF, DOCX, or DOC format in the Resume Screener, AI Question Generator, and AI Interview setup (the AI Interview setup also accepts TXT files). You can also build and export a single-column resume directly inside the Resume Builder.',
  },
  {
    q: 'How does NavAI guarantee 100% ATS parseability?',
    a: 'Our Resume Studio generates single-column linear hierarchies using pure semantic text blocks without tables, columns, text boxes, or floating headers. We benchmark all exports against the actual parsing schemas of Workday, Taleo, Greenhouse, and Lever.',
  },
  {
    q: 'How does AI resume screening work?',
    a: 'In the Resume Screener, you upload your resume and paste or provide the target job description. NavAI analyzes keyword alignment, role requirements, and structural parseability, then generates a match breakdown and actionable improvement suggestions. Each screening uses 50 credits.',
  },
  {
    q: 'What is the difference between the free and paid plans?',
    a: 'The Free plan (₹0) provides 100 credits every 7 days. Paid passes—Starter (₹39 for 12 days), Pro (₹69 for 30 days), and Premium (₹99 for 90 days)—all provide 500 credits every 24 hours, along with expanded access to exports, saved question banks, and detailed feedback. Paid plans are one-time passes with no automatic renewal.',
  },
  {
    q: 'What is the Starter plan (₹39 for 12 days)?',
    a: 'Starter is a 12-day pass designed for active interview preparation. It provides 500 daily credits (refreshed every 24 hours), up to 5 AI voice interviews per day, enhanced ATS resume screening, and a saved question bank with zero auto-renewal traps.',
  },
  {
    q: 'What is the difference between Pro (₹69 / 30 days) and Premium (₹99 / 90 days)?',
    a: 'Both Pro and Premium provide 500 daily credits refreshed every 24 hours, full AI voice interview access, comprehensive resume screening, and performance insights. Pro covers 30 days of preparation, while Premium extends coverage to 90 days with priority support.',
  },
  {
    q: 'How do credits work?',
    a: 'Actions across NavAI consume credits based on the tool used: 100 credits for an AI Voice Interview, 50 credits for Resume Screening, 50 credits for AI Question Generation, and 10 credits per AI enhancement click in the Resume Builder. Free credits reset every 7 days (100 credits), while paid plan credits reset every 24 hours (500 credits) for the duration of your pass.',
  },
  {
    q: 'Can I cancel my subscription?',
    a: 'Paid plans on NavAI (Starter, Pro, and Premium) are one-time validity passes (12, 30, or 90 days) and do not auto-renew, so you will not be billed recurring charges. Formal cancellation and refund terms for active passes are pending publication—please contact support if you need help with an active pass.',
  },
  {
    q: 'Is my uploaded resume and vocal audio kept private?',
    a: 'Yes. NavAI adheres strictly to ephemeral client memory boundaries. Documents and audio streams are processed in temporary memory sessions and are never sold or trained on public models.',
  },
  {
    q: 'Is my personal information secure?',
    a: 'NavAI uses authenticated sessions and stores account data through Supabase, with single-device session controls for account access. Uploaded resumes and interview sessions are processed to power your workspace tools. A formal Privacy Policy detailing data retention and processing practices is currently pending publication.',
  },
  {
    q: 'How can I contact the NavAI team?',
    a: 'You can reach the team by emailing support@navai.workspace. Once signed in, you can also submit a support ticket or feedback directly from the Help & Support section inside your workspace.',
  },
];
