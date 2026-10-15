/**
 * NavAI - Centralized Credit & Subscription Configuration
 * 
 * Single source of truth for:
 * - Base credit allowances
 * - Feature consumption costs
 * - Reset intervals
 * - Subscription tier definitions & durations
 * 
 * DO NOT hard-code credit values elsewhere in the application.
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
export const SPIRIT_DURATION_DAYS = 12;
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
 * Subscription Tiers Specifications
 */
export const SUBSCRIPTION_PLANS = {
  FREE: {
    id: 'free',
    code: 'FREE',
    name: 'Free Tier',
    tag: '01 // FOUNDATION',
    price: 0,
    priceDisplay: '₹0',
    initialCredits: FREE_BASE_CREDITS, // 100
    creditLimit: FREE_BASE_CREDITS,    // 100
    resetIntervalHours: FREE_RESET_HOURS, // 168h (7 days)
    resetPeriodDisplay: 'Every 7 days',
    durationDays: null,
    durationDisplay: 'Ongoing',
    description: 'Foundational ATS screening and diagnostic interview rehearsal.',
    features: [
      '100 Credits renewed every 7 days',
      '1 Voice AI Mock Rehearsal per 7 days',
      '2 Deep Neural Resume Screenings / cycle',
      'Question Bank Synthesis',
      'Single-Column ATS Resume PDF/DOCX',
    ],
  },
  SPIRIT: {
    id: 'spirit',
    code: 'SPIRIT_100',
    name: 'Spirit Pass',
    tag: '02 // SPRINT PREP',
    price: 100,
    priceDisplay: '₹100',
    initialCredits: PAID_BASE_CREDITS, // 500
    creditLimit: PAID_BASE_CREDITS,    // 500
    resetIntervalHours: PAID_RESET_HOURS, // 24h
    resetPeriodDisplay: 'Every 24 hours',
    durationDays: SPIRIT_DURATION_DAYS, // 12 days
    durationDisplay: '12 days pass',
    description: 'High-intensity 12-day interview sprint pass for active hiring cycles.',
    features: [
      '500 Credits renewed every 24 hours',
      'Up to 5 Voice AI Mock Sessions daily',
      '10 Deep Neural Resume Screenings daily',
      'Full ATS Resume Builder & DOCX Export',
      'Turn-by-turn speech & filler word critique',
      'Zero auto-renew traps (12-day fixed duration)',
    ],
  },
  PRO: {
    id: 'pro',
    code: 'PRO_200',
    name: 'Pro Architecture',
    tag: '03 // CONTINUOUS',
    price: 200,
    priceDisplay: '₹200',
    initialCredits: PAID_BASE_CREDITS, // 500
    creditLimit: PAID_BASE_CREDITS,    // 500
    resetIntervalHours: PAID_RESET_HOURS, // 24h
    resetPeriodDisplay: 'Every 24 hours',
    durationDays: PRO_DURATION_DAYS, // 30 days
    durationDisplay: '30 days subscription',
    description: 'Continuous autonomous career intelligence for staff, principal, and executive leaders.',
    features: [
      '500 Credits renewed every 24 hours',
      'Continuous 30-day executive readiness',
      'Daily Voice AI Mock Drills',
      'Executive Readiness Index scoring',
      'Seniority & niche tech stack calibration',
      'Priority queue on LLM inference',
    ],
  },
  PREMIUM: {
    id: 'premium_500',
    code: 'PREMIUM_500',
    name: 'Executive Tier',
    tag: '04 // QUARTERLY MASTER',
    price: 500,
    priceDisplay: '₹500',
    initialCredits: PAID_BASE_CREDITS, // 500
    creditLimit: PAID_BASE_CREDITS,    // 500
    resetIntervalHours: PAID_RESET_HOURS, // 24h
    resetPeriodDisplay: 'Every 24 hours',
    durationDays: PREMIUM_DURATION_DAYS, // 90 days
    durationDisplay: '90 days pass',
    description: 'Full 3-month comprehensive career transformation and high-cadence interview readiness.',
    features: [
      '500 Credits renewed every 24 hours',
      'Full 90-day comprehensive coverage',
      'Unlimited Voice AI Simulator drills (within daily allowance)',
      'Unlimited Resume Screenings & Tailoring',
      'Executive Readiness Index & Portfolio Review',
      'Direct priority route to next-gen agents',
    ],
  },
};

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
 * Helper to get plan by ID or code
 */
export const getPlanDetails = (planIdentifier) => {
  if (!planIdentifier) return SUBSCRIPTION_PLANS.FREE;
  const normalized = planIdentifier.toUpperCase().trim();
  if (normalized === 'FREE' || normalized === 'FREE TIER') return SUBSCRIPTION_PLANS.FREE;
  if (normalized === 'SPIRIT' || normalized === 'SPIRIT_100' || normalized === 'SPIRIT PASS') return SUBSCRIPTION_PLANS.SPIRIT;
  if (normalized === 'PRO' || normalized === 'PRO_200' || normalized === 'PRO ARCHITECTURE') return SUBSCRIPTION_PLANS.PRO;
  if (normalized === 'PREMIUM' || normalized === 'PREMIUM_500' || normalized === 'EXECUTIVE' || normalized === '500') return SUBSCRIPTION_PLANS.PREMIUM;
  return SUBSCRIPTION_PLANS.FREE;
};
