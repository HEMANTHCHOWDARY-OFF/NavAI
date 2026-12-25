/**
 * Helpers for composing NavAI's 10 Main Technology Roadmaps.
 * Deep-clones canonical topics & subtopics from existing library templates so
 * source templates remain completely immutable and zero content is lost.
 */

import { st, tp } from '../helpers.js';

export const PRACTICE_BRANCH_LABELS = new Set([
  'PRACTICE',
  'PRACTICE & APPLICATION',
  'PRACTICE PROBLEMS',
  'EASY & MEDIUM PROBLEMS',
  'HARD & CHALLENGE PROBLEMS',
  'EASY PROBLEMS',
  'MEDIUM PROBLEMS',
  'HARD PROBLEMS',
  'DEBUGGING CHALLENGES',
  'DESIGN CHALLENGES',
  'CAPSTONE PROJECTS',
  'CAPSTONE MILESTONES',
  'INTERVIEW DRILLS',
]);

export function isPracticeBranchLabel(label) {
  if (!label) return false;
  const upper = String(label).trim().toUpperCase();
  if (PRACTICE_BRANCH_LABELS.has(upper)) return true;
  return (
    upper.includes('PRACTICE') ||
    upper.includes('PROBLEM') ||
    upper.includes('CAPSTONE') ||
    upper.includes('CHALLENGE') ||
    upper.includes('DRILL')
  );
}

/**
 * Safely deep-clone a resource array.
 */
function cloneResources(resources) {
  return Array.isArray(resources) ? resources.map((r) => ({ ...r })) : [];
}

const VALID_BADGES = new Set(['recommended', 'alternative', 'learn_anytime']);

function normalizeBadgeValue(badge, fallback = null) {
  if (badge && VALID_BADGES.has(badge)) return badge;
  if (badge === 'optional') return 'learn_anytime';
  return fallback && VALID_BADGES.has(fallback) ? fallback : null;
}

/**
 * Safely deep-clone a topic (including all subtopics & resources).
 */
export function cloneTopic(topic, overrides = {}) {
  const clonedSubtopics = (topic.subtopics || []).map((s) => ({
    ...s,
    badge: normalizeBadgeValue(s.badge, null),
    resources: cloneResources(s.resources),
  }));
  const hours =
    overrides.estimatedHours ??
    topic.estimatedHours ??
    Math.max(2, Math.round(clonedSubtopics.reduce((a, s) => a + (Number(s.estimatedHours) || 1), 0) * 10) / 10);

  return {
    ...topic,
    ...overrides,
    badge: normalizeBadgeValue(overrides.badge ?? topic.badge, null),
    estimatedHours: hours,
    resources: cloneResources(overrides.resources ?? topic.resources),
    subtopics: clonedSubtopics,
  };
}

/**
 * Flatten all topics from a template (across all its tiers/modules).
 * Optional `filterFn(topic, index, moduleTitle)` selects a subset without losing order.
 */
export function extractTemplateTopics(template, filterFn = null, prefixTag = null) {
  if (!template) return [];
  const all = [];
  let seq = 0;
  for (const modObj of template.modules || []) {
    const tierBadge = /^tier\s*1/i.test(modObj.title)
      ? 'recommended'
      : /^tier\s*2/i.test(modObj.title)
      ? 'alternative'
      : 'learn_anytime';
    for (const rawTopic of modObj.topics || []) {
      seq += 1;
      if (filterFn && !filterFn(rawTopic, seq, modObj.title)) continue;
      // Clean leading numeric prefix if re-indexing across merged sources
      const cleanTitle = String(rawTopic.title || '').replace(/^\d+\.\s*/, '').trim();
      const titled = prefixTag ? `${prefixTag}: ${cleanTitle}` : cleanTitle;
      all.push(
        cloneTopic(rawTopic, {
          title: titled,
          badge: rawTopic.badge || tierBadge,
        })
      );
    }
  }
  return all;
}

/**
 * Build a practice-problem subtopic entry with structured description.
 */
export function prob(title, prompt, opts = {}) {
  const difficulty = opts.difficulty || 'intermediate';
  const diffLabel =
    difficulty === 'beginner'
      ? 'Easy'
      : difficulty === 'advanced'
      ? 'Hard'
      : 'Medium';
  const parts = [`[${diffLabel}] ${prompt}`];
  if (opts.constraints) parts.push(`Constraints: ${opts.constraints}`);
  if (opts.hint) parts.push(`Hint: ${opts.hint}`);
  if (opts.target) parts.push(`Target: ${opts.target}`);
  if (opts.deliverable) parts.push(`Deliverable: ${opts.deliverable}`);

  return st(
    title,
    parts.join('\n'),
    opts.side || 'left',
    opts.branchLabel || 'EASY & MEDIUM PROBLEMS',
    {
      difficulty,
      hours: opts.hours ?? (difficulty === 'beginner' ? 0.5 : difficulty === 'advanced' ? 1.5 : 1),
      badge: opts.badge ?? (difficulty === 'beginner' ? 'recommended' : difficulty === 'advanced' ? 'learn_anytime' : 'alternative'),
      resources: opts.resources || [],
    }
  );
}

