/**
 * NavAI Roadmap Persistence Service
 * Source of truth: Firebase Cloud Firestore (`roadmap_templates`, `user_roadmaps`, `roadmap_items`, `roadmap_migrations`).
 * localStorage is used strictly as a temporary draft/cache and fallback when Firestore is unavailable or rules deny access.
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../utils/firebaseClient.js';
import {
  ROADMAP_LIBRARY_TEMPLATES,
  getTemplateById,
} from '../data/roadmapLibrary/index.js';
import {
  NODE_BADGES,
  NODE_SIDES,
  NODE_TYPES,
  RoadmapNodeSchema,
} from '../schemas/roadmapGraphSchema.js';

const COLLECTIONS = {
  templates: 'roadmap_templates',
  roadmaps: 'user_roadmaps',
  items: 'roadmap_items',
  migrations: 'roadmap_migrations',
};

const DRAFT_PREFIX = 'navai_roadmap_draft_';
const LOCAL_STORE_PREFIX = 'navai_roadmap_local_store_';
const LEGACY_STORAGE_KEY = (userId) => `navai_roadmap_state_${userId || 'guest'}`;

// Flag flipped to true automatically if Firestore is unreachable or permission-denied
let usingLocalFallback = false;
let localFallbackReason = null; // 'permission' | 'offline' | null

export function isUsingLocalFallback() {
  return usingLocalFallback;
}

export function getLocalFallbackReason() {
  return localFallbackReason;
}

function markLocalFallback(error) {
  usingLocalFallback = true;
  const code = String(error?.code || '').toLowerCase();
  const msg = String(error?.message || error || '').toLowerCase();
  if (
    code === 'permission-denied' ||
    msg.includes('permission') ||
    msg.includes('missing or insufficient')
  ) {
    localFallbackReason = 'permission';
  } else {
    localFallbackReason = 'offline';
  }
}

/**
 * Attempt to reconnect to Firestore and sync any locally-stored roadmaps to the cloud.
 * Returns { synced: boolean, reason?: string }.
 */
export async function tryReconnectCloudSync(userId) {
  if (!userId) return { synced: false, reason: 'no-user' };
  try {
    const rmQuery = query(
      collection(db, COLLECTIONS.roadmaps),
      where('user_id', '==', userId)
    );
    const rmSnap = await getDocs(rmQuery);
    const remoteIds = new Set(rmSnap.docs.map((d) => d.id));

    // Push any local-only roadmaps and their items up to Firestore
    const localStore = readLocalStore(userId);
    const localOnlyRoadmaps = localStore.roadmaps.filter((r) => !remoteIds.has(r.id));
    if (localOnlyRoadmaps.length > 0) {
      const localIds = new Set(localOnlyRoadmaps.map((r) => r.id));
      const localItems = localStore.items.filter((i) => localIds.has(i.roadmap_id));
      const ops = [
        ...localOnlyRoadmaps.map((r) => ({
          type: 'set',
          ref: doc(db, COLLECTIONS.roadmaps, r.id),
          data: r,
        })),
        ...localItems.map((it) => ({
          type: 'set',
          ref: doc(db, COLLECTIONS.items, it.id),
          data: it,
        })),
      ];
      await commitBatchedWrites(ops);
    }

    usingLocalFallback = false;
    localFallbackReason = null;
    return { synced: true };
  } catch (error) {
    markLocalFallback(error);
    return { synced: false, reason: localFallbackReason || 'offline', error };
  }
}

export function isMissingSchemaError(error) {
  if (!error) return false;
  const code = String(error.code || '').toLowerCase();
  const msg = String(error.message || error || '').toLowerCase();
  return (
    code === 'permission-denied' ||
    code === 'unavailable' ||
    code === 'unimplemented' ||
    code === 'failed-precondition' ||
    code === 'not-found' ||
    msg.includes('permission') ||
    msg.includes('missing or insufficient') ||
    msg.includes('cloud firestore api') ||
    msg.includes('database (default) does not exist') ||
    msg.includes('offline')
  );
}

/**
 * Recursively strip `undefined` values because Firestore rejects them.
 */
function sanitizeForFirestore(value) {
  if (value === undefined) return null;
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(sanitizeForFirestore);
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (v !== undefined) {
      out[k] = sanitizeForFirestore(v);
    }
  }
  return out;
}

/**
 * Commit Firestore write operations in safe chunks of 450 (Firestore limit is 500 per batch).
 */
async function commitBatchedWrites(ops = []) {
  const CHUNK_SIZE = 450;
  for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
    const batch = writeBatch(db);
    const chunk = ops.slice(i, i + CHUNK_SIZE);
    for (const op of chunk) {
      if (op.type === 'set') {
        batch.set(op.ref, sanitizeForFirestore(op.data), op.options || {});
      } else if (op.type === 'update') {
        batch.update(op.ref, sanitizeForFirestore(op.data));
      } else if (op.type === 'delete') {
        batch.delete(op.ref);
      }
    }
    await batch.commit();
  }
}

function readLocalStore(userId) {
  try {
    const raw = localStorage.getItem(`${LOCAL_STORE_PREFIX}${userId}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        roadmaps: Array.isArray(parsed.roadmaps) ? parsed.roadmaps : [],
        items: Array.isArray(parsed.items) ? parsed.items : [],
      };
    }
  } catch {
    // ignore
  }
  return { roadmaps: [], items: [] };
}

function writeLocalStore(userId, store) {
  try {
    localStorage.setItem(`${LOCAL_STORE_PREFIX}${userId}`, JSON.stringify(store));
  } catch {
    // ignore quota errors
  }
}

export const STATUS_OPTIONS = ['not_started', 'learning', 'done', 'skipped'];
export const STATUS_LABELS = {
  not_started: 'Not started',
  learning: 'Learning',
  done: 'Done',
  skipped: 'Skipped',
};

const uuid = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

// Keep a lightweight per-user draft cache in localStorage (temporary recovery only)
export function saveDraftCache(userId, roadmapId, payload) {
  if (!userId || !roadmapId) return;
  try {
    localStorage.setItem(
      `${DRAFT_PREFIX}${userId}_${roadmapId}`,
      JSON.stringify({ savedAt: Date.now(), payload })
    );
  } catch {
    // ignore quota errors
  }
}

export function loadDraftCache(userId, roadmapId) {
  if (!userId || !roadmapId) return null;
  try {
    const raw = localStorage.getItem(`${DRAFT_PREFIX}${userId}_${roadmapId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearDraftCache(userId, roadmapId) {
  if (!userId || !roadmapId) return;
  try {
    localStorage.removeItem(`${DRAFT_PREFIX}${userId}_${roadmapId}`);
  } catch {
    // ignore
  }
}

/**
 * Convert flat `roadmap_items` rows into a sorted tree: modules > topics > subtopics.
 */
export function buildRoadmapTree(items = []) {
  const sorted = [...items].sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0));
  const byId = new Map();
  for (const row of sorted) {
    byId.set(row.id, {
      ...row,
      resources: Array.isArray(row.resources) ? row.resources : [],
      children: [],
    });
  }

  const modules = [];
  for (const node of byId.values()) {
    if (node.item_type === 'module' || !node.parent_id) {
      modules.push(node);
    } else {
      const parent = byId.get(node.parent_id);
      if (parent) {
        parent.children.push(node);
      }
    }
  }

  for (const mod of modules) {
    mod.children.sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0));
    for (const tp of mod.children) {
      tp.children.sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0));
    }
  }

  return modules;
}

/**
 * Compute live stats directly from a roadmap tree or flat item list.
 */
export function computeTreeStats(itemsOrTree = [], isFlat = true) {
  const flat = isFlat
    ? itemsOrTree
    : itemsOrTree.flatMap((m) => [
        m,
        ...(m.children || []).flatMap((t) => [t, ...(t.children || [])]),
      ]);

  let totalModules = 0;
  let totalTopics = 0;
  let doneTopics = 0;
  let learningTopics = 0;
  let skippedTopics = 0;
  let totalSubtopics = 0;
  let doneSubtopics = 0;
  let totalHours = 0;

  for (const item of flat) {
    if (item.item_type === 'module') {
      totalModules += 1;
    } else if (item.item_type === 'topic') {
      totalTopics += 1;
      totalHours += Number(item.estimated_hours) || 0;
      if (item.status === 'done') doneTopics += 1;
      else if (item.status === 'learning') learningTopics += 1;
      else if (item.status === 'skipped') skippedTopics += 1;
    } else if (item.item_type === 'subtopic') {
      totalSubtopics += 1;
      if (item.status === 'done') doneSubtopics += 1;
    }
  }

  const effectiveTopics = Math.max(1, totalTopics - skippedTopics);
  const masteryPercent = totalTopics > 0
    ? Math.min(100, Math.round((doneTopics / effectiveTopics) * 100))
    : 0;

  return {
    totalModules,
    totalTopics,
    doneTopics,
    learningTopics,
    skippedTopics,
    totalSubtopics,
    doneSubtopics,
    totalHours: Math.round(totalHours * 10) / 10,
    masteryPercent,
  };
}

