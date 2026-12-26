import React, { useState } from 'react';
import { Sparkles, Trash2, Loader2, RefreshCw, ArrowLeft, BookOpen } from 'lucide-react';
import { gatewayPost, AI_ROUTES } from '../../utils/aiClient.js';
import { CREDIT_COSTS } from '../../config/creditConfig.js';
import { DIFFICULTIES } from '../../data/roadmapLibrary/index.js';
import { findCuratedResources } from '../../data/curatedResources.js';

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

const AICreateRoadmapView = ({ onSaveBlueprint, onExploreLibrary }) => {
  const [goal, setGoal] = useState('');
  const [level, setLevel] = useState('beginner');
  const [weeklyHours, setWeeklyHours] = useState(8);
  const [targetDeadline, setTargetDeadline] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);
  const [batches, setBatches] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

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
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-3xl bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-[0_4px_24px_rgba(23,34,27,0.03)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.45)]">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#2F6B4F] dark:text-[#F47167]" />
            <h2 className="text-lg font-bold text-[#17221B] dark:text-[#F0EEEC] tracking-tight">
              Create Roadmap with AI
            </h2>
          </div>
          <p className="text-xs text-[#667168] dark:text-[#A8A6A3]">
            Describe your learning goal and let AI generate a structured roadmap with topics, subtopics, and curated resources.
          </p>
          <p className="text-[11px] font-mono text-[#2F6B4F] dark:text-[#F47167] pt-0.5">
            Cost: {cost > 0 ? `${cost} credits (charged only on success)` : '0 credits (credit charging currently disabled)'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {preview && (
            <button
              type="button"
              onClick={() => setPreview(null)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] text-[#17221B] dark:text-[#F0EEEC] text-xs font-semibold border border-[#DDE3DD] dark:border-white/10 hover:bg-[#D8E8DC]/40 dark:hover:bg-white/10 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Edit Prompt</span>
            </button>
          )}
          {onExploreLibrary && (
            <button
              type="button"
              onClick={onExploreLibrary}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] text-[#17221B] dark:text-[#F0EEEC] text-xs font-semibold border border-[#DDE3DD] dark:border-white/10 hover:bg-[#D8E8DC]/40 dark:hover:bg-white/10 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Explore Library</span>
            </button>
          )}
        </div>
      </section>

      {/* Main Body */}
      <section className="rounded-3xl bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 p-6 sm:p-8 shadow-[0_4px_24px_rgba(23,34,27,0.03)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.45)] space-y-6">
        {!preview ? (
          <form onSubmit={handleGenerate} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold mb-1.5 text-[#17221B] dark:text-[#F0EEEC]">
                Learning Goal *
              </label>
              <input
                required
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                placeholder="e.g., Become a Cloud DevOps Engineer using Docker & Kubernetes"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#17221B] dark:text-[#F0EEEC] placeholder-[#667168] dark:placeholder-[#969491] focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/25 dark:focus:ring-[#F0584D]/35"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5 text-[#17221B] dark:text-[#F0EEEC]">
                  Current Level
                </label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs capitalize text-[#17221B] dark:text-[#F0EEEC] focus:outline-none"
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5 text-[#17221B] dark:text-[#F0EEEC]">
                  Weekly Hours
                </label>
                <input
                  type="number"
                  min={1}
                  max={80}
                  value={weeklyHours}
                  onChange={(e) => setWeeklyHours(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#17221B] dark:text-[#F0EEEC] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5 text-[#17221B] dark:text-[#F0EEEC]">
                  Target Deadline
                </label>
                <input
                  type="date"
                  value={targetDeadline}
                  onChange={(e) => setTargetDeadline(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#17221B] dark:text-[#F0EEEC] focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-500/30 p-3 text-xs text-rose-700 dark:text-rose-200">
                {error}
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isGenerating || !goal.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] text-white text-xs font-semibold shadow-sm hover:opacity-95 disabled:opacity-50"
              >
                {isGenerating && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{isGenerating ? 'Generating Preview...' : 'Generate Preview'}</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-semibold mb-1.5 text-[#17221B] dark:text-[#F0EEEC]">
                Roadmap Title (editable preview)
              </label>
              <input
                value={preview.title}
                onChange={(e) => setPreview((p) => ({ ...p, title: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-sm font-bold text-[#17221B] dark:text-[#F0EEEC]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5 text-[#17221B] dark:text-[#F0EEEC]">
                Description
              </label>
              <textarea
                rows={2}
                value={preview.description || ''}
                onChange={(e) => setPreview((p) => ({ ...p, description: e.target.value }))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#17221B] dark:text-[#F0EEEC]"
              />
            </div>

            {/* Progressive Pass 2 Batch Status */}
            {batches.length > 0 && (
              <div className="rounded-2xl bg-[#D8E8DC]/45 dark:bg-[#231615] border border-[#2F6B4F]/25 dark:border-[#F0584D]/30 p-3.5 space-y-2">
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {preview.topics.map((tp, ti) => (
                  <div key={tp.id || ti} className="rounded-2xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 p-3.5 space-y-2">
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

            {error && (
              <div className="rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-500/30 p-3 text-xs text-rose-700 dark:text-rose-200">
                {error}
              </div>
            )}

            <div className="pt-4 border-t border-[#DDE3DD] dark:border-white/10 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="px-4 py-2 rounded-xl text-xs font-medium text-[#667168] hover:bg-[#F7F8F3] dark:hover:bg-white/10"
              >
                Back
              </button>
              <button
                type="button"
                disabled={isSaving || !preview.topics?.length}
                onClick={handleSave}
                className="px-5 py-2.5 rounded-xl bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] text-white text-xs font-semibold shadow-sm hover:opacity-95 disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : isExpanding ? 'Save Progress Now' : 'Save Roadmap'}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default AICreateRoadmapView;
