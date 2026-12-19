import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Handle,
  Position,
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  getStraightPath,
  getSmoothStepPath,
} from '@xyflow/react';
import {
  Check,
  BookOpen,
  SkipForward,
  Wrench,
  Layers,
  Sparkles,
  Plus,
  ArrowUp,
  ArrowDown,
  X,
} from 'lucide-react';

export const TIER_META = {
  recommended: {
    label: 'Tier 1 · Must master',
    shortLabel: 'Tier 1',
    dotClass: 'bg-[#7C3AED] dark:bg-[#A78BFA]',
    ringClass: 'ring-[#7C3AED]/25',
  },
  alternative: {
    label: 'Tier 2 · Strong understanding',
    shortLabel: 'Tier 2',
    dotClass: 'bg-[#65A30D] dark:bg-[#A3E635]',
    ringClass: 'ring-[#65A30D]/25',
  },
  learn_anytime: {
    label: 'Tier 3 · Advanced',
    shortLabel: 'Tier 3',
    dotClass: 'bg-[#6B7280] dark:bg-[#9CA3AF]',
    ringClass: 'ring-[#6B7280]/25',
  },
};

export const TOPIC_SHAPES = [
  { id: 'explorer', label: 'Explorer Green', desc: 'Classic roadmap card' },
  { id: 'pill', label: 'Milestone Pill', desc: 'Rounded stadium node' },
  { id: 'minimal', label: 'Minimal Card', desc: 'Clean accent-bar box' },
  { id: 'header', label: 'Header Block', desc: 'Draw.io table-style' },
];

export const SUBTOPIC_SHAPES = [
  { id: 'topics_group', label: 'Topics Group', desc: 'Numbered concept list' },
  { id: 'practice_group', label: 'Practice Group', desc: 'Hands-on task list' },
  { id: 'subtopic_card', label: 'Subtopic Card', desc: 'Single detail box' },
  { id: 'subtopic_pill', label: 'Subtopic Tag', desc: 'Compact pill node' },
];

export const LINE_PATH_TYPES = [
  { id: 'bezier', label: 'Curved' },
  { id: 'straight', label: 'Straight' },
  { id: 'elbow', label: 'Elbow' },
];

export const LINE_STROKE_KINDS = [
  { id: 'solid', label: 'Solid' },
  { id: 'dashed', label: 'Dashed' },
  { id: 'dotted', label: 'Dotted' },
];

export const parseShapeAndLabel = (branchLabel, fallbackShape = 'explorer') => {
  const raw = String(branchLabel || '');
  if (!raw) return { shapeId: fallbackShape, metaLabel: null };
  const idx = raw.indexOf('::');
  if (idx === -1) return { shapeId: raw || fallbackShape, metaLabel: null };
  const shapeId = raw.slice(0, idx) || fallbackShape;
  const metaLabel = raw.slice(idx + 2);
  return { shapeId, metaLabel: metaLabel || null };
};

export const formatShapeAndLabel = (shapeId, metaLabel) => {
  const cleanShape = shapeId || 'explorer';
  if (metaLabel === null || metaLabel === undefined || metaLabel === '') {
    return cleanShape;
  }
  return `${cleanShape}::${metaLabel}`;
};

export const BadgeDot = ({ badge }) => {
  const meta = TIER_META[badge];
  if (!meta) return null;
  return (
    <span
      title={meta.label}
      className={`inline-flex items-center justify-center w-3.5 h-3.5 rounded-full flex-shrink-0 ring-2 ${meta.dotClass} ${meta.ringClass}`}
    >
      <Check className="w-2 h-2 text-white stroke-[3]" />
    </span>
  );
};

