import React, { useState, useMemo, useEffect } from 'react';
import { ChevronDown, ChevronRight, Check, BookOpen, SkipForward, Plus, Trash2, Code2 } from 'lucide-react';
import { isPracticeBranchLabel } from '../../data/roadmapLibrary/mainRoadmaps/helpers.js';

const BADGE_META = {
  recommended: { label: 'Recommended', dot: 'bg-[#2F6B4F] dark:bg-[#FF7028]' },
  alternative: { label: 'Alternative', dot: 'bg-[#E7B65A] dark:bg-[#FFD078]' },
  learn_anytime: { label: 'Learn anytime', dot: 'bg-[#6B7280] dark:bg-[#9CA3AF]' },
};

const BadgeDot = ({ badge }) => {
  const meta = BADGE_META[badge];
  if (!meta) return null;
  return (
    <span
      title={meta.label}
      className={`inline-flex items-center justify-center w-3.5 h-3.5 rounded-full flex-shrink-0 ${meta.dot}`}
    >
      <Check className="w-2 h-2 text-white stroke-[3]" />
    </span>
  );
};

const RoadmapMobileTree = ({
  graphNodes = [],
  editMode = false,
  onSelectNode,
  onAddGraphTopic,
  onAddGraphSubtopic,
  onDeleteGraphNode,
}) => {
  const [collapsedIds, setCollapsedIds] = useState({});
  const [expandedStages, setExpandedStages] = useState(() => new Set());

  const { spineNodes, groupsByParent, subsByParent, stageSections } = useMemo(() => {
    const sorted = [...graphNodes].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const spine = sorted.filter((n) => (n.type === 'topic' || n.type === 'label') && !n.parentId);
    const gMap = new Map();
    const sMap = new Map();
    for (const n of sorted) {
      if (n.type === 'group' && n.parentId) {
        if (!gMap.has(n.parentId)) gMap.set(n.parentId, []);
        gMap.get(n.parentId).push(n);
      } else if (n.type === 'subtopic' && n.parentId) {
        if (!sMap.has(n.parentId)) sMap.set(n.parentId, []);
        sMap.get(n.parentId).push(n);
      }
    }
    const isStage = (n) => n.type === 'label' && /^stage\s+\d+[a-z]?\b/i.test(String(n.title || ''));
    let sections = null;
    if (spine.some(isStage)) {
      sections = [];
      let current = null;
      for (const n of spine) {
        if (isStage(n)) {
          current = { key: n.id, label: n, items: [] };
          sections.push(current);
        } else if (current) {
          current.items.push(n);
        } else {
          current = { key: `stage-pre-${sections.length}`, label: null, items: [n] };
          sections.push(current);
        }
      }
    }
    return { spineNodes: spine, groupsByParent: gMap, subsByParent: sMap, stageSections: sections };
  }, [graphNodes]);

  useEffect(() => {
    if (stageSections?.length) {
      setExpandedStages(new Set([stageSections[0].key]));
    }
  }, [stageSections?.length]);

  const toggleCollapse = (id) => {
    setCollapsedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleStage = (key) => {
    setExpandedStages((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const renderTopicNode = (node) => {
    if (node.type === 'label') {
      return (
        <div
          key={node.id}
          className="px-4 py-2 rounded-full bg-[#E4EEE7] dark:bg-[#241913] border border-[#2F6B4F]/30 dark:border-[#FF7028]/35 text-center text-[11px] font-mono font-bold uppercase tracking-wider text-[#2F6B4F] dark:text-[#FF9B32]"
        >
          {node.title}
        </div>
      );
    }

    const groups = groupsByParent.get(node.id) || [];
    const directSubs = subsByParent.get(node.id) || [];
    const childCount =
      directSubs.length + groups.reduce((sum, g) => sum + (subsByParent.get(g.id)?.length || 0), 0);
    const isCollapsed = Boolean(collapsedIds[node.id]);
    const status = node.status || 'not_started';

    const topicCardCls =
      status === 'done'
        ? 'bg-[#2F6B4F] dark:bg-[#B84A14] text-white border-[#1F4B37] dark:border-[#FF7028]'
        : status === 'learning'
        ? 'bg-[#FFF7E2] dark:bg-[#2A2010] text-[#17221B] dark:text-[#FFD078] border-[#D99B26]'
        : status === 'skipped'
        ? 'bg-[#EFECE5] dark:bg-[#161616] text-[#667168] dark:text-[#8E8B85] border-dashed border-[#B7C4B9] dark:border-white/20 opacity-75'
        : 'bg-[#D8E8DC]/75 dark:bg-[#241913] text-[#17221B] dark:text-[#F5F2EE] border-[#2F6B4F]/50 dark:border-[#FF7028]/50';

    return (
      <div key={node.id} className="space-y-2">
        <div className={`rounded-2xl border-2 px-3.5 py-3 flex items-center gap-2.5 ${topicCardCls}`}>
          {childCount > 0 ? (
            <button
              type="button"
              onClick={() => toggleCollapse(node.id)}
              aria-label={isCollapsed ? `Expand ${node.title}` : `Collapse ${node.title}`}
              className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 flex-shrink-0"
            >
              {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          ) : (
            <span className="w-6 flex-shrink-0" />
          )}

          <button
            type="button"
            onClick={() => onSelectNode?.(node)}
            className="flex-1 min-w-0 text-left"
          >
            <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase opacity-80">
              <span>{node.level} · ~{node.estimatedHours || 0}h</span>
              <span>· {childCount} subtopics</span>
            </div>
            <p className={`text-sm font-extrabold leading-snug ${status === 'skipped' ? 'line-through' : ''}`}>
              {node.title}
            </p>
          </button>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            {status === 'done' && <Check className="w-4 h-4 stroke-[3]" />}
            {status === 'learning' && <BookOpen className="w-3.5 h-3.5" />}
            {status === 'skipped' && <SkipForward className="w-3.5 h-3.5" />}
            <BadgeDot badge={node.badge} />
            {editMode && (
              <button
                type="button"
                onClick={() => onDeleteGraphNode?.(node)}
                className="p-1 rounded-lg text-rose-500 hover:bg-rose-500/10"
                aria-label={`Delete ${node.title}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {!isCollapsed && (childCount > 0 || editMode) && (
          <div className="pl-5 ml-3 border-l-2 border-dashed border-[#B7C4B9] dark:border-white/20 space-y-2">
            {groups.map((grp) => {
              const grpSubs = subsByParent.get(grp.id) || [];
              const isPracticeGrp = isPracticeBranchLabel(grp.title);
              return (
                <div
                  key={grp.id}
                  className={`rounded-xl border p-2.5 space-y-1.5 ${
                    isPracticeGrp
                      ? 'bg-[#EEF5F0] dark:bg-[#191513] border-[#2F6B4F]/30 dark:border-[#FF7028]/30'
                      : 'bg-[#F7F8F3] dark:bg-[#0D110F] border-[#DDE3DD] dark:border-white/10'
                  }`}
                >
                  <p className="inline-flex items-center gap-1 text-[10px] font-mono font-bold uppercase tracking-wider text-[#2F6B4F] dark:text-[#FF9B32]">
                    {isPracticeGrp && <Code2 className="w-3 h-3" />}
                    <span>{grp.title}</span>
                  </p>
                  {grpSubs.map((s) => (
                    <MobileSubRow
                      key={s.id}
                      item={s}
                      editMode={editMode}
                      onSelect={onSelectNode}
                      onDelete={onDeleteGraphNode}
                    />
                  ))}
                </div>
              );
            })}

            {directSubs.map((s) => (
              <MobileSubRow
                key={s.id}
                item={s}
                editMode={editMode}
                onSelect={onSelectNode}
                onDelete={onDeleteGraphNode}
              />
            ))}

            {editMode && (
              <button
                type="button"
                onClick={() => onAddGraphSubtopic?.(node.id, 'left')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-dashed border-[#2F6B4F]/40 dark:border-[#FF7028]/40 text-[11px] font-semibold text-[#2F6B4F] dark:text-[#FF9B32]"
              >
                <Plus className="w-3 h-3" /> Add Subtopic
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-3">
      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 px-3.5 py-2 rounded-2xl bg-white dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 text-[11px] font-medium text-[#17221B] dark:text-[#E5E2DC]">
        {Object.entries(BADGE_META).map(([key, meta]) => (
          <span key={key} className="inline-flex items-center gap-1.5">
            <BadgeDot badge={key} />
            <span>{meta.label}</span>
          </span>
        ))}
        <span className="inline-flex items-center gap-1 text-[#2F6B4F] dark:text-[#FF9B32]">
          <Code2 className="w-3 h-3" />
          <span>Practice</span>
        </span>
      </div>

      {stageSections
        ? stageSections.map((sec) => {
            const isOpen = expandedStages.has(sec.key);
            const topicCount = sec.items.filter((i) => i.type === 'topic').length;
            const doneCount = sec.items.filter((i) => i.type === 'topic' && i.status === 'done').length;
            return (
              <div
                key={sec.key}
                className="rounded-2xl border border-[#DDE3DD] dark:border-white/10 bg-white dark:bg-[#0E0E0E] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleStage(sec.key)}
                  className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left bg-[#F7F8F3] dark:bg-[#111413]"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 text-[#2F6B4F] dark:text-[#FF9B32] flex-shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[#2F6B4F] dark:text-[#FF9B32] flex-shrink-0" />
                    )}
                    <span className="text-xs font-extrabold text-[#17221B] dark:text-[#F5F3F0] truncate">
                      {sec.label?.title || 'Overview'}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono font-semibold text-[#2F6B4F] dark:text-[#FFD078] flex-shrink-0">
                    {doneCount}/{topicCount}t
                  </span>
                </button>
                {isOpen && <div className="p-3 space-y-2.5">{sec.items.map(renderTopicNode)}</div>}
              </div>
            );
          })
        : spineNodes.map(renderTopicNode)}

      {editMode && (
        <button
          type="button"
          onClick={onAddGraphTopic}
          className="w-full py-2.5 rounded-2xl border border-dashed border-[#2F6B4F]/50 dark:border-[#FF7028]/50 text-xs font-semibold text-[#2F6B4F] dark:text-[#FF9B32] inline-flex items-center justify-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Main Topic
        </button>
      )}
    </div>
  );
};

const MobileSubRow = ({ item, editMode, onSelect, onDelete }) => {
  const status = item.status || 'not_started';
  const cls =
    status === 'done'
      ? 'bg-[#EAF4ED] dark:bg-[#241913] border-[#2F6B4F]/45 dark:border-[#FF7028]/45 text-[#1F4B37] dark:text-[#FFD078]'
      : status === 'learning'
      ? 'bg-[#FFFBF0] dark:bg-[#241B0E] border-[#E7B65A] text-[#17221B] dark:text-[#FFD078]'
      : status === 'skipped'
      ? 'bg-[#F3F4F1] dark:bg-[#141414] border-dashed border-[#C5CFC7] dark:border-white/15 opacity-70'
      : 'bg-white dark:bg-[#141615] border-[#DDE3DD] dark:border-white/10 text-[#17221B] dark:text-[#F5F3F0]';

  return (
    <div className={`rounded-xl border px-3 py-2 flex items-center justify-between gap-2 ${cls}`}>
      <button
        type="button"
        onClick={() => onSelect?.(item)}
        className={`flex-1 min-w-0 text-left text-xs font-medium ${status === 'skipped' ? 'line-through' : ''}`}
      >
        {item.title}
      </button>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        {status === 'done' && <Check className="w-3.5 h-3.5 text-[#2F6B4F] dark:text-[#FF9B32] stroke-[3]" />}
        {status === 'learning' && <span className="w-2 h-2 rounded-full bg-[#E7B65A]" />}
        <BadgeDot badge={item.badge} />
        {editMode && (
          <button
            type="button"
            onClick={() => onDelete?.(item)}
            className="p-0.5 text-rose-500"
            aria-label={`Delete ${item.title}`}
          >
            <Trash2 className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
};

export default RoadmapMobileTree;
