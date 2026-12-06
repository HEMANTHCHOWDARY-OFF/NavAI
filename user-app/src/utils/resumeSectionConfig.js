import { getResumeLengthRecommendation } from './resumeLengthAdvisor.js';

/**
 * Built-in resume sections metadata.
 * `id` is the canonical key used across sectionConfig, preview, PDF, and DOCX.
 */
export const BUILTIN_SECTION_DEFS = {
  summary: {
    id: 'summary',
    defaultHeading: 'Professional Summary',
    isOptional: false,
    isCustom: false,
  },
  skills: {
    id: 'skills',
    defaultHeading: 'Technical Skills',
    isOptional: false,
    isCustom: false,
  },
  experience: {
    id: 'experience',
    defaultHeading: 'Experience',
    isOptional: false,
    isCustom: false,
  },
  projects: {
    id: 'projects',
    defaultHeading: 'Projects',
    isOptional: false,
    isCustom: false,
  },
  education: {
    id: 'education',
    defaultHeading: 'Education',
    isOptional: false,
    isCustom: false,
  },
  languages: {
    id: 'languages',
    defaultHeading: 'Spoken Languages',
    isOptional: true,
    isCustom: false,
  },
  certifications: {
    id: 'certifications',
    defaultHeading: 'Certifications',
    isOptional: true,
    isCustom: false,
  },
  achievements: {
    id: 'achievements',
    defaultHeading: 'Achievements',
    isOptional: true,
    isCustom: false,
  },
  volunteer: {
    id: 'volunteer',
    defaultHeading: 'Volunteer Experience',
    isOptional: true,
    isCustom: false,
  },
  references: {
    id: 'references',
    defaultHeading: 'References',
    isOptional: true,
    isCustom: false,
  },
};

/**
 * Intelligent default section orderings by inferred candidate profile.
 */
const ORDER_BY_PROFILE = {
  student: [
    'summary',
    'education',
    'skills',
    'projects',
    'experience',
    'certifications',
    'achievements',
    'volunteer',
    'languages',
    'references',
  ],
  fresher: [
    'summary',
    'skills',
    'projects',
    'experience',
    'education',
    'certifications',
    'achievements',
    'volunteer',
    'languages',
    'references',
  ],
  experienced: [
    'summary',
    'experience',
    'skills',
    'projects',
    'education',
    'certifications',
    'achievements',
    'volunteer',
    'languages',
    'references',
  ],
};

/**
 * Infers the intelligent default section ID order based on candidate profile & resume data.
 * No manual user intervention required.
 */
export function getIntelligentSectionOrder(formData = {}, user = null) {
  const rec = getResumeLengthRecommendation({ formData, user });
  const categoryId = rec?.categoryId || 'experienced';

  if (categoryId === 'student') {
    return {
      profileId: 'student',
      profileLabel: 'Student (Education & Projects First)',
      order: [...ORDER_BY_PROFILE.student],
    };
  }

  if (categoryId === 'fresher') {
    return {
      profileId: 'fresher',
      profileLabel: 'Fresher (Skills & Projects First)',
      order: [...ORDER_BY_PROFILE.fresher],
    };
  }

  return {
    profileId: 'experienced',
    profileLabel: 'Professional (Experience First)',
    order: [...ORDER_BY_PROFILE.experienced],
  };
}

/**
 * Resolves the effective section configuration list for rendering (Editor, Preview, PDF, DOCX).
 *
 * - If `formData.sectionConfig?.isCustomOrder` is false/unset, uses the intelligent default order
 *   while preserving any user-edited headings, visibility flags, and custom sections.
 * - If `formData.sectionConfig?.isCustomOrder` is true, preserves the user's exact section order
 *   and merges any newly added custom sections or missing built-in sections.
 */