export const StatusPill = ({ status }) => {
  if (status === 'done') {
    return (
      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-[#2F6B4F] dark:bg-emerald-500 text-white">
        <Check className="w-2.5 h-2.5 stroke-[3]" /> Done
      </span>
    );
  }
  if (status === 'learning') {
    return (
      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-[#E7B65A] text-[#17221B]">
        <BookOpen className="w-2.5 h-2.5" /> Learning
      </span>
    );
  }
  if (status === 'skipped') {
    return (
      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-semibold bg-[#E5E7EB] dark:bg-white/15 text-[#4B5563] dark:text-[#A39E93]">
        <SkipForward className="w-2.5 h-2.5" /> Skip
      </span>
    );
  }
  return null;
};

/**
 * 4-way connecting dots (draw.io style) on every box, shown on hover/selection.
 * Uses loose connectionMode so any dot can start or receive a connection.
 */
const FourWayHandles = ({ editMode, selected }) => {
  const visibility = editMode
    ? selected
      ? '!opacity-100 !pointer-events-auto'
      : '!opacity-0 group-hover:!opacity-100 !pointer-events-auto'
    : '!opacity-0 !pointer-events-none';

  const cls = `!w-3 !h-3 !bg-[#2F6B4F] dark:!bg-emerald-400 !border-2 !border-white dark:!border-[#0E0E0E] !shadow-sm transition-all duration-150 hover:!scale-125 cursor-crosshair ${visibility}`;

  return (
    <>
      <Handle type="source" position={Position.Top} id="top" className={cls} />
      <Handle type="source" position={Position.Right} id="right" className={cls} />
      <Handle type="source" position={Position.Bottom} id="bottom" className={cls} />
      <Handle type="source" position={Position.Left} id="left" className={cls} />
    </>
  );
};

/**
 * Auto-growing inline textarea for draw.io-style direct text editing inside shapes.
 */
const InlineEditableText = ({
  value,
  selectAll = false,
  onCommit,
  onCancel,
  className = '',
  placeholder = 'Type here...',
  singleLineHint = false,
}) => {
  const [draft, setDraft] = useState(value ?? '');
  const ref = useRef(null);
  const doneRef = useRef(false);

  useEffect(() => {
    setDraft(value ?? '');
    doneRef.current = false;
  }, [value]);

  const resize = () => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };

  useLayoutEffect(() => {
    resize();
  }, [draft]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    if (selectAll) {
      el.select();
    } else {
      const len = el.value.length;
      el.setSelectionRange(len, len);
    }
    resize();
  }, [selectAll]);

  const commit = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onCommit?.(draft);
  };

  const cancel = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onCancel?.();
  };

  return (
    <textarea
      ref={ref}
      rows={1}
      value={draft}
      placeholder={placeholder}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Escape') {
          e.preventDefault();
          cancel();
        } else if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          commit();
        } else if (singleLineHint && e.key === 'Enter' && e.shiftKey) {
          // still allow Shift+Enter newline
        }
      }}
      className={`nodrag nopan nowheel w-full resize-none overflow-hidden bg-white/85 dark:bg-black/40 rounded-md px-1.5 py-0.5 outline-none ring-2 ring-[#2F6B4F] dark:ring-emerald-400 text-inherit ${className}`}
    />
  );
};

