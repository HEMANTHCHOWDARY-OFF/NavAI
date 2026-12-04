/**
 * NavAI Profile & Onboarding Service
 *
 * Manages career profile data, server-side validation, Supabase Auth metadata updates,
 * and database profile persistence with RLS compatibility.
 */

import { supabase } from '../utils/supabaseClient';

export const REFERRAL_SOURCES = [
  'Search engine',
  'Instagram',
  'LinkedIn',
  'YouTube',
  'Friend / colleague',
  'College / university',
  'GitHub',
  'Other',
];

export const CAREER_STAGES = [
  {
    id: 'Student',
    title: 'Student',
    subtitle: 'Currently pursuing an academic degree, college, or diploma',
    badge: 'Academics',
  },
  {
    id: 'Recent Graduate',
    title: 'Recent Graduate',
    subtitle: 'Recently completed studies, stepping into the job market',
    badge: 'Entry Level',
  },
  {
    id: 'Job Seeker',
    title: 'Job Seeker',
    subtitle: 'Actively interviewing and searching for new career opportunities',
    badge: 'Active Loop',
  },
  {
    id: 'Working Professional',
    title: 'Working Professional',
    subtitle: 'Currently employed and looking for leveling up or advancement',
    badge: 'Professional',
  },
  {
    id: 'Freelancer',
    title: 'Freelancer',
    subtitle: 'Independent contractor, consultant, or agency talent',
    badge: 'Independent',
  },
  {
    id: 'Career Switcher',
    title: 'Career Switcher',
    subtitle: 'Transitioning from another field into technology or modern roles',
    badge: 'Transition',
  },
  {
    id: 'Recruiter / HR',
    title: 'Recruiter / HR',
    subtitle: 'Screening talent, preparing questions, and analyzing benchmarks',
    badge: 'Talent Acquisition',
  },
  {
    id: 'Other',
    title: 'Other',
    subtitle: 'Exploring NavAI tools for personal or team career intelligence',
    badge: 'Explorer',
  },
];

export const CAREER_GOALS = [
  'Build a resume',
  'Find a job',
  'Prepare for interviews',
  'Improve my resume',
  'Practice technical interviews',
  'Practice behavioral interviews',
  'Generate interview questions',
  'Screen candidates',
  'Explore career opportunities',
];

export const POPULAR_TARGET_ROLES = [
  'Software Engineer',
  'Backend Developer',
  'Frontend Developer',
  'Full Stack Developer',
  'Data Scientist',
  'AI/ML Engineer',
  'DevOps Engineer',
  'Product Manager',
  'UI/UX Designer',
  'Cloud Architect',
  'Mobile Developer (iOS/Android)',
  'Data Engineer',
  'QA / Automation Engineer',
  'Cybersecurity Analyst',
  'Engineering Manager',
  'Systems Architect',
];

export const EXPERIENCE_LEVELS = [
  { id: 'No experience', label: 'No experience', desc: 'Starting from scratch' },
  { id: 'Less than 1 year', label: 'Less than 1 year', desc: 'Internships & entry-level projects' },
  { id: '1–2 years', label: '1–2 years', desc: 'Early career / junior engineer' },
  { id: '3–5 years', label: '3–5 years', desc: 'Mid-level practitioner' },
  { id: '5–10 years', label: '5–10 years', desc: 'Senior / lead specialist' },
  { id: '10+ years', label: '10+ years', desc: 'Staff / Principal / Director' },
];

/**
 * Validate onboarding submission data
 */
