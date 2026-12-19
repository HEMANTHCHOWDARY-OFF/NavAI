import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Panel,
  ConnectionMode,
  useReactFlow,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  Plus,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Grid3X3,
  Wand2,
  Copy,
  Trash2,
  ArrowUp,
  ArrowDown,
  X,
  Check,
  BookOpen,
  SkipForward,
  ArrowLeft,
  ArrowLeftRight,
  Shapes,
  Spline,
  Menu,
} from 'lucide-react';
import {
  CUSTOM_NODE_TYPES,
  CUSTOM_EDGE_TYPES,
  TIER_META,
  TOPIC_SHAPES,
  SUBTOPIC_SHAPES,
  LINE_PATH_TYPES,
  LINE_STROKE_KINDS,
  BadgeDot,
  parseShapeAndLabel,
  formatShapeAndLabel,
} from './CustomCanvasNodes.jsx';
import { NODE_LEVELS } from '../../schemas/roadmapGraphSchema.js';

const GRID_SIZE = 16;
const MAX_HISTORY = 30;

const genId = (prefix = 'node') => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

const normalizeHandleId = (h) => {
  if (!h) return undefined;
  return String(h).replace(/-(src|tgt)$/, '');
};

const TIER_OPTIONS = [
  { value: 'recommended', label: 'Tier 1 · Must master' },
  { value: 'alternative', label: 'Tier 2 · Strong understanding' },
  { value: 'learn_anytime', label: 'Tier 3 · Advanced' },
];

function computeAutoArrangePositions(topItems, edges) {
  const modules = topItems.filter((i) => i.item_type === 'topic');
  const groups = topItems.filter((i) => i.item_type === 'group' || i.item_type === 'subtopic');
  const groupById = new Map(groups.map((g) => [g.id, g]));

  const moduleIds = new Set(modules.map((m) => m.id));
  const nextModuleMap = new Map();
  const inDegree = new Map(modules.map((m) => [m.id, 0]));
  const attachedGroups = new Map(modules.map((m) => [m.id, []]));

  for (const e of edges) {
    if (moduleIds.has(e.source) && moduleIds.has(e.target) && e.source !== e.target) {
      if (!nextModuleMap.has(e.source)) {
        nextModuleMap.set(e.source, e.target);
        inDegree.set(e.target, (inDegree.get(e.target) || 0) + 1);
      }
    } else if (moduleIds.has(e.source) && groupById.has(e.target)) {
      attachedGroups.get(e.source)?.push(e.target);
    } else if (moduleIds.has(e.target) && groupById.has(e.source)) {
      attachedGroups.get(e.target)?.push(e.source);
    }
  }

  const orderedModules = [];
  const visited = new Set();
  const roots = modules.filter((m) => (inDegree.get(m.id) || 0) === 0);
  const queue = [...roots, ...modules];
  for (const m of queue) {
    let cur = m;
    while (cur && !visited.has(cur.id)) {
      visited.add(cur.id);
      orderedModules.push(cur);
      const nxtId = nextModuleMap.get(cur.id);
      cur = nxtId ? modules.find((x) => x.id === nxtId) : null;
    }
  }

  const posMap = new Map();
  const placedGroups = new Set();
  const centerX = 380;
  let curY = 48;

  orderedModules.forEach((mod, idx) => {
    const snakeX = idx % 2 === 1 ? centerX + 48 : idx % 4 === 3 ? centerX - 48 : centerX;
    posMap.set(mod.id, { x: snakeX, y: curY });

    const linked = (attachedGroups.get(mod.id) || []).filter((gid) => !placedGroups.has(gid));
    let leftY = curY - 12;
    let rightY = curY - 12;

    linked.forEach((gid) => {
      placedGroups.add(gid);
      const grp = groupById.get(gid);
      const isPractice = grp?.group_kind === 'practice';
      if (isPractice) {
        posMap.set(gid, { x: snakeX + 320, y: rightY });
        rightY += 160;
      } else {
        posMap.set(gid, { x: snakeX - 330, y: leftY });
        leftY += 160;
      }
    });

    const maxBottom = Math.max(curY + 128, leftY, rightY);
    curY = maxBottom + 36;
  });

  let orphanY = 48;
  groups.forEach((g) => {
    if (!placedGroups.has(g.id)) {
      posMap.set(g.id, { x: centerX + 340, y: orphanY });
      orphanY += 150;
    }
  });

  return posMap;
}

const ShapePreviewThumbnail = ({ shapeId }) => {
  if (shapeId === 'explorer') {
    return (
      <div className="w-full h-9 rounded-md bg-[#D8E8DC] dark:bg-[#14281E] border-[1.5px] border-[#2F6B4F] dark:border-emerald-500 flex flex-col justify-center px-1.5">
        <div className="h-1 w-1/2 rounded bg-[#2F6B4F]/40 mb-1" />
        <div className="h-1.5 w-3/4 rounded bg-[#17221B]/70 dark:bg-white/70 mx-auto" />
      </div>
    );
  }
  if (shapeId === 'pill') {
    return (
      <div className="w-full h-9 rounded-full bg-[#E8F3EC] dark:bg-[#14281E] border-[1.5px] border-[#2F6B4F] dark:border-emerald-500 flex items-center justify-between gap-1 px-2">
        <div className="h-1.5 flex-1 rounded bg-[#17221B]/70 dark:bg-white/70" />
        <div className="w-2 h-2 rounded-full bg-[#7C3AED] flex-shrink-0" />
      </div>
    );
  }
  if (shapeId === 'minimal') {
    return (
      <div className="w-full h-9 rounded-md bg-white dark:bg-[#141615] border border-[#C5D1C7] dark:border-white/20 border-l-[3px] border-l-[#2F6B4F] dark:border-l-emerald-400 flex flex-col justify-center px-1.5">
        <div className="h-1 w-1/2 rounded bg-[#667168]/40 mb-1" />
        <div className="h-1.5 w-3/4 rounded bg-[#17221B]/70 dark:bg-white/70" />
      </div>
    );
  }
  if (shapeId === 'header') {
    return (
      <div className="w-full h-9 rounded-md bg-white dark:bg-[#111413] border border-[#2F6B4F] dark:border-emerald-500 overflow-hidden flex flex-col">
        <div className="h-3 bg-[#2F6B4F] dark:bg-emerald-700 px-1.5 flex items-center">
          <div className="h-1 w-1/2 rounded bg-white/70" />
        </div>
        <div className="flex-1 flex items-center px-1.5">
          <div className="h-1.5 w-3/4 rounded bg-[#17221B]/70 dark:bg-white/70" />
        </div>
      </div>
    );
  }
  if (shapeId === 'topics_group' || shapeId === 'practice_group') {
    return (
      <div className={`w-full h-9 rounded-md bg-[#F7F8F3] dark:bg-[#0D110F] border ${shapeId === 'practice_group' ? 'border-[#9FB6A6] dark:border-emerald-500/40' : 'border-[#B7C4B9] dark:border-white/20'} p-1 flex flex-col justify-between`}>
        <div className="h-1 w-1/2 rounded bg-[#2F6B4F]/60 mx-auto" />
        <div className="space-y-0.5">
          <div className="h-1.5 rounded-sm bg-white dark:bg-[#141615] border border-[#C5D1C7] dark:border-white/15" />
          <div className="h-1.5 rounded-sm bg-white dark:bg-[#141615] border border-[#C5D1C7] dark:border-white/15" />
        </div>
      </div>
    );
  }
  if (shapeId === 'subtopic_pill') {
    return (
      <div className="w-full h-9 flex items-center justify-center">
        <div className="w-full h-6 rounded-full bg-white dark:bg-[#141615] border border-[#C5D1C7] dark:border-white/20 flex items-center gap-1 px-1.5">
          <div className="w-2 h-2 rounded-full bg-[#2F6B4F]/25 flex-shrink-0" />
          <div className="h-1.5 flex-1 rounded bg-[#17221B]/65 dark:bg-white/65" />
        </div>
      </div>
    );
  }
  return (
    <div className="w-full h-9 flex items-center justify-center">
      <div className="w-full h-7 rounded-md bg-white dark:bg-[#141615] border border-[#C5D1C7] dark:border-white/20 flex items-center gap-1 px-1.5">
        <div className="w-2 h-2 rounded-full bg-[#2F6B4F]/25 flex-shrink-0" />
        <div className="h-1.5 flex-1 rounded bg-[#17221B]/65 dark:bg-white/65" />
      </div>
    </div>
  );
};