export function resolveSectionConfig(formData = {}, user = null) {
  const savedConfig = formData?.sectionConfig || {};
  const savedSections = Array.isArray(savedConfig.sections) ? savedConfig.sections : [];
  const customSections = Array.isArray(formData?.customSections) ? formData.customSections : [];
  const isCustomOrder = Boolean(savedConfig.isCustomOrder);

  const savedMap = new Map();
  for (const sec of savedSections) {
    if (sec && sec.id) {
      savedMap.set(sec.id, sec);
    }
  }

  const customMap = new Map();
  for (const cs of customSections) {
    if (cs && cs.id) {
      customMap.set(cs.id, cs);
    }
  }

  const intelligent = getIntelligentSectionOrder(formData, user);

  const makeBuiltinEntry = (id) => {
    const def = BUILTIN_SECTION_DEFS[id];
    const saved = savedMap.get(id);
    return {
      id,
      heading: saved?.heading?.trim() ? saved.heading : def.defaultHeading,
      defaultHeading: def.defaultHeading,
      visible: saved?.visible !== undefined ? Boolean(saved.visible) : true,
      isOptional: def.isOptional,
      isCustom: false,
    };
  };

  const makeCustomEntry = (cs) => {
    const saved = savedMap.get(cs.id);
    return {
      id: cs.id,
      heading: saved?.heading?.trim()
        ? saved.heading
        : (cs.title?.trim() || 'Custom Section'),
      defaultHeading: cs.title?.trim() || 'Custom Section',
      visible: saved?.visible !== undefined ? Boolean(saved.visible) : true,
      isOptional: true,
      isCustom: true,
    };
  };

  let resolved = [];

  if (isCustomOrder && savedSections.length > 0) {
    const seen = new Set();
    for (const saved of savedSections) {
      if (!saved?.id || seen.has(saved.id)) continue;
      if (BUILTIN_SECTION_DEFS[saved.id]) {
        resolved.push(makeBuiltinEntry(saved.id));
        seen.add(saved.id);
      } else if (customMap.has(saved.id)) {
        resolved.push(makeCustomEntry(customMap.get(saved.id)));
        seen.add(saved.id);
      }
    }
    // Append any built-in sections missing from savedConfig
    for (const id of intelligent.order) {
      if (!seen.has(id)) {
        resolved.push(makeBuiltinEntry(id));
        seen.add(id);
      }
    }
    // Append any newly added custom sections not yet in savedConfig
    for (const cs of customSections) {
      if (cs?.id && !seen.has(cs.id)) {
        resolved.push(makeCustomEntry(cs));
        seen.add(cs.id);
      }
    }
  } else {
    resolved = intelligent.order.map(makeBuiltinEntry);
    for (const cs of customSections) {
      if (cs?.id) {
        resolved.push(makeCustomEntry(cs));
      }
    }
  }

  return {
    isCustomOrder,
    profileId: intelligent.profileId,
    profileLabel: intelligent.profileLabel,
    sections: resolved,
  };
}

/**
 * Checks whether a built-in or custom section currently has meaningful content to render.
 */
export function sectionHasData(sectionId, formData = {}) {
  if (!formData) return false;

  switch (sectionId) {
    case 'summary':
      return Boolean(formData.professionalSummary && formData.professionalSummary.trim());
    case 'skills':
      return Array.isArray(formData.skills) &&
        formData.skills.some(s => s.items?.some(i => i && i.trim()));
    case 'experience':
      return Array.isArray(formData.workExperience) &&
        formData.workExperience.some(e => e.jobTitle?.trim() || e.company?.trim());
    case 'projects':
      return Array.isArray(formData.projects) &&
        formData.projects.some(p => p.title?.trim());
    case 'education':
      return Array.isArray(formData.education) &&
        formData.education.some(e => e.degree?.trim() || e.institution?.trim());
    case 'languages':
      return Array.isArray(formData.languages) &&
        formData.languages.some(l => l.name?.trim() || l.language?.trim());
    case 'certifications':
      return Array.isArray(formData.certifications) &&
        formData.certifications.some(c => c.name?.trim());
    case 'achievements':
      return Array.isArray(formData.achievements) &&
        formData.achievements.some(a => a.title?.trim() || a.description?.trim());
    case 'volunteer':
      return Array.isArray(formData.volunteer) &&
        formData.volunteer.some(v => v.role?.trim());
    case 'references':
      return Array.isArray(formData.references) &&
        formData.references.some(r => r.name?.trim());
    default: {
      const custom = (formData.customSections || []).find(cs => cs.id === sectionId);
      if (!custom) return false;
      return Array.isArray(custom.items) && custom.items.some(
        item =>
          item?.title?.trim() ||
          item?.subtitle?.trim() ||
          item?.date?.trim() ||
          (Array.isArray(item?.bullets) && item.bullets.some(b => b && b.trim()))
      );
    }
  }
}

/**
 * Creates a blank custom section object with a unique ID.
 */
export function createCustomSection(title = 'Custom Section') {
  const id = `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  return {
    id,
    title: title.trim() || 'Custom Section',
    items: [
      {
        title: '',
        subtitle: '',
        date: '',
        bullets: [''],
      },
    ],
  };
}
