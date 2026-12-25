import React, { useEffect, useMemo, useCallback, useRef, useState } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Panel,
  Handle,
  Position,
  BaseEdge,
  getBezierPath,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Check, BookOpen, SkipForward, Plus, ArrowUp, ArrowDown, ArrowLeftRight, Pencil, Trash2, Code2 } from 'lucide-react';
import { computeRoadmapFlowLayout } from '../../utils/roadmapLayout.js';
import { isPracticeBranchLabel } from '../../data/roadmapLibrary/mainRoadmaps/helpers.js';

const BADGE_META = {
  recommended: {
    label: 'Tier 1 · Must master',
    dotClass: 'bg-[#2F6B4F] dark:bg-[#FF7028]',
    ringClass: 'ring-[#2F6B4F]/25 dark:ring-[#FF7028]/30',
  },
  alternative: {
    label: 'Tier 2 · Strong understanding',
    dotClass: 'bg-[#E7B65A] dark:bg-[#FFD078]',
    ringClass: 'ring-[#E7B65A]/30 dark:ring-[#FFD078]/30',
  },
  learn_anytime: {
    label: 'Tier 3 · Advanced',
    dotClass: 'bg-[#6B7280] dark:bg-[#9CA3AF]',
    ringClass: 'ring-[#6B7280]/25',
  },
};