/**
 * Build a practice-problem topic block placed at the end of a stage or in the Capstone stage.
 */
export function probTopic(
  title,
  description,
  coreProblems = [],
  hardProblems = [],
  opts = {}
) {
  const leftLabel = opts.leftLabel || 'EASY & MEDIUM PROBLEMS';
  const rightLabel = opts.rightLabel || 'HARD & CHALLENGE PROBLEMS';
  const left = coreProblems.map((p) => ({ ...p, branchSide: 'left', branchLabel: leftLabel }));
  const right = hardProblems.map((p) => ({ ...p, branchSide: 'right', branchLabel: rightLabel }));

  const totalHours =
    opts.hours ??
    Math.max(
      2,
      Math.round(
        [...left, ...right].reduce((sum, item) => sum + (Number(item.estimatedHours) || 1), 0) * 10
      ) / 10
    );

  return tp(
    title,
    description,
    {
      difficulty: opts.difficulty || 'intermediate',
      hours: totalHours,
      badge: opts.badge || 'recommended',
      resources: opts.resources || [],
    },
    leftLabel,
    left,
    rightLabel,
    right
  );
}

/**
 * Count topics, subtopics, practice items, and hours across a topic list.
 */
export function countTopicMetrics(topics = []) {
  let topicCount = 0;
  let subtopicCount = 0;
  let practiceCount = 0;
  let hours = 0;

  for (const t of topics) {
    topicCount += 1;
    hours += Number(t.estimatedHours) || 0;
    for (const s of t.subtopics || []) {
      subtopicCount += 1;
      if (isPracticeBranchLabel(s.branchLabel || s.branch_label)) {
        practiceCount += 1;
      }
    }
  }

  return {
    topicCount,
    subtopicCount,
    practiceCount,
    estimatedHours: Math.round(hours * 10) / 10,
  };
}

/**
 * Build a numbered Stage module (e.g. `Stage 1 · Programming Basics`) with clean sequential topic numbering.
 */
export function stageMod(stageCode, stageTitle, description, topics = [], opts = {}) {
  const numberedTopics = topics.map((topic, idx) => {
    const clean = String(topic.title || '').replace(/^\d+\.\s*/, '').trim();
    return {
      ...topic,
      title: `${idx + 1}. ${clean}`,
    };
  });

  const metrics = countTopicMetrics(numberedTopics);
  const fullTitle = `Stage ${stageCode} · ${stageTitle}`;

  return {
    title: fullTitle,
    stageCode: String(stageCode),
    stageTitle,
    sourceIds: opts.sourceIds || [],
    description: description || `Complete ${stageTitle} stage with full subtopics and hands-on practice problems.`,
    difficulty: opts.difficulty || numberedTopics[0]?.difficulty || 'beginner',
    estimatedHours: metrics.estimatedHours,
    topicCount: metrics.topicCount,
    subtopicCount: metrics.subtopicCount,
    practiceCount: metrics.practiceCount,
    resources: opts.resources || [],
    topics: numberedTopics,
  };
}

/**
 * Build a full Main Technology Roadmap template.
 */
export function mainTpl({
  id,
  title,
  shortTitle,
  description,
  difficulty = 'intermediate',
  priority = null,
  careerRoles = [],
  tags = [],
  stages = [],
  related = [],
  faq = [],
  version = 1,
}) {
  let totalTopics = 0;
  let totalSubtopics = 0;
  let totalPractice = 0;
  let totalHours = 0;

  const stagesMeta = stages.map((stMod) => {
    totalTopics += stMod.topicCount || 0;
    totalSubtopics += stMod.subtopicCount || 0;
    totalPractice += stMod.practiceCount || 0;
    totalHours += Number(stMod.estimatedHours) || 0;
    return {
      stageCode: stMod.stageCode,
      title: stMod.title,
      shortTitle: stMod.stageTitle,
      sourceIds: stMod.sourceIds || [],
      topicCount: stMod.topicCount || 0,
      subtopicCount: stMod.subtopicCount || 0,
      practiceCount: stMod.practiceCount || 0,
      estimatedHours: stMod.estimatedHours || 0,
    };
  });

  return {
    id,
    slug: id,
    category: 'Main Roadmaps',
    isMainRoadmap: true,
    priority,
    careerRoles,
    title,
    shortTitle: shortTitle || title,
    description,
    difficulty,
    estimatedHours: Math.round(totalHours * 10) / 10,
    totalTopics,
    totalSubtopics,
    practiceCount: totalPractice,
    stagesMeta,
    tags: [...new Set([...tags, ...careerRoles.map((r) => r.toLowerCase())])],
    related,
    faq,
    version,
    modules: stages,
  };
}

/**
 * Build a quick index map from any array of templates.
 */
export function buildTemplateMap(templates = []) {
  const map = new Map();
  for (const t of templates) {
    if (t?.id) map.set(t.id, t);
  }
  return map;
}