/**
 * Flatten a template's modules/topics/subtopics into `roadmap_items` insert rows.
 */
export function flattenTemplateModules(modules = [], { roadmapId, userId, sourceTemplateId = null, startOrder = 0 }) {
  const rows = [];
  modules.forEach((m, mi) => {
    const moduleId = uuid();
    const modHours = Number(m.estimatedHours ?? m.estimated_hours) || 0;
    rows.push({
      id: moduleId,
      roadmap_id: roadmapId,
      user_id: userId,
      parent_id: null,
      item_type: 'module',
      title: String(m.title || `Module ${mi + 1}`),
      description: String(m.description || ''),
      difficulty: normalizeDifficulty(m.difficulty),
      estimated_hours: modHours,
      resources: Array.isArray(m.resources) ? m.resources : [],
      notes: '',
      status: 'not_started',
      order_index: startOrder + mi,
      branch_side: null,
      branch_label: null,
      source_template_id: sourceTemplateId,
    });

    (m.topics || []).forEach((t, ti) => {
      const topicId = uuid();
      const topicHours = Number(t.estimatedHours ?? t.estimated_hours) || 0;
      rows.push({
        id: topicId,
        roadmap_id: roadmapId,
        user_id: userId,
        parent_id: moduleId,
        item_type: 'topic',
        title: String(t.title || `Topic ${ti + 1}`),
        description: String(t.description || ''),
        difficulty: normalizeDifficulty(t.difficulty),
        estimated_hours: topicHours,
        resources: Array.isArray(t.resources) ? t.resources : [],
        notes: '',
        status: 'not_started',
        order_index: ti,
        branch_side: null,
        branch_label: null,
        badge: normalizeBadge(t.badge),
        source_template_id: sourceTemplateId,
      });

      (t.subtopics || []).forEach((s, si) => {
        rows.push({
          id: uuid(),
          roadmap_id: roadmapId,
          user_id: userId,
          parent_id: topicId,
          item_type: 'subtopic',
          title: String(s.title || `Subtopic ${si + 1}`),
          description: String(s.description || ''),
          difficulty: normalizeDifficulty(s.difficulty),
          estimated_hours: Number(s.estimatedHours ?? s.estimated_hours) || 1,
          resources: Array.isArray(s.resources) ? s.resources : [],
          notes: '',
          status: 'not_started',
          order_index: si,
          branch_side: s.branchSide || s.branch_side || (si % 2 === 0 ? 'left' : 'right'),
          branch_label: s.branchLabel || s.branch_label || (si % 2 === 0 ? 'CORE CONCEPTS' : 'PRACTICE'),
          badge: normalizeBadge(s.badge),
          source_template_id: sourceTemplateId,
        });
      });
    });
  });
  return rows;
}

function normalizeDifficulty(val) {
  const s = String(val || 'beginner').toLowerCase();
  if (s === 'intermediate' || s === 'advanced') return s;
  return 'beginner';
}

function normalizeStatus(val) {
  const s = String(val || 'not_started').toLowerCase();
  if (s === 'todo') return 'not_started';
  if (STATUS_OPTIONS.includes(s)) return s;
  return 'not_started';
}

function normalizeBadge(val) {
  if (!val) return null;
  const s = String(val).toLowerCase().trim();
  return NODE_BADGES.includes(s) ? s : null;
}

function normalizeSide(val) {
  if (!val) return null;
  const s = String(val).toLowerCase().trim();
  return NODE_SIDES.includes(s) ? s : null;
}

/**
 * Deterministically convert legacy `module > topic > subtopic` rows (or existing graph rows)
 * into a validated graph node list (`topic | subtopic | group | label`) WITHOUT losing any
 * node IDs, progress statuses, notes, or resources.
 */