const BadgeDot = ({ badge }) => {
  const meta = BADGE_META[badge];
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

const StatusPill = ({ status }) => {
  if (status === 'done') {
    return (
      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-[#2F6B4F] dark:bg-[#FF7028] text-white">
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

const TitleNode = ({ data }) => (
  <div className="w-[360px] text-center pointer-events-none select-none">
    <div className="inline-block px-6 py-2.5 rounded-2xl bg-[#FFFFFF] dark:bg-[#171514] border-2 border-[#2F6B4F]/40 dark:border-[#FF7028]/45 shadow-sm">
      <p className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-[#2F6B4F] dark:text-[#FF9B32]">
        Learning Path
      </p>
      <h2 className="text-lg font-extrabold text-[#17221B] dark:text-[#F5F3F0] tracking-tight">
        {data.title}
      </h2>
    </div>
    <Handle type="source" position={Position.Bottom} id="bottom" className="!opacity-0 !w-2 !h-2" />
  </div>
);

const LabelNode = ({ data }) => {
  const { node } = data;
  return (
    <div className="w-[280px] text-center px-4 py-2 rounded-full bg-[#E4EEE7] dark:bg-[#241913] border border-[#2F6B4F]/35 dark:border-[#FF7028]/35 shadow-xs">
      <Handle type="target" position={Position.Top} id="top" className="!opacity-0" />
      <span className="text-[11px] font-mono font-bold uppercase tracking-[0.1em] text-[#2F6B4F] dark:text-[#FF9B32]">
        {node.title}
      </span>
      <Handle type="source" position={Position.Bottom} id="bottom" className="!opacity-0" />
    </div>
  );
};

const TierHeadingNode = ({ data }) => {
  const { node } = data;
  const title = String(node.title || '');
  const isTier1 = /^tier\s*1/i.test(title);
  const isTier2 = /^tier\s*2/i.test(title);

  const badgeText = isTier1
    ? 'ROADMAP 1 · HIGHEST PRIORITY'
    : isTier2
    ? 'ROADMAP 2 · HIGH PRIORITY'
    : 'ROADMAP 3 · LATER / SCALE';

  const cardClasses = isTier1
    ? 'bg-[#D8E8DC]/45 dark:bg-[#241913] border-[#2F6B4F]/40 dark:border-[#FF7028]/45'
    : isTier2
    ? 'bg-[#E7B65A]/15 dark:bg-[#211C13] border-[#E7B65A]/45 dark:border-[#FFD078]/35'
    : 'bg-[#F3F4F6] dark:bg-[#16191D] border-[#6B7280]/40 dark:border-[#9CA3AF]/35';

  const labelClasses = isTier1
    ? 'text-[#2F6B4F] dark:text-[#FF9B32]'
    : isTier2
    ? 'text-[#4D7C0F] dark:text-[#BEF264]'
    : 'text-[#4B5563] dark:text-[#9CA3AF]';

  return (
    <div className={`w-[460px] text-center px-6 py-3 rounded-2xl border-2 shadow-sm ${cardClasses}`}>
      <Handle type="target" position={Position.Top} id="top" className="!opacity-0" />
      <p className={`text-[10px] font-mono font-bold uppercase tracking-[0.14em] ${labelClasses}`}>
        {badgeText}
      </p>
      <h3 className="mt-0.5 text-[15px] font-extrabold text-[#17221B] dark:text-[#F5F3F0] tracking-tight">
        {title}
      </h3>
      <Handle type="source" position={Position.Bottom} id="bottom" className="!opacity-0" />
    </div>
  );
};

const NodeHoverToolbar = ({
  node,
  status,
  isHovered,
  onHoverEnter,
  onHoverLeave,
  onToggleDone,
  onToggleLearning,
  onAddSubtopic,
  onAddTopic,
  onEditNode,
  onDeleteNode,
}) => {
  const isSubtopic = node.type === 'subtopic' || node.item_type === 'subtopic';
  const targetTopicId = isSubtopic ? node.parentId || node.parent_id : node.id;
  const targetSide = isSubtopic ? node.side || node.branch_side || 'left' : 'left';

  const hasActions = Boolean(
    onToggleDone ||
      onToggleLearning ||
      (onAddSubtopic && targetTopicId) ||
      (onAddTopic && targetTopicId) ||
      onEditNode ||
      onDeleteNode
  );
  if (!hasActions) return null;

  return (
    <div
      onMouseEnter={onHoverEnter}
      onMouseLeave={onHoverLeave}
      onClick={(e) => e.stopPropagation()}
      className={`absolute left-1/2 -translate-x-1/2 bottom-full pb-3 -mb-2 z-[999] transition-opacity duration-150 ${
        isHovered ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-white dark:bg-[#141414] border border-[#DDE3DD] dark:border-white/15 shadow-lg whitespace-nowrap text-[#17221B] dark:text-[#F5F3F0]">
        {onToggleDone && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleDone(node);
            }}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold transition-colors ${
              status === 'done'
                ? 'bg-[#2F6B4F] text-white'
                : 'hover:bg-[#D8E8DC]/60 dark:hover:bg-white/10 text-[#2F6B4F] dark:text-[#FF9B32]'
            }`}
            title={status === 'done' ? 'Mark not completed' : 'Mark completed'}
          >
            <Check className="w-3 h-3" /> {status === 'done' ? 'Completed' : 'Complete'}
          </button>
        )}
        {onToggleLearning && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleLearning(node);
            }}
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold transition-colors ${
              status === 'learning'
                ? 'bg-[#D99B26] text-white dark:bg-[#FFD078] dark:text-[#17221B]'
                : 'hover:bg-[#FFF7E2] dark:hover:bg-white/10 text-[#92600A] dark:text-[#FFD078]'
            }`}
            title={status === 'learning' ? 'Clear learning status' : 'Mark as learning'}
          >
            <BookOpen className="w-3 h-3" /> Learning
          </button>
        )}
        {onAddSubtopic && targetTopicId && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAddSubtopic(targetTopicId, targetSide);
            }}
            className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold hover:bg-[#F7F8F3] dark:hover:bg-white/10"
            title="Add Subtopic"
          >
            <Plus className="w-3 h-3" /> Subtopic
          </button>
        )}
        {onAddTopic && targetTopicId && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAddTopic(targetTopicId);
            }}
            className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold hover:bg-[#F7F8F3] dark:hover:bg-white/10"
            title="Add Topic"
          >
            <Plus className="w-3 h-3" /> Topic
          </button>
        )}
        {onEditNode && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onEditNode(node);
            }}
            className="p-1 rounded-full hover:bg-[#F7F8F3] dark:hover:bg-white/10 text-[#667168] dark:text-[#A39E93]"
            title="Edit details"
          >
            <Pencil className="w-3 h-3" />
          </button>
        )}
        {onDeleteNode && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDeleteNode(node);
            }}
            className="p-1 rounded-full hover:bg-rose-50 dark:hover:bg-rose-950/40 text-[#667168] hover:text-rose-600 dark:hover:text-rose-400"
            title={isSubtopic ? 'Delete subtopic' : 'Delete topic'}
          >
            <Trash2 className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
};

const TopicNode = ({ data, selected }) => {
  const { node, width = 250, height = 64, isHovered = false, onHoverEnter, onHoverLeave, onToggleDone, onToggleLearning, onAddTopic, onAddSubtopic, onEditNode, onDeleteNode } = data;
  const status = node.status || 'not_started';

  const stateClasses =
    status === 'done'
      ? 'bg-[#2F6B4F] dark:bg-[#B84A14] border-[#1F4B37] dark:border-[#FF7028]'
      : status === 'learning'
      ? 'bg-[#FFF7E2] dark:bg-[#2A2010] text-[#17221B] dark:text-[#FFD078] border-[#D99B26] dark:border-[#FFD078]'
      : status === 'skipped'
      ? 'bg-[#EFECE5] dark:bg-[#1A1A1A] text-[#667168] dark:text-[#8E8B85] border-dashed border-[#B7C4B9] dark:border-white/20 opacity-75'
      : 'bg-[#D8E8DC] dark:bg-[#241913] text-[#17221B] dark:text-[#F5F2EE] border-[#2F6B4F] dark:border-[#FF7028]/80';

  return (
    <div
      style={{ width, minHeight: height }}
      onMouseEnter={onHoverEnter}
      onMouseLeave={onHoverLeave}
      className={`relative rounded-xl border-2 px-3.5 py-2.5 shadow-[0_6px_18px_rgba(23,34,27,0.08)] dark:shadow-[0_10px_24px_rgba(0,0,0,0.55)] cursor-pointer transition-shadow hover:shadow-lg flex flex-col justify-center ${stateClasses} ${
        selected ? 'ring-4 ring-[#2F6B4F]/30 dark:ring-[#FF7028]/35' : ''
      }`}
    >
      <NodeHoverToolbar
        node={node}
        status={status}
        isHovered={isHovered}
        onHoverEnter={onHoverEnter}
        onHoverLeave={onHoverLeave}
        onToggleDone={onToggleDone}
        onToggleLearning={onToggleLearning}
        onAddSubtopic={onAddSubtopic}
        onAddTopic={onAddTopic}
        onEditNode={onEditNode}
        onDeleteNode={onDeleteNode}
      />
      <Handle type="target" position={Position.Top} id="top" className="!w-2 !h-2 !bg-[#2F6B4F] dark:!bg-[#FF7028] !border-0" />
      <Handle type="source" position={Position.Bottom} id="bottom" className="!w-2 !h-2 !bg-[#2F6B4F] dark:!bg-[#FF7028] !border-0" />
      <Handle type="target" position={Position.Left} id="left" className="!w-2 !h-2 !bg-[#2F6B4F] dark:!bg-[#FF7028] !border-0" />
      <Handle type="source" position={Position.Right} id="right" className="!w-2 !h-2 !bg-[#2F6B4F] dark:!bg-[#FF7028] !border-0" />

      <div className="flex items-center justify-between gap-2">
        <span
          className={`text-[9.5px] font-mono uppercase tracking-wider font-semibold ${
            status === 'done' ? 'text-[#FFD078]' : 'text-[#2F6B4F] dark:text-[#FF9B32]'
          }`}
        >
          {node.level} · ~{node.estimatedHours || 0}h
        </span>
        <div className="flex items-center gap-1">
          <StatusPill status={status} />
          <BadgeDot badge={node.badge} />
        </div>
      </div>

      <p
        className={`mt-0.5 text-[13px] font-extrabold leading-snug tracking-tight text-center break-words min-w-0 ${
          status === 'done' ? 'text-white' : ''
        } ${
          status === 'skipped' ? 'line-through' : ''
        }`}
      >
        {node.title}
      </p>
    </div>
  );
};

const SubtopicNode = ({ data, selected }) => {
  const { node, width = 244, height = 44, stepIndex, isHovered = false, onHoverEnter, onHoverLeave, onToggleDone, onToggleLearning, onAddSubtopic, onAddTopic, onEditNode, onDeleteNode } = data;
  const status = node.status || 'not_started';
  const isPractice = isPracticeBranchLabel(node.branchLabel);

  const stateClasses =
    status === 'done'
      ? 'bg-[#EAF4ED] dark:bg-[#241913] border-[#2F6B4F]/60 dark:border-[#FF7028]/60 text-[#1F4B37] dark:text-[#FFD078]'
      : status === 'learning'
      ? 'bg-[#FFFBF0] dark:bg-[#241B0E] border-[#E7B65A] dark:border-[#FFD078]/70 text-[#17221B] dark:text-[#FFD078]'
      : status === 'skipped'
      ? 'bg-[#F3F4F1] dark:bg-[#141414] border-dashed border-[#C5CFC7] dark:border-white/15 text-[#667168] dark:text-[#8E8B85] opacity-70'
      : isPractice
      ? 'bg-[#FBFDFB] dark:bg-[#1A1614] border-[#2F6B4F]/40 dark:border-[#FF7028]/35 text-[#17221B] dark:text-[#EAE7E1] hover:border-[#2F6B4F] dark:hover:border-[#FF9B32]'
      : 'bg-[#FFFFFF] dark:bg-[#161514] border-[#C5D1C7] dark:border-white/15 text-[#17221B] dark:text-[#EAE7E1] hover:border-[#2F6B4F] dark:hover:border-[#FF9B32]';

  return (
    <div
      style={{ width, minHeight: height }}
      onMouseEnter={onHoverEnter}
      onMouseLeave={onHoverLeave}
      className={`relative rounded-lg border px-2.5 py-1.5 shadow-[0_2px_8px_rgba(23,34,27,0.04)] dark:shadow-none cursor-pointer transition-shadow hover:shadow-md flex items-center justify-between gap-1.5 ${stateClasses} ${
        selected ? 'ring-2 ring-[#2F6B4F]/40 dark:ring-[#FF7028]/50' : ''
      }`}
    >
      <NodeHoverToolbar
        node={node}
        status={status}
        isHovered={isHovered}
        onHoverEnter={onHoverEnter}
        onHoverLeave={onHoverLeave}
        onToggleDone={onToggleDone}
        onToggleLearning={onToggleLearning}
        onAddSubtopic={onAddSubtopic}
        onAddTopic={onAddTopic}
        onEditNode={onEditNode}
        onDeleteNode={onDeleteNode}
      />
      <Handle type="target" position={Position.Left} id="left" className="!opacity-0 !w-1.5 !h-1.5" />
      <Handle type="source" position={Position.Right} id="right" className="!opacity-0 !w-1.5 !h-1.5" />

      {stepIndex ? (
        <span
          className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[9px] font-mono font-bold flex-shrink-0 ${
            isPractice
              ? 'bg-[#D8E8DC] dark:bg-[#FF7028]/20 text-[#2F6B4F] dark:text-[#FFD078]'
              : 'bg-[#2F6B4F]/10 dark:bg-[#FF7028]/15 text-[#2F6B4F] dark:text-[#FF9B32]'
          }`}
          title={isPractice ? 'Practice problem / hands-on exercise' : undefined}
        >
          {isPractice ? <Code2 className="w-2.5 h-2.5" /> : stepIndex}
        </span>
      ) : null}

      <span className={`text-[11.5px] font-medium leading-tight flex-1 min-w-0 break-words [overflow-wrap:anywhere] ${status === 'skipped' ? 'line-through' : ''}`}>
        {node.title}
      </span>

      <div className="flex items-center gap-1 flex-shrink-0">
        {status === 'done' && <Check className="w-3 h-3 text-[#2F6B4F] dark:text-[#FF9B32] stroke-[3]" />}
        {status === 'learning' && <span className="w-2 h-2 rounded-full bg-[#E7B65A]" title="Learning" />}
        <BadgeDot badge={node.badge} />
      </div>
    </div>
  );
};

