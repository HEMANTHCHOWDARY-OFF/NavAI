import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Pencil,
  Plus,
  Trash2,
  Undo2,
  Sparkles,
  BookOpen,
  Search,
  Check,
  Loader2,
  AlertCircle,
  RefreshCw,
  ChevronDown,
  ChevronRight,
  Code2,
  Briefcase,
  Star,
  X,
} from 'lucide-react';
import { useSidebar } from '../contexts/SidebarContext.jsx';
import { isPracticeBranchLabel } from '../data/roadmapLibrary/mainRoadmaps/helpers.js';
import RoadmapFlowCanvas from './roadmap/RoadmapFlowCanvas.jsx';
import RoadmapMobileTree from './roadmap/RoadmapMobileTree.jsx';
import RoadmapFooterSections from './roadmap/RoadmapFooterSections.jsx';
import CustomRoadmapBuilder from './roadmap/CustomRoadmapBuilder.jsx';

/**
 * Notebook-style hover divider sitting directly on the vertical spine.
 * Always connects seamlessly with a vertical line; hovering reveals `+ Topic` / `+ Module`.
 */
const SpineConnector = ({
  showAddTopic = false,
  showAddModule = false,
  alwaysVisible = false,
  onAddTopic,
  onAddModule,
  height = 'h-10',
}) => (
  <div className={`group/conn relative flex items-center justify-center w-full ${height}`}>
    {/* Continuous vertical spine line */}
    <div aria-hidden="true" className="w-[2px] h-full bg-[#B7C4B9] dark:bg-white/20" />
    {/* Center dot (hides smoothly when hover bar shows) */}
    <div
      aria-hidden="true"
      className={`absolute w-2.5 h-2.5 rounded-full bg-[#2F6B4F] dark:bg-[#DC443C] ring-4 ring-[#F7F8F3] dark:ring-[#09090B] transition-opacity duration-150 ${
        alwaysVisible ? 'opacity-0' : 'group-hover/conn:opacity-0'
      }`}
    />
    {/* Floating notebook-style insert bar */}
    {(showAddTopic || showAddModule) && (
      <div
        className={`absolute z-20 flex items-center gap-1.5 px-2 py-1 rounded-full bg-white dark:bg-[#131316] border border-[#DDE3DD] dark:border-white/15 shadow-[0_6px_20px_rgba(23,34,27,0.1)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.6)] transition-all duration-150 ${
          alwaysVisible
            ? 'opacity-100 scale-100'
            : 'opacity-0 scale-95 pointer-events-none group-hover/conn:opacity-100 group-hover/conn:scale-100 group-hover/conn:pointer-events-auto focus-within:opacity-100 focus-within:pointer-events-auto'
        }`}
      >
        {showAddTopic && (
          <button
            type="button"
            onClick={onAddTopic}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-[#2F6B4F] dark:text-[#F47167] hover:bg-[#D8E8DC]/60 dark:hover:bg-[#F0584D]/15 transition-colors whitespace-nowrap"
          >
            <Plus className="w-3 h-3" /> Topic
          </button>
        )}
        {showAddTopic && showAddModule && (
          <span className="w-[1px] h-3 bg-[#DDE3DD] dark:bg-white/15" aria-hidden="true" />
        )}
        {showAddModule && (
          <button
            type="button"
            onClick={onAddModule}
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-[#17221B] dark:text-[#F0EEEC] hover:bg-[#F7F8F3] dark:hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            <Plus className="w-3 h-3" /> Module
          </button>
        )}
      </div>
    )}
  </div>
);

/**
 * Group a topic's subtopics on one side into separate BranchBox cards,
 * keyed by `branch_label` while preserving order of first appearance.
 */
function groupSubtopicBoxes(subtopics = [], side = 'left') {
  const defaultLabel = side === 'left' ? 'CORE CONCEPTS' : 'PRACTICE';
  const filtered = subtopics.filter((s) => (s.branch_side === 'right' ? 'right' : 'left') === side);
  const map = new Map();
  for (const item of filtered) {
    const rawLabel = String(item.branch_label || defaultLabel).trim() || defaultLabel;
    const key = rawLabel.toLowerCase();
    if (!map.has(key)) {
      map.set(key, { key, label: rawLabel, side, items: [] });
    }
    map.get(key).items.push(item);
  }
  return Array.from(map.values());
}

/**
 * Pick the side and a unique label when the user creates a brand-new subtopic box.
 */
function getNextBranchGroup(leftBoxes = [], rightBoxes = []) {
  const side = leftBoxes.length <= rightBoxes.length ? 'left' : 'right';
  const existing = new Set([...leftBoxes, ...rightBoxes].map((b) => b.label.trim().toLowerCase()));
  let n = 1;
  while (existing.has(`subtopics ${n}`)) {
    n += 1;
  }
  return { side, label: `SUBTOPICS ${n}` };
}

const BranchBox = ({
  items = [],
  side = 'left',
  label = 'CORE CONCEPTS',
  isEditable = false,
  editMode = false,
  onToggleDone,
  onSelect,
  onAddSubtopic,
  onRenameBranch,
  onMoveItem,
  onRequestDelete,
}) => {
  const [isRenaming, setIsRenaming] = useState(false);
  const [draftLabel, setDraftLabel] = useState(label);

  const commitRename = () => {
    const cleaned = draftLabel.trim();
    setIsRenaming(false);
    if (cleaned && cleaned !== label && onRenameBranch) {
      onRenameBranch(items, cleaned);
    } else {
      setDraftLabel(label);
    }
  };

  if (!items.length) {
    if (!editMode) return null;
    return (
      <div className={`hidden lg:flex items-center group/empty ${side === 'left' ? 'justify-end' : 'justify-start'}`}>
        <button
          type="button"
          onClick={() => onAddSubtopic(side, label)}
          className="opacity-0 group-hover/empty:opacity-100 focus:opacity-100 transition-opacity inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white dark:bg-[#131316] border border-dashed border-[#2F6B4F]/40 dark:border-[#F0584D]/40 text-[10.5px] font-semibold text-[#2F6B4F] dark:text-[#F47167] shadow-xs"
        >
          <Plus className="w-3 h-3" /> Add {side === 'left' ? 'Concept' : 'Practice'}
        </button>
      </div>
    );
  }

  return (
    <div
      className={`group/branch relative flex items-center w-full ${
        side === 'left' ? 'lg:justify-end' : 'lg:justify-start'
      }`}
    >
      <div className="w-full max-w-[300px] rounded-2xl bg-[#FFFFFF] dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 p-3.5 shadow-[0_4px_20px_rgba(23,34,27,0.03)] dark:shadow-[0_8px_24px_rgba(0,0,0,0.45)] hover:border-[#2F6B4F]/40 dark:hover:border-[#F0584D]/40 transition-colors">
        <div className="flex items-center justify-center gap-1 mb-2.5 min-h-[18px]">
          {editMode && isRenaming ? (
            <input
              autoFocus
              value={draftLabel}
              onChange={(e) => setDraftLabel(e.target.value)}
              onBlur={commitRename}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitRename();
                if (e.key === 'Escape') {
                  setDraftLabel(label);
                  setIsRenaming(false);
                }
              }}
              aria-label="Subtopic box title"
              className="w-full text-center px-2 py-0.5 rounded-md bg-[#F7F8F3] dark:bg-[#17171A] border border-[#2F6B4F]/45 dark:border-[#F0584D]/50 text-[10px] font-mono font-bold tracking-[0.08em] uppercase text-[#2F6B4F] dark:text-[#F47167] focus:outline-none"
            />
          ) : editMode ? (
            <button
              type="button"
              onClick={() => {
                setDraftLabel(label);
                setIsRenaming(true);
              }}
              title="Click to rename this subtopic box"
              className="inline-flex items-center gap-1 text-[10px] font-mono font-bold tracking-[0.08em] uppercase text-center text-[#2F6B4F] dark:text-[#F47167] hover:opacity-80 transition-opacity"
            >
              <span>{label}</span>
              <Pencil className="w-2.5 h-2.5 opacity-70" />
            </button>
          ) : (
            <span className="text-[10px] font-mono font-bold tracking-[0.08em] uppercase text-center text-[#2F6B4F] dark:text-[#F47167]">
              {label}
            </span>
          )}
        </div>
        <div className="space-y-1.5">
          {items.map((item, idx) => {
            const done = item.status === 'done';
            return (
              <div
                key={item.id}
                className={`group/sub flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition-all ${
                  done
                    ? 'bg-[#D8E8DC]/55 dark:bg-[#231615] border-[#2F6B4F]/30 dark:border-[#F0584D]/45'
                    : 'bg-[#F7F8F3] dark:bg-[#17171A] border-[#DDE3DD] dark:border-white/10 hover:border-[#2F6B4F]/40 dark:hover:border-[#F0584D]/40'
                }`}
              >
                <button
                  type="button"
                  disabled={!isEditable}
                  onClick={() => isEditable && onToggleDone(item)}
                  aria-label={done ? `Mark ${item.title} not done` : `Mark ${item.title} done`}
                  className={`w-4 h-4 rounded-md border flex items-center justify-center flex-shrink-0 transition-colors ${
                    !isEditable ? 'cursor-default opacity-75' : ''
                  } ${
                    done
                      ? 'bg-[#2F6B4F] dark:bg-[#DC443C] border-[#2F6B4F] dark:border-[#F0584D] text-white'
                      : 'bg-white dark:bg-[#0E0E10] border-[#C5CFC7] dark:border-white/25 hover:border-[#2F6B4F] dark:hover:border-[#F0584D]'
                  }`}
                >
                  {done && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                </button>
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  title={item.title}
                  className={`flex-1 min-w-0 text-[11.5px] font-medium leading-snug text-left line-clamp-2 ${
                    done
                      ? 'line-through text-[#496354] dark:text-[#E5E3E1]/75'
                      : 'text-[#17221B] dark:text-[#F0EEEC] group-hover/sub:text-[#2F6B4F] dark:group-hover/sub:text-[#F47167]'
                  }`}
                >
                  {item.title}
                </button>

                {/* Notebook-style inline controls (only in edit mode) */}
                {editMode && (
                  <div className="flex items-center gap-0.5 flex-shrink-0">
                    <button
                      type="button"
                      onClick={() => onSelect(item)}
                      className="p-1 rounded-md text-[#667168] hover:text-[#2F6B4F] hover:bg-white dark:hover:bg-white/10 dark:hover:text-[#F47167]"
                      title="Edit subtopic"
                      aria-label={`Edit ${item.title}`}
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => onMoveItem(items, idx, -1)}
                      className="p-1 rounded-md text-[#667168] hover:text-[#17221B] hover:bg-white dark:hover:bg-white/10 dark:hover:text-white disabled:opacity-25"
                      title="Move up"
                      aria-label={`Move ${item.title} up`}
                    >
                      <ArrowUp className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1}
                      onClick={() => onMoveItem(items, idx, 1)}
                      className="p-1 rounded-md text-[#667168] hover:text-[#17221B] hover:bg-white dark:hover:bg-white/10 dark:hover:text-white disabled:opacity-25"
                      title="Move down"
                      aria-label={`Move ${item.title} down`}
                    >
                      <ArrowDown className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRequestDelete(item)}
                      className="p-1 rounded-md text-[#667168] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                      title="Delete subtopic"
                      aria-label={`Delete ${item.title}`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Add another item inside this specific subtopic box (only in edit mode) */}
        {editMode && (
          <button
            type="button"
            onClick={() => onAddSubtopic(side, label)}
            className="mt-2 w-full py-1.5 rounded-lg border border-dashed border-[#B7C4B9] dark:border-white/20 text-[10.5px] font-semibold text-[#667168] dark:text-[#A8A6A3] hover:text-[#2F6B4F] dark:hover:text-[#F47167] hover:border-[#2F6B4F]/40 transition-all inline-flex items-center justify-center gap-1"
          >
            <Plus className="w-3 h-3" /> Add Item
          </button>
        )}
      </div>

      {/* Horizontal dashed connector line to center topic */}
      <div
        aria-hidden="true"
        className={`hidden lg:block w-8 xl:w-10 border-t-2 border-dashed border-[#B7C4B9] dark:border-white/20 flex-shrink-0 ${
          side === 'left' ? 'ml-0' : 'order-first mr-0'
        }`}
      />
    </div>
  );
};

const RoadmapMain = ({
  roadmap,
  items = [],
  tree = [],
  graphNodes = [],
  stats,
  isLoading = false,
  isEditable = false,
  editMode = false,
  onToggleEditMode,
  canUndo = false,
  onUndo,
  saveStatus = 'saved',
  saveError = '',
  onRetrySave,
  onReloadLatest,
  onBackToDashboard,
  isInMyRoadmaps = false,
  onAddToMyRoadmaps,
  onSelectItem,
  onSelectRelated,
  onSetItemStatus,
  onAddModule,
  onAddTopic,
  onAddSubtopic,
  onRenameBranch,
  onMoveItems,
  onRequestDeleteItem,
  onAddGraphTopic,
  onAddGraphSubtopic,
  onMoveGraphNode,
  onSwitchGraphSide,
  onCommitCanvasState,
}) => {
  const { isCollapsed } = useSidebar();
  const canEdit = Boolean(isEditable && editMode);
  const [activeModuleId, setActiveModuleId] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [quickPrompt, setQuickPrompt] = useState(null); // { type: 'module' | 'topic', moduleId?, insertIndex? }
  const [quickTitle, setQuickTitle] = useState('');
  const [focusNodeId, setFocusNodeId] = useState(null);
  const [selectedCanvasNodeId, setSelectedCanvasNodeId] = useState(null);
  const [expandedStageKeys, setExpandedStageKeys] = useState(() => new Set());

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || !graphNodes.length) return [];
    return graphNodes
      .filter(
        (n) =>
          (n.type === 'topic' || n.type === 'subtopic') &&
          (String(n.title || '').toLowerCase().includes(q) ||
            String(n.description || '').toLowerCase().includes(q))
      )
      .slice(0, 12);
  }, [graphNodes, searchQuery]);

  const { sectionMode, sectionBoxes, totalPracticeCount, nodeToStageKey } = useMemo(() => {
    if (!graphNodes.length) {
      return { sectionMode: null, sectionBoxes: null, totalPracticeCount: 0, nodeToStageKey: new Map() };
    }
    const sorted = [...graphNodes].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const isTierLabel = (n) => n.type === 'label' && !n.parentId && /^tier\s+[123]\b/i.test(String(n.title || ''));
    const isStageLabel = (n) => n.type === 'label' && !n.parentId && /^stage\s+\d+[a-z]?\b/i.test(String(n.title || ''));

    const hasStages = sorted.some(isStageLabel);
    const hasTiers = !hasStages && sorted.some(isTierLabel);
    if (!hasStages && !hasTiers) {
      const pCount = sorted.filter((n) => n.type === 'subtopic' && isPracticeBranchLabel(n.branchLabel)).length;
      return { sectionMode: null, sectionBoxes: null, totalPracticeCount: pCount, nodeToStageKey: new Map() };
    }

    const matcher = hasStages ? isStageLabel : isTierLabel;
    const childrenByParent = new Map();
    for (const n of sorted) {
      if (n.parentId) {
        if (!childrenByParent.has(n.parentId)) childrenByParent.set(n.parentId, []);
        childrenByParent.get(n.parentId).push(n);
      }
    }

    const collectDescendants = (rootId) => {
      const result = [];
      const queue = [rootId];
      while (queue.length) {
        const cur = queue.shift();
        const kids = childrenByParent.get(cur) || [];
        for (const k of kids) {
          result.push(k);
          queue.push(k.id);
        }
      }
      return result;
    };

    const boxes = [];
    const ownerMap = new Map();
    let practiceTotal = 0;
    let currentBox = null;
    for (const n of sorted) {
      if (n.parentId) continue;
      if (matcher(n)) {
        const titleStr = String(n.title || '');
        const stageMatch = titleStr.match(/^stage\s+(\d+[a-z]?)\s*[·:\-–—]?\s*(.*)$/i);
        currentBox = {
          key: n.id || `section-${boxes.length}`,
          heading: n,
          stageCode: stageMatch ? stageMatch[1].toUpperCase() : null,
          shortTitle: stageMatch ? stageMatch[2] || titleStr : titleStr,
          nodes: [],
          topicCount: 0,
          doneTopics: 0,
          subtopicCount: 0,
          doneSubtopics: 0,
          practiceCount: 0,
          totalHours: 0,
        };
        boxes.push(currentBox);
        continue;
      }
      if (!currentBox) {
        currentBox = {
          key: `section-${boxes.length}`,
          heading: null,
          stageCode: null,
          shortTitle: 'Overview',
          nodes: [],
          topicCount: 0,
          doneTopics: 0,
          subtopicCount: 0,
          doneSubtopics: 0,
          practiceCount: 0,
          totalHours: 0,
        };
        boxes.push(currentBox);
      }
      const desc = collectDescendants(n.id);
      const bundle = [n, ...desc];
      for (const item of bundle) {
        ownerMap.set(item.id, currentBox.key);
        if (item.type === 'topic') {
          currentBox.topicCount += 1;
          currentBox.totalHours += Number(item.estimatedHours) || 0;
          if (item.status === 'done') currentBox.doneTopics += 1;
        } else if (item.type === 'subtopic') {
          currentBox.subtopicCount += 1;
          if (item.status === 'done') currentBox.doneSubtopics += 1;
          if (isPracticeBranchLabel(item.branchLabel)) {
            currentBox.practiceCount += 1;
            practiceTotal += 1;
          }
        }
      }
      currentBox.nodes.push(...bundle);
    }
    const validBoxes = boxes
      .filter((b) => b.nodes.length > 0)
      .map((b) => ({ ...b, totalHours: Math.round(b.totalHours * 10) / 10 }));

    return {
      sectionMode: hasStages ? 'stage' : 'tier',
      sectionBoxes: validBoxes,
      totalPracticeCount: practiceTotal,
      nodeToStageKey: ownerMap,
    };
  }, [graphNodes]);

  // Reset expanded stage to the first stage whenever switching roadmaps
  useEffect(() => {
    setSearchQuery('');
    setFocusNodeId(null);
    setSelectedCanvasNodeId(null);
    if (sectionMode === 'stage' && sectionBoxes?.length) {
      setExpandedStageKeys(new Set([sectionBoxes[0].key]));
    } else {
      setExpandedStageKeys(new Set());
    }
    // Intentionally reset only on roadmap change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roadmap?.id, sectionMode]);

  const stageMatchCounts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const map = new Map();
    if (!q || sectionMode !== 'stage' || !sectionBoxes) return map;
    for (const box of sectionBoxes) {
      const hits = box.nodes.filter(
        (n) =>
          (n.type === 'topic' || n.type === 'subtopic') &&
          (String(n.title || '').toLowerCase().includes(q) ||
            String(n.description || '').toLowerCase().includes(q))
      ).length;
      if (hits > 0) map.set(box.key, hits);
    }
    return map;
  }, [searchQuery, sectionMode, sectionBoxes]);

  const toggleStageExpanded = (stageKey) => {
    setExpandedStageKeys((prev) => {
      const next = new Set(prev);
      if (next.has(stageKey)) next.delete(stageKey);
      else next.add(stageKey);
      return next;
    });
  };

  const jumpToStage = (stageKey, nodeId = null) => {
    setExpandedStageKeys((prev) => {
      const next = new Set(prev);
      next.add(stageKey);
      return next;
    });
    if (nodeId) {
      setSelectedCanvasNodeId(nodeId);
      setFocusNodeId(nodeId);
    }
    if (typeof document !== 'undefined') {
      requestAnimationFrame(() => {
        const el = document.getElementById(`roadmap-stage-${stageKey}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  const allStagesExpanded =
    sectionMode === 'stage' &&
    Boolean(sectionBoxes?.length) &&
    sectionBoxes.every((b) => expandedStageKeys.has(b.key));

  const visibleModules = useMemo(() => {
    const base = activeModuleId === 'all' ? tree : tree.filter((m) => m.id === activeModuleId);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base
      .map((m) => {
        const modMatch = m.title.toLowerCase().includes(q) || (m.description || '').toLowerCase().includes(q);
        const filteredTopics = (m.children || []).filter((tp) => {
          const tpHay = [tp.title, tp.description, ...(tp.children || []).map((s) => s.title)]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          return modMatch || tpHay.includes(q);
        });
        return filteredTopics.length || modMatch ? { ...m, children: modMatch ? m.children : filteredTopics } : null;
      })
      .filter(Boolean);
  }, [tree, activeModuleId, searchQuery]);

  const openQuickAdd = (type, moduleId = null) => {
    setQuickTitle('');
    setQuickPrompt({ type, moduleId });
  };

  const handleQuickAddSubmit = (e) => {
    e.preventDefault();
    const title = quickTitle.trim();
    if (!title || !quickPrompt) return;
    if (quickPrompt.type === 'module') {
      onAddModule(title);
    } else if (quickPrompt.type === 'topic' && quickPrompt.moduleId) {
      onAddTopic(quickPrompt.moduleId, title);
    }
    setQuickPrompt(null);
    setQuickTitle('');
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-36 rounded-3xl bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 animate-pulse" />
        <div className="h-44 rounded-2xl bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 animate-pulse max-w-md mx-auto" />
      </div>
    );
  }

  const isCanvas = roadmap?.builder_mode === 'canvas';

  return (
    <div className={isCanvas ? 'space-y-4' : 'space-y-6'}>
      {/* Multi-tab conflict banner */}
      {saveStatus === 'conflict' && (
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300 dark:border-amber-500/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
              This roadmap was updated in another tab or device. Reload the latest version before making more changes.
            </p>
          </div>
          <button
            type="button"
            onClick={onReloadLatest}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold flex-shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Reload Latest
          </button>
        </div>
      )}

      {saveStatus === 'failed' && saveError && (
        <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-500/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-rose-700 dark:text-rose-200">{saveError}</p>
          {onRetrySave && (
            <button
              type="button"
              onClick={onRetrySave}
              className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold flex-shrink-0"
            >
              Retry Save
            </button>
          )}
        </div>
      )}

      {/* Header Card */}
      <section
        className={`rounded-3xl bg-[#FFFFFF] dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 shadow-[0_4px_24px_rgba(23,34,27,0.03)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.6)] ${
          isCanvas ? 'px-5 py-3.5 sm:px-6 sm:py-4 space-y-2' : 'p-6 sm:p-7 space-y-5'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToDashboard}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-[11px] font-semibold text-[#17221B] dark:text-[#F0EEEC] hover:bg-[#D8E8DC]/40 transition-colors"
            >
              <ArrowLeft className="w-3 h-3" /> Back
            </button>
            <span className="text-xs text-[#667168] dark:text-[#969491] font-medium">
              {sectionMode === 'stage' && sectionBoxes?.length
                ? `${sectionBoxes.length} Stages · ${stats.doneTopics}/${stats.totalTopics} Topics · ${stats.doneSubtopics || 0}/${stats.totalSubtopics || 0} Subtopics · ${totalPracticeCount} Practice · ~${stats.totalHours}h Est.`
                : stats.totalModules > 0
                ? `${stats.totalModules} Modules · ${stats.doneTopics}/${stats.totalTopics} Topics · ~${stats.totalHours}h Est.`
                : `${stats.doneTopics}/${stats.totalTopics} Topics · ${stats.doneSubtopics || 0}/${stats.totalSubtopics || 0} Subtopics · ~${stats.totalHours}h Est.`}
            </span>
          </div>

          {isEditable && (
            <div className="inline-flex items-center gap-1.5 text-[11px] font-medium">
              {saveStatus === 'saving' && (
                <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-300">
                  <Loader2 className="w-3 h-3 animate-spin" /> Saving...
                </span>
              )}
              {saveStatus === 'saved' && (
                <span className="inline-flex items-center gap-1 text-[#2F6B4F] dark:text-[#F47167]">
                  <Check className="w-3 h-3" /> Saved
                </span>
              )}
              {saveStatus === 'failed' && (
                <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-400">
                  <AlertCircle className="w-3 h-3" /> Save failed
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            {roadmap?.priority && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-[#E7B65A]/20 text-[#7A5915] dark:bg-[#E5E3E1]/15 dark:text-[#E5E3E1] border border-[#E7B65A]/40 dark:border-[#E5E3E1]/35">
                <Star className="w-2.5 h-2.5" />
                {roadmap.priority}
              </span>
            )}
            <h1
              className={`font-extrabold tracking-tight text-[#17221B] dark:text-[#F0EEEC] break-words ${
                isCanvas ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              {roadmap?.title}
            </h1>
            {roadmap?.description && sectionMode === 'stage' && (
              <p className="text-xs sm:text-sm text-[#667168] dark:text-[#A8A6A3] leading-relaxed max-w-4xl">
                {roadmap.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
            {isEditable && canEdit && canUndo && onUndo && roadmap?.builder_mode !== 'canvas' && (
              <button
                type="button"
                onClick={onUndo}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs font-semibold text-[#17221B] dark:text-[#F0EEEC] hover:bg-[#D8E8DC]/40 dark:hover:bg-white/10 transition-colors"
              >
                <Undo2 className="w-3.5 h-3.5" /> Undo
              </button>
            )}

            {(!isEditable || !isInMyRoadmaps) && (
              <button
                type="button"
                onClick={onAddToMyRoadmaps}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  isInMyRoadmaps
                    ? 'bg-[#D8E8DC]/70 dark:bg-[#231615] text-[#2F6B4F] dark:text-[#E5E3E1] border border-[#2F6B4F]/25 dark:border-[#F0584D]/35'
                    : 'bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] text-white shadow-sm hover:opacity-95'
                }`}
              >
                {isInMyRoadmaps ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Added to My Roadmaps
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" /> Add to My Roadmaps
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Career Opportunities & Progress Bar (for Main Career Roadmaps) */}
        {(sectionMode === 'stage' || (Array.isArray(roadmap?.career_roles) && roadmap.career_roles.length > 0)) && (
          <div className="pt-4 border-t border-[#DDE3DD]/80 dark:border-white/10 space-y-3">
            {Array.isArray(roadmap?.career_roles) && roadmap.career_roles.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#667168] dark:text-[#A8A6A3]">
                  <Briefcase className="w-3.5 h-3.5 text-[#2F6B4F] dark:text-[#F47167]" />
                  Career Opportunities:
                </span>
                {roadmap.career_roles.map((role) => (
                  <span
                    key={role}
                    className="px-2.5 py-1 rounded-lg bg-[#D8E8DC]/55 dark:bg-[#231615] border border-[#2F6B4F]/20 dark:border-[#F0584D]/25 text-[11px] font-semibold text-[#17221B] dark:text-[#E5E3E1]"
                  >
                    {role}
                  </span>
                ))}
              </div>
            )}

            {isEditable && stats?.masteryPercent !== undefined && (
              <div className="flex items-center gap-3">
                <div className="flex-1 h-2 rounded-full bg-[#EDF1EC] dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0584D] dark:to-[#C45C53] transition-all duration-300"
                    style={{ width: `${stats.masteryPercent}%` }}
                  />
                </div>
                <span className="text-[11px] font-mono font-bold text-[#2F6B4F] dark:text-[#F47167] whitespace-nowrap">
                  {stats.masteryPercent}% mastery
                </span>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Inline Quick-Add Bar (triggered from hover `+ Topic` / `+ Module`) */}
      {quickPrompt && (
        <form
          onSubmit={handleQuickAddSubmit}
          className="sticky top-20 z-30 max-w-lg mx-auto rounded-2xl bg-white dark:bg-[#131316] border border-[#2F6B4F]/40 dark:border-[#F0584D]/50 shadow-xl p-3 flex items-center gap-2"
        >
          <span className="text-[10px] font-mono font-bold uppercase text-[#2F6B4F] dark:text-[#F47167] px-1.5 whitespace-nowrap">
            New {quickPrompt.type}
          </span>
          <input
            autoFocus
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder={`Enter ${quickPrompt.type} title...`}
            className="flex-1 px-2.5 py-1.5 rounded-xl bg-[#F7F8F3] dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 text-xs focus:outline-none"
          />
          <button
            type="submit"
            disabled={!quickTitle.trim()}
            className="px-3 py-1.5 rounded-xl bg-[#2F6B4F] dark:bg-[#DC443C] text-white text-xs font-semibold disabled:opacity-40"
          >
            Add
          </button>
          <button
            type="button"
            onClick={() => setQuickPrompt(null)}
            className="px-2 py-1.5 rounded-xl text-xs text-[#667168] hover:text-[#17221B] dark:hover:text-white"
          >
            Cancel
          </button>
        </form>
      )}

      {/* CUSTOM VISUAL CANVAS BUILDER */}
      {roadmap?.builder_mode === 'canvas' ? (
        <CustomRoadmapBuilder
          roadmap={roadmap}
          items={items}
          editMode={canEdit}
          isEditable={isEditable}
          onCommitState={onCommitCanvasState}
          onToggleItemStatus={onSetItemStatus}
          onOpenDetailDrawer={onSelectItem}
        />
      ) : (
        <>
      {/* GRAPH CANVAS (Desktop >= lg) + MOBILE COLLAPSIBLE TREE (< lg) */}
      {graphNodes.length > 0 && (
        <>
          <div className="hidden lg:block">
            {sectionMode === 'stage' && sectionBoxes ? (
              <div className="space-y-5">
                {/* Stage Sequence Navigator & Deep Search */}
                <div className="rounded-3xl bg-[#FFFFFF] dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 p-5 space-y-4 shadow-[0_4px_20px_rgba(23,34,27,0.03)] dark:shadow-[0_14px_36px_rgba(0,0,0,0.45)]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-mono font-bold uppercase tracking-[0.12em] text-[#2F6B4F] dark:text-[#F47167]">
                        Complete Learning Sequence · {sectionBoxes.length} Stages
                      </p>
                      <p className="text-xs text-[#667168] dark:text-[#A8A6A3] mt-0.5">
                        Click any stage to expand its interactive graph. Every subtopic and practice problem is included.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="relative w-64">
                        <Search className="w-3.5 h-3.5 text-[#667168] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search topics or problems..."
                          className="w-full pl-9 pr-7 py-1.5 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/25"
                        />
                        {searchQuery && (
                          <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-[#667168] hover:text-[#17221B] dark:hover:text-white"
                            aria-label="Clear search"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (allStagesExpanded) {
                            setExpandedStageKeys(new Set([sectionBoxes[0].key]));
                          } else {
                            setExpandedStageKeys(new Set(sectionBoxes.map((b) => b.key)));
                          }
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-[11px] font-semibold text-[#17221B] dark:text-[#F0EEEC] hover:bg-[#D8E8DC]/40 dark:hover:bg-white/10 whitespace-nowrap transition-colors"
                      >
                        {allStagesExpanded ? 'Collapse All' : 'Expand All'}
                      </button>
                    </div>
                  </div>

                  {/* Quick jump matches when searching */}
                  {searchQuery.trim() && (
                    <div className="rounded-2xl bg-[#F7F8F3] dark:bg-[#141715] border border-[#DDE3DD] dark:border-white/10 p-3 space-y-2">
                      <p className="text-[10.5px] font-mono font-bold text-[#2F6B4F] dark:text-[#F47167]">
                        {searchMatches.length > 0
                          ? `Top ${searchMatches.length} matches for "${searchQuery.trim()}"`
                          : `No matches found for "${searchQuery.trim()}"`}
                      </p>
                      {searchMatches.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {searchMatches.map((m) => {
                            const ownerKey = nodeToStageKey.get(m.id);
                            const ownerBox = sectionBoxes.find((b) => b.key === ownerKey);
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => {
                                  if (ownerKey) jumpToStage(ownerKey, m.id);
                                  onSelectItem(m);
                                }}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/15 text-[11px] font-medium hover:border-[#2F6B4F]/50 dark:hover:border-[#F0584D]/50 transition-colors"
                              >
                                {ownerBox?.stageCode && (
                                  <span className="font-mono font-bold text-[9.5px] text-[#2F6B4F] dark:text-[#F47167]">
                                    S{ownerBox.stageCode}
                                  </span>
                                )}
                                <span className="truncate max-w-[220px]">{m.title}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Stage pills */}
                  <div className="flex flex-wrap gap-2">
                    {sectionBoxes.map((box) => {
                      const isExpanded = expandedStageKeys.has(box.key);
                      const matchCount = stageMatchCounts.get(box.key) || 0;
                      const isComplete = box.topicCount > 0 && box.doneTopics === box.topicCount;
                      return (
                        <button
                          key={`pill-${box.key}`}
                          type="button"
                          onClick={() => jumpToStage(box.key)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-semibold border transition-all ${
                            isExpanded
                              ? 'bg-[#2F6B4F] dark:bg-[#DC443C] text-white border-transparent shadow-sm'
                              : isComplete
                              ? 'bg-[#D8E8DC]/70 dark:bg-[#231615] text-[#2F6B4F] dark:text-[#E5E3E1] border-[#2F6B4F]/30 dark:border-[#F0584D]/35'
                              : matchCount > 0
                              ? 'bg-[#FFF7E2] dark:bg-[#222226] text-[#92600A] dark:text-[#E5E3E1] border-[#D99B26]/50'
                              : 'bg-[#F7F8F3] dark:bg-[#17171A] text-[#496354] dark:text-[#C8C3BC] border-[#DDE3DD] dark:border-white/10 hover:border-[#2F6B4F]/40'
                          }`}
                        >
                          <span className="font-mono text-[10px] opacity-80">{box.stageCode}</span>
                          <span className="truncate max-w-[180px]">{box.shortTitle}</span>
                          {matchCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-mono bg-amber-500/20 text-amber-800 dark:text-amber-200">
                              {matchCount}
                            </span>
                          )}
                          {isComplete && <Check className="w-3 h-3 stroke-[3]" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Collapsible Stage Accordion Cards */}
                {sectionBoxes.map((box, idx) => {
                  const isExpanded = expandedStageKeys.has(box.key);
                  const title = String(box.heading?.title || `Stage ${idx + 1}`);
                  const matchCount = stageMatchCounts.get(box.key) || 0;
                  const stagePct =
                    box.topicCount > 0 ? Math.round((box.doneTopics / box.topicCount) * 100) : 0;
                  const isCapstone = /practice problems|capstone|interview/i.test(title);
                  const prevBox = idx > 0 ? sectionBoxes[idx - 1] : null;
                  const nextBox = idx < sectionBoxes.length - 1 ? sectionBoxes[idx + 1] : null;

                  return (
                    <div
                      key={box.key}
                      id={`roadmap-stage-${box.key}`}
                      className={`scroll-mt-24 rounded-3xl overflow-hidden border bg-[#FCFDF9] dark:bg-[#090B0A] shadow-[0_8px_28px_rgba(23,34,27,0.04)] dark:shadow-[0_18px_48px_rgba(0,0,0,0.6)] transition-colors ${
                        matchCount > 0
                          ? 'border-[#D99B26]/60 dark:border-[#E5E3E1]/50'
                          : isCapstone
                          ? 'border-[#E7B65A]/45 dark:border-[#E5E3E1]/35'
                          : 'border-[#DDE3DD] dark:border-white/10'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => toggleStageExpanded(box.key)}
                        className="w-full px-6 py-4 bg-[#F7F8F3] dark:bg-[#111413] hover:bg-[#EFF4EE] dark:hover:bg-[#161A18] transition-colors flex flex-wrap items-center justify-between gap-3 text-left"
                      >
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <span className="mt-1 p-1 rounded-lg bg-white dark:bg-white/10 border border-[#DDE3DD] dark:border-white/10 text-[#2F6B4F] dark:text-[#F47167] flex-shrink-0">
                            {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span
                                className={`text-[10px] font-mono font-bold uppercase tracking-[0.14em] ${
                                  isCapstone
                                    ? 'text-[#7A5915] dark:text-[#E5E3E1]'
                                    : 'text-[#2F6B4F] dark:text-[#F47167]'
                                }`}
                              >
                                {isCapstone ? 'FINAL STAGE · PRACTICE & CAPSTONES' : `STAGE ${box.stageCode || idx + 1} OF ${sectionBoxes.length}`}
                              </span>
                              {matchCount > 0 && (
                                <span className="px-2 py-0.5 rounded-full text-[9.5px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-200 border border-amber-500/30">
                                  {matchCount} search {matchCount === 1 ? 'match' : 'matches'}
                                </span>
                              )}
                            </div>
                            <h3 className="mt-0.5 text-lg font-extrabold text-[#17221B] dark:text-[#F0EEEC] tracking-tight">
                              {box.shortTitle}
                            </h3>
                            {box.heading?.description && (
                              <p className="mt-0.5 text-xs text-[#667168] dark:text-[#A8A6A3] max-w-3xl">
                                {box.heading.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                          <div className="flex items-center gap-2 text-[11px] font-mono font-semibold text-[#2F6B4F] dark:text-[#E5E3E1] bg-[#E4EEE7]/70 dark:bg-[#231615] px-3 py-1.5 rounded-xl border border-[#2F6B4F]/20 dark:border-[#F0584D]/30">
                            <span>{box.doneTopics}/{box.topicCount} topics</span>
                            <span>·</span>
                            <span>{box.subtopicCount} sub</span>
                            <span>·</span>
                            <span className="inline-flex items-center gap-1">
                              <Code2 className="w-3 h-3" /> {box.practiceCount}
                            </span>
                            <span>·</span>
                            <span>~{box.totalHours}h</span>
                          </div>
                          {isEditable && stagePct > 0 && (
                            <span className="px-2.5 py-1.5 rounded-xl text-[11px] font-mono font-bold bg-[#2F6B4F] dark:bg-[#DC443C] text-white">
                              {stagePct}%
                            </span>
                          )}
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="border-t border-[#DDE3DD] dark:border-white/10">
                          <RoadmapFlowCanvas
                            roadmapTitle={null}
                            graphNodes={box.nodes}
                            selectedNodeId={selectedCanvasNodeId}
                            focusNodeId={focusNodeId}
                            isEditable={isEditable}
                            editMode={canEdit}
                            embedded
                            showLegend={idx === 0}
                            onSelectNode={(node) => {
                              setSelectedCanvasNodeId(node.id);
                              if (!canEdit) {
                                onSelectItem(node);
                              }
                            }}
                            onEditSelectedNode={canEdit ? (node) => onSelectItem(node) : undefined}
                            onAddGraphTopic={
                              canEdit
                                ? (afterTopicId) => {
                                    if (onAddGraphTopic) onAddGraphTopic(afterTopicId);
                                  }
                                : undefined
                            }
                            onAddGraphSubtopic={
                              canEdit
                                ? (topicId, side) => {
                                    if (onAddGraphSubtopic) onAddGraphSubtopic(topicId, side);
                                  }
                                : undefined
                            }
                            onMoveGraphNode={canEdit ? onMoveGraphNode : undefined}
                            onSwitchGraphSide={canEdit ? onSwitchGraphSide : undefined}
                            onDeleteGraphNode={canEdit ? onRequestDeleteItem : undefined}
                            onSetNodeStatus={isEditable ? onSetItemStatus : undefined}
                          />

                          {(prevBox || nextBox) && (
                            <div className="px-6 py-3.5 bg-[#F7F8F3] dark:bg-[#111413] border-t border-[#DDE3DD] dark:border-white/10 flex items-center justify-between gap-3">
                              {prevBox ? (
                                <button
                                  type="button"
                                  onClick={() => jumpToStage(prevBox.key)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs font-semibold hover:border-[#2F6B4F]/40 transition-colors"
                                >
                                  <ArrowLeft className="w-3.5 h-3.5" /> Stage {prevBox.stageCode}: {prevBox.shortTitle}
                                </button>
                              ) : (
                                <span />
                              )}
                              {nextBox && (
                                <button
                                  type="button"
                                  onClick={() => jumpToStage(nextBox.key)}
                                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#2F6B4F] dark:bg-[#DC443C] text-white text-xs font-semibold hover:opacity-95 transition-opacity"
                                >
                                  Next · Stage {nextBox.stageCode}: {nextBox.shortTitle} <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : sectionBoxes ? (
              <div className="space-y-6">
                {sectionBoxes.map((box, idx) => {
                  const title = String(box.heading?.title || `Roadmap ${idx + 1}`);
                  const isTier1 = /^tier\s*1/i.test(title);
                  const isTier2 = /^tier\s*2/i.test(title);
                  const pillText = isTier1
                    ? 'ROADMAP 1 · HIGHEST PRIORITY'
                    : isTier2
                    ? 'ROADMAP 2 · HIGH PRIORITY'
                    : 'ROADMAP 3 · LATER / SCALE';

                  return (
                    <div
                      key={box.heading?.id || `tier-box-${idx}`}
                      className="rounded-3xl overflow-hidden border border-[#DDE3DD] dark:border-white/10 bg-[#FCFDF9] dark:bg-[#090B0A] shadow-[0_8px_32px_rgba(23,34,27,0.04)] dark:shadow-[0_18px_48px_rgba(0,0,0,0.65)]"
                    >
                      <div className="px-6 py-4 border-b border-[#DDE3DD] dark:border-white/10 bg-[#F7F8F3] dark:bg-[#111413] flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-[#2F6B4F] dark:text-[#F47167]">
                            {pillText}
                          </p>
                          <h3 className="mt-0.5 text-lg font-extrabold text-[#17221B] dark:text-[#F0EEEC] tracking-tight">
                            {title}
                          </h3>
                          {box.heading?.description && (
                            <p className="mt-0.5 text-xs text-[#667168] dark:text-[#A8A6A3] max-w-3xl">
                              {box.heading.description}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] font-mono font-semibold text-[#2F6B4F] dark:text-[#E5E3E1] bg-[#E4EEE7]/70 dark:bg-[#231615] px-3 py-1.5 rounded-xl border border-[#2F6B4F]/20 dark:border-[#F0584D]/30">
                          <span>{box.topicCount} topics</span>
                          <span>·</span>
                          <span>~{box.totalHours}h</span>
                        </div>
                      </div>
                      <RoadmapFlowCanvas
                        roadmapTitle={null}
                        graphNodes={box.nodes}
                        selectedNodeId={selectedCanvasNodeId}
                        focusNodeId={focusNodeId}
                        isEditable={isEditable}
                        editMode={canEdit}
                        embedded
                        showLegend={idx === 0}
                        onSelectNode={(node) => {
                          setSelectedCanvasNodeId(node.id);
                          if (!canEdit) {
                            onSelectItem(node);
                          }
                        }}
                        onEditSelectedNode={canEdit ? (node) => onSelectItem(node) : undefined}
                        onAddGraphTopic={
                          canEdit
                            ? (afterTopicId) => {
                                if (onAddGraphTopic) onAddGraphTopic(afterTopicId);
                              }
                            : undefined
                        }
                        onAddGraphSubtopic={
                          canEdit
                            ? (topicId, side) => {
                                if (onAddGraphSubtopic) onAddGraphSubtopic(topicId, side);
                              }
                            : undefined
                        }
                        onMoveGraphNode={canEdit ? onMoveGraphNode : undefined}
                        onSwitchGraphSide={canEdit ? onSwitchGraphSide : undefined}
                        onDeleteGraphNode={canEdit ? onRequestDeleteItem : undefined}
                        onSetNodeStatus={isEditable ? onSetItemStatus : undefined}
                      />
                    </div>
                  );
                })}
              </div>
            ) : (
              <RoadmapFlowCanvas
                roadmapTitle={roadmap?.title}
                graphNodes={graphNodes}
                selectedNodeId={selectedCanvasNodeId}
                focusNodeId={focusNodeId}
                isEditable={isEditable}
                editMode={canEdit}
                onSelectNode={(node) => {
                  setSelectedCanvasNodeId(node.id);
                  if (!canEdit) {
                    onSelectItem(node);
                  }
                }}
                onEditSelectedNode={canEdit ? (node) => onSelectItem(node) : undefined}
                onAddGraphTopic={
                  canEdit
                    ? (afterTopicId) => {
                        if (onAddGraphTopic) onAddGraphTopic(afterTopicId);
                      }
                    : undefined
                }
                onAddGraphSubtopic={
                  canEdit
                    ? (topicId, side) => {
                        if (onAddGraphSubtopic) onAddGraphSubtopic(topicId, side);
                      }
                    : undefined
                }
                onMoveGraphNode={canEdit ? onMoveGraphNode : undefined}
                onSwitchGraphSide={canEdit ? onSwitchGraphSide : undefined}
                onDeleteGraphNode={canEdit ? onRequestDeleteItem : undefined}
                onSetNodeStatus={isEditable ? onSetItemStatus : undefined}
              />
            )}
          </div>

          <div className="lg:hidden">
            <RoadmapMobileTree
              graphNodes={graphNodes}
              editMode={canEdit}
              onSelectNode={(node) => onSelectItem(node)}
              onAddGraphTopic={canEdit ? onAddGraphTopic : undefined}
              onAddGraphSubtopic={canEdit ? onAddGraphSubtopic : undefined}
              onDeleteGraphNode={canEdit ? onRequestDeleteItem : undefined}
            />
          </div>
        </>
      )}

      {/* EMPTY STATE OR LEGACY MODULE FALLBACK */}
      <div className={graphNodes.length > 0 ? 'hidden' : ''}>
      {visibleModules.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 p-12 text-center space-y-3">
          <p className="text-sm font-bold text-[#17221B] dark:text-[#F0EEEC]">
            {tree.length === 0 ? 'This roadmap is empty' : 'No matching modules or topics'}
          </p>
          {tree.length === 0 && canEdit && (
            <button
              type="button"
              onClick={() => openQuickAdd('module')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2F6B4F] dark:bg-[#DC443C] text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" /> Add First Module
            </button>
          )}
          {tree.length === 0 && !canEdit && isEditable && (
            <p className="text-xs text-[#667168] dark:text-[#A8A6A3]">
              No modules in this roadmap yet.
            </p>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center">
          {visibleModules.map((mod, modIdx) => {
            const topics = mod.children || [];
            const isLastMod = modIdx === visibleModules.length - 1;

            return (
              <React.Fragment key={mod.id}>
                {/* Module Node — centered directly on the spine with edit toolbar */}
                <div className="group/mod relative w-full max-w-2xl flex flex-col items-center z-10">
                  {canEdit && (
                    <div className="pb-2 transition-all duration-150 opacity-100 scale-100">
                      <div className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white dark:bg-[#131316] border border-[#DDE3DD] dark:border-white/15 shadow-lg">
                        <button
                          type="button"
                          onClick={() => openQuickAdd('topic', mod.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold text-[#2F6B4F] dark:text-[#F47167] hover:bg-[#D8E8DC]/60 dark:hover:bg-[#F0584D]/15"
                        >
                          <Plus className="w-3.5 h-3.5" /> Topic
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectItem(mod)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold text-[#17221B] dark:text-[#F0EEEC] hover:bg-[#F7F8F3] dark:hover:bg-white/10"
                        >
                          <Pencil className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                          type="button"
                          disabled={modIdx === 0}
                          onClick={() => onMoveItems(tree, modIdx, -1)}
                          className="p-1.5 rounded-full text-[#667168] hover:text-[#17221B] hover:bg-[#F7F8F3] dark:hover:bg-white/10 dark:hover:text-white disabled:opacity-25"
                          title="Move module up"
                          aria-label="Move module up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={modIdx === tree.length - 1}
                          onClick={() => onMoveItems(tree, modIdx, 1)}
                          className="p-1.5 rounded-full text-[#667168] hover:text-[#17221B] hover:bg-[#F7F8F3] dark:hover:bg-white/10 dark:hover:text-white disabled:opacity-25"
                          title="Move module down"
                          aria-label="Move module down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRequestDeleteItem(mod)}
                          className="p-1.5 rounded-full text-[#667168] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                          title="Delete module"
                          aria-label="Delete module"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Module Banner Card sitting inline on the spine */}
                  <button
                    type="button"
                    onClick={() => onSelectItem(mod)}
                    className="relative w-full text-center px-10 py-3.5 rounded-2xl bg-[#E4EEE7] dark:bg-[#17171A] border-2 border-[#2F6B4F]/30 dark:border-[#F0584D]/35 hover:border-[#2F6B4F]/60 dark:hover:border-[#F0584D]/60 shadow-[0_4px_18px_rgba(23,34,27,0.04)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-all"
                  >
                    <span className="text-[10px] font-mono font-bold uppercase tracking-[0.12em] text-[#2F6B4F] dark:text-[#F47167]">
                      Module {modIdx + 1} · {topics.length} {topics.length === 1 ? 'Topic' : 'Topics'}
                    </span>
                    <h2 className="text-base sm:text-lg font-extrabold text-[#17221B] dark:text-[#F0EEEC] mt-0.5 leading-snug">
                      {mod.title}
                    </h2>
                    {canEdit && (
                      <span
                        aria-hidden="true"
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#2F6B4F]/60 dark:text-[#F47167]/70 group-hover/mod:bg-white/70 dark:group-hover/mod:bg-white/10 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </button>
                </div>

                {/* Spine connector between Module card and its first topic */}
                <SpineConnector
                  showAddTopic={canEdit}
                  alwaysVisible={canEdit}
                  height="h-10"
                  onAddTopic={() => openQuickAdd('topic', mod.id)}
                />

                {/* Connected Topic Rows */}
                {topics.map((topic, tIdx) => {
                  const status = topic.status || 'not_started';
                  const isLastTopicInMod = tIdx === topics.length - 1;
                  const allSubtopics = topic.children || [];
                  const leftBoxes = groupSubtopicBoxes(allSubtopics, 'left');
                  const rightBoxes = groupSubtopicBoxes(allSubtopics, 'right');
                  const nextBoxTarget = getNextBranchGroup(leftBoxes, rightBoxes);

                  const cardStyle =
                    status === 'done'
                      ? 'bg-[#EAF4ED] dark:bg-[#231615] border-[#2F6B4F]/50 dark:border-[#F0584D]/55'
                      : status === 'learning'
                      ? 'bg-[#FFFBF0] dark:bg-[#1E1E22] border-[#E7B65A] dark:border-[#E5E3E1]/70'
                      : status === 'skipped'
                      ? 'bg-[#F4F4F2] dark:bg-[#101012] border-dashed border-[#C5CFC7] dark:border-white/20 opacity-70'
                      : 'bg-[#FFFFFF] dark:bg-[#0E0E10] border-[#DDE3DD] dark:border-white/10 hover:border-[#2F6B4F]/45 dark:hover:border-[#F0584D]/45';

                  return (
                    <React.Fragment key={topic.id}>
                      <div className="w-full grid grid-cols-1 lg:grid-cols-[1fr_minmax(280px,340px)_1fr] items-center gap-3 lg:gap-0 relative z-10">
                        {/* Left Column — stacked BranchBox components */}
                        <div className="order-2 lg:order-1 flex flex-col gap-3">
                          {leftBoxes.length > 0 ? (
                            leftBoxes.map((box) => (
                              <BranchBox
                                key={`left-${box.key}`}
                                items={box.items}
                                side="left"
                                label={box.label}
                                isEditable={isEditable}
                                editMode={canEdit}
                                onToggleDone={(s) => onSetItemStatus(s.id, s.status === 'done' ? 'not_started' : 'done')}
                                onSelect={onSelectItem}
                                onAddSubtopic={(side, label) => onAddSubtopic(topic.id, side, label)}
                                onRenameBranch={onRenameBranch}
                                onMoveItem={onMoveItems}
                                onRequestDelete={onRequestDeleteItem}
                              />
                            ))
                          ) : (
                            <BranchBox
                              items={[]}
                              side="left"
                              label="CORE CONCEPTS"
                              isEditable={isEditable}
                              editMode={canEdit}
                              onToggleDone={(s) => onSetItemStatus(s.id, s.status === 'done' ? 'not_started' : 'done')}
                              onSelect={onSelectItem}
                              onAddSubtopic={(side, label) => onAddSubtopic(topic.id, side, label)}
                              onRenameBranch={onRenameBranch}
                              onMoveItem={onMoveItems}
                              onRequestDelete={onRequestDeleteItem}
                            />
                          )}
                        </div>

                        <div className="order-1 lg:order-2 flex flex-col items-center group/topic relative">
                          {/* Flush floating toolbar (only in edit mode) */}
                          {canEdit && (
                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 pb-2 z-30 transition-all duration-150 opacity-100 scale-100">
                              <div className="flex items-center gap-0.5 px-2.5 py-1.5 rounded-full bg-white dark:bg-[#131316] border border-[#DDE3DD] dark:border-white/15 shadow-lg">
                                <button
                                  type="button"
                                  onClick={() => onAddSubtopic(topic.id, nextBoxTarget.side, nextBoxTarget.label)}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10.5px] font-semibold text-[#2F6B4F] dark:text-[#F47167] hover:bg-[#D8E8DC]/60 dark:hover:bg-[#F0584D]/15 whitespace-nowrap"
                                  title="Create a new subtopic box for this topic"
                                >
                                  <Plus className="w-3.5 h-3.5" /> Subtopic Box
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onSelectItem(topic)}
                                  className="p-1.5 rounded-full text-[#17221B] dark:text-[#F0EEEC] hover:bg-[#F7F8F3] dark:hover:bg-white/10"
                                  title="Edit topic"
                                  aria-label="Edit topic"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={tIdx === 0}
                                  onClick={() => onMoveItems(topics, tIdx, -1)}
                                  className="p-1.5 rounded-full text-[#667168] hover:text-[#17221B] hover:bg-[#F7F8F3] dark:hover:bg-white/10 dark:hover:text-white disabled:opacity-25"
                                  title="Move topic up"
                                  aria-label="Move topic up"
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={tIdx === topics.length - 1}
                                  onClick={() => onMoveItems(topics, tIdx, 1)}
                                  className="p-1.5 rounded-full text-[#667168] hover:text-[#17221B] hover:bg-[#F7F8F3] dark:hover:bg-white/10 dark:hover:text-white disabled:opacity-25"
                                  title="Move topic down"
                                  aria-label="Move topic down"
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onRequestDeleteItem(topic)}
                                  className="p-1.5 rounded-full text-[#667168] hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 dark:hover:text-rose-400"
                                  title="Delete topic"
                                  aria-label="Delete topic"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          )}

                          <div className={`relative w-full rounded-2xl border px-5 py-4 shadow-[0_4px_20px_rgba(23,34,27,0.04)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-all ${cardStyle}`}>
                            {/* Edit button in top-right corner (only in edit mode) */}
                            {canEdit && (
                              <button
                                type="button"
                                onClick={() => onSelectItem(topic)}
                                title="Edit topic details"
                                aria-label={`Edit ${topic.title}`}
                                className="absolute top-2.5 right-2.5 p-1.5 rounded-lg text-[#667168]/70 hover:text-[#2F6B4F] dark:hover:text-[#F47167] hover:bg-[#F7F8F3] dark:hover:bg-white/10 transition-colors"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => onSelectItem(topic)}
                              className="w-full text-center group px-4"
                            >
                              <span className="text-[10px] font-mono text-[#667168] dark:text-[#A8A6A3] uppercase tracking-wider">
                                {topic.difficulty} · ~{topic.estimated_hours || 0}h
                              </span>
                              <h3 className="mt-1 text-base font-bold tracking-tight text-[#17221B] dark:text-[#F0EEEC] leading-snug group-hover:text-[#2F6B4F] dark:group-hover:text-[#F47167] transition-colors">
                                {topic.title}
                              </h3>
                            </button>

                            {isEditable && (
                              <div className="mt-3 flex items-center justify-center gap-1.5 flex-wrap">
                              {[
                                { id: 'learning', label: 'Learning' },
                                { id: 'done', label: 'Done' },
                                { id: 'skipped', label: 'Skip' },
                              ].map((btn) => {
                                const active = status === btn.id;
                                return (
                                  <button
                                    key={btn.id}
                                    type="button"
                                    onClick={() => onSetItemStatus(topic.id, active ? 'not_started' : btn.id)}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all ${
                                      active
                                        ? btn.id === 'done'
                                          ? 'bg-[#2F6B4F] dark:bg-[#DC443C] text-white border-transparent font-semibold'
                                          : btn.id === 'learning'
                                          ? 'bg-[#E7B65A]/90 dark:bg-[#E5E3E1] text-[#17221B] border-transparent font-semibold'
                                          : 'bg-[#17221B] dark:bg-white/20 text-white border-transparent font-semibold'
                                        : 'bg-[#F7F8F3] dark:bg-[#17171A] text-[#667168] dark:text-[#C8C3BC] border-[#DDE3DD] dark:border-white/10'
                                    }`}
                                  >
                                    {btn.label}
                                  </button>
                                );
                              })}
                            </div>
                            )}
                          </div>
                        </div>

                        {/* Right Column — stacked BranchBox components */}
                        <div className="order-3 flex flex-col gap-3">
                          {rightBoxes.length > 0 ? (
                            rightBoxes.map((box) => (
                              <BranchBox
                                key={`right-${box.key}`}
                                items={box.items}
                                side="right"
                                label={box.label}
                                isEditable={isEditable}
                                editMode={canEdit}
                                onToggleDone={(s) => onSetItemStatus(s.id, s.status === 'done' ? 'not_started' : 'done')}
                                onSelect={onSelectItem}
                                onAddSubtopic={(side, label) => onAddSubtopic(topic.id, side, label)}
                                onRenameBranch={onRenameBranch}
                                onMoveItem={onMoveItems}
                                onRequestDelete={onRequestDeleteItem}
                              />
                            ))
                          ) : (
                            <BranchBox
                              items={[]}
                              side="right"
                              label="PRACTICE"
                              isEditable={isEditable}
                              editMode={canEdit}
                              onToggleDone={(s) => onSetItemStatus(s.id, s.status === 'done' ? 'not_started' : 'done')}
                              onSelect={onSelectItem}
                              onAddSubtopic={(side, label) => onAddSubtopic(topic.id, side, label)}
                              onRenameBranch={onRenameBranch}
                              onMoveItem={onMoveItems}
                              onRequestDelete={onRequestDeleteItem}
                            />
                          )}
                        </div>
                      </div>

                      {/* Seamless connector between topics, OR connecting straight to the next Module! */}
                      {!(isLastTopicInMod && isLastMod) && (
                        <SpineConnector
                          showAddTopic={canEdit}
                          showAddModule={canEdit && isLastTopicInMod}
                          alwaysVisible={canEdit}
                          height={isLastTopicInMod ? 'h-14' : 'h-11'}
                          onAddTopic={() => openQuickAdd('topic', mod.id)}
                          onAddModule={() => openQuickAdd('module')}
                        />
                      )}
                    </React.Fragment>
                  );
                })}
              </React.Fragment>
            );
          })}

          {/* Terminal Spine Cap with `+ Module` pill (only in edit mode) */}
          {canEdit && (
            <SpineConnector
              showAddModule
              alwaysVisible
              height="h-14"
              onAddModule={() => openQuickAdd('module')}
            />
          )}
        </div>
      )}
      </div>
        </>
      )}

      {/* Related Roadmaps & FAQ */}
      <RoadmapFooterSections
        related={roadmap?.related || []}
        faq={roadmap?.faq || []}
        onSelectRelated={onSelectRelated}
      />

      <div className={isCollapsed ? 'h-4' : 'h-4'} />
    </div>
  );
};

export default RoadmapMain;