export const CustomModuleNode = ({ data, selected }) => {
  const {
    node,
    editMode = false,
    editingTarget,
    onStartEdit,
    onCommitEdit,
    onCancelEdit,
  } = data;
  const status = node.status || 'not_started';
  const { shapeId: shape, metaLabel: customMetaLabel } = parseShapeAndLabel(
    node.branch_label,
    'explorer'
  );
  const defaultMeta = `${node.difficulty || 'beginner'} · ~${node.estimated_hours || 0}h`;
  const displayMeta = customMetaLabel || defaultMeta;

  const isEditingTitle =
    editMode && editingTarget?.nodeId === node.id && editingTarget?.field === 'title';
  const isEditingMeta =
    editMode && editingTarget?.nodeId === node.id && editingTarget?.field === 'meta';
  const isEditingDesc =
    editMode && editingTarget?.nodeId === node.id && editingTarget?.field === 'description';

  const statusOverride =
    status === 'done'
      ? 'bg-[#2F6B4F] dark:bg-emerald-700 border-[#1F4B37] dark:border-emerald-400 text-white'
      : status === 'learning'
      ? 'bg-[#FFF7E2] dark:bg-[#2A2010] text-[#17221B] dark:text-[#FFD078] border-[#D99B26] dark:border-[#FFD078]'
      : status === 'skipped'
      ? 'bg-[#EFECE5] dark:bg-[#1A1A1A] text-[#667168] dark:text-[#8E8B85] border-dashed border-[#B7C4B9] dark:border-white/20 opacity-75'
      : null;

  const ring = selected ? 'ring-4 ring-[#2F6B4F]/35 dark:ring-emerald-400/40' : '';

  const startTitleEdit = (e) => {
    if (!editMode) return;
    e.stopPropagation();
    onStartEdit?.(node.id, 'title', false);
  };

  const startMetaEdit = (e) => {
    if (!editMode) return;
    e.stopPropagation();
    onStartEdit?.(node.id, 'meta', false);
  };

  const startDescEdit = (e) => {
    if (!editMode) return;
    e.stopPropagation();
    onStartEdit?.(node.id, 'description', false);
  };

  if (shape === 'pill') {
    const base =
      statusOverride ||
      'bg-[#E8F3EC] dark:bg-[#14281E] text-[#17221B] dark:text-[#F5F3F0] border-[#2F6B4F] dark:border-emerald-500';
    return (
      <div
        className={`group relative min-w-[240px] max-w-[360px] w-auto min-h-[54px] rounded-full border-2 px-5 py-2.5 shadow-[0_6px_18px_rgba(23,34,27,0.08)] dark:shadow-[0_10px_24px_rgba(0,0,0,0.55)] cursor-pointer transition-shadow hover:shadow-lg flex items-center justify-between gap-2.5 ${base} ${ring}`}
      >
        <FourWayHandles editMode={editMode} selected={selected} />
        <div className="min-w-0 flex-1">
          {isEditingTitle ? (
            <InlineEditableText
              value={node.title}
              selectAll={editingTarget?.selectAll}
              onCommit={(val) => onCommitEdit?.(node.id, 'title', val)}
              onCancel={onCancelEdit}
              className="text-[13px] font-extrabold leading-tight"
            />
          ) : (
            <p
              onDoubleClick={startTitleEdit}
              title={editMode ? 'Double-click to edit' : undefined}
              className={`text-[13px] font-extrabold leading-tight whitespace-pre-wrap break-words [overflow-wrap:anywhere] ${
                status === 'skipped' ? 'line-through' : ''
              }`}
            >
              {node.title}
            </p>
          )}
          {isEditingMeta ? (
            <InlineEditableText
              value={displayMeta}
              selectAll={false}
              onCommit={(val) => onCommitEdit?.(node.id, 'meta', val)}
              onCancel={onCancelEdit}
              className="mt-0.5 text-[9.5px] font-mono uppercase"
            />
          ) : (
            <p
              onDoubleClick={startMetaEdit}
              title={editMode ? 'Double-click to edit label' : undefined}
              className={`text-[9.5px] font-mono uppercase whitespace-pre-wrap break-words ${
                status === 'done' ? 'text-emerald-100' : 'text-[#2F6B4F] dark:text-emerald-300'
              }`}
            >
              {displayMeta}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <StatusPill status={status} />
          <BadgeDot badge={node.badge} />
        </div>
      </div>
    );
  }

  if (shape === 'minimal') {
    const base =
      statusOverride ||
      'bg-[#FFFFFF] dark:bg-[#141615] text-[#17221B] dark:text-[#F5F3F0] border-[#C5D1C7] dark:border-white/20';
    return (
      <div
        className={`group relative min-w-[250px] max-w-[360px] w-auto min-h-[68px] rounded-xl border-[1.5px] border-l-[5px] border-l-[#2F6B4F] dark:border-l-emerald-400 px-3.5 py-2.5 shadow-[0_6px_18px_rgba(23,34,27,0.06)] dark:shadow-[0_10px_24px_rgba(0,0,0,0.5)] cursor-pointer transition-shadow hover:shadow-lg flex flex-col justify-center ${base} ${ring}`}
      >
        <FourWayHandles editMode={editMode} selected={selected} />
        <div className="flex items-center justify-between gap-2">
          {isEditingMeta ? (
            <InlineEditableText
              value={displayMeta}
              onCommit={(val) => onCommitEdit?.(node.id, 'meta', val)}
              onCancel={onCancelEdit}
              className="text-[9.5px] font-mono uppercase tracking-wider font-semibold"
            />
          ) : (
            <span
              onDoubleClick={startMetaEdit}
              title={editMode ? 'Double-click to edit label' : undefined}
              className={`text-[9.5px] font-mono uppercase tracking-wider font-semibold whitespace-pre-wrap break-words ${
                status === 'done' ? 'text-emerald-100' : 'text-[#667168] dark:text-[#9A958E]'
              }`}
            >
              {displayMeta}
            </span>
          )}
          <div className="flex items-center gap-1 flex-shrink-0">
            <StatusPill status={status} />
            <BadgeDot badge={node.badge} />
          </div>
        </div>
        {isEditingTitle ? (
          <InlineEditableText
            value={node.title}
            selectAll={editingTarget?.selectAll}
            onCommit={(val) => onCommitEdit?.(node.id, 'title', val)}
            onCancel={onCancelEdit}
            className="mt-1 text-[13px] font-bold leading-snug"
          />
        ) : (
          <p
            onDoubleClick={startTitleEdit}
            title={editMode ? 'Double-click to edit' : undefined}
            className={`mt-1 text-[13px] font-bold leading-snug whitespace-pre-wrap break-words [overflow-wrap:anywhere] ${
              status === 'skipped' ? 'line-through' : ''
            }`}
          >
            {node.title}
          </p>
        )}
      </div>
    );
  }

  if (shape === 'header') {
    const headerBg =
      status === 'done'
        ? 'bg-[#1F4B37] dark:bg-emerald-800 text-white'
        : 'bg-[#2F6B4F] dark:bg-emerald-700 text-white';
    return (
      <div
        className={`group relative min-w-[256px] max-w-[360px] w-auto rounded-xl border-2 border-[#2F6B4F] dark:border-emerald-500/80 bg-[#FFFFFF] dark:bg-[#111413] text-[#17221B] dark:text-[#F5F3F0] shadow-[0_8px_22px_rgba(23,34,27,0.08)] dark:shadow-[0_10px_24px_rgba(0,0,0,0.55)] cursor-pointer overflow-visible transition-shadow hover:shadow-lg ${ring}`}
      >
        <FourWayHandles editMode={editMode} selected={selected} />
        <div className={`px-3 py-1.5 rounded-t-[10px] flex items-center justify-between gap-2 ${headerBg}`}>
          {isEditingMeta ? (
            <InlineEditableText
              value={displayMeta}
              onCommit={(val) => onCommitEdit?.(node.id, 'meta', val)}
              onCancel={onCancelEdit}
              className="text-[9.5px] font-mono uppercase tracking-wider font-bold !bg-black/25 !text-white"
            />
          ) : (
            <span
              onDoubleClick={startMetaEdit}
              title={editMode ? 'Double-click to edit label' : undefined}
              className="text-[9.5px] font-mono uppercase tracking-wider font-bold whitespace-pre-wrap break-words"
            >
              {displayMeta}
            </span>
          )}
          <div className="flex items-center gap-1 flex-shrink-0">
            <StatusPill status={status} />
            <BadgeDot badge={node.badge} />
          </div>
        </div>
        <div className="px-3.5 py-2.5">
          {isEditingTitle ? (
            <InlineEditableText
              value={node.title}
              selectAll={editingTarget?.selectAll}
              onCommit={(val) => onCommitEdit?.(node.id, 'title', val)}
              onCancel={onCancelEdit}
              className="text-[13px] font-extrabold leading-snug"
            />
          ) : (
            <p
              onDoubleClick={startTitleEdit}
              title={editMode ? 'Double-click to edit' : undefined}
              className={`text-[13px] font-extrabold leading-snug whitespace-pre-wrap break-words [overflow-wrap:anywhere] ${
                status === 'skipped' ? 'line-through' : ''
              }`}
            >
              {node.title}
            </p>
          )}
          {isEditingDesc ? (
            <InlineEditableText
              value={node.description || ''}
              onCommit={(val) => onCommitEdit?.(node.id, 'description', val)}
              onCancel={onCancelEdit}
              className="mt-1 text-[10.5px] text-[#667168] dark:text-[#A39E93]"
            />
          ) : (
            node.description && (
              <p
                onDoubleClick={startDescEdit}
                className="mt-1 text-[10.5px] text-[#667168] dark:text-[#A39E93] whitespace-pre-wrap break-words"
              >
                {node.description}
              </p>
            )
          )}
        </div>
      </div>
    );
  }

  // Default: 'explorer'
  const explorerBase =
    statusOverride ||
    'bg-[#D8E8DC] dark:bg-[#14281E] text-[#17221B] dark:text-[#F5F3F0] border-[#2F6B4F] dark:border-emerald-500/80';

  return (
    <div
      className={`group relative min-w-[250px] max-w-[360px] w-auto min-h-[68px] rounded-xl border-2 px-3.5 py-2.5 shadow-[0_6px_18px_rgba(23,34,27,0.08)] dark:shadow-[0_10px_24px_rgba(0,0,0,0.55)] cursor-pointer transition-shadow hover:shadow-lg flex flex-col justify-center ${explorerBase} ${ring}`}
    >
      <FourWayHandles editMode={editMode} selected={selected} />

      <div className="flex items-center justify-between gap-2">
        {isEditingMeta ? (
          <InlineEditableText
            value={displayMeta}
            onCommit={(val) => onCommitEdit?.(node.id, 'meta', val)}
            onCancel={onCancelEdit}
            className="text-[9.5px] font-mono uppercase tracking-wider font-semibold"
          />
        ) : (
          <span
            onDoubleClick={startMetaEdit}
            title={editMode ? 'Double-click to edit label' : undefined}
            className={`text-[9.5px] font-mono uppercase tracking-wider font-semibold whitespace-pre-wrap break-words ${
              status === 'done' ? 'text-emerald-100' : 'text-[#2F6B4F] dark:text-emerald-300'
            }`}
          >
            {displayMeta}
          </span>
        )}
        <div className="flex items-center gap-1 flex-shrink-0">
          <StatusPill status={status} />
          <BadgeDot badge={node.badge} />
        </div>
      </div>

      {isEditingTitle ? (
        <InlineEditableText
          value={node.title}
          selectAll={editingTarget?.selectAll}
          onCommit={(val) => onCommitEdit?.(node.id, 'title', val)}
          onCancel={onCancelEdit}
          className="mt-0.5 text-[13px] font-extrabold leading-snug tracking-tight text-center"
        />
      ) : (
        <p
          onDoubleClick={startTitleEdit}
          title={editMode ? 'Double-click to edit' : undefined}
          className={`mt-0.5 text-[13px] font-extrabold leading-snug tracking-tight text-center whitespace-pre-wrap break-words [overflow-wrap:anywhere] min-w-0 ${
            status === 'done' ? 'text-white' : ''
          } ${status === 'skipped' ? 'line-through' : ''}`}
        >
          {node.title}
        </p>
      )}
    </div>
  );
};

export const CustomSubtopicNode = ({ data, selected }) => {
  const {
    node,
    editMode = false,
    onToggleDone,
    editingTarget,
    onStartEdit,
    onCommitEdit,
    onCancelEdit,
  } = data;
  const status = node.status || 'not_started';
  const { shapeId: shape } = parseShapeAndLabel(node.branch_label, 'subtopic_card');

  const isEditingTitle =
    editMode && editingTarget?.nodeId === node.id && editingTarget?.field === 'title';

  const stateClasses =
    status === 'done'
      ? 'bg-[#EAF4ED] dark:bg-emerald-950/55 border-[#2F6B4F]/60 dark:border-emerald-500/60 text-[#1F4B37] dark:text-emerald-200'
      : status === 'learning'
      ? 'bg-[#FFFBF0] dark:bg-[#241B0E] border-[#E7B65A] dark:border-[#FFD078]/70 text-[#17221B] dark:text-[#FFD078]'
      : status === 'skipped'
      ? 'bg-[#F3F4F1] dark:bg-[#141414] border-dashed border-[#C5CFC7] dark:border-white/15 text-[#667168] dark:text-[#8E8B85] opacity-70'
      : 'bg-[#FFFFFF] dark:bg-[#141615] border-[#C5D1C7] dark:border-white/15 text-[#17221B] dark:text-[#EAE7E1] hover:border-[#2F6B4F] dark:hover:border-emerald-400';

  const isPill = shape === 'subtopic_pill';

  return (
    <div
      className={`group relative ${
        isPill ? 'min-w-[210px] max-w-[340px] rounded-full px-3.5 py-1.5' : 'min-w-[236px] max-w-[340px] rounded-xl px-3 py-2'
      } w-auto border-[1.5px] shadow-[0_3px_12px_rgba(23,34,27,0.05)] dark:shadow-none cursor-pointer transition-shadow hover:shadow-md flex items-center justify-between gap-2 ${stateClasses} ${
        selected ? 'ring-4 ring-[#2F6B4F]/30 dark:ring-emerald-400/35' : ''
      }`}
    >
      <FourWayHandles editMode={editMode} selected={selected} />

      <button
        type="button"
        onClick={(e) => {
          if (onToggleDone) {
            e.stopPropagation();
            onToggleDone(node);
          }
        }}
        title={status === 'done' ? 'Mark not done' : 'Mark done'}
        className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[9px] font-mono font-bold flex-shrink-0 transition-colors ${
          status === 'done'
            ? 'bg-[#2F6B4F] dark:bg-emerald-500 text-white'
            : 'bg-[#2F6B4F]/10 dark:bg-emerald-400/15 text-[#2F6B4F] dark:text-emerald-300 hover:bg-[#2F6B4F]/25'
        }`}
      >
        {status === 'done' ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : <Sparkles className="w-2.5 h-2.5" />}
      </button>

      {isEditingTitle ? (
        <div className="flex-1 min-w-0">
          <InlineEditableText
            value={node.title}
            selectAll={editingTarget?.selectAll}
            onCommit={(val) => onCommitEdit?.(node.id, 'title', val)}
            onCancel={onCancelEdit}
            className="text-[12px] font-semibold leading-tight"
          />
        </div>
      ) : (
        <span
          onDoubleClick={(e) => {
            if (!editMode) return;
            e.stopPropagation();
            onStartEdit?.(node.id, 'title', false);
          }}
          title={editMode ? 'Double-click to edit' : undefined}
          className={`text-[12px] font-semibold leading-tight flex-1 min-w-0 whitespace-pre-wrap break-words [overflow-wrap:anywhere] ${
            status === 'skipped' ? 'line-through' : ''
          }`}
        >
          {node.title}
        </span>
      )}

      <div className="flex items-center gap-1 flex-shrink-0">
        {status === 'learning' && <span className="w-2 h-2 rounded-full bg-[#E7B65A]" title="Learning" />}
        <BadgeDot badge={node.badge} />
      </div>
    </div>
  );
};

export const CustomGroupNode = ({ data, selected }) => {
  const {
    node,
    children = [],
    editMode = false,
    onToggleChildDone,
    onSelectChild,
    editingTarget,
    onStartEdit,
    onCommitEdit,
    onCancelEdit,
    onCommitAndAddNextItem,
    onAddGroupItemInline,
    onRemoveGroupItem,
    onMoveGroupItem,
  } = data;
  const isPractice = node.group_kind === 'practice';
  const isEditingTitle =
    editMode && editingTarget?.nodeId === node.id && editingTarget?.field === 'title';

  return (
    <div
      className={`group relative min-w-[272px] max-w-[380px] w-auto rounded-2xl bg-[#F7F8F3]/95 dark:bg-[#0D110F]/95 border-[1.5px] ${
        isPractice
          ? 'border-[#9FB6A6] dark:border-emerald-500/30'
          : 'border-[#B7C4B9] dark:border-white/15'
      } shadow-[0_6px_20px_rgba(23,34,27,0.06)] dark:shadow-[0_12px_28px_rgba(0,0,0,0.5)] p-3 cursor-pointer transition-shadow hover:shadow-md ${
        selected ? 'ring-4 ring-[#2F6B4F]/30 dark:ring-emerald-400/35' : ''
      }`}
    >
      <FourWayHandles editMode={editMode} selected={selected} />

      <div className="flex items-center justify-center gap-1.5 mb-2.5">
        {isPractice ? (
          <Wrench className="w-3 h-3 text-[#2F6B4F] dark:text-emerald-400 flex-shrink-0" />
        ) : (
          <Layers className="w-3 h-3 text-[#2F6B4F] dark:text-emerald-400 flex-shrink-0" />
        )}
        {isEditingTitle ? (
          <div className="flex-1 min-w-0">
            <InlineEditableText
              value={node.title || (isPractice ? 'PRACTICE' : 'TOPICS')}
              selectAll={editingTarget?.selectAll}
              onCommit={(val) => onCommitEdit?.(node.id, 'title', val)}
              onCancel={onCancelEdit}
              className="text-[10px] font-mono font-bold uppercase tracking-[0.09em] text-center text-[#2F6B4F] dark:text-emerald-400"
            />
          </div>
        ) : (
          <span
            onDoubleClick={(e) => {
              if (!editMode) return;
              e.stopPropagation();
              onStartEdit?.(node.id, 'title', false);
            }}
            title={editMode ? 'Double-click to edit' : undefined}
            className="text-[10px] font-mono font-bold uppercase tracking-[0.09em] text-[#2F6B4F] dark:text-emerald-400 whitespace-pre-wrap break-words text-center"
          >
            {node.title || (isPractice ? 'PRACTICE' : 'TOPICS')}
          </span>
        )}
      </div>

      {children.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#C5D1C7] dark:border-white/15 px-3 py-2.5 text-center text-[11px] text-[#667168] dark:text-[#8E8B85]">
          {editMode ? 'Click + Add item below' : 'No items yet'}
        </div>
      ) : (
        <div className="space-y-1.5">
          {children.map((ch, idx) => {
            const status = ch.status || 'not_started';
            const isEditingChild =
              editMode && editingTarget?.nodeId === ch.id && editingTarget?.field === 'title';

            const stateClasses =
              status === 'done'
                ? 'bg-[#EAF4ED] dark:bg-emerald-950/55 border-[#2F6B4F]/60 dark:border-emerald-500/60 text-[#1F4B37] dark:text-emerald-200'
                : status === 'learning'
                ? 'bg-[#FFFBF0] dark:bg-[#241B0E] border-[#E7B65A] dark:border-[#FFD078]/70 text-[#17221B] dark:text-[#FFD078]'
                : status === 'skipped'
                ? 'bg-[#F3F4F1] dark:bg-[#141414] border-dashed border-[#C5CFC7] dark:border-white/15 text-[#667168] dark:text-[#8E8B85] opacity-70'
                : 'bg-[#FFFFFF] dark:bg-[#141615] border-[#C5D1C7] dark:border-white/15 text-[#17221B] dark:text-[#EAE7E1] hover:border-[#2F6B4F] dark:hover:border-emerald-400';

            return (
              <div
                key={ch.id}
                onClick={(e) => {
                  if (!editMode && onSelectChild) {
                    e.stopPropagation();
                    onSelectChild(ch);
                  }
                }}
                className={`group/item rounded-lg border px-2.5 py-1.5 shadow-[0_2px_6px_rgba(23,34,27,0.03)] dark:shadow-none flex items-center justify-between gap-1.5 transition-colors ${stateClasses}`}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    if (onToggleChildDone) {
                      e.stopPropagation();
                      onToggleChildDone(ch);
                    }
                  }}
                  title={status === 'done' ? 'Mark not done' : 'Mark done'}
                  className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[9px] font-mono font-bold flex-shrink-0 transition-colors ${
                    status === 'done'
                      ? 'bg-[#2F6B4F] dark:bg-emerald-500 text-white'
                      : 'bg-[#2F6B4F]/10 dark:bg-emerald-400/15 text-[#2F6B4F] dark:text-emerald-300 hover:bg-[#2F6B4F]/25'
                  }`}
                >
                  {status === 'done' ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : idx + 1}
                </button>

                {isEditingChild ? (
                  <div className="flex-1 min-w-0">
                    <InlineEditableText
                      value={ch.title}
                      selectAll={editingTarget?.selectAll}
                      onCommit={(val) =>
                        onCommitAndAddNextItem
                          ? onCommitAndAddNextItem(node.id, ch.id, val)
                          : onCommitEdit?.(ch.id, 'title', val)
                      }
                      onCancel={onCancelEdit}
                      className="text-[11.5px] font-medium leading-tight"
                    />
                  </div>
                ) : (
                  <span
                    onDoubleClick={(e) => {
                      if (!editMode) return;
                      e.stopPropagation();
                      onStartEdit?.(ch.id, 'title', false);
                    }}
                    title={editMode ? 'Double-click to edit (Enter adds next)' : undefined}
                    className={`text-[11.5px] font-medium leading-tight flex-1 min-w-0 whitespace-pre-wrap break-words [overflow-wrap:anywhere] ${
                      status === 'skipped' ? 'line-through' : ''
                    }`}
                  >
                    {ch.title}
                  </span>
                )}

                <div className="flex items-center gap-0.5 flex-shrink-0">
                  {editMode && !isEditingChild && (
                    <div className="hidden group-hover/item:flex items-center gap-0.5 mr-0.5">
                      {idx > 0 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onMoveGroupItem?.(node.id, idx, -1);
                          }}
                          title="Move up"
                          className="nodrag p-0.5 rounded text-[#667168] hover:text-[#17221B] dark:hover:text-white"
                        >
                          <ArrowUp className="w-2.5 h-2.5" />
                        </button>
                      )}
                      {idx < children.length - 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onMoveGroupItem?.(node.id, idx, 1);
                          }}
                          title="Move down"
                          className="nodrag p-0.5 rounded text-[#667168] hover:text-[#17221B] dark:hover:text-white"
                        >
                          <ArrowDown className="w-2.5 h-2.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveGroupItem?.(ch.id);
                        }}
                        title="Remove item"
                        className="nodrag p-0.5 rounded text-[#667168] hover:text-rose-600 dark:hover:text-rose-400"
                      >
                        <X className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  )}
                  {status === 'learning' && <span className="w-2 h-2 rounded-full bg-[#E7B65A]" title="Learning" />}
                  <BadgeDot badge={ch.badge} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editMode && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAddGroupItemInline?.(node.id);
          }}
          className="nodrag mt-2 w-full inline-flex items-center justify-center gap-1 py-1 rounded-lg border border-dashed border-[#B7C4B9] dark:border-white/15 text-[10.5px] font-semibold text-[#2F6B4F] dark:text-emerald-300 hover:bg-[#D8E8DC]/40 dark:hover:bg-emerald-950/30 transition-colors"
        >
          <Plus className="w-3 h-3" /> Add item
        </button>
      )}
    </div>
  );
};