const GroupContainerNode = ({ data }) => {
  const { node, width, height } = data;
  const isPractice = isPracticeBranchLabel(node.title);
  return (
    <div
      style={{ width, height }}
      className={`rounded-2xl border-[1.5px] shadow-xs pointer-events-none ${
        isPractice
          ? 'bg-[#EEF5F0]/80 dark:bg-[#1A1512]/90 border-[#2F6B4F]/35 dark:border-[#FF7028]/35'
          : 'bg-[#F7F8F3]/85 dark:bg-[#0D110F]/85 border-[#B7C4B9] dark:border-white/15'
      }`}
    >
      <Handle type="target" position={Position.Left} id="left" className="!opacity-0" />
      <Handle type="source" position={Position.Right} id="right" className="!opacity-0" />
      <div className="px-3 pt-2 pb-1 flex items-center justify-center gap-1">
        {isPractice && <Code2 className="w-3 h-3 text-[#2F6B4F] dark:text-[#FF9B32]" />}
        <span className="text-[10px] font-mono font-bold uppercase tracking-[0.09em] text-[#2F6B4F] dark:text-[#FF9B32]">
          {node.title}
        </span>
      </div>
    </div>
  );
};

const MainSpineEdge = ({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, markerEnd }) => {
  const [edgePath] = getBezierPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition, curvature: 0.35 });
  return (
    <BaseEdge
      id={id}
      path={edgePath}
      markerEnd={markerEnd}
      className="!stroke-[#2F6B4F] dark:!stroke-[#34D399]"
      style={{
        stroke: 'var(--navai-spine-color, #2F6B4F)',
        strokeWidth: 2.5,
      }}
    />
  );
};