export function migrateLegacyItemsToGraph(items = []) {
  if (!Array.isArray(items) || items.length === 0) return [];

  const sorted = [...items].sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0));
  const modules = sorted.filter((i) => i.item_type === 'module');
  const hasExplicitGraphNodes = sorted.some((i) => i.item_type === 'group' || i.item_type === 'label');

  // Already graph-native (no module wrappers, or has explicit group/label nodes)
  if (modules.length === 0 || hasExplicitGraphNodes) {
    return sorted
      .filter((i) => NODE_TYPES.includes(i.item_type))
      .map((i, idx) => {
        const candidate = {
          id: i.id,
          type: i.item_type,
          title: String(i.title || 'Untitled'),
          parentId: i.parent_id || null,
          order: Number.isFinite(i.order_index) ? i.order_index : idx,
          side: normalizeSide(i.branch_side) || (i.item_type === 'topic' || i.item_type === 'label' ? 'center' : 'left'),
          badge: normalizeBadge(i.badge),
          level: normalizeDifficulty(i.difficulty),
          estimatedHours: Math.max(0, Number(i.estimated_hours) || 0),
          description: String(i.description || ''),
          resources: Array.isArray(i.resources) ? i.resources.filter((r) => r?.url) : [],
          notes: String(i.notes || ''),
          status: normalizeStatus(i.status),
          branchLabel: i.branch_label || null,
          sourceTemplateId: i.source_template_id || null,
          posX: i.pos_x !== null && i.pos_x !== undefined ? Number(i.pos_x) : null,
          posY: i.pos_y !== null && i.pos_y !== undefined ? Number(i.pos_y) : null,
          groupKind: i.group_kind || null,
        };
        const parsed = RoadmapNodeSchema.safeParse(candidate);
        return parsed.success ? parsed.data : candidate;
      });
  }

  // Legacy 3-tier hierarchy: module -> topic -> subtopic
  const graphNodes = [];
  const topicsByMod = new Map();
  const subtopicsByTopic = new Map();

  for (const row of sorted) {
    if (row.item_type === 'topic') {
      const key = row.parent_id || '__root__';
      if (!topicsByMod.has(key)) topicsByMod.set(key, []);
      topicsByMod.get(key).push(row);
    } else if (row.item_type === 'subtopic') {
      const key = row.parent_id || '__root__';
      if (!subtopicsByTopic.has(key)) subtopicsByTopic.set(key, []);
      subtopicsByTopic.get(key).push(row);
    }
  }

  let globalTopicOrder = 0;

  for (const modRow of modules) {
    // Emit module title as a subtle section `label` node so module context is preserved
    graphNodes.push({
      id: modRow.id,
      type: 'label',
      title: String(modRow.title || 'Section'),
      parentId: null,
      order: globalTopicOrder++,
      side: 'center',
      badge: null,
      level: normalizeDifficulty(modRow.difficulty),
      estimatedHours: 0,
      description: String(modRow.description || ''),
      resources: Array.isArray(modRow.resources) ? modRow.resources : [],
      notes: String(modRow.notes || ''),
      status: normalizeStatus(modRow.status),
      branchLabel: null,
      sourceTemplateId: modRow.source_template_id || null,
    });

    const modTopics = topicsByMod.get(modRow.id) || [];
    for (const tp of modTopics) {
      graphNodes.push({
        id: tp.id,
        type: 'topic',
        title: String(tp.title || 'Topic'),
        parentId: null,
        order: globalTopicOrder++,
        side: 'center',
        badge: normalizeBadge(tp.badge) || 'recommended',
        level: normalizeDifficulty(tp.difficulty),
        estimatedHours: Math.max(0, Number(tp.estimated_hours) || 0),
        description: String(tp.description || ''),
        resources: Array.isArray(tp.resources) ? tp.resources.filter((r) => r?.url) : [],
        notes: String(tp.notes || ''),
        status: normalizeStatus(tp.status),
        branchLabel: null,
        sourceTemplateId: tp.source_template_id || null,
      });

      const subs = subtopicsByTopic.get(tp.id) || [];
      // Group subtopics by (side, branch_label) into `group` boxes when >=2 share a label
      const groups = new Map();
      for (const s of subs) {
        const side = normalizeSide(s.branch_side) === 'right' ? 'right' : 'left';
        const label = String(s.branch_label || (side === 'left' ? 'CORE CONCEPTS' : 'PRACTICE')).trim();
        const key = `${side}::${label.toLowerCase()}`;
        if (!groups.has(key)) groups.set(key, { side, label, items: [] });
        groups.get(key).items.push(s);
      }

      let childOrder = 0;
      for (const grp of groups.values()) {
        if (grp.items.length >= 2) {
          const groupId = `grp-${tp.id}-${grp.side}-${grp.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
          graphNodes.push({
            id: groupId,
            type: 'group',
            title: grp.label,
            parentId: tp.id,
            order: childOrder++,
            side: grp.side,
            badge: null,
            level: 'beginner',
            estimatedHours: 0,
            description: '',
            resources: [],
            notes: '',
            status: 'not_started',
            branchLabel: grp.label,
            sourceTemplateId: tp.source_template_id || null,
          });
          grp.items.forEach((s, si) => {
            graphNodes.push({
              id: s.id,
              type: 'subtopic',
              title: String(s.title || 'Subtopic'),
              parentId: groupId,
              order: si,
              side: grp.side,
              badge: normalizeBadge(s.badge) || (grp.side === 'left' ? 'recommended' : 'learn_anytime'),
              level: normalizeDifficulty(s.difficulty),
              estimatedHours: Math.max(0, Number(s.estimated_hours) || 0),
              description: String(s.description || ''),
              resources: Array.isArray(s.resources) ? s.resources.filter((r) => r?.url) : [],
              notes: String(s.notes || ''),
              status: normalizeStatus(s.status),
              branchLabel: grp.label,
              sourceTemplateId: s.source_template_id || null,
            });
          });
        } else {
          for (const s of grp.items) {
            graphNodes.push({
              id: s.id,
              type: 'subtopic',
              title: String(s.title || 'Subtopic'),
              parentId: tp.id,
              order: childOrder++,
              side: grp.side,
              badge: normalizeBadge(s.badge) || 'recommended',
              level: normalizeDifficulty(s.difficulty),
              estimatedHours: Math.max(0, Number(s.estimated_hours) || 0),
              description: String(s.description || ''),
              resources: Array.isArray(s.resources) ? s.resources.filter((r) => r?.url) : [],
              notes: String(s.notes || ''),
              status: normalizeStatus(s.status),
              branchLabel: grp.label,
              sourceTemplateId: s.source_template_id || null,
            });
          }
        }
      }
    }
  }

  return graphNodes;
}

/**
 * Compute live mastery & counts directly from graph nodes.
 * Excludes `skipped` nodes from the mastery denominator as required.
 */
export function computeGraphStats(nodes = []) {
  let totalTopics = 0;
  let doneTopics = 0;
  let totalSubtopics = 0;
  let doneSubtopics = 0;
  let learningCount = 0;
  let skippedCount = 0;
  let totalHours = 0;

  for (const n of nodes) {
    const type = n.type || n.item_type;
    if (type !== 'topic' && type !== 'subtopic') continue;
    const status = normalizeStatus(n.status);
    totalHours += Number(n.estimatedHours ?? n.estimated_hours) || 0;

    if (type === 'topic') {
      totalTopics += 1;
      if (status === 'done') doneTopics += 1;
    } else {
      totalSubtopics += 1;
      if (status === 'done') doneSubtopics += 1;
    }
    if (status === 'learning') learningCount += 1;
    if (status === 'skipped') skippedCount += 1;
  }

  const trackableTotal = totalTopics + totalSubtopics;
  const doneTotal = doneTopics + doneSubtopics;
  const effectiveTotal = Math.max(1, trackableTotal - skippedCount);
  const masteryPercent = trackableTotal > 0 ? Math.min(100, Math.round((doneTotal / effectiveTotal) * 100)) : 0;

  return {
    totalTopics,
    doneTopics,
    totalSubtopics,
    doneSubtopics,
    trackableTotal,
    doneTotal,
    learningCount,
    skippedCount,
    totalHours: Math.round(totalHours * 10) / 10,
    masteryPercent,
  };
}

/**
 * Return a concise, user-friendly message for storage errors.
 */
function formatDbError(error, fallback = 'Unable to complete this request. Please try again.') {
  if (!error) return fallback;
  if (isMissingSchemaError(error)) {
    return 'Cloud sync is temporarily unavailable. Your changes are saved on this device—please try again shortly.';
  }
  return error.message || String(error);
}

/**
 * Fetch all items for a roadmap owned by `userId` from Firestore (sorted in JS to avoid composite indexes).
 */
async function fetchRoadmapItemsFromFirestore(userId, roadmapId) {
  const q = query(
    collection(db, COLLECTIONS.items),
    where('roadmap_id', '==', roadmapId),
    where('user_id', '==', userId)
  );
  const snap = await getDocs(q);
  const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  return list.sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0));
}

/**
 * Fetch templates from Firestore (when seeded) and merge with bundled canonical data files.
 */
export async function fetchTemplates() {
  try {
    const snap = await getDocs(collection(db, COLLECTIONS.templates));
    if (!snap.empty) {
      const remoteTemplates = snap.docs
        .map((d) => {
          const row = d.data();
          return {
            id: row.id || d.id,
            slug: row.slug || d.id,
            category: row.category || 'General',
            title: row.title || 'Untitled Template',
            shortTitle: row.short_title || row.shortTitle || row.title || 'Untitled',
            description: row.description || '',
            difficulty: row.difficulty || 'beginner',
            estimatedHours: Number(row.estimated_hours ?? row.estimatedHours) || 0,
            tags: Array.isArray(row.tags) ? row.tags : [],
            version: row.version || 1,
            modules: Array.isArray(row.modules_json)
              ? row.modules_json
              : Array.isArray(row.modules)
              ? row.modules
              : [],
          };
        })
        .sort((a, b) => {
          const catCmp = String(a.category).localeCompare(String(b.category));
          return catCmp !== 0 ? catCmp : String(a.title).localeCompare(String(b.title));
        });

      const seenKeys = new Set(remoteTemplates.flatMap((t) => [t.id, t.slug].filter(Boolean)));
      const localExtras = ROADMAP_LIBRARY_TEMPLATES.filter(
        (t) => !seenKeys.has(t.id) && !seenKeys.has(t.slug)
      );
      return [...remoteTemplates, ...localExtras];
    }
  } catch {
    // Fall back to bundled canonical data files
  }
  return ROADMAP_LIBRARY_TEMPLATES;
}

/**
 * Fetch all roadmaps owned by `userId` with computed stats.
 */
export async function fetchUserRoadmaps(userId) {
  if (!userId) return [];
  if (!usingLocalFallback) {
    try {
      const rmQuery = query(
        collection(db, COLLECTIONS.roadmaps),
        where('user_id', '==', userId)
      );
      const rmSnap = await getDocs(rmQuery);
      const roadmaps = rmSnap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort(
          (a, b) =>
            new Date(b.last_opened_at || 0).getTime() - new Date(a.last_opened_at || 0).getTime()
        );

      if (!roadmaps.length) {
        const localStore = readLocalStore(userId);
        if (localStore.roadmaps.length > 0) {
          return [...localStore.roadmaps]
            .sort(
              (a, b) =>
                new Date(b.last_opened_at || 0).getTime() - new Date(a.last_opened_at || 0).getTime()
            )
            .map((r) => {
              const rItems = localStore.items.filter((i) => i.roadmap_id === r.id);
              return { ...r, stats: computeTreeStats(rItems, true) };
            });
        }
        return [];
      }

      const itemsQuery = query(
        collection(db, COLLECTIONS.items),
        where('user_id', '==', userId)
      );
      const itemsSnap = await getDocs(itemsQuery);
      const byRoadmap = new Map();
      for (const d of itemsSnap.docs) {
        const it = d.data();
        if (!byRoadmap.has(it.roadmap_id)) byRoadmap.set(it.roadmap_id, []);
        byRoadmap.get(it.roadmap_id).push({
          id: d.id,
          roadmap_id: it.roadmap_id,
          item_type: it.item_type,
          status: it.status,
          estimated_hours: it.estimated_hours,
        });
      }

      const remoteList = roadmaps.map((r) => ({
        ...r,
        stats: computeTreeStats(byRoadmap.get(r.id) || [], true),
      }));
      const remoteIds = new Set(remoteList.map((r) => r.id));
      const localStore = readLocalStore(userId);
      const localExtras = localStore.roadmaps
        .filter((r) => !remoteIds.has(r.id))
        .map((r) => {
          const rItems = localStore.items.filter((i) => i.roadmap_id === r.id);
          return { ...r, stats: computeTreeStats(rItems, true) };
        });

      return [...remoteList, ...localExtras].sort(
        (a, b) =>
          new Date(b.last_opened_at || 0).getTime() - new Date(a.last_opened_at || 0).getTime()
      );
    } catch (error) {
      if (!isMissingSchemaError(error)) {
        throw new Error(formatDbError(error, 'Failed to load your roadmaps.'));
      }
      usingLocalFallback = true;
    }
  }

  const store = readLocalStore(userId);
  const sorted = [...store.roadmaps].sort(
    (a, b) => new Date(b.last_opened_at || 0).getTime() - new Date(a.last_opened_at || 0).getTime()
  );
  return sorted.map((r) => ({
    ...r,
    stats: computeTreeStats(
      store.items.filter((i) => i.roadmap_id === r.id),
      true
    ),
  }));
}

/**
 * Load a single roadmap and all its items as a tree. Updates `last_opened_at`.
 */
export async function fetchRoadmapWithItems(userId, roadmapId, { touchLastOpened = true } = {}) {
  if (!usingLocalFallback) {
    try {
      const rmRef = doc(db, COLLECTIONS.roadmaps, roadmapId);
      const rmSnap = await getDoc(rmRef);

      if (rmSnap.exists()) {
        const roadmap = { id: rmSnap.id, ...rmSnap.data() };
        if (roadmap.user_id !== userId) {
          throw new Error('Roadmap not found or inaccessible.');
        }

        const items = await fetchRoadmapItemsFromFirestore(userId, roadmapId);

        if (touchLastOpened) {
          const now = new Date().toISOString();
          updateDoc(rmRef, { last_opened_at: now, updated_at: now }).catch(() => {});
          roadmap.last_opened_at = now;
        }

        return {
          roadmap,
          items,
          tree: buildRoadmapTree(items),
          stats: computeTreeStats(items, true),
        };
      }

      const localStore = readLocalStore(userId);
      const localMatch = localStore.roadmaps.find((r) => r.id === roadmapId);
      if (!localMatch) {
        throw new Error('Roadmap not found or inaccessible.');
      }
    } catch (error) {
      if (!isMissingSchemaError(error)) {
        const localStore = readLocalStore(userId);
        const localMatch = localStore.roadmaps.find((r) => r.id === roadmapId);
        if (!localMatch) {
          throw new Error(formatDbError(error, 'Roadmap not found or inaccessible.'));
        }
      } else {
        usingLocalFallback = true;
      }
    }
  }

  const store = readLocalStore(userId);
  const roadmap = store.roadmaps.find((r) => r.id === roadmapId);
  if (!roadmap) throw new Error('Roadmap not found.');
  if (touchLastOpened) {
    roadmap.last_opened_at = new Date().toISOString();
    writeLocalStore(userId, store);
  }
  const items = store.items
    .filter((i) => i.roadmap_id === roadmapId)
    .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0));
  return {
    roadmap,
    items,
    tree: buildRoadmapTree(items),
    stats: computeTreeStats(items, true),
  };
}

/**
 * Create a personal copy from a library template. Original template is never modified.
 */
export async function createRoadmapFromTemplate(userId, template, overrides = {}) {
  if (!userId || !template) throw new Error('User and template are required.');

  const now = new Date().toISOString();
  const roadmapId = uuid();
  const roadmap = {
    id: roadmapId,
    user_id: userId,
    source_template_id: template.id || null,
    source_template_version: template.version || 1,
    title: overrides.title || template.title,
    description: overrides.description ?? template.description ?? '',
    goal: overrides.goal || null,
    level: overrides.level || template.difficulty || null,
    priority: overrides.priority || template.priority || null,
    career_roles: Array.isArray(overrides.careerRoles ?? template.careerRoles)
      ? overrides.careerRoles ?? template.careerRoles
      : [],
    is_main_roadmap: Boolean(overrides.isMainRoadmap ?? template.isMainRoadmap),
    related: Array.isArray(overrides.related ?? template.related)
      ? overrides.related ?? template.related
      : [],
    faq: Array.isArray(overrides.faq ?? template.faq)
      ? overrides.faq ?? template.faq
      : [],
    weekly_hours: overrides.weeklyHours ? Number(overrides.weeklyHours) : null,
    target_deadline: overrides.targetDeadline || null,
    is_archived: false,
    version: 1,
    last_opened_at: now,
    created_at: now,
    updated_at: now,
  };

  const rows = flattenTemplateModules(template.modules || [], {
    roadmapId,
    userId,
    sourceTemplateId: template.id || null,
    startOrder: 0,
  });

  if (!usingLocalFallback) {
    try {
      const ops = [
        { type: 'set', ref: doc(db, COLLECTIONS.roadmaps, roadmapId), data: roadmap },
        ...rows.map((r) => ({ type: 'set', ref: doc(db, COLLECTIONS.items, r.id), data: r })),
      ];
      await commitBatchedWrites(ops);
      return {
        roadmap,
        items: rows,
        tree: buildRoadmapTree(rows),
        stats: computeTreeStats(rows, true),
      };
    } catch (error) {
      if (!isMissingSchemaError(error)) {
        throw new Error(formatDbError(error, 'Could not create roadmap from template.'));
      }
      usingLocalFallback = true;
    }
  }

  const store = readLocalStore(userId);
  store.roadmaps.unshift(roadmap);
  store.items.push(...rows);
  writeLocalStore(userId, store);

  return {
    roadmap,
    items: rows,
    tree: buildRoadmapTree(rows),
    stats: computeTreeStats(rows, true),
  };
}

/**
 * Create a blank personal roadmap.
 */
export async function createBlankRoadmap(
  userId,
  {
    title,
    description = '',
    goal = null,
    level = 'beginner',
    weeklyHours = null,
    targetDeadline = null,
    builderMode = 'canvas',
  }
) {
  const now = new Date().toISOString();
  const roadmapId = uuid();
  const roadmap = {
    id: roadmapId,
    user_id: userId,
    title: String(title || 'Untitled Roadmap').trim(),
    description: String(description || '').trim(),
    goal,
    level,
    weekly_hours: weeklyHours ? Number(weeklyHours) : null,
    target_deadline: targetDeadline || null,
    builder_mode: builderMode === 'canvas' ? 'canvas' : 'auto',
    canvas_edges: [],
    is_archived: false,
    version: 1,
    last_opened_at: now,
    created_at: now,
    updated_at: now,
  };

  if (!usingLocalFallback) {
    try {
      await setDoc(doc(db, COLLECTIONS.roadmaps, roadmapId), sanitizeForFirestore(roadmap));
      return { roadmap, items: [], tree: [], stats: computeTreeStats([], true) };
    } catch (error) {
      if (!isMissingSchemaError(error)) {
        throw new Error(formatDbError(error, 'Could not create blank roadmap.'));
      }
      usingLocalFallback = true;
    }
  }

  const store = readLocalStore(userId);
  store.roadmaps.unshift(roadmap);
  writeLocalStore(userId, store);
  return { roadmap, items: [], tree: [], stats: computeTreeStats([], true) };
}

/**
 * Save an AI-generated (and user-reviewed/edited) roadmap blueprint.
 */
export async function createRoadmapFromBlueprint(userId, blueprint) {
  return createRoadmapFromTemplate(
    userId,
    {
      id: null,
      version: 1,
      title: blueprint.title,
      description: blueprint.description || '',
      difficulty: blueprint.level || 'beginner',
      modules: blueprint.modules || [],
    },
    {
      title: blueprint.title,
      description: blueprint.description || '',
      goal: blueprint.goal || null,
      level: blueprint.level || null,
      weeklyHours: blueprint.weeklyHours || null,
      targetDeadline: blueprint.targetDeadline || null,
    }
  );
}

/**
 * Save a graph-native roadmap (from 2-pass AI generation) into Firestore.
 */
export async function createRoadmapFromGraph(userId, graph) {
  if (!userId || !graph) throw new Error('User and roadmap graph are required.');
  const now = new Date().toISOString();
  const roadmapId = uuid();
  const roadmap = {
    id: roadmapId,
    user_id: userId,
    source_template_id: null,
    source_template_version: 2,
    title: String(graph.title || 'AI Roadmap').trim(),
    description: String(graph.description || ''),
    goal: graph.goal || null,
    level: graph.level || 'beginner',
    weekly_hours: graph.weeklyHours ? Number(graph.weeklyHours) : null,
    target_deadline: graph.targetDeadline || null,
    graph_version: 2,
    related: Array.isArray(graph.related) ? graph.related : [],
    faq: Array.isArray(graph.faq) ? graph.faq : [],
    is_archived: false,
    version: 1,
    last_opened_at: now,
    created_at: now,
    updated_at: now,
  };

  const rawNodes = Array.isArray(graph.nodes) ? graph.nodes : [];
  const idMap = new Map();
  for (const n of rawNodes) {
    idMap.set(n.id, uuid());
  }

  const orderedRaw = [
    ...rawNodes.filter((n) => n.type === 'label'),
    ...rawNodes.filter((n) => n.type === 'topic'),
    ...rawNodes.filter((n) => n.type === 'group'),
    ...rawNodes.filter((n) => n.type === 'subtopic'),
  ];

  const rows = orderedRaw.map((n, idx) => ({
    id: idMap.get(n.id),
    roadmap_id: roadmapId,
    user_id: userId,
    parent_id: n.parentId ? idMap.get(n.parentId) || null : null,
    item_type: n.type,
    title: String(n.title || 'Untitled').trim(),
    description: String(n.description || ''),
    difficulty: normalizeDifficulty(n.level),
    estimated_hours: Math.max(0, Number(n.estimatedHours) || 0),
    resources: Array.isArray(n.resources) ? n.resources : [],
    notes: '',
    status: 'not_started',
    order_index: Number.isFinite(n.order) ? n.order : idx,
    branch_side: normalizeSide(n.side),
    branch_label: n.branchLabel || null,
    badge: normalizeBadge(n.badge),
    source_template_id: null,
  }));

  if (!usingLocalFallback) {
    try {
      const ops = [
        { type: 'set', ref: doc(db, COLLECTIONS.roadmaps, roadmapId), data: roadmap },
        ...rows.map((r) => ({ type: 'set', ref: doc(db, COLLECTIONS.items, r.id), data: r })),
      ];
      await commitBatchedWrites(ops);
      return { roadmap, items: rows, tree: buildRoadmapTree(rows), stats: computeGraphStats(rawNodes) };
    } catch (error) {
      if (!isMissingSchemaError(error)) {
        throw new Error(formatDbError(error, 'Could not save generated roadmap.'));
      }
      usingLocalFallback = true;
    }
  }

  const store = readLocalStore(userId);
  store.roadmaps.unshift(roadmap);
  store.items.push(...rows);
  writeLocalStore(userId, store);
  return { roadmap, items: rows, tree: buildRoadmapTree(rows), stats: computeGraphStats(rawNodes) };
}

/**
 * Duplicate an existing personal roadmap (with all edits, notes, resources, and order).
 */
export async function duplicateRoadmap(userId, sourceRoadmapId) {
  const { roadmap: src, items: srcItems } = await fetchRoadmapWithItems(userId, sourceRoadmapId, {
    touchLastOpened: false,
  });

  const now = new Date().toISOString();
  const copyId = uuid();
  const copy = {
    id: copyId,
    user_id: userId,
    source_template_id: src.source_template_id || null,
    source_template_version: src.source_template_version || 1,
    title: `${src.title} (Copy)`,
    description: src.description || '',
    goal: src.goal || null,
    level: src.level || null,
    priority: src.priority || null,
    career_roles: Array.isArray(src.career_roles) ? src.career_roles : [],
    is_main_roadmap: Boolean(src.is_main_roadmap),
    weekly_hours: src.weekly_hours || null,
    target_deadline: src.target_deadline || null,
    builder_mode: src.builder_mode || 'auto',
    canvas_edges: Array.isArray(src.canvas_edges) ? src.canvas_edges : [],
    graph_version: src.graph_version || 1,
    related: Array.isArray(src.related) ? src.related : [],
    faq: Array.isArray(src.faq) ? src.faq : [],
    is_archived: false,
    version: 1,
    last_opened_at: now,
    created_at: now,
    updated_at: now,
  };

  const idMap = new Map();
  for (const it of srcItems) {
    idMap.set(it.id, uuid());
  }

  const ordered = [
    ...srcItems.filter((i) => i.item_type === 'module'),
    ...srcItems.filter((i) => i.item_type === 'label'),
    ...srcItems.filter((i) => i.item_type === 'topic'),
    ...srcItems.filter((i) => i.item_type === 'group'),
    ...srcItems.filter((i) => i.item_type === 'subtopic'),
  ];

  const rows = ordered.map((it) => ({
    id: idMap.get(it.id),
    roadmap_id: copyId,
    user_id: userId,
    parent_id: it.parent_id ? idMap.get(it.parent_id) || null : null,
    item_type: it.item_type,
    title: it.title,
    description: it.description || '',
    difficulty: normalizeDifficulty(it.difficulty),
    estimated_hours: Number(it.estimated_hours) || 0,
    resources: Array.isArray(it.resources) ? it.resources : [],
    notes: it.notes || '',
    status: normalizeStatus(it.status),
    order_index: it.order_index ?? 0,
    branch_side: it.branch_side || null,
    branch_label: it.branch_label || null,
    badge: normalizeBadge(it.badge),
    source_template_id: it.source_template_id || null,
    pos_x: it.pos_x !== null && it.pos_x !== undefined ? Number(it.pos_x) : null,
    pos_y: it.pos_y !== null && it.pos_y !== undefined ? Number(it.pos_y) : null,
    group_kind: it.group_kind || null,
  }));

  if (!usingLocalFallback) {
    try {
      const ops = [
        { type: 'set', ref: doc(db, COLLECTIONS.roadmaps, copyId), data: copy },
        ...rows.map((r) => ({ type: 'set', ref: doc(db, COLLECTIONS.items, r.id), data: r })),
      ];
      await commitBatchedWrites(ops);
      return copy;
    } catch (error) {
      if (!isMissingSchemaError(error)) {
        throw new Error(formatDbError(error, 'Could not duplicate roadmap.'));
      }
      usingLocalFallback = true;
    }
  }

  const store = readLocalStore(userId);
  store.roadmaps.unshift(copy);
  store.items.push(...rows);
  writeLocalStore(userId, store);
  return copy;
}

/**
 * Optimistic-concurrency metadata update + version bump for multi-tab safety.
 */
export async function updateRoadmapMeta(userId, roadmapId, patch = {}, expectedVersion = null) {
  const now = new Date().toISOString();
  const updateFields = {};
  if ('title' in patch) updateFields.title = String(patch.title || '').trim();
  if ('description' in patch) updateFields.description = String(patch.description || '');
  if ('goal' in patch) updateFields.goal = patch.goal || null;
  if ('level' in patch) updateFields.level = patch.level || null;
  if ('weekly_hours' in patch)
    updateFields.weekly_hours = patch.weekly_hours ? Number(patch.weekly_hours) : null;
  if ('target_deadline' in patch) updateFields.target_deadline = patch.target_deadline || null;
  if ('is_archived' in patch) updateFields.is_archived = Boolean(patch.is_archived);
  updateFields.last_opened_at = now;
  updateFields.updated_at = now;

  if (!usingLocalFallback) {
    try {
      const rmRef = doc(db, COLLECTIONS.roadmaps, roadmapId);
      const rmSnap = await getDoc(rmRef);
      if (!rmSnap.exists()) {
        throw new Error('Roadmap not found.');
      }
      const current = { id: rmSnap.id, ...rmSnap.data() };
      if (current.user_id !== userId) {
        throw new Error('Roadmap not found or inaccessible.');
      }
      const currentVersion = Number(current.version) || 1;
      if (expectedVersion !== null && currentVersion !== expectedVersion) {
        return { ok: false, conflict: true, currentVersion };
      }
      const next = {
        ...current,
        ...updateFields,
        version: currentVersion + 1,
      };
      await updateDoc(rmRef, sanitizeForFirestore({ ...updateFields, version: currentVersion + 1 }));
      return { ok: true, roadmap: next };
    } catch (error) {
      if (!isMissingSchemaError(error)) {
        throw new Error(formatDbError(error, 'Failed to update roadmap.'));
      }
      usingLocalFallback = true;
    }
  }

  const store = readLocalStore(userId);
  const idx = store.roadmaps.findIndex((r) => r.id === roadmapId);
  if (idx === -1) throw new Error('Roadmap not found.');
  store.roadmaps[idx] = {
    ...store.roadmaps[idx],
    ...updateFields,
    version: (store.roadmaps[idx].version || 1) + 1,
  };
  writeLocalStore(userId, store);
  return { ok: true, roadmap: store.roadmaps[idx] };
}

export async function bumpVersionIfSafe(roadmapId, expectedVersion = null) {
  if (!roadmapId || usingLocalFallback) return { ok: true, version: (expectedVersion || 1) + 1 };
  try {
    const rmRef = doc(db, COLLECTIONS.roadmaps, roadmapId);
    const rmSnap = await getDoc(rmRef);
    if (!rmSnap.exists()) {
      return { ok: false, not_found: true };
    }
    const currentVersion = Number(rmSnap.data()?.version) || 1;
    if (expectedVersion !== null && currentVersion !== expectedVersion) {
      return { ok: false, conflict: true, current_version: currentVersion };
    }
    const nextVersion = currentVersion + 1;
    await updateDoc(rmRef, { version: nextVersion, updated_at: new Date().toISOString() });
    return { ok: true, conflict: false, version: nextVersion };
  } catch (error) {
    if (isMissingSchemaError(error)) {
      usingLocalFallback = true;
      return { ok: true, version: (expectedVersion || 1) + 1 };
    }
    throw new Error(formatDbError(error, 'Sync version check failed.'));
  }
}

export async function archiveRoadmap(userId, roadmapId, isArchived = true) {
  const res = await updateRoadmapMeta(userId, roadmapId, { is_archived: isArchived });
  return res.roadmap;
}

export async function deleteRoadmap(userId, roadmapId) {
  if (!userId || !roadmapId) throw new Error('User and roadmap ID are required.');
  if (!usingLocalFallback) {
    try {
      const rmRef = doc(db, COLLECTIONS.roadmaps, roadmapId);
      const rmSnap = await getDoc(rmRef);
      if (rmSnap.exists()) {
        if (rmSnap.data()?.user_id !== userId) {
          throw new Error('Roadmap could not be deleted (permission denied).');
        }
        const itemsQuery = query(
          collection(db, COLLECTIONS.items),
          where('roadmap_id', '==', roadmapId),
          where('user_id', '==', userId)
        );
        const itemsSnap = await getDocs(itemsQuery);
        const ops = [
          ...itemsSnap.docs.map((d) => ({ type: 'delete', ref: d.ref })),
          { type: 'delete', ref: rmRef },
        ];
        await commitBatchedWrites(ops);

        const store = readLocalStore(userId);
        if (store.roadmaps.some((r) => r.id === roadmapId)) {
          store.roadmaps = store.roadmaps.filter((r) => r.id !== roadmapId);
          store.items = store.items.filter((i) => i.roadmap_id !== roadmapId);
          writeLocalStore(userId, store);
        }
        return;
      }

      const localCheck = readLocalStore(userId);
      if (!localCheck.roadmaps.some((r) => r.id === roadmapId)) {
        throw new Error('Roadmap could not be deleted (permission denied or not found).');
      }
    } catch (error) {
      if (!isMissingSchemaError(error)) {
        throw new Error(formatDbError(error, 'Failed to delete roadmap.'));
      }
      usingLocalFallback = true;
    }
  }
  const store = readLocalStore(userId);
  store.roadmaps = store.roadmaps.filter((r) => r.id !== roadmapId);
  store.items = store.items.filter((i) => i.roadmap_id !== roadmapId);
  writeLocalStore(userId, store);
}

/**
 * Create or update a roadmap item (module, topic, or subtopic).
 */
export async function upsertItem(userId, roadmapId, item) {
  const row = {
    id: item.id || uuid(),
    roadmap_id: roadmapId,
    user_id: userId,
    parent_id: item.parent_id || null,
    item_type: item.item_type,
    title: String(item.title || 'Untitled').trim(),
    description: String(item.description || ''),
    difficulty: normalizeDifficulty(item.difficulty),
    estimated_hours: Math.max(0, Number(item.estimated_hours) || 0),
    resources: Array.isArray(item.resources) ? item.resources : [],
    notes: String(item.notes || ''),
    status: normalizeStatus(item.status),
    order_index: Number.isFinite(item.order_index) ? item.order_index : 0,
    branch_side: item.branch_side || null,
    branch_label: item.branch_label || null,
    badge: normalizeBadge(item.badge),
    source_template_id: item.source_template_id || null,
  };

  if (!usingLocalFallback) {
    try {
      await setDoc(doc(db, COLLECTIONS.items, row.id), sanitizeForFirestore(row), { merge: true });
      return row;
    } catch (error) {
      if (!isMissingSchemaError(error)) {
        throw new Error(formatDbError(error, 'Failed to save item.'));
      }
      usingLocalFallback = true;
    }
  }

  const store = readLocalStore(userId);
  const idx = store.items.findIndex((i) => i.id === row.id);
  if (idx >= 0) store.items[idx] = row;
  else store.items.push(row);
  writeLocalStore(userId, store);
  return row;
}

export async function updateItemFields(userId, itemId, patch = {}) {
  const allowed = {};
  if ('title' in patch) allowed.title = String(patch.title || '').trim();
  if ('description' in patch) allowed.description = String(patch.description || '');
  if ('difficulty' in patch) allowed.difficulty = normalizeDifficulty(patch.difficulty);
  if ('estimated_hours' in patch)
    allowed.estimated_hours = Math.max(0, Number(patch.estimated_hours) || 0);
  if ('resources' in patch) allowed.resources = Array.isArray(patch.resources) ? patch.resources : [];
  if ('notes' in patch) allowed.notes = String(patch.notes || '');
  if ('status' in patch) allowed.status = normalizeStatus(patch.status);
  if ('order_index' in patch) allowed.order_index = Number(patch.order_index) || 0;
  if ('parent_id' in patch) allowed.parent_id = patch.parent_id || null;
  if ('branch_side' in patch) allowed.branch_side = patch.branch_side || null;
  if ('branch_label' in patch) allowed.branch_label = patch.branch_label || null;
  if ('badge' in patch) allowed.badge = normalizeBadge(patch.badge);

  if (!usingLocalFallback) {
    try {
      const ref = doc(db, COLLECTIONS.items, itemId);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        throw new Error('Item not found.');
      }
      const existing = { id: snap.id, ...snap.data() };
      if (existing.user_id !== userId) {
        throw new Error('Permission denied.');
      }
      await updateDoc(ref, sanitizeForFirestore(allowed));
      return { ...existing, ...allowed };
    } catch (error) {
      if (!isMissingSchemaError(error)) {
        throw new Error(formatDbError(error, 'Failed to update item.'));
      }
      usingLocalFallback = true;
    }
  }

  const store = readLocalStore(userId);
  const idx = store.items.findIndex((i) => i.id === itemId);
  if (idx === -1) throw new Error('Item not found.');
  store.items[idx] = { ...store.items[idx], ...allowed };
  writeLocalStore(userId, store);
  return store.items[idx];
}

export async function deleteItem(userId, itemId) {
  if (!usingLocalFallback) {
    try {
      const targetRef = doc(db, COLLECTIONS.items, itemId);
      const targetSnap = await getDoc(targetRef);
      if (!targetSnap.exists()) return;
      const target = targetSnap.data();
      if (target.user_id !== userId) {
        throw new Error('Permission denied.');
      }

      const roadmapItems = await fetchRoadmapItemsFromFirestore(userId, target.roadmap_id);
      const toRemove = new Set([itemId]);
      let changed = true;
      while (changed) {
        changed = false;
        for (const it of roadmapItems) {
          if (it.parent_id && toRemove.has(it.parent_id) && !toRemove.has(it.id)) {
            toRemove.add(it.id);
            changed = true;
          }
        }
      }
      const ops = Array.from(toRemove).map((id) => ({
        type: 'delete',
        ref: doc(db, COLLECTIONS.items, id),
      }));
      await commitBatchedWrites(ops);
      return;
    } catch (error) {
      if (!isMissingSchemaError(error)) {
        throw new Error(formatDbError(error, 'Failed to delete item.'));
      }
      usingLocalFallback = true;
    }
  }

  const store = readLocalStore(userId);
  const toRemove = new Set([itemId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const it of store.items) {
      if (it.parent_id && toRemove.has(it.parent_id) && !toRemove.has(it.id)) {
        toRemove.add(it.id);
        changed = true;
      }
    }
  }
  store.items = store.items.filter((i) => !toRemove.has(i.id));
  writeLocalStore(userId, store);
}

export async function reorderItems(userId, updates = []) {
  if (!usingLocalFallback) {
    try {
      const ops = updates.map((u) => ({
        type: 'update',
        ref: doc(db, COLLECTIONS.items, u.id),
        data: { order_index: u.order_index },
      }));
      if (ops.length > 0) {
        await commitBatchedWrites(ops);
      }
      return;
    } catch (error) {
      if (!isMissingSchemaError(error)) {
        throw new Error(formatDbError(error, 'Failed to reorder items.'));
      }
      usingLocalFallback = true;
    }
  }

  const store = readLocalStore(userId);
  const map = new Map(updates.map((u) => [u.id, u.order_index]));
  store.items = store.items.map((i) => (map.has(i.id) ? { ...i, order_index: map.get(i.id) } : i));
  writeLocalStore(userId, store);
}

/**
 * Import a module (with its topics/subtopics) or a single topic from any template into a roadmap.
 */
export async function importModuleFromTemplate(
  userId,
  roadmapId,
  sourceTemplateId,
  moduleObj,
  nextOrderIndex = 0
) {
  const rows = flattenTemplateModules([moduleObj], {
    roadmapId,
    userId,
    sourceTemplateId,
    startOrder: nextOrderIndex,
  });
  if (!rows.length) return [];

  if (!usingLocalFallback) {
    try {
      const ops = rows.map((r) => ({ type: 'set', ref: doc(db, COLLECTIONS.items, r.id), data: r }));
      await commitBatchedWrites(ops);
      return rows;
    } catch (error) {
      if (!isMissingSchemaError(error)) {
        throw new Error(formatDbError(error, 'Failed to import module.'));
      }
      usingLocalFallback = true;
    }
  }

  const store = readLocalStore(userId);
  store.items.push(...rows);
  writeLocalStore(userId, store);
  return rows;
}

export async function importTopicFromTemplate(
  userId,
  roadmapId,
  targetModuleId,
  sourceTemplateId,
  topicObj,
  nextOrderIndex = 0
) {
  const topicId = uuid();
  const rows = [
    {
      id: topicId,
      roadmap_id: roadmapId,
      user_id: userId,
      parent_id: targetModuleId,
      item_type: 'topic',
      title: String(topicObj.title || 'Imported Topic'),
      description: String(topicObj.description || ''),
      difficulty: normalizeDifficulty(topicObj.difficulty),
      estimated_hours: Number(topicObj.estimatedHours) || 0,
      resources: Array.isArray(topicObj.resources) ? topicObj.resources : [],
      notes: '',
      status: 'not_started',
      order_index: nextOrderIndex,
      branch_side: null,
      branch_label: null,
      source_template_id: sourceTemplateId,
    },
    ...(topicObj.subtopics || []).map((s, si) => ({
      id: uuid(),
      roadmap_id: roadmapId,
      user_id: userId,
      parent_id: topicId,
      item_type: 'subtopic',
      title: String(s.title || `Subtopic ${si + 1}`),
      description: String(s.description || ''),
      difficulty: normalizeDifficulty(s.difficulty),
      estimated_hours: Number(s.estimatedHours) || 1,
      resources: Array.isArray(s.resources) ? s.resources : [],
      notes: '',
      status: 'not_started',
      order_index: si,
      branch_side: s.branchSide || (si % 2 === 0 ? 'left' : 'right'),
      branch_label: s.branchLabel || (si % 2 === 0 ? 'CORE CONCEPTS' : 'PRACTICE'),
      source_template_id: sourceTemplateId,
    })),
  ];

  if (!usingLocalFallback) {
    try {
      const ops = rows.map((r) => ({ type: 'set', ref: doc(db, COLLECTIONS.items, r.id), data: r }));
      await commitBatchedWrites(ops);
      return rows;
    } catch (error) {
      if (!isMissingSchemaError(error)) {
        throw new Error(formatDbError(error, 'Failed to import topic.'));
      }
      usingLocalFallback = true;
    }
  }

  const store = readLocalStore(userId);
  store.items.push(...rows);
  writeLocalStore(userId, store);
  return rows;
}

/**
 * Restore a snapshot of items (used for Undo).
 */
export async function restoreItemsSnapshot(userId, roadmapId, snapshotItems = []) {
  const ordered = [
    ...snapshotItems.filter((i) => i.item_type === 'module'),
    ...snapshotItems.filter((i) => i.item_type === 'label'),
    ...snapshotItems.filter((i) => i.item_type === 'topic'),
    ...snapshotItems.filter((i) => i.item_type === 'group'),
    ...snapshotItems.filter((i) => i.item_type === 'subtopic'),
  ].map((i) => ({
    id: i.id,
    roadmap_id: roadmapId,
    user_id: userId,
    parent_id: i.parent_id || null,
    item_type: i.item_type,
    title: i.title,
    description: i.description || '',
    difficulty: normalizeDifficulty(i.difficulty),
    estimated_hours: Number(i.estimated_hours) || 0,
    resources: Array.isArray(i.resources) ? i.resources : [],
    notes: i.notes || '',
    status: normalizeStatus(i.status),
    order_index: Number(i.order_index) || 0,
    branch_side: i.branch_side || null,
    branch_label: i.branch_label || null,
    badge: normalizeBadge(i.badge),
    source_template_id: i.source_template_id || null,
    pos_x: i.pos_x !== null && i.pos_x !== undefined ? Number(i.pos_x) : null,
    pos_y: i.pos_y !== null && i.pos_y !== undefined ? Number(i.pos_y) : null,
    group_kind: i.group_kind || null,
  }));

  if (!usingLocalFallback) {
    try {
      const existingQuery = query(
        collection(db, COLLECTIONS.items),
        where('roadmap_id', '==', roadmapId),
        where('user_id', '==', userId)
      );
      const existingSnap = await getDocs(existingQuery);
      const ops = [
        ...existingSnap.docs.map((d) => ({ type: 'delete', ref: d.ref })),
        ...ordered.map((r) => ({ type: 'set', ref: doc(db, COLLECTIONS.items, r.id), data: r })),
      ];
      await commitBatchedWrites(ops);
      return;
    } catch (error) {
      if (!isMissingSchemaError(error)) {
        throw new Error(formatDbError(error, 'Failed to restore previous state.'));
      }
      usingLocalFallback = true;
    }
  }

  const store = readLocalStore(userId);
  store.items = store.items.filter((i) => i.roadmap_id !== roadmapId).concat(ordered);
  writeLocalStore(userId, store);
}

/**
 * Persist a full custom canvas roadmap (items + freeform coordinates + edges).
 * Enforces owner-only access (`user_id = userId`) and optimistic version check.
 */
export async function saveCanvasRoadmapState(
  userId,
  roadmapId,
  items = [],
  edges = [],
  expectedVersion = null
) {
  if (!userId || !roadmapId) {
    throw new Error('User and roadmap ID are required to save.');
  }

  const normalizedEdges = Array.isArray(edges)
    ? edges
        .filter((e) => e && e.source && e.target)
        .map((e) => ({
          id: String(e.id || `edge-${e.source}-${e.target}`),
          source: String(e.source),
          target: String(e.target),
          sourceHandle: e.sourceHandle || null,
          targetHandle: e.targetHandle || null,
          kind: e.kind === 'dashed' || e.kind === 'dotted' ? e.kind : 'solid',
          pathType:
            e.pathType === 'straight' ||
            e.pathType === 'zigzag' ||
            e.pathType === 'smoothstep' ||
            e.pathType === 'elbow' ||
            e.pathType === 'bezier'
              ? e.pathType
              : 'bezier',
          arrow: e.arrow !== false,
          label: e.label ? String(e.label).slice(0, 120) : '',
          color: e.color ? String(e.color).slice(0, 32) : '',
        }))
    : [];

  const ordered = [
    ...items.filter((i) => i.item_type === 'module'),
    ...items.filter((i) => i.item_type === 'label'),
    ...items.filter((i) => i.item_type === 'topic'),
    ...items.filter((i) => i.item_type === 'group'),
    ...items.filter((i) => i.item_type === 'subtopic'),
  ].map((i, idx) => ({
    id: i.id,
    roadmap_id: roadmapId,
    user_id: userId,
    parent_id: i.parent_id || null,
    item_type: i.item_type,
    title: String(i.title || 'Untitled').trim() || 'Untitled',
    description: String(i.description || ''),
    difficulty: normalizeDifficulty(i.difficulty),
    estimated_hours: Math.max(0, Number(i.estimated_hours) || 0),
    resources: Array.isArray(i.resources) ? i.resources : [],
    notes: String(i.notes || ''),
    status: normalizeStatus(i.status),
    order_index: Number.isFinite(i.order_index) ? i.order_index : idx,
    branch_side: i.branch_side || null,
    branch_label: i.branch_label || null,
    badge: normalizeBadge(i.badge),
    source_template_id: i.source_template_id || null,
    pos_x: i.pos_x !== null && i.pos_x !== undefined ? Number(i.pos_x) : null,
    pos_y: i.pos_y !== null && i.pos_y !== undefined ? Number(i.pos_y) : null,
    group_kind: i.group_kind === 'topics' || i.group_kind === 'practice' ? i.group_kind : null,
  }));

  const localCheck = readLocalStore(userId);
  const isLocalRoadmap = localCheck.roadmaps.some((r) => r.id === roadmapId && r.user_id === userId);

  if (!usingLocalFallback && !isLocalRoadmap) {
    try {
      const rmRef = doc(db, COLLECTIONS.roadmaps, roadmapId);
      const rmSnap = await getDoc(rmRef);
      if (!rmSnap.exists()) {
        throw new Error('Roadmap not found or you do not have permission to edit it.');
      }
      const current = { id: rmSnap.id, ...rmSnap.data() };
      if (current.user_id !== userId) {
        throw new Error('Roadmap not found or you do not have permission to edit it.');
      }
      const currentVersion = Number(current.version) || 1;
      if (expectedVersion !== null && currentVersion !== expectedVersion) {
        return { ok: false, conflict: true, currentVersion };
      }

      const now = new Date().toISOString();
      const nextVersion = currentVersion + 1;
      const roadmapPatch = {
        builder_mode: 'canvas',
        canvas_edges: normalizedEdges,
        version: nextVersion,
        last_opened_at: now,
        updated_at: now,
      };

      const existingQuery = query(
        collection(db, COLLECTIONS.items),
        where('roadmap_id', '==', roadmapId),
        where('user_id', '==', userId)
      );
      const existingSnap = await getDocs(existingQuery);
      const ops = [
        { type: 'update', ref: rmRef, data: roadmapPatch },
        ...existingSnap.docs.map((d) => ({ type: 'delete', ref: d.ref })),
        ...ordered.map((r) => ({ type: 'set', ref: doc(db, COLLECTIONS.items, r.id), data: r })),
      ];
      await commitBatchedWrites(ops);

      return {
        ok: true,
        conflict: false,
        version: nextVersion,
        roadmap: { ...current, ...roadmapPatch },
        items: ordered,
      };
    } catch (error) {
      if (!isMissingSchemaError(error)) {
        throw new Error(formatDbError(error, 'Failed to save canvas roadmap state.'));
      }
      usingLocalFallback = true;
    }
  }

  const store = readLocalStore(userId);
  const idx = store.roadmaps.findIndex((r) => r.id === roadmapId && r.user_id === userId);
  if (idx === -1) throw new Error('Roadmap not found or inaccessible.');
  const nextVersion = (store.roadmaps[idx].version || 1) + 1;
  const now = new Date().toISOString();
  store.roadmaps[idx] = {
    ...store.roadmaps[idx],
    builder_mode: 'canvas',
    canvas_edges: normalizedEdges,
    version: nextVersion,
    last_opened_at: now,
    updated_at: now,
  };
  store.items = store.items.filter((i) => i.roadmap_id !== roadmapId).concat(ordered);
  writeLocalStore(userId, store);
  return {
    ok: true,
    conflict: false,
    version: nextVersion,
    roadmap: store.roadmaps[idx],
    items: ordered,
  };
}

/**
 * One-time idempotent migration from legacy browser localStorage progress.
 * Skips `career-prep` / Interview Prep content as requested.
 */
export async function migrateLegacyLocalStorage(userId) {
  if (!userId) return { migrated: false };

  const sourceKey = LEGACY_STORAGE_KEY(userId);
  let raw = null;
  try {
    raw = localStorage.getItem(sourceKey);
  } catch {
    return { migrated: false };
  }
  if (!raw) return { migrated: false };

  try {
    const migRef = doc(db, COLLECTIONS.migrations, userId);
    const migSnap = await getDoc(migRef);
    if (migSnap.exists()) return { migrated: false, alreadyMigrated: true };

    let parsed = null;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return { migrated: false };
    }

    const blockStatuses = parsed?.blockStatuses || {};
    const subTopicDone = parsed?.subTopicDone || {};
    const userNotes = parsed?.userNotes || {};
    const hasProgress =
      Object.keys(blockStatuses).length > 0 ||
      Object.keys(subTopicDone).length > 0 ||
      Object.keys(userNotes).length > 0 ||
      (Array.isArray(parsed?.customTracks) && parsed.customTracks.length > 0);

    if (!hasProgress) {
      await setDoc(migRef, { user_id: userId, source_key: sourceKey, migrated_at: new Date().toISOString() });
      return { migrated: false, empty: true };
    }

    const now = new Date().toISOString();
    const roadmapId = uuid();
    const roadmap = {
      id: roadmapId,
      user_id: userId,
      title: 'My Migrated Roadmap',
      description: 'Automatically imported from your previous browser-saved progress.',
      level: 'intermediate',
      is_archived: false,
      version: 1,
      last_opened_at: now,
      created_at: now,
      updated_at: now,
    };

    const customTracks = (parsed?.customTracks || []).filter(
      (t) => t.id !== 'career-prep' && !String(t.title || '').toLowerCase().includes('interview prep')
    );

    const migratedRows = [];
    let modIdx = 0;

    for (const track of customTracks) {
      const modId = uuid();
      migratedRows.push({
        id: modId,
        roadmap_id: roadmapId,
        user_id: userId,
        parent_id: null,
        item_type: 'module',
        title: String(track.title || 'Custom Track'),
        description: String(track.description || ''),
        difficulty: 'intermediate',
        estimated_hours: 0,
        resources: [],
        notes: '',
        status: 'not_started',
        order_index: modIdx++,
      });

      (track.blocks || []).forEach((b, bi) => {
        const tpId = uuid();
        migratedRows.push({
          id: tpId,
          roadmap_id: roadmapId,
          user_id: userId,
          parent_id: modId,
          item_type: 'topic',
          title: String(b.title || `Topic ${bi + 1}`),
          description: String(b.summary || ''),
          difficulty: 'intermediate',
          estimated_hours: Number(b.estimatedHours) || 6,
          resources: [],
          notes: String(userNotes[b.id] || ''),
          status: normalizeStatus(blockStatuses[b.id]),
          order_index: bi,
        });

        const leftItems = b.leftBranch?.items || [];
        const rightItems = b.rightBranch?.items || [];
        [
          ...leftItems.map((it) => ({ ...it, side: 'left', label: b.leftBranch?.label || 'CONCEPTS' })),
          ...rightItems.map((it) => ({ ...it, side: 'right', label: b.rightBranch?.label || 'PRACTICE' })),
        ].forEach((it, si) => {
          migratedRows.push({
            id: uuid(),
            roadmap_id: roadmapId,
            user_id: userId,
            parent_id: tpId,
            item_type: 'subtopic',
            title: String(it.title || 'Subtopic'),
            description: String(it.note || ''),
            difficulty: 'beginner',
            estimated_hours: 1.5,
            resources: [],
            notes: String(userNotes[it.id] || ''),
            status: subTopicDone[it.id] ? 'done' : 'not_started',
            order_index: si,
            branch_side: it.side,
            branch_label: it.label,
          });
        });
      });
    }

    if (migratedRows.length === 0) {
      const starter = getTemplateById('fullstack') || ROADMAP_LIBRARY_TEMPLATES[0];
      if (starter) {
        migratedRows.push(
          ...flattenTemplateModules(starter.modules, {
            roadmapId,
            userId,
            sourceTemplateId: starter.id,
            startOrder: 0,
          })
        );
      }
    }

    const ops = [
      { type: 'set', ref: doc(db, COLLECTIONS.roadmaps, roadmapId), data: roadmap },
      ...migratedRows.map((r) => ({ type: 'set', ref: doc(db, COLLECTIONS.items, r.id), data: r })),
      {
        type: 'set',
        ref: migRef,
        data: {
          user_id: userId,
          source_key: sourceKey,
          imported_roadmap_id: roadmapId,
          migrated_at: now,
        },
      },
    ];
    await commitBatchedWrites(ops);
    return { migrated: true, roadmapId };
  } catch (err) {
    return { migrated: false, error: formatDbError(err) };
  }
}
