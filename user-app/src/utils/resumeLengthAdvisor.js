/**
 * Resume Length Advisor
 *
 * Infers candidate experience category from existing profile and resume form data,
 * estimates rendered A4 page count using ResumePDF typography constants, and
 * provides non-restrictive resume length guidance without compromising readability.
 */

export const RESUME_LENGTH_GUIDELINES = [
  {
    id: 'student',
    category: 'College Students',
    recommendedLength: '1 Page',
    minPages: 1,
    maxPages: 1,
  },
  {
    id: 'fresher',
    category: 'Freshers (0–2 years)',
    recommendedLength: '1 Page',
    minPages: 1,
    maxPages: 1,
  },
  {
    id: 'early_career',
    category: 'Early-Career Professionals (2–5 years)',
    recommendedLength: '1–2 Pages',
    minPages: 1,
    maxPages: 2,
  },
  {
    id: 'experienced',
    category: 'Experienced Professionals (5–10 years)',
    recommendedLength: '2 Pages',
    minPages: 2,
    maxPages: 2,
  },
  {
    id: 'senior',
    category: 'Senior Professionals (10+ years)',
    recommendedLength: '2–3 Pages, if justified',
    minPages: 2,
    maxPages: 3,
  },
];

export const LENGTH_EXPLANATIONS = [
  'A concise, well-organized resume makes relevant information easier for recruiters to identify.',
  'Freshers should prioritize education, technical skills, projects, internships and relevant achievements.',
  'Experienced professionals should prioritize relevant work experience, responsibilities, accomplishments and technical expertise.',
  'Additional pages should only be used when they contain meaningful, relevant information.',
];

export const PREFERRED_LENGTH_OPTIONS = [
  { value: 'auto', label: 'Auto (Recommended)' },
  { value: '1', label: '1 Page' },
  { value: '2', label: '2 Pages' },
  { value: '3', label: '3 Pages' },
];

const MONTH_MAP = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
};

const INTERNSHIP_REGEX = /\b(intern|internship|trainee|apprentice|co-?op)\b/i;
const SENIOR_TITLE_REGEX = /\b(senior|sr\.?|staff|principal|lead|architect|director|vp|head|manager)\b/i;

function parseDateToken(token, referenceDate = new Date()) {
  if (!token) return null;
  const cleaned = token.trim().toLowerCase();
  if (/^(present|current|now|ongoing|till date|to date)$/.test(cleaned)) {
    return { year: referenceDate.getFullYear(), month: referenceDate.getMonth(), hasMonth: true };
  }

  // MM/YYYY or MM-YYYY
  const slashMatch = cleaned.match(/^(\d{1,2})[/-](\d{4})$/);
  if (slashMatch) {
    const month = Math.min(11, Math.max(0, parseInt(slashMatch[1], 10) - 1));
    const year = parseInt(slashMatch[2], 10);
    return { year, month, hasMonth: true };
  }

  // Month YYYY (e.g., "Jan 2022", "September 2021")
  const monthYearMatch = cleaned.match(/^([a-z]+)\s*,?\s*(\d{4})$/);
  if (monthYearMatch && MONTH_MAP[monthYearMatch[1]] !== undefined) {
    return {
      year: parseInt(monthYearMatch[2], 10),
      month: MONTH_MAP[monthYearMatch[1]],
      hasMonth: true,
    };
  }

  // YYYY
  const yearMatch = cleaned.match(/^(\d{4})$/);
  if (yearMatch) {
    return { year: parseInt(yearMatch[1], 10), month: 0, hasMonth: false };
  }

  return null;
}

/**
 * Parses common duration strings into approximate months.
 * Examples: "Jan 2020 - Dec 2023", "2021 - Present", "6 months", "3 years".
 */
export function parseDurationMonths(durationStr, referenceDate = new Date()) {
  if (!durationStr || typeof durationStr !== 'string') return 0;
  const trimmed = durationStr.trim();
  if (!trimmed) return 0;

  // Explicit years / months: "3 years", "1.5 yrs", "6 months"
  const explicitYears = trimmed.match(/(\d+(?:\.\d+)?)\s*(?:years?|yrs?)\b/i);
  const explicitMonths = trimmed.match(/(\d+(?:\.\d+)?)\s*(?:months?|mos?)\b/i);
  if (explicitYears || explicitMonths) {
    const yrs = explicitYears ? parseFloat(explicitYears[1]) : 0;
    const mos = explicitMonths ? parseFloat(explicitMonths[1]) : 0;
    return Math.max(0, Math.round(yrs * 12 + mos));
  }

  // Date range separated by -, –, —, or "to"
  const parts = trimmed.split(/\s*(?:-|–|—|\bto\b)\s*/i);
  if (parts.length >= 2) {
    const start = parseDateToken(parts[0], referenceDate);
    const end = parseDateToken(parts[parts.length - 1], referenceDate);
    if (start && end && end.year >= start.year) {
      if (!start.hasMonth && !end.hasMonth) {
        const diffYears = end.year - start.year;
        return diffYears === 0 ? 6 : diffYears * 12;
      }
      const months = (end.year - start.year) * 12 + (end.month - start.month) + 1;
      return Math.max(1, months);
    }
  }

  return 0;
}