const BranchEdge = ({ id, sourceX, sourceY, targetX, targetY, sourcePosition, targetPosition, markerEnd }) => {
  const [edgePath] = getBezierPath({ sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition, curvature: 0.3 });
  return (
    <BaseEdge
      id={id}
      path={edgePath}
      markerEnd={markerEnd}
      className="!stroke-[#6E8776] dark:!stroke-[#9CA3AF]"
      style={{
        stroke: 'var(--navai-branch-color, #6E8776)',
        strokeWidth: 1.75,
        strokeDasharray: '5 4',
      }}
    />
  );
};

const NODE_TYPES_MAP = {
  titleNode: TitleNode,
  labelNode: LabelNode,
  tierHeadingNode: TierHeadingNode,
  topicNode: TopicNode,
  subtopicNode: SubtopicNode,
  groupContainerNode: GroupContainerNode,
};

const EDGE_TYPES_MAP = {
  mainSpineEdge: MainSpineEdge,
  branchEdge: BranchEdge,
};

const FlowInner = ({
  roadmapTitle,
  graphNodes = [],
  selectedNodeId = null,
  focusNodeId = null,
  isEditable = false,
  editMode = false,
  embedded = false,
  showLegend = true,
  onSelectNode,
  onEditSelectedNode,
  onAddGraphTopic,
  onAddGraphSubtopic,
  onMoveGraphNode,
  onSwitchGraphSide,
  onDeleteGraphNode,
  onSetNodeStatus,
}) => {
  const { setViewport } = useReactFlow();
  const containerRef = useRef(null);
  const [containerWidth, setContainerWidth] = useState(1100);
  const [hoveredNodeId, setHoveredNodeId] = useState(null);
  const hoverTimerRef = useRef(null);

  const openNodeHover = useCallback((nodeId) => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setHoveredNodeId(nodeId);
  }, []);

  const scheduleNodeHoverClose = useCallback(() => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => {
      setHoveredNodeId(null);
      hoverTimerRef.current = null;
    }, 500);
  }, []);

  useEffect(() => () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
  }, []);

  const { nodes, edges, totalHeight = 900 } = useMemo(
    () => computeRoadmapFlowLayout(roadmapTitle, graphNodes),
    [roadmapTitle, graphNodes]
  );

  const { minX, contentWidth } = useMemo(() => {
    if (!nodes.length) return { minX: 0, contentWidth: 1000 };
    let lo = Infinity;
    let hi = -Infinity;
    for (const n of nodes) {
      const w = n.data?.width ?? (n.type === 'titleNode' ? 360 : n.type === 'labelNode' ? 280 : 200);
      lo = Math.min(lo, n.position.x);
      hi = Math.max(hi, n.position.x + w);
    }
    return { minX: lo, contentWidth: Math.max(400, hi - lo) };
  }, [nodes]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateWidth = () => {
      if (el.clientWidth > 0) setContainerWidth(el.clientWidth);
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = useMemo(
    () => Math.min(1, Math.max(0.5, (containerWidth - 48) / contentWidth)),
    [containerWidth, contentWidth]
  );

  const canvasHeight = useMemo(
    () => Math.max(520, Math.ceil(totalHeight * scale) + 96),
    [totalHeight, scale]
  );

  const styledNodes = useMemo(
    () =>
      nodes.map((n) => {
        const isActionable = n.type === 'topicNode' || n.type === 'subtopicNode';
        const allowHover = isActionable && (isEditable || editMode);
        const isHovered = allowHover && hoveredNodeId === n.id;
        return {
          ...n,
          zIndex: isHovered ? 2000 : n.zIndex,
          selected: n.id === selectedNodeId || n.id === focusNodeId,
          data: isActionable
            ? {
                ...n.data,
                isHovered,
                onHoverEnter: allowHover ? () => openNodeHover(n.id) : undefined,
                onHoverLeave: allowHover ? scheduleNodeHoverClose : undefined,
                onToggleDone:
                  isEditable && onSetNodeStatus
                    ? (item) => onSetNodeStatus(item.id, item.status === 'done' ? 'not_started' : 'done')
                    : undefined,
                onToggleLearning:
                  isEditable && onSetNodeStatus
                    ? (item) => onSetNodeStatus(item.id, item.status === 'learning' ? 'not_started' : 'learning')
                    : undefined,
                onAddTopic: editMode ? onAddGraphTopic : undefined,
                onAddSubtopic: editMode ? onAddGraphSubtopic : undefined,
                onEditNode: editMode ? onEditSelectedNode : undefined,
                onDeleteNode: editMode ? onDeleteGraphNode : undefined,
              }
            : n.data,
        };
      }),
    [nodes, selectedNodeId, focusNodeId, hoveredNodeId, isEditable, editMode, openNodeHover, scheduleNodeHoverClose, onSetNodeStatus, onAddGraphTopic, onAddGraphSubtopic, onEditSelectedNode, onDeleteGraphNode]
  );

  const activeNode = useMemo(
    () => graphNodes.find((n) => n.id === selectedNodeId) || null,
    [graphNodes, selectedNodeId]
  );

  useEffect(() => {
    const offsetX = (containerWidth - contentWidth * scale) / 2 - minX * scale;
    setViewport({ x: offsetX, y: 36, zoom: scale }, { duration: 0 });
  }, [containerWidth, contentWidth, minX, scale, setViewport]);

  useEffect(() => {
    if (!focusNodeId || !containerRef.current) return;
    const nodeEl = containerRef.current.querySelector(`[data-id="${CSS.escape(focusNodeId)}"]`);
    if (nodeEl) {
      nodeEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [focusNodeId]);

  const handleNodeClick = useCallback(
    (_evt, rfNode) => {
      const original = rfNode?.data?.node;
      if (original && (original.type === 'topic' || original.type === 'subtopic' || original.type === 'label')) {
        onSelectNode?.(original);
      }
    },
    [onSelectNode]
  );

  return (
    <div
      ref={containerRef}
      style={{ height: `${canvasHeight}px` }}
      className={`relative w-full overflow-hidden bg-[#FCFDF9] dark:bg-[#090B0A] [--navai-spine-color:#2F6B4F] dark:[--navai-spine-color:#34D399] [--navai-branch-color:#6E8776] dark:[--navai-branch-color:#6B7280] ${
        embedded
          ? ''
          : 'rounded-3xl border border-[#DDE3DD] dark:border-white/10 shadow-[0_8px_32px_rgba(23,34,27,0.04)] dark:shadow-[0_18px_48px_rgba(0,0,0,0.65)]'
      }`}
    >
      <ReactFlow
        nodes={styledNodes}
        edges={edges}
        nodeTypes={NODE_TYPES_MAP}
        edgeTypes={EDGE_TYPES_MAP}
        onNodeClick={handleNodeClick}
        onNodeMouseEnter={(_, n) => {
          if ((isEditable || editMode) && (n.type === 'topicNode' || n.type === 'subtopicNode')) {
            openNodeHover(n.id);
          }
        }}
        onNodeMouseLeave={(_, n) => {
          if ((isEditable || editMode) && (n.type === 'topicNode' || n.type === 'subtopicNode')) {
            scheduleNodeHoverClose();
          }
        }}
        minZoom={scale}
        maxZoom={scale}
        zoomOnScroll={false}
        zoomOnPinch={false}
        zoomOnDoubleClick={false}
        panOnScroll={false}
        panOnDrag={false}
        preventScrolling={false}
        proOptions={{ hideAttribution: true }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable
      >
        <Background gap={24} size={1} color="rgba(47, 107, 79, 0.08)" />

        {/* Badge Legend */}
        {showLegend && (
          <Panel position="top-left" className="m-3">
            <div className="flex flex-wrap items-center gap-3 px-3.5 py-2 rounded-2xl bg-white/95 dark:bg-[#111413]/95 backdrop-blur-xs border border-[#DDE3DD] dark:border-white/10 shadow-sm text-[11px] font-medium text-[#17221B] dark:text-[#E5E2DC]">
              {Object.entries(BADGE_META).map(([key, meta]) => (
                <span key={key} className="inline-flex items-center gap-1.5">
                  <BadgeDot badge={key} />
                  <span>{meta.label}</span>
                </span>
              ))}
              <span className="inline-flex items-center gap-1.5 pl-1 border-l border-[#DDE3DD] dark:border-white/15">
                <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#D8E8DC] dark:bg-[#FF7028]/20 text-[#2F6B4F] dark:text-[#FFD078]">
                  <Code2 className="w-2.5 h-2.5" />
                </span>
                <span>Practice problem</span>
              </span>
            </div>
          </Panel>
        )}

        {/* Edit Mode Graph Toolbar */}
        {editMode && (
          <Panel position="bottom-center" className="mb-3">
            <div className="flex flex-wrap items-center gap-1.5 px-3 py-2 rounded-2xl bg-white/95 dark:bg-[#161413]/95 backdrop-blur-xs border border-[#2F6B4F]/35 dark:border-[#FF7028]/35 shadow-xl text-[11px] font-semibold">
              <button
                type="button"
                onClick={onAddGraphTopic}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#2F6B4F] dark:bg-[#FF7028] text-white hover:opacity-95"
              >
                <Plus className="w-3.5 h-3.5" /> Topic
              </button>

              {activeNode ? (
                <>
                  <span className="w-[1px] h-4 bg-[#DDE3DD] dark:bg-white/15 mx-0.5" />
                  <span className="max-w-[140px] truncate text-[#667168] dark:text-[#A39E93] font-normal px-1">
                    {activeNode.title}
                  </span>
                  {activeNode.type === 'topic' && (
                    <>
                      <button
                        type="button"
                        onClick={() => onAddGraphSubtopic?.(activeNode.id, 'left')}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#D8E8DC]/70 dark:bg-[#241913] text-[#17221B] dark:text-[#FFD078] hover:bg-[#D8E8DC]"
                      >
                        <Plus className="w-3 h-3" /> Left
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddGraphSubtopic?.(activeNode.id, 'right')}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#D8E8DC]/70 dark:bg-[#241913] text-[#17221B] dark:text-[#FFD078] hover:bg-[#D8E8DC]"
                      >
                        <Plus className="w-3 h-3" /> Right
                      </button>
                    </>
                  )}
                  {activeNode.type === 'subtopic' && (
                    <button
                      type="button"
                      onClick={() => onSwitchGraphSide?.(activeNode)}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#F7F8F3] dark:bg-white/10 text-[#17221B] dark:text-[#F5F3F0]"
                      title="Move between Left and Right branch"
                    >
                      <ArrowLeftRight className="w-3 h-3" /> Flip Side
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onMoveGraphNode?.(activeNode, -1)}
                    className="p-1.5 rounded-lg hover:bg-[#F7F8F3] dark:hover:bg-white/10 text-[#17221B] dark:text-[#F5F3F0]"
                    title="Move up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMoveGraphNode?.(activeNode, 1)}
                    className="p-1.5 rounded-lg hover:bg-[#F7F8F3] dark:hover:bg-white/10 text-[#17221B] dark:text-[#F5F3F0]"
                    title="Move down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditSelectedNode?.(activeNode)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#F7F8F3] dark:bg-white/10 text-[#17221B] dark:text-[#F5F3F0]"
                    title="Edit node details"
                  >
                    <Pencil className="w-3 h-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteGraphNode?.(activeNode)}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    title="Delete node"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <span className="text-[11px] font-normal text-[#667168] dark:text-[#A39E93] px-1">
                  Click any node to edit, move, or branch
                </span>
              )}
            </div>
          </Panel>
        )}
      </ReactFlow>
    </div>
  );
};

const RoadmapFlowCanvas = (props) => (
  <ReactFlowProvider>
    <FlowInner {...props} />
  </ReactFlowProvider>
);

export default RoadmapFlowCanvas;
