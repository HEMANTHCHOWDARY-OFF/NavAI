/**
 * Compact builders for NavAI Roadmap Library templates.
 * Output schema matches `roadmap_templates` and clones cleanly into `roadmap_items`.
 */

export const ROADMAP_CATEGORIES = [
  'Main Roadmaps',
  'Foundations',
  'Languages',
  'Development',
  'Data & AI',
  'Infrastructure',
  'Security',
  'Specialized',
  'Design & Quality',
  'SAP',
];

export const DIFFICULTIES = ['beginner', 'intermediate', 'advanced'];

/**
 * Build a subtopic item.
 * @param {string} title
 * @param {string} description
 * @param {'left'|'right'} branchSide
 * @param {string} branchLabel
 * @param {object} [opts]
 */
export function st(title, description = '', branchSide = 'left', branchLabel = 'CONCEPTS', opts = {}) {
  return {
    title,
    description: description || `Learn and apply ${title}.`,
    difficulty: opts.difficulty || 'beginner',
    estimatedHours: opts.hours ?? 1.5,
    badge: opts.badge || null,
    resources: opts.resources || [],
  };
}

/**
 * Build a topic with left & right subtopic branches.
 */
export function tp(title, description, opts = {}, leftLabel = 'CORE CONCEPTS', leftItems = [], rightLabel = 'PRACTICE & APPLICATION', rightItems = []) {
  const subtopics = [
    ...leftItems.map((item) => {
      if (typeof item === 'string') {
        return {
          title: item,
          description: `Study the fundamentals of ${item}.`,
          difficulty: opts.difficulty || 'beginner',
          estimatedHours: 1.5,
          badge: opts.leftBadge || opts.badge || null,
          branchSide: 'left',
          branchLabel: leftLabel,
          resources: [],
        };
      }
      return { ...item, badge: item.badge || opts.leftBadge || opts.badge || null, branchSide: 'left', branchLabel: leftLabel };
    }),
    ...rightItems.map((item) => {
      if (typeof item === 'string') {
        return {
          title: item,
          description: `Practice and apply ${item}.`,
          difficulty: opts.difficulty || 'intermediate',
          estimatedHours: 2,
          badge: opts.rightBadge || opts.badge || null,
          branchSide: 'right',
          branchLabel: rightLabel,
          resources: [],
        };
      }
      return { ...item, badge: item.badge || opts.rightBadge || opts.badge || null, branchSide: 'right', branchLabel: rightLabel };
    }),
  ];

  const computedHours = opts.hours ?? Math.max(2, Math.round(subtopics.reduce((acc, s) => acc + (Number(s.estimatedHours) || 1.5), 0)));

  return {
    title,
    description: description || `Master ${title} with structured concepts and hands-on practice.`,
    difficulty: opts.difficulty || 'beginner',
    estimatedHours: computedHours,
    badge: opts.badge || null,
    resources: opts.resources || [],
    subtopics,
  };
}

/**
 * Build a module containing topics.
 */
export function mod(title, description, topics = [], opts = {}) {
  const computedHours = opts.hours ?? topics.reduce((acc, t) => acc + (Number(t.estimatedHours) || 0), 0);
  return {
    title,
    description: description || `Module covering ${title}.`,
    difficulty: opts.difficulty || topics[0]?.difficulty || 'beginner',
    estimatedHours: computedHours,
    resources: opts.resources || [],
    topics,
  };
}

/**
 * Build a full template definition.
 */
export function tpl({ id, category, title, shortTitle, description, difficulty = 'beginner', tags = [], modules = [], version = 1 }) {
  const estimatedHours = modules.reduce((acc, m) => acc + (Number(m.estimatedHours) || 0), 0);
  return {
    id,
    slug: id,
    category,
    title,
    shortTitle: shortTitle || title,
    description,
    difficulty,
    estimatedHours,
    tags,
    version,
    modules,
  };
}