/**
 * Estimates rendered A4 page count using ResumePDF.jsx exact typography & margins:
 * A4: 595.28 x 841.89 pt, marginV: 36pt, marginH: 42pt, body: 10pt, lineH: 1.22.
 */
export function estimateResumePages(formData = {}) {
  const USABLE_HEIGHT = 841.89 - 72; // 769.89pt
  const CHARS_PER_LINE = 92;
  const BULLET_CHARS_PER_LINE = 86;
  const LINE_HEIGHT = 12.2;

  const {
    personalInfo = {},
    professionalSummary = '',
    skills = [],
    workExperience = [],
    projects = [],
    education = [],
    certifications = [],
    achievements = [],
    volunteer = [],
    languages = [],
    references = [],
  } = formData || {};

  let totalPt = 0;

  // Header
  if (personalInfo.name || personalInfo.jobTitle || personalInfo.email || personalInfo.phone) {
    totalPt += 68;
  }

  const addSectionHeader = () => {
    totalPt += 28; // 12.5pt heading + rule + secGap
  };

  // Summary
  if (professionalSummary && professionalSummary.trim()) {
    addSectionHeader();
    const paras = professionalSummary.trim().split(/\n\s*\n/).filter(Boolean);
    paras.forEach((p, idx) => {
      const lines = Math.max(1, Math.ceil(p.trim().length / CHARS_PER_LINE));
      totalPt += lines * LINE_HEIGHT + (idx > 0 ? 4 : 0);
    });
  }

  // Skills
  const validSkills = skills.filter(s => s.category?.trim() || s.items?.some(i => i?.trim()));
  if (validSkills.length > 0) {
    addSectionHeader();
    validSkills.forEach(s => {
      const itemsText = (s.items || []).filter(Boolean).join(', ');
      const len = (s.category ? s.category.length + 2 : 0) + itemsText.length;
      const lines = Math.max(1, Math.ceil(len / CHARS_PER_LINE));
      totalPt += lines * (10 * 1.32) + 2;
    });
  }

  // Work Experience
  const validExp = workExperience.filter(e => e.jobTitle?.trim() || e.company?.trim());
  if (validExp.length > 0) {
    addSectionHeader();
    validExp.forEach(e => {
      totalPt += 16 + 13; // title row + subtitle
      const bullets = (e.bullets || []).filter(b => b?.trim());
      bullets.forEach(b => {
        const lines = Math.max(1, Math.ceil(b.trim().length / BULLET_CHARS_PER_LINE));
        totalPt += lines * LINE_HEIGHT + 1.8;
      });
      totalPt += 5;
    });
  }

  // Projects
  const validProj = projects.filter(p => p.title?.trim());
  if (validProj.length > 0) {
    addSectionHeader();
    validProj.forEach(p => {
      totalPt += 16 + (p.technologies?.trim() ? 13 : 0);
      const bullets = (p.bullets || []).filter(b => b?.trim());
      bullets.forEach(b => {
        const lines = Math.max(1, Math.ceil(b.trim().length / BULLET_CHARS_PER_LINE));
        totalPt += lines * LINE_HEIGHT + 1.8;
      });
      totalPt += 5;
    });
  }

  // Education
  const validEdu = education.filter(ed => ed.degree?.trim() || ed.institution?.trim());
  if (validEdu.length > 0) {
    addSectionHeader();
    validEdu.forEach(() => {
      totalPt += 16 + 13 + 5;
    });
  }

  // Optional sections
  const validCert = certifications.filter(c => c.name?.trim());
  if (validCert.length > 0) {
    addSectionHeader();
    totalPt += validCert.length * 32;
  }

  const validAch = achievements.filter(a => a.title?.trim() || a.description?.trim());
  if (validAch.length > 0) {
    addSectionHeader();
    validAch.forEach(a => {
      totalPt += 16 + (a.issuer ? 13 : 0);
      if (a.description?.trim()) {
        totalPt += Math.ceil(a.description.trim().length / CHARS_PER_LINE) * LINE_HEIGHT;
      }
      totalPt += 5;
    });
  }

  const validVol = volunteer.filter(v => v.role?.trim());
  if (validVol.length > 0) {
    addSectionHeader();
    validVol.forEach(v => {
      totalPt += 16 + (v.organization ? 13 : 0);
      (v.contributions || []).filter(c => c?.trim()).forEach(c => {
        totalPt += Math.max(1, Math.ceil(c.trim().length / BULLET_CHARS_PER_LINE)) * LINE_HEIGHT + 1.8;
      });
      totalPt += 5;
    });
  }

  const validLang = languages.filter(l => l.name?.trim() || l.language?.trim());
  if (validLang.length > 0) {
    addSectionHeader();
    totalPt += 16;
  }

  const validRef = references.filter(r => r.name?.trim());
  if (validRef.length > 0) {
    addSectionHeader();
    totalPt += validRef.length * 42;
  }

  if (totalPt === 0) {
    return { rawPages: 0, estimatedPages: 1 };
  }

  const rawPages = totalPt / USABLE_HEIGHT;
  const estimatedPages = Math.max(1, Math.ceil(rawPages - 0.03));
  return {
    rawPages: Number(rawPages.toFixed(2)),
    estimatedPages,
  };
}

