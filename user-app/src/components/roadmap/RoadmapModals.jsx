import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Trash2, ExternalLink, Sparkles, Check, AlertTriangle, Search, Loader2, RefreshCw } from 'lucide-react';
import { gatewayPost, AI_ROUTES } from '../../utils/aiClient.js';
import { CREDIT_COSTS } from '../../config/creditConfig.js';
import { STATUS_OPTIONS, STATUS_LABELS } from '../../services/roadmapService.js';
import { DIFFICULTIES, ROADMAP_CATEGORIES, searchTemplates } from '../../data/roadmapLibrary/index.js';
import { findCuratedResources } from '../../data/curatedResources.js';

const MODAL_BACKDROP =
  'fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17221B]/40 dark:bg-black/60 backdrop-blur-xs';

export const ConfirmDialog = ({ open, title, message, confirmLabel = 'Delete', danger = true, onConfirm, onCancel }) => (
  <AnimatePresence>
    {open && (
      <div className={MODAL_BACKDROP}>
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 shadow-2xl p-6 space-y-4"
        >
          <div className="flex items-start gap-3">
            {danger && (
              <div className="p-2 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <AlertTriangle className="w-4 h-4" />
              </div>
            )}
            <div>
              <h3 className="text-base font-bold text-[#17221B] dark:text-[#F0EEEC]">{title}</h3>
              <p className="text-xs text-[#667168] dark:text-[#A8A6A3] mt-1 leading-relaxed">{message}</p>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-3.5 py-2 rounded-xl text-xs font-medium text-[#667168] hover:bg-[#F7F8F3] dark:hover:bg-white/10"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className={`px-4 py-2 rounded-xl text-xs font-semibold text-white ${
                danger ? 'bg-rose-600 hover:bg-rose-700' : 'bg-[#2F6B4F] dark:bg-[#DC443C]'
              }`}
            >
              {confirmLabel}
            </button>
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

export const CreateBlankModal = ({ open, onClose, onCreate, isBusy = false }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [level, setLevel] = useState('beginner');

  useEffect(() => {
    if (open) {
      setTitle('');
      setDescription('');
      setLevel('beginner');
    }
  }, [open]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreate({ title: title.trim(), description: description.trim(), level });
  };

  return (
    <AnimatePresence>
      {open && (
        <div className={MODAL_BACKDROP}>
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="w-full max-w-md rounded-3xl bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-[#17221B] dark:text-[#F0EEEC]">New Blank Roadmap</h3>
                <p className="text-xs text-[#667168] dark:text-[#A8A6A3] mt-0.5">
                  Start from an empty canvas and add modules, topics, or import from templates.
                </p>
              </div>
              <button type="button" onClick={onClose} className="p-1 text-[#667168] hover:text-[#17221B] dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Title *</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Backend Engineer 2027 Plan"
                  className="w-full px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/25"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What do you want to achieve?"
                  className="w-full px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/25"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Starting Level</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs capitalize focus:outline-none"
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={onClose} className="px-3.5 py-2 rounded-xl text-xs font-medium text-[#667168] hover:bg-[#F7F8F3] dark:hover:bg-white/10">
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isBusy || !title.trim()}
                  className="px-4 py-2 rounded-xl bg-[#2F6B4F] dark:bg-[#DC443C] text-white text-xs font-semibold disabled:opacity-50"
                >
                  {isBusy ? 'Creating...' : 'Create Roadmap'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

function buildGraphNodesFromTopics(topics = []) {
  const nodes = [];
  topics.forEach((t, ti) => {
    const topicId = t.id || `ai-tp-${ti + 1}`;
    nodes.push({
      id: topicId,
      type: 'topic',
      title: t.title,
      parentId: null,
      order: ti,
      side: 'center',
      badge: t.badge || 'recommended',
      level: t.level || 'beginner',
      estimatedHours: Number(t.estimatedHours) || 6,
      description: t.description || '',
      resources: findCuratedResources(t.title, 2),
      notes: '',
      status: 'not_started',
    });

    const subs = Array.isArray(t.subtopics) ? t.subtopics : [];
    const groups = new Map();
    const ungrouped = [];

    subs.forEach((s) => {
      const side = s.side === 'right' ? 'right' : 'left';
      if (s.group) {
        const key = `${side}::${s.group.toLowerCase()}`;
        if (!groups.has(key)) groups.set(key, { side, title: s.group, items: [] });
        groups.get(key).items.push(s);
      } else {
        ungrouped.push({ ...s, side });
      }
    });

    let childOrder = 0;
    for (const grp of groups.values()) {
      if (grp.items.length >= 2) {
        const grpId = `ai-grp-${topicId}-${childOrder}`;
        nodes.push({
          id: grpId,
          type: 'group',
          title: grp.title,
          parentId: topicId,
          order: childOrder++,
          side: grp.side,
          badge: null,
          level: 'beginner',
          estimatedHours: 0,
          description: '',
          resources: [],
          notes: '',
          status: 'not_started',
        });
        grp.items.forEach((s, si) => {
          nodes.push({
            id: `ai-sub-${grpId}-${si}`,
            type: 'subtopic',
            title: s.title,
            parentId: grpId,
            order: si,
            side: grp.side,
            badge: s.badge || 'recommended',
            level: t.level || 'beginner',
            estimatedHours: Number(s.estimatedHours) || 2,
            description: s.description || '',
            resources: findCuratedResources(s.title, 1),
            notes: '',
            status: 'not_started',
          });
        });
      } else {
        grp.items.forEach((s) => ungrouped.push({ ...s, side: grp.side }));
      }
    }

    ungrouped.forEach((s) => {
      nodes.push({
        id: `ai-sub-${topicId}-${childOrder}`,
        type: 'subtopic',
        title: s.title,
        parentId: topicId,
        order: childOrder++,
        side: s.side,
        badge: s.badge || 'recommended',
        level: t.level || 'beginner',
        estimatedHours: Number(s.estimatedHours) || 2,
        description: s.description || '',
        resources: findCuratedResources(s.title, 1),
        notes: '',
        status: 'not_started',
      });
    });
  });
  return nodes;
}

export const AICreateRoadmapModal = ({ open, onClose, onSaveBlueprint }) => {
  const [goal, setGoal] = useState('');
  const [level, setLevel] = useState('beginner');
  const [weeklyHours, setWeeklyHours] = useState(8);
  const [targetDeadline, setTargetDeadline] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);
  const [batches, setBatches] = useState([]); // [{ index, topicIds, status: 'pending'|'loading'|'done'|'error', error? }]
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setError('');
      setPreview(null);
      setBatches([]);
      setIsGenerating(false);
      setIsSaving(false);
    }
  }, [open]);

  const cost = CREDIT_COSTS.ROADMAP_CREATE || 0;

  const runBatch = async (batchIndex, topicSlice, outlineContext, existingTitles = []) => {
    setBatches((prev) =>
      prev.map((b) => (b.index === batchIndex ? { ...b, status: 'loading', error: '' } : b))
    );
    try {
      const res = await gatewayPost(AI_ROUTES.ROADMAP_EXPAND_BATCH, {
        goal: outlineContext.goal,
        level: outlineContext.level,
        weeklyHours: outlineContext.weeklyHours,
        batchTopics: topicSlice.map((t) => ({ id: t.id, title: t.title, description: t.description })),
        existingSubtopicTitles: existingTitles,
      });

      const expMap = new Map((res?.expansions || []).map((e) => [e.topicId, e.subtopics || []]));
      setPreview((p) => {
        if (!p) return p;
        return {
          ...p,
          topics: p.topics.map((t) =>
            expMap.has(t.id) ? { ...t, subtopics: expMap.get(t.id) } : t
          ),
        };
      });
      setBatches((prev) =>
        prev.map((b) => (b.index === batchIndex ? { ...b, status: 'done', error: '' } : b))
      );
      return Array.from(expMap.values()).flat().map((s) => s.title);
    } catch (err) {
      setBatches((prev) =>
        prev.map((b) =>
          b.index === batchIndex
            ? { ...b, status: 'error', error: err?.message || 'Batch expansion failed.' }
            : b
        )
      );
      return [];
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!goal.trim()) return;
    setIsGenerating(true);
    setError('');
    try {
      const data = await gatewayPost(AI_ROUTES.ROADMAP_OUTLINE, {
        goal: goal.trim(),
        level,
        weeklyHours: Number(weeklyHours) || 8,
        targetDeadline: targetDeadline || undefined,
      });
      const outline = data?.outline;
      if (!outline?.topics?.length) {
        throw new Error('AI returned an incomplete outline. Please try again. No credits were charged.');
      }

      const initialTopics = outline.topics.map((t) => ({ ...t, subtopics: [] }));
      const ctx = {
        goal: goal.trim(),
        level,
        weeklyHours: Number(weeklyHours) || 8,
        targetDeadline: targetDeadline || null,
      };
      setPreview({
        ...outline,
        ...ctx,
        topics: initialTopics,
      });
      setIsGenerating(false);

      // Chunk topics into batches of 4 for progressive Pass 2 expansion
      const chunkSize = 4;
      const chunkList = [];
      for (let i = 0; i < initialTopics.length; i += chunkSize) {
        chunkList.push({
          index: chunkList.length,
          topicSlice: initialTopics.slice(i, i + chunkSize),
          topicIds: initialTopics.slice(i, i + chunkSize).map((t) => t.id),
          status: 'pending',
          error: '',
        });
      }
      setBatches(chunkList.map(({ topicSlice: _ts, ...rest }) => rest));

      const usedSubTitles = [];
      for (const chunk of chunkList) {
        const added = await runBatch(chunk.index, chunk.topicSlice, ctx, usedSubTitles);
        usedSubTitles.push(...added);
      }
    } catch (err) {
      setError(err?.message || 'Failed to generate outline. No credits were charged.');
      setIsGenerating(false);
    }
  };

  const handleRetryBatch = async (batch) => {
    if (!preview) return;
    const topicSlice = preview.topics.filter((t) => batch.topicIds.includes(t.id));
    const existing = preview.topics.flatMap((t) => (t.subtopics || []).map((s) => s.title));
    await runBatch(batch.index, topicSlice, preview, existing);
  };

  const handleSave = async () => {
    if (!preview) return;
    setIsSaving(true);
    setError('');
    try {
      const nodes = buildGraphNodesFromTopics(preview.topics);
      await onSaveBlueprint({
        isGraph: true,
        title: preview.title,
        description: preview.description || '',
        goal: preview.goal,
        level: preview.level,
        weeklyHours: preview.weeklyHours,
        targetDeadline: preview.targetDeadline,
        related: preview.related || [],
        faq: preview.faq || [],
        nodes,
      });
      onClose();
    } catch (err) {
      setError(err?.message || 'Could not save generated roadmap.');
    } finally {
      setIsSaving(false);
    }
  };

  const updateTopicTitle = (ti, val) => {
    setPreview((p) => ({
      ...p,
      topics: p.topics.map((t, i) => (i === ti ? { ...t, title: val } : t)),
    }));
  };

  const removeTopic = (ti) => {
    setPreview((p) => ({
      ...p,
      topics: p.topics.filter((_, i) => i !== ti),
    }));
  };

  const totalSubtopicsCount = (preview?.topics || []).reduce(
    (sum, t) => sum + (t.subtopics?.length || 0),
    0
  );
  const doneBatches = batches.filter((b) => b.status === 'done').length;
  const isExpanding = batches.some((b) => b.status === 'loading' || b.status === 'pending');

  return (
    <AnimatePresence>
      {open && (
        <div className={MODAL_BACKDROP}>
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="w-full max-w-xl max-h-[88vh] flex flex-col rounded-3xl bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 shadow-2xl overflow-hidden"
          >
            <div className="p-6 border-b border-[#DDE3DD] dark:border-white/10 flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#2F6B4F] dark:text-[#F47167]" />
                  <h3 className="text-base font-bold text-[#17221B] dark:text-[#F0EEEC]">Create Roadmap with AI</h3>
                </div>
                <p className="text-xs text-[#667168] dark:text-[#A8A6A3] mt-0.5">
                  Cost: {cost > 0 ? `${cost} credits (charged only on success)` : '0 credits (credit charging currently disabled)'}
                </p>
              </div>
              <button type="button" onClick={onClose} className="p-1 text-[#667168] hover:text-[#17221B] dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {!preview ? (
                <form id="ai-create-form" onSubmit={handleGenerate} className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Learning Goal *</label>
                    <input
                      required
                      value={goal}
                      onChange={(e) => setGoal(e.target.value)}
                      placeholder="e.g., Become a Cloud DevOps Engineer using Docker & Kubernetes"
                      className="w-full px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/25"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1">Current Level</label>
                      <select
                        value={level}
                        onChange={(e) => setLevel(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs capitalize"
                      >
                        {DIFFICULTIES.map((d) => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Weekly Hours</label>
                      <input
                        type="number"
                        min={1}
                        max={80}
                        value={weeklyHours}
                        onChange={(e) => setWeeklyHours(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Target Deadline</label>
                      <input
                        type="date"
                        value={targetDeadline}
                        onChange={(e) => setTargetDeadline(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs"
                      />
                    </div>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Roadmap Title (editable preview)</label>
                    <input
                      value={preview.title}
                      onChange={(e) => setPreview((p) => ({ ...p, title: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-sm font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={preview.description || ''}
                      onChange={(e) => setPreview((p) => ({ ...p, description: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs"
                    />
                  </div>
                  {/* Progressive Pass 2 Batch Status */}
                  {batches.length > 0 && (
                    <div className="rounded-2xl bg-[#D8E8DC]/45 dark:bg-[#231615] border border-[#2F6B4F]/25 dark:border-[#F0584D]/30 p-3 space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-semibold text-[#17221B] dark:text-[#E5E3E1]">
                        <span className="inline-flex items-center gap-1.5">
                          {isExpanding && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2F6B4F] dark:text-[#F47167]" />}
                          {isExpanding
                            ? `Expanding subtopics (${doneBatches}/${batches.length} batches)...`
                            : `Expanded ${preview.topics.length} topics · ${totalSubtopicsCount} subtopics`}
                        </span>
                        <span className="font-mono">{doneBatches}/{batches.length}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/70 dark:bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0584D] dark:to-[#C45C53] transition-all duration-300"
                          style={{ width: `${Math.round((doneBatches / Math.max(1, batches.length)) * 100)}%` }}
                        />
                      </div>
                      {batches
                        .filter((b) => b.status === 'error')
                        .map((b) => (
                          <div key={b.index} className="flex items-center justify-between gap-2 text-[11px] text-rose-700 dark:text-rose-300 pt-1">
                            <span>Batch {b.index + 1} failed: {b.error}</span>
                            <button
                              type="button"
                              onClick={() => handleRetryBatch(b)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-600 text-white font-semibold flex-shrink-0"
                            >
                              <RefreshCw className="w-3 h-3" /> Retry Batch
                            </button>
                          </div>
                        ))}
                    </div>
                  )}

                  <div className="space-y-2.5">
                    <p className="text-[11px] font-mono uppercase tracking-wider text-[#2F6B4F] dark:text-[#F47167] font-bold">
                      Topics ({preview.topics.length}) · Subtopics ({totalSubtopicsCount})
                    </p>
                    {preview.topics.map((tp, ti) => (
                      <div key={tp.id || ti} className="rounded-2xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 p-3 space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono text-[#667168] w-5">{ti + 1}.</span>
                          <input
                            value={tp.title}
                            onChange={(e) => updateTopicTitle(ti, e.target.value)}
                            className="flex-1 px-2.5 py-1 rounded-lg bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 text-xs font-bold"
                          />
                          <span className="text-[10px] font-mono text-[#2F6B4F] dark:text-[#F47167] whitespace-nowrap">
                            {tp.subtopics?.length || 0} sub
                          </span>
                          <button
                            type="button"
                            onClick={() => removeTopic(ti)}
                            className="p-1.5 text-[#667168] hover:text-rose-600"
                            title="Remove topic"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {tp.subtopics?.length > 0 && (
                          <div className="flex flex-wrap gap-1 pl-6">
                            {tp.subtopics.map((s, si) => (
                              <span
                                key={si}
                                className="px-2 py-0.5 rounded-md bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 text-[10px] text-[#667168] dark:text-[#A8A6A3]"
                              >
                                {s.group ? `${s.group}: ` : ''}{s.title}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-500/30 p-3 text-xs text-rose-700 dark:text-rose-200">
                  {error}
                </div>
              )}
            </div>

            <div className="p-4 border-t border-[#DDE3DD] dark:border-white/10 flex items-center justify-between gap-2 bg-[#F7F8F3]/60 dark:bg-[#131316]">
              {preview ? (
                <>
                  <button
                    type="button"
                    onClick={() => setPreview(null)}
                    className="px-3.5 py-2 rounded-xl text-xs font-medium text-[#667168] hover:bg-white dark:hover:bg-white/10"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={isSaving || !preview.topics?.length}
                    onClick={handleSave}
                    className="px-4 py-2 rounded-xl bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] text-white text-xs font-semibold disabled:opacity-50"
                  >
                    {isSaving ? 'Saving...' : isExpanding ? 'Save Progress Now' : 'Save Roadmap'}
                  </button>
                </>
              ) : (
                <>
                  <button type="button" onClick={onClose} className="px-3.5 py-2 rounded-xl text-xs font-medium text-[#667168]">
                    Cancel
                  </button>
                  <button
                    type="submit"
                    form="ai-create-form"
                    disabled={isGenerating || !goal.trim()}
                    className="px-4 py-2 rounded-xl bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] text-white text-xs font-semibold disabled:opacity-50"
                  >
                    {isGenerating ? 'Generating Preview...' : 'Generate Preview'}
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export const AIEnhanceModal = ({ open, onClose, roadmap, tree = [], onAcceptSuggestion }) => {
  const [focus, setFocus] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [handled, setHandled] = useState({}); // { [id]: 'accepted' | 'rejected' }

  useEffect(() => {
    if (open) {
      setError('');
      setSuggestions([]);
      setHandled({});
    }
  }, [open]);

  const cost = CREDIT_COSTS.ROADMAP_ENHANCE || 0;

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!roadmap) return;
    setIsLoading(true);
    setError('');
    setSuggestions([]);
    setHandled({});
    try {
      const data = await gatewayPost(AI_ROUTES.ROADMAP_ENHANCE, {
        roadmapTitle: roadmap.title,
        goal: roadmap.goal || roadmap.title,
        level: roadmap.level || 'intermediate',
        focus: focus.trim(),
        existingModules: tree.map((m) => ({
          id: m.id,
          title: m.title,
          topics: (m.children || []).map((t) => ({ id: t.id, title: t.title })),
        })),
      });
      if (!data?.suggestions?.length) {
        throw new Error('No enhancement suggestions were returned. No credits were charged.');
      }
      setSuggestions(data.suggestions);
    } catch (err) {
      setError(err?.message || 'AI Enhance failed. No credits were charged.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccept = async (sug) => {
    try {
      await onAcceptSuggestion(sug);
      setHandled((h) => ({ ...h, [sug.id]: 'accepted' }));
    } catch (err) {
      setError(err?.message || 'Could not apply suggestion.');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className={MODAL_BACKDROP}>
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="w-full max-w-xl max-h-[85vh] flex flex-col rounded-3xl bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 shadow-2xl overflow-hidden"
          >
            <div className="p-6 border-b border-[#DDE3DD] dark:border-white/10 flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-[#17221B] dark:text-[#F0EEEC] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#2F6B4F] dark:text-[#F47167]" />
                  AI Enhance Suggestions
                </h3>
                <p className="text-xs text-[#667168] dark:text-[#A8A6A3] mt-0.5">
                  Review each suggestion individually. Your existing edits and notes are never overwritten. ·{' '}
                  {cost > 0 ? `${cost} credits` : '0 credits (disabled)'}
                </p>
              </div>
              <button type="button" onClick={onClose} className="p-1 text-[#667168] hover:text-[#17221B] dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <form onSubmit={handleAnalyze} className="flex gap-2">
                <input
                  value={focus}
                  onChange={(e) => setFocus(e.target.value)}
                  placeholder="Optional focus (e.g., add testing, security, real projects)..."
                  className="flex-1 px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/25"
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-4 py-2 rounded-xl bg-[#2F6B4F] dark:bg-[#DC443C] text-white text-xs font-semibold disabled:opacity-50 whitespace-nowrap"
                >
                  {isLoading ? 'Analyzing...' : 'Get Suggestions'}
                </button>
              </form>

              {error && (
                <div className="rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-500/30 p-3 text-xs text-rose-700 dark:text-rose-200">
                  {error}
                </div>
              )}

              {suggestions.map((sug, idx) => {
                const state = handled[sug.id];
                return (
                  <div
                    key={sug.id || idx}
                    className={`rounded-2xl border p-4 space-y-2 transition-opacity ${
                      state === 'rejected'
                        ? 'opacity-45 bg-[#F7F8F3] dark:bg-[#101012] border-[#DDE3DD] dark:border-white/10'
                        : 'bg-[#F7F8F3] dark:bg-[#17171A] border-[#DDE3DD] dark:border-white/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#2F6B4F] dark:text-[#F47167]">
                          {sug.kind === 'add_module' ? 'Add Module' : `Add Topic → ${sug.targetModuleTitle || 'Module'}`}
                        </span>
                        <h4 className="text-sm font-bold text-[#17221B] dark:text-[#F0EEEC] mt-0.5">
                          {sug.payload?.title}
                        </h4>
                      </div>
                      {state === 'accepted' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#D8E8DC]/70 text-[#2F6B4F] dark:bg-[#F0584D]/15 dark:text-[#E5E3E1] border border-[#2F6B4F]/20 dark:border-[#F0584D]/30 text-[10px] font-bold">
                          <Check className="w-3 h-3" /> Added
                        </span>
                      ) : state === 'rejected' ? (
                        <span className="text-[10px] font-semibold text-[#667168]">Rejected</span>
                      ) : (
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => handleAccept(sug)}
                            className="px-2.5 py-1 rounded-lg bg-[#2F6B4F] dark:bg-[#DC443C] text-white text-[11px] font-semibold"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => setHandled((h) => ({ ...h, [sug.id]: 'rejected' }))}
                            className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/15 text-[11px] font-medium text-[#667168]"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-[#667168] dark:text-[#A8A6A3]">{sug.reason}</p>
                    {sug.payload?.description && (
                      <p className="text-[11px] text-[#667168] dark:text-[#969491] italic">{sug.payload.description}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export const ImportFromTemplateModal = ({ open, onClose, templates = [], modules = [], onImportModule, onImportTopic }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedTpl, setSelectedTpl] = useState(null);
  const [targetModuleId, setTargetModuleId] = useState('');

  useEffect(() => {
    if (open) {
      setTargetModuleId(modules[0]?.id || '');
      setSelectedTpl(null);
    }
  }, [open, modules]);

  const list = searchTemplates(templates, query, category);

  return (
    <AnimatePresence>
      {open && (
        <div className={MODAL_BACKDROP}>
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 shadow-2xl overflow-hidden"
          >
            <div className="p-5 border-b border-[#DDE3DD] dark:border-white/10 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#17221B] dark:text-[#F0EEEC]">
                  Import from Other Templates
                </h3>
                <p className="text-xs text-[#667168] dark:text-[#A8A6A3]">
                  Add a whole module or a single topic into your current roadmap.
                </p>
              </div>
              <button type="button" onClick={onClose} className="p-1 text-[#667168] hover:text-[#17221B] dark:hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 border-b border-[#DDE3DD] dark:border-white/10 space-y-2.5 bg-[#F7F8F3]/50 dark:bg-[#131316]">
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-[#667168] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search templates..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-white dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs"
                  />
                </div>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs"
                >
                  <option value="All">All categories</option>
                  {ROADMAP_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              {modules.length > 0 && (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[#667168] dark:text-[#A8A6A3]">Target module for topics:</span>
                  <select
                    value={targetModuleId}
                    onChange={(e) => setTargetModuleId(e.target.value)}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs"
                  >
                    {modules.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
                  </select>
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {selectedTpl ? (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setSelectedTpl(null)}
                    className="text-xs font-semibold text-[#2F6B4F] dark:text-[#F47167] hover:underline"
                  >
                    ← Back to template list
                  </button>
                  <h4 className="text-sm font-bold text-[#17221B] dark:text-[#F0EEEC]">{selectedTpl.title}</h4>
                  {(selectedTpl.modules || []).map((m, mi) => (
                    <div key={mi} className="rounded-2xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 p-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#17221B] dark:text-[#F0EEEC]">{m.title}</span>
                        <button
                          type="button"
                          onClick={() => onImportModule(selectedTpl.id, m)}
                          className="px-2.5 py-1 rounded-lg bg-[#2F6B4F] dark:bg-[#DC443C] text-white text-[11px] font-semibold"
                        >
                          + Import Module
                        </button>
                      </div>
                      <div className="space-y-1.5">
                        {(m.topics || []).map((tp, ti) => (
                          <div key={ti} className="flex items-center justify-between gap-2 rounded-lg bg-white dark:bg-[#0E0E10] px-2.5 py-1.5 border border-[#DDE3DD] dark:border-white/10">
                            <span className="text-[11.5px] font-medium truncate">{tp.title}</span>
                            <button
                              type="button"
                              disabled={!targetModuleId}
                              onClick={() => onImportTopic(selectedTpl.id, targetModuleId, tp)}
                              className="px-2 py-0.5 rounded bg-[#D8E8DC]/70 dark:bg-white/10 text-[#2F6B4F] dark:text-[#F47167] text-[10px] font-bold disabled:opacity-40 whitespace-nowrap"
                            >
                              + Topic
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {list.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTpl(t)}
                      className="text-left rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 p-3 hover:border-[#2F6B4F]/50 dark:hover:border-[#F0584D]/50 transition-colors"
                    >
                      <span className="text-[10px] font-mono uppercase text-[#2F6B4F] dark:text-[#F47167] font-bold">{t.category}</span>
                      <p className="text-xs font-bold text-[#17221B] dark:text-[#F0EEEC] mt-0.5">{t.title}</p>
                      <p className="text-[11px] text-[#667168] dark:text-[#969491] mt-0.5">{(t.modules || []).length} modules</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const BADGE_OPTIONS = [
  { id: '', label: 'None' },
  { id: 'recommended', label: 'Recommended' },
  { id: 'alternative', label: 'Alternative' },
  { id: 'learn_anytime', label: 'Learn anytime' },
];

export const ItemDetailDrawer = ({ item, readOnly = false, onClose, onSave, onQuickStatus, onRequestDelete }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState('beginner');
  const [hours, setHours] = useState(0);
  const [status, setStatus] = useState('not_started');
  const [badge, setBadge] = useState('');
  const [notes, setNotes] = useState('');
  const [resources, setResources] = useState([]);
  const [newResTitle, setNewResTitle] = useState('');
  const [newResUrl, setNewResUrl] = useState('');

  useEffect(() => {
    if (item) {
      setTitle(item.title || '');
      setDescription(item.description || '');
      setDifficulty(item.difficulty || item.level || 'beginner');
      setHours(item.estimated_hours ?? item.estimatedHours ?? 0);
      setStatus(item.status || 'not_started');
      setBadge(item.badge || '');
      setNotes(item.notes || '');
      setResources(Array.isArray(item.resources) ? item.resources : []);
      setNewResTitle('');
      setNewResUrl('');
    }
  }, [item]);

  const handleAddResource = () => {
    const url = newResUrl.trim();
    if (!url) return;
    const label = newResTitle.trim() || url;
    const safeUrl = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    setResources((prev) => [...prev, { title: label, url: safeUrl }]);
    setNewResTitle('');
    setNewResUrl('');
  };

  const handleSave = () => {
    if (!item || !title.trim()) return;
    onSave(item.id, {
      title: title.trim(),
      description,
      difficulty,
      estimated_hours: Math.max(0, Number(hours) || 0),
      status,
      badge: badge || null,
      notes,
      resources,
    });
  };

  return (
    <AnimatePresence>
      {item && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#17221B]/30 dark:bg-black/55 backdrop-blur-[1px]"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative w-full max-w-md bg-white dark:bg-[#0E0E10] border-l border-[#DDE3DD] dark:border-white/10 shadow-2xl p-6 overflow-y-auto flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#2F6B4F] dark:text-[#F47167] font-bold">
                  {item.item_type || item.type}
                </span>
                <h2 className="text-lg font-bold text-[#17221B] dark:text-[#F0EEEC] mt-0.5 leading-snug">
                  {readOnly ? 'Details' : 'Edit Details'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl text-[#667168] hover:text-[#17221B] dark:hover:text-white hover:bg-[#F7F8F3] dark:hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {readOnly ? (
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-[#17221B] dark:text-[#F0EEEC] leading-snug">
                    {title}
                  </h3>
                  {description && (
                    <p className="mt-1.5 text-xs text-[#667168] dark:text-[#A8A6A3] leading-relaxed whitespace-pre-wrap">
                      {description}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="px-2.5 py-1 rounded-lg bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 font-semibold capitalize">
                    {difficulty}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 font-mono">
                    ~{hours || 0}h
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 font-semibold">
                    {STATUS_LABELS[status] || 'Not started'}
                  </span>
                  {badge && (
                    <span className="px-2.5 py-1 rounded-lg bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 font-medium">
                      {BADGE_OPTIONS.find((b) => b.id === badge)?.label || badge}
                    </span>
                  )}
                </div>

                {notes && (
                  <div className="space-y-1 pt-2 border-t border-[#DDE3DD] dark:border-white/10">
                    <span className="block text-xs font-semibold">Notes</span>
                    <p className="text-xs text-[#667168] dark:text-[#A8A6A3] whitespace-pre-wrap leading-relaxed">
                      {notes}
                    </p>
                  </div>
                )}

                {resources.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-[#DDE3DD] dark:border-white/10">
                    <span className="block text-xs font-semibold">Resource Links</span>
                    {resources.map((res, idx) => (
                      <a
                        key={idx}
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#2F6B4F] dark:text-[#F47167] hover:underline truncate"
                      >
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">{res.title || res.url}</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <>
                <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs capitalize"
                  >
                    {DIFFICULTIES.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Est. Hours</label>
                  <input
                    type="number"
                    min={0}
                    step="0.5"
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Progress Status</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {STATUS_OPTIONS.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        setStatus(st);
                        onQuickStatus?.(item.id, st);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        status === st
                          ? st === 'done'
                            ? 'bg-[#2F6B4F] dark:bg-[#DC443C] text-white border-transparent'
                            : st === 'learning'
                            ? 'bg-[#E7B65A] text-[#17221B] border-transparent'
                            : st === 'skipped'
                            ? 'bg-[#17221B] dark:bg-white/25 text-white border-transparent'
                            : 'bg-[#2F6B4F]/15 dark:bg-white/15 text-[#17221B] dark:text-white border-[#2F6B4F]/30'
                          : 'bg-[#F7F8F3] dark:bg-[#17171A] border-[#DDE3DD] dark:border-white/10 text-[#667168] dark:text-[#C8C3BC]'
                      }`}
                    >
                      {STATUS_LABELS[st]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Badge</label>
                <select
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs"
                >
                  {BADGE_OPTIONS.map((b) => (
                    <option key={b.id || 'none'} value={b.id}>{b.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Personal Notes</label>
                <textarea
                  rows={4}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Write takeaways, reminders, or questions..."
                  className="w-full px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs"
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-[#DDE3DD] dark:border-white/10">
                <label className="block text-xs font-semibold">Resource Links</label>
                {resources.map((res, idx) => (
                  <div key={idx} className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10">
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-[#2F6B4F] dark:text-[#F47167] hover:underline truncate inline-flex items-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{res.title || res.url}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setResources((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-[#667168] hover:text-rose-600"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                <div className="flex flex-col gap-1.5">
                  <input
                    value={newResTitle}
                    onChange={(e) => setNewResTitle(e.target.value)}
                    placeholder="Link title (e.g., MDN Docs)"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs"
                  />
                  <div className="flex gap-1.5">
                    <input
                      value={newResUrl}
                      onChange={(e) => setNewResUrl(e.target.value)}
                      placeholder="https://..."
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleAddResource}
                      className="px-3 py-1.5 rounded-lg bg-[#D8E8DC] dark:bg-white/10 text-[#17221B] dark:text-white text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> Add
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-auto pt-4 border-t border-[#DDE3DD] dark:border-white/10 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onRequestDelete(item)}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="px-4 py-2 rounded-xl bg-[#2F6B4F] dark:bg-[#DC443C] text-white text-xs font-semibold hover:opacity-95"
              >
                Save Changes
              </button>
            </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