const BuilderCanvasInner = ({
  roadmap,
  items = [],
  editMode = false,
  isEditable = true,
  onCommitState,
  onToggleItemStatus,
  onOpenDetailDrawer,
}) => {
  const { screenToFlowPosition, zoomIn, zoomOut, fitView } = useReactFlow();
  const wrapperRef = useRef(null);

  const [snapToGrid, setSnapToGrid] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(Boolean(editMode));
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState(null);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [defaultPathType, setDefaultPathType] = useState('bezier');
  const [defaultStrokeKind, setDefaultStrokeKind] = useState('solid');
  const [defaultArrow, setDefaultArrow] = useState(true);
  const [justConnectedEdgeId, setJustConnectedEdgeId] = useState(null);
  const [editingTarget, setEditingTarget] = useState(null);
  const [dragPositions, setDragPositions] = useState({});

  useEffect(() => {
    if (editMode) {
      setIsDrawerOpen(true);
    } else {
      setEditingTarget(null);
    }
  }, [editMode]);

  const [history, setHistory] = useState({ past: [], future: [] });

  const canvasEdges = useMemo(
    () => (Array.isArray(roadmap?.canvas_edges) ? roadmap.canvas_edges : []),
    [roadmap?.canvas_edges]
  );

  const pushSnapshotAndCommit = useCallback(
    (nextItems, nextEdges, { recordHistory = true } = {}) => {
      if (recordHistory) {
        setHistory((h) => ({
          past: [...h.past.slice(-(MAX_HISTORY - 1)), { items, edges: canvasEdges }],
          future: [],
        }));
      }
      onCommitState?.(nextItems, nextEdges);
    },
    [items, canvasEdges, onCommitState]
  );

  const handleUndo = useCallback(() => {
    setHistory((h) => {
      if (!h.past.length) return h;
      const previous = h.past[h.past.length - 1];
      onCommitState?.(previous.items, previous.edges);
      return {
        past: h.past.slice(0, -1),
        future: [{ items, edges: canvasEdges }, ...h.future.slice(0, MAX_HISTORY - 1)],
      };
    });
  }, [items, canvasEdges, onCommitState]);

  const handleRedo = useCallback(() => {
    setHistory((h) => {
      if (!h.future.length) return h;
      const next = h.future[0];
      onCommitState?.(next.items, next.edges);
      return {
        past: [...h.past.slice(-(MAX_HISTORY - 1)), { items, edges: canvasEdges }],
        future: h.future.slice(1),
      };
    });
  }, [items, canvasEdges, onCommitState]);

  // Top-level canvas blocks:
  // - topic (Module)
  // - group (Topics / Practice Group)
  // - subtopic with parent_id === null (standalone Subtopic Card / Pill)
  const topBlocks = useMemo(
    () =>
      items.filter(
        (i) =>
          i.item_type === 'topic' ||
          i.item_type === 'group' ||
          (i.item_type === 'subtopic' && !i.parent_id)
      ),
    [items]
  );

  const hasInitialFitRef = useRef(false);
  useEffect(() => {
    if (hasInitialFitRef.current) return;
    hasInitialFitRef.current = true;
    if (topBlocks.length > 0) {
      const t = setTimeout(() => {
        fitView({ padding: 0.25, maxZoom: 1, duration: 0 });
      }, 40);
      return () => clearTimeout(t);
    }
  }, [topBlocks.length, fitView]);

  const childrenByGroup = useMemo(() => {
    const map = new Map();
    for (const it of items) {
      if (it.item_type === 'subtopic' && it.parent_id) {
        if (!map.has(it.parent_id)) map.set(it.parent_id, []);
        map.get(it.parent_id).push(it);
      }
    }
    for (const arr of map.values()) {
      arr.sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0));
    }
    return map;
  }, [items]);

  const handleStartEdit = useCallback((nodeId, field = 'title', selectAll = false) => {
    setEditingTarget({ nodeId, field, selectAll });
  }, []);

  const handleCancelEdit = useCallback(() => {
    setEditingTarget(null);
  }, []);

  const handleCommitEdit = useCallback(
    (nodeId, field, rawValue) => {
      setEditingTarget(null);
      const target = items.find((i) => i.id === nodeId);
      if (!target) return;
      const val = String(rawValue ?? '').trim();

      if (field === 'title') {
        if (!val || val === target.title) return;
        const nextItems = items.map((it) => (it.id === nodeId ? { ...it, title: val } : it));
        pushSnapshotAndCommit(nextItems, canvasEdges);
      } else if (field === 'meta') {
        const { shapeId } = parseShapeAndLabel(target.branch_label, 'explorer');
        const nextLabel = formatShapeAndLabel(shapeId, val);
        if (nextLabel === target.branch_label) return;
        const nextItems = items.map((it) =>
          it.id === nodeId ? { ...it, branch_label: nextLabel } : it
        );
        pushSnapshotAndCommit(nextItems, canvasEdges);
      } else if (field === 'description') {
        if (val === (target.description || '')) return;
        const nextItems = items.map((it) =>
          it.id === nodeId ? { ...it, description: val } : it
        );
        pushSnapshotAndCommit(nextItems, canvasEdges);
      }
    },
    [items, canvasEdges, pushSnapshotAndCommit]
  );

  const handleCommitAndAddNextItem = useCallback(
    (groupId, childId, rawValue) => {
      const val = String(rawValue ?? '').trim();
      const siblings = [...(childrenByGroup.get(groupId) || [])];
      const idx = siblings.findIndex((c) => c.id === childId);
      if (idx === -1) {
        setEditingTarget(null);
        return;
      }

      if (!val) {
        // Remove empty item and exit edit mode
        const nextItems = items.filter((i) => i.id !== childId);
        pushSnapshotAndCommit(nextItems, canvasEdges);
        setEditingTarget(null);
        return;
      }

      const grp = items.find((i) => i.id === groupId);
      const newChildId = genId('sub');
      const newChild = {
        id: newChildId,
        roadmap_id: roadmap?.id,
        parent_id: groupId,
        item_type: 'subtopic',
        title: grp?.group_kind === 'practice' ? 'New practice task' : 'New item',
        description: '',
        difficulty: 'beginner',
        estimated_hours: 1,
        resources: [],
        notes: '',
        status: 'not_started',
        order_index: idx + 1,
        branch_side: grp?.group_kind === 'practice' ? 'right' : 'left',
        branch_label: grp?.title || 'TOPICS',
        badge: 'recommended',
        pos_x: null,
        pos_y: null,
        group_kind: null,
      };

      const updatedSiblings = siblings.map((s) =>
        s.id === childId ? { ...s, title: val } : s
      );
      updatedSiblings.splice(idx + 1, 0, newChild);
      const orderMap = new Map(updatedSiblings.map((s, i) => [s.id, i]));

      const nextItems = items
        .map((it) => {
          if (it.id === childId) return { ...it, title: val, order_index: orderMap.get(it.id) };
          if (orderMap.has(it.id)) return { ...it, order_index: orderMap.get(it.id) };
          return it;
        })
        .concat(newChild);

      pushSnapshotAndCommit(nextItems, canvasEdges);
      setEditingTarget({ nodeId: newChildId, field: 'title', selectAll: true });
    },
    [childrenByGroup, items, canvasEdges, roadmap?.id, pushSnapshotAndCommit]
  );

  const handleAddGroupItemInline = useCallback(
    (groupId) => {
      if (!editMode) return;
      const siblings = childrenByGroup.get(groupId) || [];
      const grp = items.find((i) => i.id === groupId);
      const newChildId = genId('sub');
      const child = {
        id: newChildId,
        roadmap_id: roadmap?.id,
        parent_id: groupId,
        item_type: 'subtopic',
        title: grp?.group_kind === 'practice' ? 'New practice task' : 'New item',
        description: '',
        difficulty: 'beginner',
        estimated_hours: 1,
        resources: [],
        notes: '',
        status: 'not_started',
        order_index: siblings.length,
        branch_side: grp?.group_kind === 'practice' ? 'right' : 'left',
        branch_label: grp?.title || 'TOPICS',
        badge: 'recommended',
        pos_x: null,
        pos_y: null,
        group_kind: null,
      };
      pushSnapshotAndCommit([...items, child], canvasEdges);
      setEditingTarget({ nodeId: newChildId, field: 'title', selectAll: true });
    },
    [editMode, childrenByGroup, items, canvasEdges, roadmap?.id, pushSnapshotAndCommit]
  );

  const rfNodes = useMemo(() => {
    return topBlocks.map((blk, idx) => {
      const isGroup = blk.item_type === 'group';
      const isStandaloneSub = blk.item_type === 'subtopic';
      const fallbackX = 180 + (idx % 3) * 290;
      const fallbackY = 80 + Math.floor(idx / 3) * 160;
      const livePos = dragPositions[blk.id];
      const safeX =
        livePos && Number.isFinite(livePos.x)
          ? livePos.x
          : blk.pos_x !== null && blk.pos_x !== undefined && Number.isFinite(Number(blk.pos_x))
          ? Number(blk.pos_x)
          : fallbackX;
      const safeY =
        livePos && Number.isFinite(livePos.y)
          ? livePos.y
          : blk.pos_y !== null && blk.pos_y !== undefined && Number.isFinite(Number(blk.pos_y))
          ? Number(blk.pos_y)
          : fallbackY;
      return {
        id: blk.id,
        type: isGroup
          ? 'customGroupNode'
          : isStandaloneSub
          ? 'customSubtopicNode'
          : 'customModuleNode',
        position: { x: safeX, y: safeY },
        selected: blk.id === selectedNodeId,
        draggable: editMode,
        data: {
          node: blk,
          children: isGroup ? childrenByGroup.get(blk.id) || [] : [],
          editMode,
          editingTarget,
          onStartEdit: handleStartEdit,
          onCommitEdit: handleCommitEdit,
          onCancelEdit: handleCancelEdit,
          onCommitAndAddNextItem: handleCommitAndAddNextItem,
          onAddGroupItemInline: handleAddGroupItemInline,
          onRemoveGroupItem: (childId) => {
            const nextItems = items.filter((i) => i.id !== childId);
            pushSnapshotAndCommit(nextItems, canvasEdges);
          },
          onMoveGroupItem: (groupId, idxInGroup, delta) => {
            const siblings = [...(childrenByGroup.get(groupId) || [])];
            const target = idxInGroup + delta;
            if (target < 0 || target >= siblings.length) return;
            const [moved] = siblings.splice(idxInGroup, 1);
            siblings.splice(target, 0, moved);
            const orderMap = new Map(siblings.map((s, i) => [s.id, i]));
            const nextItems = items.map((it) =>
              orderMap.has(it.id) ? { ...it, order_index: orderMap.get(it.id) } : it
            );
            pushSnapshotAndCommit(nextItems, canvasEdges);
          },
          onToggleDone:
            isStandaloneSub && isEditable
              ? (node) =>
                  onToggleItemStatus?.(
                    node.id,
                    node.status === 'done' ? 'not_started' : 'done'
                  )
              : undefined,
          onToggleChildDone: isEditable
            ? (child) =>
                onToggleItemStatus?.(
                  child.id,
                  child.status === 'done' ? 'not_started' : 'done'
                )
            : undefined,
          onSelectChild: (child) => {
            if (!editMode) {
              onOpenDetailDrawer?.(child);
            }
          },
        },
      };
    });
  }, [
    topBlocks,
    childrenByGroup,
    dragPositions,
    selectedNodeId,
    editMode,
    editingTarget,
    handleStartEdit,
    handleCommitEdit,
    handleCancelEdit,
    handleCommitAndAddNextItem,
    handleAddGroupItemInline,
    items,
    canvasEdges,
    pushSnapshotAndCommit,
    isEditable,
    onToggleItemStatus,
    onOpenDetailDrawer,
  ]);

  const rfEdges = useMemo(() => {
    const blockMap = new Map(topBlocks.map((b) => [b.id, b]));
    return canvasEdges
      .filter((e) => blockMap.has(e.source) && blockMap.has(e.target))
      .map((e) => {
        const src = blockMap.get(e.source);
        const tgt = blockMap.get(e.target);
        const isModuleToModule = src?.item_type === 'topic' && tgt?.item_type === 'topic';
        const kind = e.kind || (isModuleToModule ? 'solid' : 'dashed');
        const pathType = e.pathType || (isModuleToModule ? 'zigzag' : 'bezier');
        const isSolid = kind === 'solid';
        const hasArrow = e.arrow !== false;
        return {
          id: e.id,
          source: e.source,
          target: e.target,
          sourceHandle: normalizeHandleId(e.sourceHandle),
          targetHandle: normalizeHandleId(e.targetHandle),
          type: 'customConnectorEdge',
          selected: e.id === selectedEdgeId || e.id === justConnectedEdgeId,
          data: {
            kind,
            pathType,
            label: e.label || '',
            arrow: hasArrow,
            color: e.color || '',
            onSelect: () => {
              setSelectedEdgeId(e.id);
              setJustConnectedEdgeId(null);
              setSelectedNodeId(null);
              if (editMode) {
                setIsDrawerOpen(true);
              }
            },
          },
          markerEnd: hasArrow
            ? {
                type: 'arrowclosed',
                color:
                  e.color ||
                  (isSolid
                    ? 'var(--navai-spine-color, #2F6B4F)'
                    : 'var(--navai-branch-color, #6E8776)'),
                width: 15,
                height: 15,
              }
            : undefined,
        };
      });
  }, [canvasEdges, topBlocks, selectedEdgeId, justConnectedEdgeId]);

  const addShapeBlock = useCallback(
    (category, shapeId, position = null) => {
      if (!editMode) return;
      const id = genId(category);
      const count = topBlocks.length;
      const rect = wrapperRef.current?.getBoundingClientRect();

      let pos;
      if (position) {
        pos = position;
      } else {
        const centerFlow = screenToFlowPosition({
          x: (rect?.left || 0) + (rect?.width ? rect.width / 2 : 360),
          y: (rect?.top || 0) + (rect?.height ? rect.height / 2 : 280),
        });
        let cx = centerFlow.x - 125;
        let cy = centerFlow.y - 34;
        // Offset so clicked shapes never stack on top of existing shapes
        for (let step = 0; step < 30; step++) {
          const overlaps = topBlocks.some(
            (b) =>
              Math.abs((Number(b.pos_x) || 0) - cx) < 36 &&
              Math.abs((Number(b.pos_y) || 0) - cy) < 36
          );
          if (!overlaps) break;
          cx += 32;
          cy += 32;
        }
        pos = { x: cx, y: cy };
      }

      const snappedX = snapToGrid ? Math.round(pos.x / GRID_SIZE) * GRID_SIZE : Math.round(pos.x);
      const snappedY = snapToGrid ? Math.round(pos.y / GRID_SIZE) * GRID_SIZE : Math.round(pos.y);

      if (category === 'topic') {
        const newModule = {
          id,
          roadmap_id: roadmap?.id,
          parent_id: null,
          item_type: 'topic',
          title: 'New Topic',
          description: '',
          difficulty: roadmap?.level || 'beginner',
          estimated_hours: 4,
          resources: [],
          notes: '',
          status: 'not_started',
          order_index: count,
          branch_side: 'center',
          branch_label: shapeId || 'explorer',
          badge: 'recommended',
          pos_x: snappedX,
          pos_y: snappedY,
          group_kind: null,
        };
        pushSnapshotAndCommit([...items, newModule], canvasEdges);
        setSelectedNodeId(null);
        setSelectedEdgeId(null);
        setJustConnectedEdgeId(null);
        setEditingTarget({ nodeId: id, field: 'title', selectAll: true });
      } else if (shapeId === 'topics_group' || shapeId === 'practice_group') {
        const isPractice = shapeId === 'practice_group';
        const groupItem = {
          id,
          roadmap_id: roadmap?.id,
          parent_id: null,
          item_type: 'group',
          title: isPractice ? 'PRACTICE' : 'CORE TOPICS',
          description: '',
          difficulty: 'beginner',
          estimated_hours: 0,
          resources: [],
          notes: '',
          status: 'not_started',
          order_index: count,
          branch_side: isPractice ? 'right' : 'left',
          branch_label: isPractice ? 'PRACTICE' : 'CORE TOPICS',
          badge: null,
          pos_x: snappedX,
          pos_y: snappedY,
          group_kind: isPractice ? 'practice' : 'topics',
        };
        const starterChild = {
          id: genId('sub'),
          roadmap_id: roadmap?.id,
          parent_id: id,
          item_type: 'subtopic',
          title: isPractice ? 'Build hands-on task' : 'Key subtopic 1',
          description: '',
          difficulty: 'beginner',
          estimated_hours: 1,
          resources: [],
          notes: '',
          status: 'not_started',
          order_index: 0,
          branch_side: isPractice ? 'right' : 'left',
          branch_label: groupItem.title,
          badge: 'recommended',
          pos_x: null,
          pos_y: null,
          group_kind: null,
        };
        pushSnapshotAndCommit([...items, groupItem, starterChild], canvasEdges);
        setSelectedNodeId(null);
        setSelectedEdgeId(null);
        setJustConnectedEdgeId(null);
        setEditingTarget({ nodeId: id, field: 'title', selectAll: true });
      } else {
        // Standalone subtopic card or pill
        const standaloneSub = {
          id,
          roadmap_id: roadmap?.id,
          parent_id: null,
          item_type: 'subtopic',
          title: 'New Subtopic',
          description: '',
          difficulty: 'beginner',
          estimated_hours: 1,
          resources: [],
          notes: '',
          status: 'not_started',
          order_index: count,
          branch_side: 'left',
          branch_label: shapeId || 'subtopic_card',
          badge: 'recommended',
          pos_x: snappedX,
          pos_y: snappedY,
          group_kind: null,
        };
        pushSnapshotAndCommit([...items, standaloneSub], canvasEdges);
        setSelectedNodeId(null);
        setSelectedEdgeId(null);
        setJustConnectedEdgeId(null);
        setEditingTarget({ nodeId: id, field: 'title', selectAll: true });
      }
    },
    [editMode, topBlocks, screenToFlowPosition, snapToGrid, roadmap, items, canvasEdges, pushSnapshotAndCommit]
  );

  const dragStartSnapshotRef = useRef(null);
  const draggingShapeRef = useRef(null);
  const lastDragPosRef = useRef(null);

  const handleDragStartPalette = (e, category, shapeId) => {
    draggingShapeRef.current = { category, shapeId };
    lastDragPosRef.current = null;
    try {
      e.dataTransfer.setData('application/navai-shape', JSON.stringify({ category, shapeId }));
      e.dataTransfer.setData('text/plain', `${category}:${shapeId}`);
      e.dataTransfer.effectAllowed = 'copyMove';
    } catch {
      // ignore if dataTransfer is restricted
    }
  };

  const handleDragOverCanvas = useCallback((e) => {
    e.preventDefault();
    lastDragPosRef.current = { x: e.clientX, y: e.clientY };
    try {
      e.dataTransfer.dropEffect = 'copy';
    } catch {
      // ignore
    }
  }, []);

  const placeDroppedShape = useCallback(
    (category, shapeId, clientX, clientY) => {
      let position = { x: 240, y: 160 };
      try {
        const flowPos = screenToFlowPosition({ x: clientX, y: clientY });
        if (Number.isFinite(flowPos?.x) && Number.isFinite(flowPos?.y)) {
          position = { x: flowPos.x - 125, y: flowPos.y - 34 };
        }
      } catch {
        // fallback to default position
      }
      addShapeBlock(category, shapeId, position);
    },
    [screenToFlowPosition, addShapeBlock]
  );

  const handleDropCanvas = useCallback(
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!editMode) return;

      let shape = null;
      try {
        const raw = e.dataTransfer?.getData('application/navai-shape');
        if (raw) shape = JSON.parse(raw);
      } catch {
        shape = null;
      }
      if (!shape) {
        try {
          const plain = e.dataTransfer?.getData('text/plain');
          if (plain && plain.includes(':')) {
            const [category, shapeId] = plain.split(':');
            shape = { category, shapeId };
          }
        } catch {
          shape = null;
        }
      }
      if (!shape && draggingShapeRef.current) {
        shape = draggingShapeRef.current;
      }

      draggingShapeRef.current = null;
      lastDragPosRef.current = null;
      if (!shape?.category || !shape?.shapeId) return;

      placeDroppedShape(shape.category, shape.shapeId, e.clientX, e.clientY);
    },
    [editMode, placeDroppedShape]
  );

  const handleDragEndPalette = useCallback(
    (e) => {
      const pending = draggingShapeRef.current;
      const lastPos = lastDragPosRef.current;
      draggingShapeRef.current = null;
      lastDragPosRef.current = null;
      if (!pending || !editMode || !wrapperRef.current) return;

      const dropX = e.clientX || lastPos?.x || 0;
      const dropY = e.clientY || lastPos?.y || 0;
      const rect = wrapperRef.current.getBoundingClientRect();
      if (
        dropX >= rect.left &&
        dropX <= rect.right &&
        dropY >= rect.top &&
        dropY <= rect.bottom
      ) {
        placeDroppedShape(pending.category, pending.shapeId, dropX, dropY);
      }
    },
    [editMode, placeDroppedShape]
  );

  const handleNodeDragStart = useCallback(() => {
    if (!editMode) return;
    dragStartSnapshotRef.current = { items, edges: canvasEdges };
  }, [editMode, items, canvasEdges]);

  const handleNodeDragStop = useCallback(
    (_evt, draggedNode) => {
      if (!editMode || !draggedNode) return;
      setDragPositions((prev) => {
        if (!prev[draggedNode.id]) return prev;
        const next = { ...prev };
        delete next[draggedNode.id];
        return next;
      });
      const nextItems = items.map((it) =>
        it.id === draggedNode.id
          ? {
              ...it,
              pos_x: Math.round(draggedNode.position.x),
              pos_y: Math.round(draggedNode.position.y),
            }
          : it
      );
      if (dragStartSnapshotRef.current) {
        setHistory((h) => ({
          past: [...h.past.slice(-(MAX_HISTORY - 1)), dragStartSnapshotRef.current],
          future: [],
        }));
        dragStartSnapshotRef.current = null;
      }
      onCommitState?.(nextItems, canvasEdges);
    },
    [editMode, items, canvasEdges, onCommitState]
  );

  const handleNodesChange = useCallback(
    (changes) => {
      if (!editMode) return;
      const updates = {};
      let hasUpdates = false;
      for (const c of changes) {
        if (c.type === 'position' && c.position) {
          updates[c.id] = c.position;
          hasUpdates = true;
        }
      }
      if (hasUpdates) {
        setDragPositions((prev) => ({ ...prev, ...updates }));
      }
    },
    [editMode]
  );

  const handleEdgesChange = useCallback(
    (changes) => {
      if (!editMode) return;
      const removedIds = new Set(
        changes.filter((c) => c.type === 'remove').map((c) => c.id)
      );
      if (removedIds.size === 0) return;
      const nextEdges = canvasEdges.filter((e) => !removedIds.has(e.id));
      pushSnapshotAndCommit(items, nextEdges);
    },
    [editMode, canvasEdges, items, pushSnapshotAndCommit]
  );

  const handleConnect = useCallback(
    (params) => {
      if (!editMode || !params.source || !params.target || params.source === params.target) return;
      const src = topBlocks.find((b) => b.id === params.source);
      const tgt = topBlocks.find((b) => b.id === params.target);
      if (!src || !tgt) return;

      const sHandle = normalizeHandleId(params.sourceHandle) || null;
      const tHandle = normalizeHandleId(params.targetHandle) || null;

      const duplicate = canvasEdges.some(
        (e) =>
          e.source === params.source &&
          e.target === params.target &&
          (normalizeHandleId(e.sourceHandle) || null) === sHandle &&
          (normalizeHandleId(e.targetHandle) || null) === tHandle
      );
      if (duplicate) return;

      const edgeId = genId('edge');
      const newEdge = {
        id: edgeId,
        source: params.source,
        target: params.target,
        sourceHandle: sHandle,
        targetHandle: tHandle,
        kind: defaultStrokeKind,
        pathType: defaultPathType,
        arrow: defaultArrow,
        label: '',
      };
      pushSnapshotAndCommit(items, [...canvasEdges, newEdge]);
      setSelectedEdgeId(edgeId);
      setJustConnectedEdgeId(edgeId);
      setSelectedNodeId(null);
    },
    [editMode, topBlocks, defaultStrokeKind, defaultPathType, defaultArrow, canvasEdges, items, pushSnapshotAndCommit]
  );

  const updateEdgeStyle = (edgeId, patch) => {
    const nextEdges = canvasEdges.map((e) => (e.id === edgeId ? { ...e, ...patch } : e));
    pushSnapshotAndCommit(items, nextEdges);
  };

  const handleDuplicateSelected = useCallback(() => {
    if (!editMode || !selectedNodeId) return;
    const orig = items.find((i) => i.id === selectedNodeId);
    if (!orig) return;

    const newId = genId('dup');
    const copy = {
      ...orig,
      id: newId,
      title: `${orig.title} (Copy)`,
      pos_x: (Number(orig.pos_x) || 200) + 32,
      pos_y: (Number(orig.pos_y) || 200) + 32,
      order_index: topBlocks.length,
    };

    const extraChildren =
      orig.item_type === 'group'
        ? (childrenByGroup.get(orig.id) || []).map((ch, idx) => ({
            ...ch,
            id: genId('sub'),
            parent_id: newId,
            order_index: idx,
          }))
        : [];

    pushSnapshotAndCommit([...items, copy, ...extraChildren], canvasEdges);
    setSelectedNodeId(newId);
    setSelectedEdgeId(null);
  }, [editMode, selectedNodeId, items, topBlocks.length, childrenByGroup, canvasEdges, pushSnapshotAndCommit]);

  const handleDeleteSelected = useCallback(() => {
    if (!editMode) return;
    if (selectedEdgeId) {
      const nextEdges = canvasEdges.filter((e) => e.id !== selectedEdgeId);
      pushSnapshotAndCommit(items, nextEdges);
      setSelectedEdgeId(null);
      setJustConnectedEdgeId(null);
      return;
    }
    if (selectedNodeId) {
      const nextItems = items.filter((i) => i.id !== selectedNodeId && i.parent_id !== selectedNodeId);
      const nextEdges = canvasEdges.filter(
        (e) => e.source !== selectedNodeId && e.target !== selectedNodeId
      );
      pushSnapshotAndCommit(nextItems, nextEdges);
      setSelectedNodeId(null);
    }
  }, [editMode, selectedEdgeId, selectedNodeId, canvasEdges, items, pushSnapshotAndCommit]);

  const handleAutoArrange = useCallback(() => {
    if (!editMode || !topBlocks.length) return;
    const posMap = computeAutoArrangePositions(topBlocks, canvasEdges);
    const nextItems = items.map((it) => {
      const p = posMap.get(it.id);
      return p ? { ...it, pos_x: p.x, pos_y: p.y } : it;
    });
    pushSnapshotAndCommit(nextItems, canvasEdges);
    setTimeout(() => fitView({ padding: 0.2, duration: 250 }), 30);
  }, [editMode, topBlocks, canvasEdges, items, pushSnapshotAndCommit, fitView]);

  useEffect(() => {
    if (!editMode) return;
    const onKeyDown = (e) => {
      const tag = (e.target?.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) {
        return;
      }

      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      } else if (mod && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        handleDuplicateSelected();
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedNodeId || selectedEdgeId) {
          e.preventDefault();
          handleDeleteSelected();
        }
      } else if (e.key === 'Escape') {
        setSelectedNodeId(null);
        setSelectedEdgeId(null);
        setJustConnectedEdgeId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editMode, handleUndo, handleRedo, handleDuplicateSelected, handleDeleteSelected, selectedNodeId, selectedEdgeId]);

  const selectedBlock = useMemo(
    () => items.find((i) => i.id === selectedNodeId) || null,
    [items, selectedNodeId]
  );

  const activeEdge = useMemo(
    () => canvasEdges.find((e) => e.id === (justConnectedEdgeId || selectedEdgeId)) || null,
    [canvasEdges, justConnectedEdgeId, selectedEdgeId]
  );

  const selectedGroupChildren = useMemo(
    () => (selectedBlock?.item_type === 'group' ? childrenByGroup.get(selectedBlock.id) || [] : []),
    [selectedBlock, childrenByGroup]
  );

  const updateBlockField = (blockId, patch) => {
    const nextItems = items.map((it) => (it.id === blockId ? { ...it, ...patch } : it));
    pushSnapshotAndCommit(nextItems, canvasEdges);
  };

  const addGroupChild = (groupId) => {
    const title = newItemTitle.trim();
    if (!title) return;
    const siblings = childrenByGroup.get(groupId) || [];
    const grp = items.find((i) => i.id === groupId);
    const child = {
      id: genId('sub'),
      roadmap_id: roadmap?.id,
      parent_id: groupId,
      item_type: 'subtopic',
      title,
      description: '',
      difficulty: 'beginner',
      estimated_hours: 1,
      resources: [],
      notes: '',
      status: 'not_started',
      order_index: siblings.length,
      branch_side: grp?.group_kind === 'practice' ? 'right' : 'left',
      branch_label: grp?.title || 'TOPICS',
      badge: 'recommended',
      pos_x: null,
      pos_y: null,
      group_kind: null,
    };
    pushSnapshotAndCommit([...items, child], canvasEdges);
    setNewItemTitle('');
  };

  const removeGroupChild = (childId) => {
    const nextItems = items.filter((i) => i.id !== childId);
    pushSnapshotAndCommit(nextItems, canvasEdges);
  };

  const moveGroupChild = (groupId, idx, delta) => {
    const siblings = [...(childrenByGroup.get(groupId) || [])];
    const target = idx + delta;
    if (target < 0 || target >= siblings.length) return;
    const [moved] = siblings.splice(idx, 1);
    siblings.splice(target, 0, moved);
    const orderMap = new Map(siblings.map((s, i) => [s.id, i]));
    const nextItems = items.map((it) =>
      orderMap.has(it.id) ? { ...it, order_index: orderMap.get(it.id) } : it
    );
    pushSnapshotAndCommit(nextItems, canvasEdges);
  };

  return (
    <div className="rounded-3xl overflow-hidden border border-[#DDE3DD] dark:border-white/10 bg-[#FCFDF9] dark:bg-[#090B0A] shadow-[0_8px_32px_rgba(23,34,27,0.04)] dark:shadow-[0_18px_48px_rgba(0,0,0,0.65)] flex flex-col">
      {/* Top Bar */}
      <div className="px-4 py-2.5 border-b border-[#DDE3DD] dark:border-white/10 bg-[#FFFFFF] dark:bg-[#111413] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-[#17221B] dark:text-[#E5E2DC]">
          {Object.entries(TIER_META).map(([key, meta]) => (
            <span key={key} className="inline-flex items-center gap-1.5">
              <BadgeDot badge={key} />
              <span>{meta.label}</span>
            </span>
          ))}
        </div>

        {/* Canvas Controls */}
        <div className="flex flex-wrap items-center gap-1">
          {editMode && (
            <>
              <button
                type="button"
                onClick={handleUndo}
                disabled={!history.past.length}
                title="Undo (Ctrl+Z)"
                className="p-1.5 rounded-lg text-[#667168] dark:text-[#A39E93] hover:text-[#17221B] dark:hover:text-white hover:bg-[#F7F8F3] dark:hover:bg-white/10 disabled:opacity-30"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleRedo}
                disabled={!history.future.length}
                title="Redo (Ctrl+Y)"
                className="p-1.5 rounded-lg text-[#667168] dark:text-[#A39E93] hover:text-[#17221B] dark:hover:text-white hover:bg-[#F7F8F3] dark:hover:bg-white/10 disabled:opacity-30"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </button>
              <span className="w-[1px] h-4 bg-[#DDE3DD] dark:bg-white/15 mx-0.5" />
              <button
                type="button"
                onClick={handleDuplicateSelected}
                disabled={!selectedNodeId}
                title="Duplicate selected (Ctrl+D)"
                className="p-1.5 rounded-lg text-[#667168] dark:text-[#A39E93] hover:text-[#17221B] dark:hover:text-white hover:bg-[#F7F8F3] dark:hover:bg-white/10 disabled:opacity-30"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleDeleteSelected}
                disabled={!selectedNodeId && !selectedEdgeId}
                title="Delete selected (Del)"
                className="p-1.5 rounded-lg text-[#667168] hover:text-rose-600 dark:text-[#A39E93] dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-30"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleAutoArrange}
                disabled={!topBlocks.length}
                title="Auto-arrange blocks"
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold text-[#2F6B4F] dark:text-emerald-300 hover:bg-[#D8E8DC]/50 dark:hover:bg-emerald-950/40 disabled:opacity-30"
              >
                <Wand2 className="w-3.5 h-3.5" /> Auto-arrange
              </button>
              <span className="w-[1px] h-4 bg-[#DDE3DD] dark:bg-white/15 mx-0.5" />
            </>
          )}

          <button
            type="button"
            onClick={() => setSnapToGrid((v) => !v)}
            title="Toggle snap to grid"
            className={`p-1.5 rounded-lg transition-colors ${
              snapToGrid
                ? 'bg-[#D8E8DC]/70 dark:bg-emerald-950/50 text-[#2F6B4F] dark:text-emerald-300'
                : 'text-[#667168] dark:text-[#A39E93] hover:bg-[#F7F8F3] dark:hover:bg-white/10'
            }`}
          >
            <Grid3X3 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => zoomIn({ duration: 150 })}
            title="Zoom in"
            className="p-1.5 rounded-lg text-[#667168] dark:text-[#A39E93] hover:text-[#17221B] dark:hover:text-white hover:bg-[#F7F8F3] dark:hover:bg-white/10"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => zoomOut({ duration: 150 })}
            title="Zoom out"
            className="p-1.5 rounded-lg text-[#667168] dark:text-[#A39E93] hover:text-[#17221B] dark:hover:text-white hover:bg-[#F7F8F3] dark:hover:bg-white/10"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => fitView({ padding: 0.2, duration: 200 })}
            title="Fit view"
            className="p-1.5 rounded-lg text-[#667168] dark:text-[#A39E93] hover:text-[#17221B] dark:hover:text-white hover:bg-[#F7F8F3] dark:hover:bg-white/10"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>

          {editMode && (
            <>
              <span className="w-[1px] h-4 bg-[#DDE3DD] dark:bg-white/15 mx-0.5" />
              <button
                type="button"
                onClick={() => setIsDrawerOpen((v) => !v)}
                title={isDrawerOpen ? 'Hide Shapes Drawer' : 'Open Shapes Drawer'}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-colors ${
                  isDrawerOpen
                    ? 'bg-[#2F6B4F] dark:bg-emerald-600 text-white border-transparent shadow-xs'
                    : 'bg-[#F7F8F3] dark:bg-[#171514] text-[#17221B] dark:text-[#F5F3F0] border-[#DDE3DD] dark:border-white/10 hover:border-[#2F6B4F]/50'
                }`}
              >
                <Menu className="w-3.5 h-3.5" />
                <span>Shapes</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Split: Canvas + Right-Side Draw.io Shapes / Inspector Panel */}
      <div className="relative flex flex-1 h-[max(620px,calc(100vh-13.5rem))]">
        <div
          ref={wrapperRef}
          onDragEnter={handleDragOverCanvas}
          onDragOver={handleDragOverCanvas}
          onDrop={handleDropCanvas}
          className="flex-1 min-h-[620px] h-full relative [--navai-spine-color:#2F6B4F] dark:[--navai-spine-color:#34D399] [--navai-branch-color:#6E8776] dark:[--navai-branch-color:#9CA3AF]"
        >
          <ReactFlow
            nodes={rfNodes}
            edges={rfEdges}
            nodeTypes={CUSTOM_NODE_TYPES}
            edgeTypes={CUSTOM_EDGE_TYPES}
            connectionMode={ConnectionMode.Loose}
            style={{ width: '100%', height: '100%', minHeight: 620 }}
            onNodesChange={handleNodesChange}
            onNodeDragStart={handleNodeDragStart}
            onNodeDragStop={handleNodeDragStop}
            onEdgesChange={handleEdgesChange}
            onConnect={handleConnect}
            onDrop={handleDropCanvas}
            onDragEnter={handleDragOverCanvas}
            onDragOver={handleDragOverCanvas}
            onNodeClick={(_e, n) => {
              setSelectedNodeId(n.id);
              setSelectedEdgeId(null);
              setJustConnectedEdgeId(null);
              if (editMode) {
                setIsDrawerOpen(true);
              } else {
                const raw = items.find((i) => i.id === n.id);
                if (raw && (raw.item_type === 'topic' || raw.item_type === 'subtopic')) {
                  onOpenDetailDrawer?.(raw);
                }
              }
            }}
            onEdgeClick={(_e, edge) => {
              setSelectedEdgeId(edge.id);
              setJustConnectedEdgeId(null);
              setSelectedNodeId(null);
              if (editMode) {
                setIsDrawerOpen(true);
              }
            }}
            onPaneClick={() => {
              setSelectedNodeId(null);
              setSelectedEdgeId(null);
              setJustConnectedEdgeId(null);
            }}
            snapToGrid={snapToGrid}
            snapGrid={[GRID_SIZE, GRID_SIZE]}
            nodesDraggable={editMode}
            nodesConnectable={editMode}
            elementsSelectable
            deleteKeyCode={null}
            defaultViewport={{ x: 0, y: 0, zoom: 1 }}
            minZoom={0.25}
            maxZoom={2}
            proOptions={{ hideAttribution: true }}
          >
            <Background
              gap={GRID_SIZE}
              size={1.5}
              color="rgba(47, 107, 79, 0.22)"
            />

            {/* Floating Line Style Prompt when connecting two dots or selecting a line */}
            {editMode && activeEdge && (
              <Panel position="top-center" className="mt-3">
                <div className="flex flex-wrap items-center gap-2 px-3.5 py-2 rounded-2xl bg-white/95 dark:bg-[#111413]/95 backdrop-blur-xs border border-[#2F6B4F]/40 dark:border-emerald-500/40 shadow-xl text-[11px]">
                  <span className="inline-flex items-center gap-1 font-bold text-[#2F6B4F] dark:text-emerald-300">
                    <Spline className="w-3.5 h-3.5" />
                    {justConnectedEdgeId ? 'Choose line style:' : 'Line style:'}
                  </span>

                  <div className="flex items-center gap-1 bg-[#F7F8F3] dark:bg-[#171514] p-0.5 rounded-xl border border-[#DDE3DD] dark:border-white/10">
                    {LINE_PATH_TYPES.map((pt) => {
                      const active = (activeEdge.pathType || 'bezier') === pt.id;
                      return (
                        <button
                          key={pt.id}
                          type="button"
                          onClick={() => updateEdgeStyle(activeEdge.id, { pathType: pt.id })}
                          className={`px-2 py-1 rounded-lg font-semibold transition-colors ${
                            active
                              ? 'bg-[#2F6B4F] dark:bg-emerald-600 text-white'
                              : 'text-[#667168] dark:text-[#A39E93] hover:text-[#17221B] dark:hover:text-white'
                          }`}
                        >
                          {pt.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1 bg-[#F7F8F3] dark:bg-[#171514] p-0.5 rounded-xl border border-[#DDE3DD] dark:border-white/10">
                    {LINE_STROKE_KINDS.map((sk) => {
                      const active = (activeEdge.kind || 'solid') === sk.id;
                      return (
                        <button
                          key={sk.id}
                          type="button"
                          onClick={() => updateEdgeStyle(activeEdge.id, { kind: sk.id })}
                          className={`px-2 py-1 rounded-lg font-semibold transition-colors ${
                            active
                              ? 'bg-[#17221B] dark:bg-[#FF7028] text-white'
                              : 'text-[#667168] dark:text-[#A39E93] hover:text-[#17221B] dark:hover:text-white'
                          }`}
                        >
                          {sk.label}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      updateEdgeStyle(activeEdge.id, { arrow: activeEdge.arrow === false })
                    }
                    className={`px-2 py-1 rounded-lg font-semibold border transition-colors ${
                      activeEdge.arrow !== false
                        ? 'bg-[#2F6B4F]/15 dark:bg-emerald-950/60 border-[#2F6B4F]/40 text-[#2F6B4F] dark:text-emerald-300'
                        : 'bg-[#F7F8F3] dark:bg-[#171514] border-[#DDE3DD] dark:border-white/10 text-[#667168] dark:text-[#A39E93]'
                    }`}
                    title="Toggle arrowhead"
                  >
                    {activeEdge.arrow !== false ? 'Arrow: On' : 'Arrow: Off'}
                  </button>

                  <input
                    type="text"
                    value={activeEdge.label || ''}
                    onChange={(e) => updateEdgeStyle(activeEdge.id, { label: e.target.value })}
                    placeholder="Line label..."
                    className="w-28 px-2 py-1 rounded-lg bg-[#F7F8F3] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 text-[11px] text-[#17221B] dark:text-[#F5F3F0] placeholder-[#667168] focus:outline-none focus:ring-1 focus:ring-[#2F6B4F]"
                  />

                  <button
                    type="button"
                    onClick={handleDeleteSelected}
                    title="Delete line"
                    className="p-1 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setJustConnectedEdgeId(null);
                      setSelectedEdgeId(null);
                    }}
                    className="px-2 py-1 rounded-lg bg-[#D8E8DC]/60 dark:bg-emerald-950/50 text-[#2F6B4F] dark:text-emerald-300 font-semibold"
                  >
                    Done
                  </button>
                </div>
              </Panel>
            )}

            {topBlocks.length === 0 && (
              <Panel position="top-center" className="mt-16 pointer-events-none">
                <div className="px-5 py-4 rounded-2xl bg-white/95 dark:bg-[#111413]/95 border border-[#DDE3DD] dark:border-white/15 shadow-lg text-center max-w-sm">
                  <p className="text-xs font-bold text-[#17221B] dark:text-[#F5F3F0]">
                    Design Your Roadmap
                  </p>
                  <p className="text-[11px] text-[#667168] dark:text-[#A39E93] mt-1">
                    {editMode
                      ? 'Click the ☰ Shapes button at the top-right to open the shapes drawer, then drag boxes onto the canvas and connect their dots.'
                      : 'Click Edit at the top to add shapes and connections.'}
                  </p>
                </div>
              </Panel>
            )}
          </ReactFlow>
        </div>

        {/* Right Side Panel (Draw.io style): Sandwich-toggled Shapes Library OR Selected Block Inspector */}
        {editMode && isDrawerOpen && (
          <aside className="w-80 border-l border-[#DDE3DD] dark:border-white/10 bg-[#FFFFFF] dark:bg-[#0E0E0E] p-4 overflow-y-auto flex-shrink-0 space-y-5">
            {selectedBlock ? (
              <>
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setSelectedNodeId(null)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2F6B4F] dark:text-emerald-400 hover:underline"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Shapes
                  </button>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#667168] dark:text-[#9A958E]">
                    {selectedBlock.item_type === 'topic'
                      ? 'Topic Block'
                      : selectedBlock.item_type === 'subtopic'
                      ? 'Subtopic Block'
                      : selectedBlock.group_kind === 'practice'
                      ? 'Practice Group'
                      : 'Topics Group'}
                  </span>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold mb-1 text-[#17221B] dark:text-[#F5F3F0]">
                    Title
                  </label>
                  <input
                    value={selectedBlock.title || ''}
                    onChange={(e) => updateBlockField(selectedBlock.id, { title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#17221B] dark:text-[#F5F3F0] focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/25"
                  />
                </div>

                {/* Box Design / Shape switcher */}
                {(selectedBlock.item_type === 'topic' ||
                  (selectedBlock.item_type === 'subtopic' && !selectedBlock.parent_id)) && (
                  <div>
                    <label className="block text-[11px] font-semibold mb-1.5 text-[#17221B] dark:text-[#F5F3F0]">
                      Box Design
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(selectedBlock.item_type === 'topic'
                        ? TOPIC_SHAPES
                        : SUBTOPIC_SHAPES.filter((s) => s.id.startsWith('subtopic_'))
                      ).map((sh) => {
                        const { shapeId: curShape, metaLabel: curMeta } = parseShapeAndLabel(
                          selectedBlock.branch_label,
                          selectedBlock.item_type === 'topic' ? 'explorer' : 'subtopic_card'
                        );
                        const active = curShape === sh.id;
                        return (
                          <button
                            key={sh.id}
                            type="button"
                            onClick={() =>
                              updateBlockField(selectedBlock.id, {
                                branch_label: formatShapeAndLabel(sh.id, curMeta),
                              })
                            }
                            className={`px-2 py-1.5 rounded-xl border text-[11px] font-semibold text-left transition-colors ${
                              active
                                ? 'bg-[#D8E8DC]/70 dark:bg-emerald-950/50 border-[#2F6B4F] dark:border-emerald-400 text-[#17221B] dark:text-emerald-200'
                                : 'bg-[#F7F8F3] dark:bg-[#171514] border-[#DDE3DD] dark:border-white/10 text-[#667168] dark:text-[#A39E93]'
                            }`}
                          >
                            {sh.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {(selectedBlock.item_type === 'topic' ||
                  (selectedBlock.item_type === 'subtopic' && !selectedBlock.parent_id)) && (
                  <>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="block text-[11px] font-semibold mb-1 text-[#17221B] dark:text-[#F5F3F0]">
                          Level
                        </label>
                        <select
                          value={selectedBlock.difficulty || 'beginner'}
                          onChange={(e) =>
                            updateBlockField(selectedBlock.id, { difficulty: e.target.value })
                          }
                          className="w-full px-2.5 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 text-xs capitalize text-[#17221B] dark:text-[#F5F3F0]"
                        >
                          {NODE_LEVELS.map((lvl) => (
                            <option key={lvl} value={lvl}>
                              {lvl}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold mb-1 text-[#17221B] dark:text-[#F5F3F0]">
                          Est. Hours
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={500}
                          step={0.5}
                          value={selectedBlock.estimated_hours ?? 0}
                          onChange={(e) =>
                            updateBlockField(selectedBlock.id, {
                              estimated_hours: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full px-2.5 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#17221B] dark:text-[#F5F3F0]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold mb-1 text-[#17221B] dark:text-[#F5F3F0]">
                        Tier
                      </label>
                      <select
                        value={selectedBlock.badge || 'recommended'}
                        onChange={(e) =>
                          updateBlockField(selectedBlock.id, { badge: e.target.value })
                        }
                        className="w-full px-2.5 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#17221B] dark:text-[#F5F3F0]"
                      >
                        {TIER_OPTIONS.map((t) => (
                          <option key={t.value} value={t.value}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold mb-1 text-[#17221B] dark:text-[#F5F3F0]">
                        Description
                      </label>
                      <textarea
                        rows={3}
                        value={selectedBlock.description || ''}
                        onChange={(e) =>
                          updateBlockField(selectedBlock.id, { description: e.target.value })
                        }
                        placeholder="Notes or summary for this block..."
                        className="w-full px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#17221B] dark:text-[#F5F3F0] focus:outline-none"
                      />
                    </div>

                    {isEditable && (
                      <div className="pt-2 border-t border-[#DDE3DD] dark:border-white/10">
                        <label className="block text-[11px] font-semibold mb-1.5 text-[#17221B] dark:text-[#F5F3F0]">
                          Progress Status
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {[
                            { id: 'done', label: 'Done', icon: Check },
                            { id: 'learning', label: 'Learning', icon: BookOpen },
                            { id: 'skipped', label: 'Skip', icon: SkipForward },
                          ].map((btn) => {
                            const active = selectedBlock.status === btn.id;
                            const Icon = btn.icon;
                            return (
                              <button
                                key={btn.id}
                                type="button"
                                onClick={() =>
                                  onToggleItemStatus?.(
                                    selectedBlock.id,
                                    active ? 'not_started' : btn.id
                                  )
                                }
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors ${
                                  active
                                    ? 'bg-[#2F6B4F] dark:bg-emerald-600 text-white border-transparent'
                                    : 'bg-[#F7F8F3] dark:bg-[#171514] border-[#DDE3DD] dark:border-white/10 text-[#667168] dark:text-[#C8C3BC]'
                                }`}
                              >
                                <Icon className="w-3 h-3" /> {btn.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </>
                )}

                {selectedBlock.item_type === 'group' && (
                  <div className="space-y-3 pt-2 border-t border-[#DDE3DD] dark:border-white/10">
                    <span className="block text-[11px] font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                      Items ({selectedGroupChildren.length})
                    </span>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        addGroupChild(selectedBlock.id);
                      }}
                      className="flex items-center gap-1.5"
                    >
                      <input
                        value={newItemTitle}
                        onChange={(e) => setNewItemTitle(e.target.value)}
                        placeholder={
                          selectedBlock.group_kind === 'practice'
                            ? 'Add practice task...'
                            : 'Add subtopic item...'
                        }
                        className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-[#F7F8F3] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#17221B] dark:text-[#F5F3F0] focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={!newItemTitle.trim()}
                        className="p-1.5 rounded-xl bg-[#2F6B4F] dark:bg-emerald-600 text-white disabled:opacity-40"
                        title="Add item"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </form>

                    <div className="space-y-2">
                      {selectedGroupChildren.map((ch, idx) => (
                        <div
                          key={ch.id}
                          className="rounded-xl bg-[#F7F8F3] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 p-2.5 space-y-2"
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="w-4 h-4 rounded-full bg-[#2F6B4F]/15 dark:bg-emerald-400/15 text-[#2F6B4F] dark:text-emerald-300 text-[9px] font-mono font-bold flex items-center justify-center flex-shrink-0">
                              {idx + 1}
                            </span>
                            <input
                              value={ch.title || ''}
                              onChange={(e) => updateBlockField(ch.id, { title: e.target.value })}
                              className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-white dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#17221B] dark:text-[#F5F3F0] focus:outline-none"
                            />
                          </div>

                          <div className="flex items-center justify-between gap-1">
                            <select
                              value={ch.badge || 'recommended'}
                              onChange={(e) => updateBlockField(ch.id, { badge: e.target.value })}
                              className="px-2 py-1 rounded-lg bg-white dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 text-[10.5px] text-[#17221B] dark:text-[#F5F3F0]"
                            >
                              {TIER_OPTIONS.map((t) => (
                                <option key={t.value} value={t.value}>
                                  {t.label}
                                </option>
                              ))}
                            </select>

                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveGroupChild(selectedBlock.id, idx, -1)}
                                className="p-1 rounded-md text-[#667168] hover:text-[#17221B] dark:hover:text-white disabled:opacity-25"
                                title="Move up"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === selectedGroupChildren.length - 1}
                                onClick={() => moveGroupChild(selectedBlock.id, idx, 1)}
                                className="p-1 rounded-md text-[#667168] hover:text-[#17221B] dark:hover:text-white disabled:opacity-25"
                                title="Move down"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeGroupChild(ch.id)}
                                className="p-1 rounded-md text-[#667168] hover:text-rose-600 dark:hover:text-rose-400"
                                title="Remove item"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-3 border-t border-[#DDE3DD] dark:border-white/10 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDuplicateSelected}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F7F8F3] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 text-xs font-semibold text-[#17221B] dark:text-[#F5F3F0] hover:bg-[#D8E8DC]/40"
                  >
                    <Copy className="w-3.5 h-3.5" /> Duplicate
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteSelected}
                    className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-500/30 text-xs font-semibold text-rose-600 dark:text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </>
            ) : activeEdge ? (
              <>
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedEdgeId(null);
                      setJustConnectedEdgeId(null);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2F6B4F] dark:text-emerald-400 hover:underline"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Shapes
                  </button>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#667168] dark:text-[#9A958E]">
                    Connective Line
                  </span>
                </div>

                {/* Connected Nodes & Direction Flip */}
                <div className="rounded-xl bg-[#F7F8F3] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 p-2.5 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="truncate font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                      {topBlocks.find((b) => b.id === activeEdge.source)?.title || 'Source'}
                    </span>
                    <span className="text-[#667168] dark:text-[#8E8B85] flex-shrink-0">→</span>
                    <span className="truncate font-semibold text-[#17221B] dark:text-[#F5F3F0] text-right">
                      {topBlocks.find((b) => b.id === activeEdge.target)?.title || 'Target'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateEdgeStyle(activeEdge.id, {
                        source: activeEdge.target,
                        target: activeEdge.source,
                        sourceHandle: activeEdge.targetHandle || null,
                        targetHandle: activeEdge.sourceHandle || null,
                      })
                    }
                    className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 text-[11px] font-semibold text-[#17221B] dark:text-[#F5F3F0] hover:border-[#2F6B4F]/40 transition-colors"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" /> Flip Direction
                  </button>
                </div>

                {/* Line Label */}
                <div>
                  <label className="text-[10.5px] font-bold uppercase tracking-wider text-[#667168] dark:text-[#9A958E]">
                    Line Label
                  </label>
                  <input
                    type="text"
                    value={activeEdge.label || ''}
                    onChange={(e) => updateEdgeStyle(activeEdge.id, { label: e.target.value })}
                    placeholder="Optional label on line..."
                    className="mt-1 w-full px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 text-xs font-medium text-[#17221B] dark:text-[#F5F3F0] focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/25"
                  />
                </div>

                {/* Path Shape */}
                <div>
                  <label className="text-[10.5px] font-bold uppercase tracking-wider text-[#667168] dark:text-[#9A958E]">
                    Line Shape
                  </label>
                  <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                    {LINE_PATH_TYPES.map((pt) => {
                      const active = (activeEdge.pathType || 'bezier') === pt.id;
                      return (
                        <button
                          key={pt.id}
                          type="button"
                          onClick={() => updateEdgeStyle(activeEdge.id, { pathType: pt.id })}
                          className={`py-1.5 rounded-xl text-[11px] font-semibold border transition-colors ${
                            active
                              ? 'bg-[#2F6B4F] dark:bg-emerald-600 text-white border-transparent'
                              : 'bg-[#F7F8F3] dark:bg-[#171514] border-[#DDE3DD] dark:border-white/10 text-[#667168] dark:text-[#A39E93] hover:text-[#17221B] dark:hover:text-white'
                          }`}
                        >
                          {pt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Stroke Kind */}
                <div>
                  <label className="text-[10.5px] font-bold uppercase tracking-wider text-[#667168] dark:text-[#9A958E]">
                    Stroke Style
                  </label>
                  <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                    {LINE_STROKE_KINDS.map((sk) => {
                      const active = (activeEdge.kind || 'solid') === sk.id;
                      return (
                        <button
                          key={sk.id}
                          type="button"
                          onClick={() => updateEdgeStyle(activeEdge.id, { kind: sk.id })}
                          className={`py-1.5 rounded-xl text-[11px] font-semibold border transition-colors ${
                            active
                              ? 'bg-[#17221B] dark:bg-[#FF7028] text-white border-transparent'
                              : 'bg-[#F7F8F3] dark:bg-[#171514] border-[#DDE3DD] dark:border-white/10 text-[#667168] dark:text-[#A39E93] hover:text-[#17221B] dark:hover:text-white'
                          }`}
                        >
                          {sk.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Arrowhead */}
                <div>
                  <label className="text-[10.5px] font-bold uppercase tracking-wider text-[#667168] dark:text-[#9A958E]">
                    Arrowhead
                  </label>
                  <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateEdgeStyle(activeEdge.id, { arrow: true })}
                      className={`py-1.5 rounded-xl text-[11px] font-semibold border transition-colors ${
                        activeEdge.arrow !== false
                          ? 'bg-[#2F6B4F] dark:bg-emerald-600 text-white border-transparent'
                          : 'bg-[#F7F8F3] dark:bg-[#171514] border-[#DDE3DD] dark:border-white/10 text-[#667168] dark:text-[#A39E93]'
                      }`}
                    >
                      With Arrow
                    </button>
                    <button
                      type="button"
                      onClick={() => updateEdgeStyle(activeEdge.id, { arrow: false })}
                      className={`py-1.5 rounded-xl text-[11px] font-semibold border transition-colors ${
                        activeEdge.arrow === false
                          ? 'bg-[#2F6B4F] dark:bg-emerald-600 text-white border-transparent'
                          : 'bg-[#F7F8F3] dark:bg-[#171514] border-[#DDE3DD] dark:border-white/10 text-[#667168] dark:text-[#A39E93]'
                      }`}
                    >
                      No Arrow
                    </button>
                  </div>
                </div>

                {/* Line Color */}
                <div>
                  <label className="text-[10.5px] font-bold uppercase tracking-wider text-[#667168] dark:text-[#9A958E]">
                    Line Color
                  </label>
                  <div className="mt-1.5 flex items-center gap-2">
                    {[
                      { id: '', label: 'Default', swatch: '#2F6B4F' },
                      { id: '#2563EB', label: 'Blue', swatch: '#2563EB' },
                      { id: '#D97706', label: 'Amber', swatch: '#D97706' },
                      { id: '#DC2626', label: 'Rose', swatch: '#DC2626' },
                      { id: '#7C3AED', label: 'Purple', swatch: '#7C3AED' },
                      { id: '#475569', label: 'Slate', swatch: '#475569' },
                    ].map((c) => {
                      const active = (activeEdge.color || '') === c.id;
                      return (
                        <button
                          key={c.label}
                          type="button"
                          title={c.label}
                          onClick={() => updateEdgeStyle(activeEdge.id, { color: c.id })}
                          className={`w-6 h-6 rounded-full border-2 transition-transform ${
                            active
                              ? 'scale-110 border-[#17221B] dark:border-white ring-2 ring-[#2F6B4F]/30'
                              : 'border-white dark:border-[#141414] hover:scale-105'
                          }`}
                          style={{ backgroundColor: c.swatch }}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="pt-3 border-t border-[#DDE3DD] dark:border-white/10 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleDeleteSelected}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-500/30 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-100/70 dark:hover:bg-rose-950/50"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete Line
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center gap-1.5">
                  <Shapes className="w-4 h-4 text-[#2F6B4F] dark:text-emerald-400" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#17221B] dark:text-[#F5F3F0]">
                    Shapes & Connectors
                  </h3>
                </div>
                <p className="text-[11px] text-[#667168] dark:text-[#A39E93] leading-relaxed">
                  Drag or click any shape onto the canvas, then drag from a box’s dot to connect.
                </p>

                {/* Topic Shapes */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#2F6B4F] dark:text-emerald-400">
                    Topic Boxes
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {TOPIC_SHAPES.map((sh) => (
                      <div
                        key={sh.id}
                        role="button"
                        tabIndex={0}
                        draggable
                        title={`${sh.label} — ${sh.desc}`}
                        aria-label={sh.label}
                        onDragStart={(e) => handleDragStartPalette(e, 'topic', sh.id)}
                        onDragEnd={handleDragEndPalette}
                        onClick={() => addShapeBlock('topic', sh.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            addShapeBlock('topic', sh.id);
                          }
                        }}
                        className="group select-none p-1.5 rounded-xl bg-[#F7F8F3] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 hover:border-[#2F6B4F] dark:hover:border-emerald-400 hover:bg-[#D8E8DC]/30 dark:hover:bg-emerald-950/30 flex items-center justify-center cursor-grab active:cursor-grabbing transition-all"
                      >
                        <ShapePreviewThumbnail shapeId={sh.id} />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Subtopic & Group Shapes */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#2F6B4F] dark:text-emerald-400">
                    Subtopic & Group Boxes
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {SUBTOPIC_SHAPES.map((sh) => (
                      <div
                        key={sh.id}
                        role="button"
                        tabIndex={0}
                        draggable
                        title={`${sh.label} — ${sh.desc}`}
                        aria-label={sh.label}
                        onDragStart={(e) => handleDragStartPalette(e, 'subtopic', sh.id)}
                        onDragEnd={handleDragEndPalette}
                        onClick={() => addShapeBlock('subtopic', sh.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            addShapeBlock('subtopic', sh.id);
                          }
                        }}
                        className="group select-none p-1.5 rounded-xl bg-[#F7F8F3] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 hover:border-[#2F6B4F] dark:hover:border-emerald-400 hover:bg-[#D8E8DC]/30 dark:hover:bg-emerald-950/30 flex items-center justify-center cursor-grab active:cursor-grabbing transition-all"
                      >
                        <ShapePreviewThumbnail shapeId={sh.id} />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Default Connector Line Style */}
                <div className="space-y-2 pt-2 border-t border-[#DDE3DD] dark:border-white/10">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#2F6B4F] dark:text-emerald-400">
                    Default Line Style
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {LINE_PATH_TYPES.map((pt) => (
                      <button
                        key={pt.id}
                        type="button"
                        onClick={() => setDefaultPathType(pt.id)}
                        className={`px-2 py-1.5 rounded-lg text-[10.5px] font-semibold border transition-colors ${
                          defaultPathType === pt.id
                            ? 'bg-[#2F6B4F] dark:bg-emerald-600 text-white border-transparent'
                            : 'bg-[#F7F8F3] dark:bg-[#171514] border-[#DDE3DD] dark:border-white/10 text-[#667168] dark:text-[#A39E93]'
                        }`}
                      >
                        {pt.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {LINE_STROKE_KINDS.map((sk) => (
                      <button
                        key={sk.id}
                        type="button"
                        onClick={() => setDefaultStrokeKind(sk.id)}
                        className={`px-2 py-1 rounded-lg text-[10.5px] font-semibold border transition-colors ${
                          defaultStrokeKind === sk.id
                            ? 'bg-[#17221B] dark:bg-[#FF7028] text-white border-transparent'
                            : 'bg-[#F7F8F3] dark:bg-[#171514] border-[#DDE3DD] dark:border-white/10 text-[#667168] dark:text-[#A39E93]'
                        }`}
                      >
                        {sk.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: true, label: 'With Arrow' },
                      { id: false, label: 'No Arrow' },
                    ].map((opt) => (
                      <button
                        key={String(opt.id)}
                        type="button"
                        onClick={() => setDefaultArrow(opt.id)}
                        className={`px-2 py-1 rounded-lg text-[10.5px] font-semibold border transition-colors ${
                          defaultArrow === opt.id
                            ? 'bg-[#2F6B4F] dark:bg-emerald-600 text-white border-transparent'
                            : 'bg-[#F7F8F3] dark:bg-[#171514] border-[#DDE3DD] dark:border-white/10 text-[#667168] dark:text-[#A39E93]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
          </aside>
        )}
      </div>
    </div>
  );
};

const CustomRoadmapBuilder = (props) => (
  <ReactFlowProvider>
    <BuilderCanvasInner {...props} />
  </ReactFlowProvider>
);

export default CustomRoadmapBuilder;