function mapProfileToCategoryId(user) {
  if (!user) return null;
  const expLevel = (user.experience_level || user.experienceLevel || '').trim();
  const careerStage = (user.career_stage || user.careerStage || '').trim();

  if (expLevel === '10+ years') return 'senior';
  if (expLevel === '5–10 years' || expLevel === '5-10 years') return 'experienced';
  if (expLevel === '3–5 years' || expLevel === '3-5 years' || expLevel === 'Mid Level') return 'early_career';
  if (expLevel === '1–2 years' || expLevel === '1-2 years' || expLevel === 'Less than 1 year') return 'fresher';
  if (expLevel === 'No experience') {
    return careerStage === 'Student' ? 'student' : 'fresher';
  }

  if (careerStage === 'Student') return 'student';
  if (careerStage === 'Recent Graduate') return 'fresher';
  return null;
}

/**
 * Computes an intelligent, non-restrictive resume length recommendation.
 */
export function getResumeLengthRecommendation({
  formData = {},
  user = null,
  preferredLength = 'auto',
  referenceDate = new Date(),
} = {}) {
  const workExp = (formData.workExperience || []).filter(
    e => e.jobTitle?.trim() || e.company?.trim() || e.duration?.trim() || e.bullets?.some(b => b?.trim())
  );
  const projects = (formData.projects || []).filter(
    p => p.title?.trim() || p.technologies?.trim() || p.bullets?.some(b => b?.trim())
  );
  const education = (formData.education || []).filter(
    ed => ed.degree?.trim() || ed.institution?.trim() || ed.graduationYear?.trim()
  );

  const internships = workExp.filter(
    e => INTERNSHIP_REGEX.test(e.jobTitle || '') || INTERNSHIP_REGEX.test(e.duration || '')
  );
  const fullTimeRoles = workExp.filter(
    e => !INTERNSHIP_REGEX.test(e.jobTitle || '') && !INTERNSHIP_REGEX.test(e.duration || '')
  );

  const fullTimeMonths = fullTimeRoles.reduce(
    (sum, role) => sum + parseDurationMonths(role.duration, referenceDate),
    0
  );

  const { rawPages, estimatedPages } = estimateResumePages(formData);

  // Determine profile signal (ignore hardcoded DEMO_USER 'Mid Level' if form has clear experience signals)
  const profileCategoryId = user?.isDemo ? null : mapProfileToCategoryId(user);
  const demoFallbackCategoryId = user?.isDemo ? mapProfileToCategoryId(user) : null;

  let categoryId = null;
  let experienceAvailable = true;
  let source = 'resume_data';

  if (fullTimeRoles.length > 0 && fullTimeMonths > 0) {
    const years = fullTimeMonths / 12;
    if (years >= 10) {
      categoryId = 'senior';
    } else if (years >= 5) {
      categoryId = 'experienced';
    } else if (years >= 2) {
      categoryId = 'early_career';
    } else {
      categoryId = 'fresher';
    }
  } else if (fullTimeRoles.length > 0) {
    // Full-time roles entered without parseable dates
    if (profileCategoryId) {
      categoryId = profileCategoryId;
      source = 'profile';
    } else {
      const hasSeniorTitle = fullTimeRoles.some(r => SENIOR_TITLE_REGEX.test(r.jobTitle || ''));
      if (fullTimeRoles.length >= 5 || (fullTimeRoles.length >= 3 && hasSeniorTitle)) {
        categoryId = 'senior';
      } else if (fullTimeRoles.length >= 3) {
        categoryId = 'experienced';
      } else if (fullTimeRoles.length === 2) {
        categoryId = 'early_career';
      } else {
        categoryId = hasSeniorTitle ? 'early_career' : 'fresher';
      }
    }
  } else if (internships.length > 0 || projects.length > 0) {
    categoryId = profileCategoryId === 'student' && internships.length === 0 ? 'student' : 'fresher';
  } else if (education.length > 0) {
    categoryId = profileCategoryId === 'fresher' ? 'fresher' : 'student';
  } else if (profileCategoryId) {
    categoryId = profileCategoryId;
    source = 'profile';
  } else if (demoFallbackCategoryId && workExp.length === 0 && education.length === 0 && projects.length === 0) {
    categoryId = null;
    experienceAvailable = false;
    source = 'unavailable';
  } else {
    categoryId = null;
    experienceAvailable = false;
    source = 'unavailable';
  }

  const guideline =
    RESUME_LENGTH_GUIDELINES.find(g => g.id === categoryId) || null;

  // Recommended target pages
  let recommendedPages = 1;
  let reason = '';

  if (categoryId === 'student') {
    recommendedPages = 1;
    reason = 'As a college student, a concise 1-page resume highlighting education, skills, and projects is ideal.';
  } else if (categoryId === 'fresher') {
    recommendedPages = 1;
    reason = 'With 0–2 years of experience, a focused 1-page resume emphasizing projects, internships, and technical skills works best.';
  } else if (categoryId === 'early_career') {
    recommendedPages = rawPages > 1.05 ? 2 : 1;
    reason = 'With 2–5 years of experience, 1–2 pages are recommended depending on the depth of your relevant accomplishments.';
  } else if (categoryId === 'experienced') {
    recommendedPages = 2;
    reason = 'With 5–10 years of experience, a well-structured 2-page resume gives room for your key roles and measurable impact.';
  } else if (categoryId === 'senior') {
    recommendedPages = rawPages >= 2.15 ? 3 : 2;
    reason =
      rawPages >= 2.15
        ? 'Your 10+ years of extensive experience justify 2–3 pages when every section adds meaningful value.'
        : 'With 10+ years of experience, 2 pages are recommended—expanding to 3 pages only when justified by relevant leadership or technical depth.';
  } else {
    recommendedPages = 1;
    reason = 'Add your experience details below or choose your preferred resume length manually.';
  }

  const hasManualOverride = preferredLength && preferredLength !== 'auto';
  const targetPages = hasManualOverride ? Number(preferredLength) : recommendedPages;

  // Readability & fit assessment (never force-shrinking fonts/margins)
  let fitStatus = 'optimal';
  let fitMessage = '';

  if (rawPages > 0) {
    if (hasManualOverride && targetPages === 1 && rawPages > 1.05) {
      fitStatus = 'exceeds_one_page';
      fitMessage = `Your current content is estimated at ~${estimatedPages} pages. Fitting everything onto 1 page without reducing font sizes or margins would compromise readability. Consider trimming redundant bullet points or allowing a 2nd page.`;
    } else if (hasManualOverride && targetPages < estimatedPages && rawPages > targetPages + 0.05) {
      fitStatus = 'exceeds_target';
      fitMessage = `Your current content is estimated at ~${estimatedPages} pages, which exceeds your ${targetPages}-page preference. Prioritize your most relevant details or allow an additional page to preserve readability.`;
    } else if (categoryId === 'senior' && rawPages >= 2.15) {
      fitStatus = 'justified_multi_page';
      fitMessage = `Estimated at ~${estimatedPages} pages—justified by your extensive experience while keeping standard readable formatting.`;
    }
  }

  return {
    categoryId,
    guideline,
    experienceAvailable,
    source,
    recommendedPages,
    targetPages,
    hasManualOverride,
    estimatedPages,
    rawPages,
    fullTimeYears: Number((fullTimeMonths / 12).toFixed(1)),
    reason,
    fitStatus,
    fitMessage,
  };
}
