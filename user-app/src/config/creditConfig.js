/**
 * NavAI - Centralized Credit & Subscription Configuration
 * 
 * Single source of truth for:
 * - Base credit allowances
 * - Feature consumption costs
 * - Reset intervals
 * - Subscription tier definitions, prices (INR), and durations
 * 
 * DO NOT hard-code pricing or credit values elsewhere in the application.
 */

// Base Free Allowance
export const FREE_BASE_CREDITS = 100;

// Multiplier applied to base credits for paid tiers
export const PAID_CREDIT_MULTIPLIER = 5; // 5 * 100 = 500 credits

// Calculated Paid Allowance
export const PAID_BASE_CREDITS = FREE_BASE_CREDITS * PAID_CREDIT_MULTIPLIER; // 500

// Reset Intervals
export const FREE_RESET_DAYS = 7;
export const FREE_RESET_HOURS = FREE_RESET_DAYS * 24; // 168 hours
export const PAID_RESET_HOURS = 24;

// Paid Tier Durations (in days)
export const STARTER_DURATION_DAYS = 12;
export const SPIRIT_DURATION_DAYS = STARTER_DURATION_DAYS; // Legacy alias
export const PRO_DURATION_DAYS = 30;
export const PREMIUM_DURATION_DAYS = 90;

/**
 * Feature Credit Cost Structure
 * Relative ratio:
 * AI Interview (100) : Question Generator (50) / Resume Screening (50) = 2 : 1
 */
export const CREDIT_COSTS = {
  AI_INTERVIEW: 100,
  INTERVIEW_QUESTION_GENERATOR: 50,
  QUESTION_GENERATOR: 50, // alias for consistency
  RESUME_SCREENING: 50,
  RESUME_BUILDER: 10, // AI summary / bullet enhancements (10 credits per enhance click)
};

/**
 * Subscription Tiers Specifications (Single Source of Truth)
 */
export const SUBSCRIPTION_PLANS = {
  FREE: {
    id: 'free',
    code: 'FREE',
    name: 'Free',
    category: '01 · Foundation',
    tag: '01 · FOUNDATION',
    price: 0,
    priceDisplay: '₹0',
    currency: 'INR',
    initialCredits: FREE_BASE_CREDITS, // 100
    creditLimit: FREE_BASE_CREDITS,    // 100
    creditsDisplay: `${FREE_BASE_CREDITS} credits`,
    resetIntervalHours: FREE_RESET_HOURS, // 168h (7 days)
    resetPeriodDisplay: 'Resets every 7 days',
    durationDays: null,
    durationDisplay: 'Ongoing',
    popular: false,
    badge: null,
    ctaText: 'Start Free',
    description: 'Your starting point for career preparation.',
    features: [
      '100 credits every 7 days',
      '1 full AI voice interview per cycle',
      'Basic ATS resume screening (2/cycle)',
      'Basic single-column resume builder',
      'AI interview question generation',
      'Essential career resources & guides',
    ],
  },
  STARTER: {
    id: 'starter',
    code: 'STARTER_39',
    name: 'Starter',
    category: '02 · Sprint Prep',
    tag: '02 · SPRINT PREP',
    price: 39,
    priceDisplay: '₹39',
    currency: 'INR',
    initialCredits: PAID_BASE_CREDITS, // 500
    creditLimit: PAID_BASE_CREDITS,    // 500
    creditsDisplay: `${PAID_BASE_CREDITS} credits / day`,
    resetIntervalHours: PAID_RESET_HOURS, // 24h
    resetPeriodDisplay: 'Resets every 24h · Valid 12 days',
    durationDays: STARTER_DURATION_DAYS, // 12 days
    durationDisplay: '12 days',
    popular: true,
    badge: 'Most Popular',
    ctaText: 'Get Starter',
    description: 'Prepare smarter with more room to practice.',
    features: [
      '500 daily credits for 12 days',
      'Up to 5 AI voice interviews daily',
      'Enhanced ATS resume screening',
      'Full resume builder & PDF/DOCX export',
      'AI-generated interview questions',
      'Detailed resume feedback & scoring',
      'Saved interview question bank',
      'Zero auto-renew (12-day pass)',
    ],
  },
  PRO: {
    id: 'pro',
    code: 'PRO_69',
    name: 'Pro',
    category: '03 · Continuous',
    tag: '03 · CONTINUOUS',
    price: 69,
    priceDisplay: '₹69',
    currency: 'INR',
    initialCredits: PAID_BASE_CREDITS, // 500
    creditLimit: PAID_BASE_CREDITS,    // 500
    creditsDisplay: `${PAID_BASE_CREDITS} credits / day`,
    resetIntervalHours: PAID_RESET_HOURS, // 24h
    resetPeriodDisplay: 'Resets every 24h · Valid 30 days',
    durationDays: PRO_DURATION_DAYS, // 30 days
    durationDisplay: '30 days',
    popular: false,
    badge: null,
    ctaText: 'Get Pro',
    description: 'Build confidence and become interview-ready.',
    features: [
      '500 daily credits for 30 days',
      'Daily AI voice interviews',
      'Comprehensive ATS resume screening',
      'Advanced resume builder & AI enhancer',
      'Personalized post-interview feedback',
      'Technical & HR interview preparation',
      'Detailed AI performance insights',
      'Saved question bank & exports',
    ],
  },
  PREMIUM: {
    id: 'premium',
    code: 'PREMIUM_99',
    name: 'Premium',
    category: '04 · Complete Prep',
    tag: '04 · COMPLETE PREP',
    price: 99,
    priceDisplay: '₹99',
    currency: 'INR',
    initialCredits: PAID_BASE_CREDITS, // 500
    creditLimit: PAID_BASE_CREDITS,    // 500
    creditsDisplay: `${PAID_BASE_CREDITS} credits / day`,
    resetIntervalHours: PAID_RESET_HOURS, // 24h
    resetPeriodDisplay: 'Resets every 24h · Valid 90 days',
    durationDays: PREMIUM_DURATION_DAYS, // 90 days
    durationDisplay: '90 days',
    popular: false,
    badge: 'Best Value',
    ctaText: 'Get Premium',
    description: 'Your complete career preparation companion.',
    features: [
      '500 daily credits for 90 days',
      'Full access to AI voice interviews',
      'Comprehensive ATS resume screening',
      'Advanced resume building & tailoring',
      'Personalized AI interview analysis',
      'Technical, HR & behavioral preparation',
      'Detailed performance reports',
      'Priority support via Help & Support',
    ],
  },
};