export const validateOnboardingData = (data) => {
  const errors = {};

  // 1. Referral source (optional by prompt spec, but check string if present)
  if (data.referral_source && typeof data.referral_source !== 'string') {
    errors.referral_source = 'Invalid referral source format.';
  }

  // 2. Career stage (required)
  if (!data.career_stage || typeof data.career_stage !== 'string' || !data.career_stage.trim()) {
    errors.career_stage = 'Please select what best describes your career journey.';
  }

  // 3. Career goals (optional — can be set later in Profile settings)
  if (data.career_goals !== undefined && !Array.isArray(data.career_goals)) {
    errors.career_goals = 'Invalid career goals format.';
  }

  // 4. Target role (optional — can be set later in Profile settings)
  if (data.target_role !== undefined && data.target_role !== '' && (typeof data.target_role !== 'string' || data.target_role.trim().length < 2)) {
    errors.target_role = 'Target role must be at least 2 characters.';
  }

  // 5. Experience level (optional — can be set later in Profile settings)
  if (data.experience_level !== undefined && typeof data.experience_level !== 'string') {
    errors.experience_level = 'Invalid experience level format.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Save user onboarding details
 * Stores both exact database fields (snake_case) and camelCase convenience aliases
 */
export const saveOnboardingData = async ({ user, updateProfile, data }) => {
  if (!user?.id) {
    throw new Error('Authentication required to save onboarding details.');
  }

  // Validation
  const validation = validateOnboardingData(data);
  if (!validation.isValid) {
    const firstError = Object.values(validation.errors)[0];
    throw new Error(firstError);
  }

  // Clean structured fields
  const cleanGoals = Array.isArray(data.career_goals)
    ? Array.from(new Set(data.career_goals.map((g) => String(g).trim()).filter(Boolean)))
    : [];
  const cleanTargetRole = data.target_role ? String(data.target_role).trim() : '';
  const cleanCareerStage = String(data.career_stage).trim();
  const cleanExperience = data.experience_level ? String(data.experience_level).trim() : '';
  const cleanReferral = data.referral_source ? String(data.referral_source).trim() : 'Other';

  const updates = {
    // Canonical database fields
    onboarding_completed: true,
    referral_source: cleanReferral,
    career_stage: cleanCareerStage,
    career_goals: cleanGoals,
    target_role: cleanTargetRole,
    experience_level: cleanExperience,
    onboarding_completed_at: new Date().toISOString(),

    // Backward-compatible camelCase aliases
    onboardingCompleted: true,
    referralSource: cleanReferral,
    careerStage: cleanCareerStage,
    careerGoals: cleanGoals,
    targetRole: cleanTargetRole,
    experienceLevel: cleanExperience,
    primaryGoal: cleanGoals[0] || 'Build a resume',
  };

  // 1. Update Supabase Auth user metadata
  const result = await updateProfile(updates);

  // 2. Try to persist into Supabase 'profiles' table if it exists (RLS enforced)
  try {
    const { error: dbError } = await supabase.from('profiles').upsert({
      id: user.id,
      email: user.email,
      full_name: user.name,
      role: user.role || 'Job Seeker',
      onboarding_completed: true,
      referral_source: cleanReferral,
      career_stage: cleanCareerStage,
      career_goals: cleanGoals,
      target_role: cleanTargetRole,
      experience_level: cleanExperience,
      updated_at: new Date().toISOString(),
    });
    if (dbError) {
      console.info('[profileService] Remote profiles table note:', dbError.message);
    }
  } catch (err) {
    // Graceful fallback if profiles table hasn't been created in remote Postgres yet
    console.info('[profileService] Local fallback active for profiles table:', err.message);
  }

  // Clear any temporary skip session flag
  try {
    sessionStorage.removeItem('navai_skip_onboarding');
  } catch {
    // ignore
  }

  return result;
};

/**
 * Update career information directly from Profile settings without re-running onboarding
 */
export const updateCareerData = async ({ user, updateProfile, data }) => {
  if (!user?.id) {
    throw new Error('Authentication required to update career profile.');
  }

  const updates = {};

  if (data.career_stage !== undefined) {
    if (!data.career_stage?.trim()) throw new Error('Career stage cannot be empty.');
    updates.career_stage = data.career_stage.trim();
    updates.careerStage = data.career_stage.trim();
  }

  if (data.career_goals !== undefined) {
    if (!Array.isArray(data.career_goals) || data.career_goals.length === 0) {
      throw new Error('At least one career goal is required.');
    }
    const cleanGoals = Array.from(new Set(data.career_goals.map((g) => String(g).trim()).filter(Boolean)));
    updates.career_goals = cleanGoals;
    updates.careerGoals = cleanGoals;
    updates.primaryGoal = cleanGoals[0] || 'Build a resume';
  }

  if (data.target_role !== undefined) {
    if (!data.target_role?.trim() || data.target_role.trim().length < 2) {
      throw new Error('Target role must be at least 2 characters.');
    }
    updates.target_role = data.target_role.trim();
    updates.targetRole = data.target_role.trim();
  }

  if (data.experience_level !== undefined) {
    if (!data.experience_level?.trim()) throw new Error('Experience level cannot be empty.');
    updates.experience_level = data.experience_level.trim();
    updates.experienceLevel = data.experience_level.trim();
  }

  if (data.referral_source !== undefined) {
    updates.referral_source = data.referral_source?.trim() || 'Other';
    updates.referralSource = data.referral_source?.trim() || 'Other';
  }

  if (data.location !== undefined) {
    updates.location = data.location.trim();
  }
  if (data.linkedin !== undefined) {
    updates.linkedin = data.linkedin.trim();
  }
  if (data.github !== undefined) {
    updates.github = data.github.trim();
  }
  if (data.name !== undefined) {
    updates.name = data.name.trim();
    updates.full_name = data.name.trim();
  }

  updates.updated_at = new Date().toISOString();

  // 1. Update Supabase Auth user_metadata
  const result = await updateProfile(updates);

  // 2. Persist to profiles table if present
  try {
    const payload = {
      id: user.id,
      updated_at: new Date().toISOString(),
    };
    if (updates.career_stage) payload.career_stage = updates.career_stage;
    if (updates.career_goals) payload.career_goals = updates.career_goals;
    if (updates.target_role) payload.target_role = updates.target_role;
    if (updates.experience_level) payload.experience_level = updates.experience_level;
    if (updates.referral_source) payload.referral_source = updates.referral_source;
    if (updates.location !== undefined) payload.location = updates.location;
    if (updates.linkedin !== undefined) payload.linkedin = updates.linkedin;
    if (updates.github !== undefined) payload.github = updates.github;
    if (updates.name !== undefined) payload.full_name = updates.name;

    await supabase.from('profiles').upsert(payload);
  } catch (err) {
    console.info('[profileService] profiles table update note:', err.message);
  }

  return result;
};

export const profileService = {
  validateOnboardingData,
  saveOnboardingData,
  updateCareerData,
  REFERRAL_SOURCES,
  CAREER_STAGES,
  CAREER_GOALS,
  POPULAR_TARGET_ROLES,
  EXPERIENCE_LEVELS,
};
