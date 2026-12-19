import { z } from 'zod';

export const NODE_TYPES = ['topic', 'subtopic', 'group', 'label'];
export const NODE_SIDES = ['left', 'right', 'center'];
export const NODE_BADGES = ['recommended', 'alternative', 'learn_anytime'];
export const NODE_LEVELS = ['beginner', 'intermediate', 'advanced'];
export const PROGRESS_STATUSES = ['not_started', 'learning', 'done', 'skipped'];
export const GROUP_KINDS = ['topics', 'practice'];
export const BUILDER_MODES = ['auto', 'canvas'];
export const CANVAS_EDGE_KINDS = ['solid', 'dashed', 'dotted'];
export const CANVAS_EDGE_PATH_TYPES = ['straight', 'zigzag', 'smoothstep', 'bezier'];

export const CanvasEdgeSchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  target: z.string().min(1),
  sourceHandle: z.string().nullable().optional(),
  targetHandle: z.string().nullable().optional(),
  kind: z.enum(CANVAS_EDGE_KINDS).default('solid'),
  pathType: z.enum(CANVAS_EDGE_PATH_TYPES).default('bezier'),
});

export const RoadmapResourceSchema = z.object({
  title: z.string().min(1).max(160),
  url: z.string().url(),
});

export const RoadmapRelatedSchema = z.object({
  id: z.string().optional(),
  slug: z.string().optional(),
  title: z.string().min(1).max(120),
  category: z.string().optional(),
});

export const RoadmapFaqSchema = z.object({
  question: z.string().min(1).max(300),
  answer: z.string().min(1).max(2000),
});

export const RoadmapNodeSchema = z.object({
  id: z.string().min(1),
  type: z.enum(NODE_TYPES),
  title: z.string().min(1).max(160),
  parentId: z.string().nullable().default(null),
  order: z.number().int().min(0).default(0),
  side: z.enum(NODE_SIDES).default('center'),
  badge: z.enum(NODE_BADGES).nullable().default(null),
  level: z.enum(NODE_LEVELS).default('beginner'),
  estimatedHours: z.number().min(0).max(500).default(0),
  description: z.string().max(2000).default(''),
  resources: z.array(RoadmapResourceSchema).default([]),
  notes: z.string().max(10000).default(''),
  status: z.enum(PROGRESS_STATUSES).default('not_started'),
  // Optional metadata preserved for backwards compatibility
  branchLabel: z.string().nullable().optional(),
  sourceTemplateId: z.string().nullable().optional(),
  posX: z.number().nullable().optional(),
  posY: z.number().nullable().optional(),
  groupKind: z.enum(GROUP_KINDS).nullable().optional(),
});

export const RoadmapGraphSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(200),
  description: z.string().max(2000).default(''),
  version: z.number().int().min(1).default(2),
  level: z.enum(NODE_LEVELS).default('beginner'),
  related: z.array(RoadmapRelatedSchema).default([]),
  faq: z.array(RoadmapFaqSchema).default([]),
  nodes: z.array(RoadmapNodeSchema).default([]),
});

export const ProgressStatusSchema = z.enum(PROGRESS_STATUSES);

/**
 * Validate and normalize a graph node; returns parsed node or null if invalid.
 */
export function parseGraphNode(raw) {
  const res = RoadmapNodeSchema.safeParse(raw);
  return res.success ? res.data : null;
}

/**
 * Validate a full roadmap graph object.
 */
export function validateRoadmapGraph(raw) {
  return RoadmapGraphSchema.safeParse(raw);
}