export const ORDERED_SUBSCRIPTION_PLANS = [
  SUBSCRIPTION_PLANS.FREE,
  SUBSCRIPTION_PLANS.STARTER,
  SUBSCRIPTION_PLANS.PRO,
  SUBSCRIPTION_PLANS.PREMIUM,
];

/**
 * Transaction Types
 */
export const TRANSACTION_TYPES = {
  INITIAL_GRANT: 'INITIAL_GRANT',
  FEATURE_USAGE: 'FEATURE_USAGE',
  PERIOD_RESET: 'PERIOD_RESET',
  PLAN_PURCHASE: 'PLAN_PURCHASE',
  PLAN_EXPIRATION: 'PLAN_EXPIRATION',
  ADMIN_ADJUSTMENT: 'ADMIN_ADJUSTMENT',
  REFUND: 'REFUND',
};

/**
 * Helper to get plan by ID, code, or legacy identifier
 */
export const getPlanDetails = (planIdentifier) => {
  if (!planIdentifier) return SUBSCRIPTION_PLANS.FREE;
  const normalized = String(planIdentifier).toUpperCase().trim();
  if (normalized === 'FREE' || normalized === 'FREE TIER') return SUBSCRIPTION_PLANS.FREE;
  if (
    normalized === 'STARTER' ||
    normalized === 'STARTER_39' ||
    normalized === '39' ||
    normalized === 'SPIRIT' ||
    normalized === 'SPIRIT_100' ||
    normalized === 'SPIRIT PASS'
  ) {
    return SUBSCRIPTION_PLANS.STARTER;
  }
  if (
    normalized === 'PRO' ||
    normalized === 'PRO_69' ||
    normalized === '69' ||
    normalized === 'PRO_200' ||
    normalized === 'PRO ARCHITECTURE'
  ) {
    return SUBSCRIPTION_PLANS.PRO;
  }
  if (
    normalized === 'PREMIUM' ||
    normalized === 'PREMIUM_99' ||
    normalized === '99' ||
    normalized === 'PREMIUM_500' ||
    normalized === 'EXECUTIVE' ||
    normalized === 'EXECUTIVE TIER' ||
    normalized === 'EXECUTIVE PASS' ||
    normalized === '500'
  ) {
    return SUBSCRIPTION_PLANS.PREMIUM;
  }
  return SUBSCRIPTION_PLANS.FREE;
};