export const CustomConnectorEdge = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  selected,
  data,
}) => {
  const pathType = data?.pathType || 'bezier';
  const kind = data?.kind || 'solid';
  const label = data?.label || '';

  let edgePath = '';
  let labelX = (sourceX + targetX) / 2;
  let labelY = (sourceY + targetY) / 2;

  if (pathType === 'straight') {
    [edgePath, labelX, labelY] = getStraightPath({ sourceX, sourceY, targetX, targetY });
  } else if (pathType === 'zigzag') {
    [edgePath, labelX, labelY] = getSmoothStepPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
      borderRadius: 0,
    });
  } else if (pathType === 'elbow' || pathType === 'smoothstep') {
    [edgePath, labelX, labelY] = getSmoothStepPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
      borderRadius: 8,
    });
  } else {
    [edgePath, labelX, labelY] = getBezierPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
      curvature: 0.35,
    });
  }

  const strokeDasharray =
    kind === 'dashed' ? '6 4' : kind === 'dotted' ? '2 4' : undefined;
  const baseColor =
    data?.color ||
    (kind === 'solid'
      ? 'var(--navai-spine-color, #2F6B4F)'
      : 'var(--navai-branch-color, #6E8776)');

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        interactionWidth={24}
        style={{
          stroke: data?.color ? data.color : selected ? '#E7B65A' : baseColor,
          strokeWidth: selected ? 3.5 : kind === 'solid' ? 2.5 : 2,
          strokeDasharray,
          strokeLinecap: kind === 'dotted' ? 'round' : undefined,
          filter:
            selected && data?.color
              ? 'drop-shadow(0 0 4px rgba(231, 182, 90, 0.85))'
              : undefined,
        }}
      />
      <path
        d={edgePath}
        fill="none"
        stroke="transparent"
        strokeWidth={24}
        className="react-flow__edge-interaction cursor-pointer"
        style={{ pointerEvents: 'stroke', cursor: 'pointer' }}
        onClick={(e) => {
          e.stopPropagation();
          data?.onSelect?.();
        }}
      />
      {label && (
        <EdgeLabelRenderer>
          <div
            onClick={(e) => {
              e.stopPropagation();
              data?.onSelect?.();
            }}
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: 'all',
            }}
            className={`nodrag nopan px-2 py-0.5 rounded-full text-[10.5px] font-semibold border shadow-xs cursor-pointer transition-colors ${
              selected
                ? 'bg-[#FFF7E2] dark:bg-[#2A2010] border-[#E7B65A] text-[#17221B] dark:text-[#FFD078]'
                : 'bg-white/95 dark:bg-[#111413]/95 border-[#DDE3DD] dark:border-white/15 text-[#17221B] dark:text-[#F5F3F0]'
            }`}
          >
            {label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
};

export const CUSTOM_NODE_TYPES = {
  customModuleNode: CustomModuleNode,
  customGroupNode: CustomGroupNode,
  customSubtopicNode: CustomSubtopicNode,
};

export const CUSTOM_EDGE_TYPES = {
  customConnectorEdge: CustomConnectorEdge,
};
