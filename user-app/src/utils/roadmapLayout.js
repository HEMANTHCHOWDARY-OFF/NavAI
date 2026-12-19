/**
 * Deterministic Graph Layout Engine for NavAI Roadmaps
 * Converts graph nodes (`topic | subtopic | group | label`) into non-overlapping
 * React Flow nodes and edges. Positions are ALWAYS computed deterministically here.
 */

const CENTER_X = 760;
const SNAKE_OFFSETS = [0, -105, 0, 105]; // Curved S-spine with generous spacing
const TOPIC_W = 250;
const SUB_W = 244;
const SUB_GAP_X = 12;
const SUB_GAP_Y = 14;
const GRP_PAD_X = 14;
const GRP_PAD_TOP = 34;
const GRP_PAD_BOTTOM = 14;
const BRANCH_STACK_GAP = 18;
const BRANCH_OFFSET_X = 92;
const ROW_GAP_Y = 104;
const LABEL_W = 280;
const LABEL_H = 40;

function estimateSubtopicHeight(title = '') {
  const len = String(title).length;
  if (len <= 22) return 44;
  const lines = Math.ceil(len / 23);
  return Math.max(48, lines * 16 + 18);
}

function estimateTopicHeight(title = '') {
  const len = String(title).length;
  if (len <= 24) return 64;
  const lines = Math.ceil(len / 24);
  return Math.max(68, lines * 18 + 32);
}

/**
 * Measure and lay out one side (left or right) of a topic's branches.
 * Returns { totalHeight, blocks: [{ type: 'group'|'ungrouped', node, width, height, children: [...] }] }
 */
function measureBranchSide(topicId, side, groupsByParent, subsByParent) {
  const sideGroups = (groupsByParent.get(topicId) || [])
    .filter((g) => (g.side === 'right' ? 'right' : 'left') === side)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const ungroupedSubs = (subsByParent.get(topicId) || [])
    .filter((s) => (s.side === 'right' ? 'right' : 'left') === side)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const blocks = [];

  for (const grp of sideGroups) {
    const children = (subsByParent.get(grp.id) || []).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const cols = 1;
    const rows = Math.max(1, children.length);

    const rowHeights = [];
    for (let r = 0; r < rows; r++) {
      let maxH = 42;
      for (let c = 0; c < cols; c++) {
        const ch = children[r * cols + c];
        if (ch) maxH = Math.max(maxH, estimateSubtopicHeight(ch.title));
      }
      rowHeights.push(maxH);
    }

    const innerW = cols * SUB_W + (cols - 1) * SUB_GAP_X;
    const innerH = children.length
      ? rowHeights.reduce((a, b) => a + b, 0) + (rows - 1) * SUB_GAP_Y
      : 42;

    const width = innerW + GRP_PAD_X * 2;
    const height = innerH + GRP_PAD_TOP + GRP_PAD_BOTTOM;

    blocks.push({ kind: 'group', groupNode: grp, children, cols, rowHeights, width, height });
  }

  if (ungroupedSubs.length > 0) {
    const cols = 1;
    const rows = ungroupedSubs.length;
    const rowHeights = [];
    for (let r = 0; r < rows; r++) {
      let maxH = 42;
      for (let c = 0; c < cols; c++) {
        const ch = ungroupedSubs[r * cols + c];
        if (ch) maxH = Math.max(maxH, estimateSubtopicHeight(ch.title));
      }
      rowHeights.push(maxH);
    }
    const width = cols * SUB_W + (cols - 1) * SUB_GAP_X;
    const height = rowHeights.reduce((a, b) => a + b, 0) + (rows - 1) * SUB_GAP_Y;
    blocks.push({ kind: 'ungrouped', children: ungroupedSubs, cols, rowHeights, width, height });
  }

  const totalHeight = blocks.length
    ? blocks.reduce((sum, b) => sum + b.height, 0) + (blocks.length - 1) * BRANCH_STACK_GAP
    : 0;

  return { totalHeight, blocks };
}

/**
 * Compute React Flow nodes and edges from graph nodes.
 */
export function computeRoadmapFlowLayout(roadmapTitle, graphNodes = []) {
  const rfNodes = [];
  const rfEdges = [];

  const sorted = [...graphNodes].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  // Separate top-level spine nodes (`topic` and `label` with parentId === null)
  const spineNodes = sorted.filter((n) => (n.type === 'topic' || n.type === 'label') && !n.parentId);

  const groupsByParent = new Map();
  const subsByParent = new Map();

  for (const n of sorted) {
    if (n.type === 'group' && n.parentId) {
      if (!groupsByParent.has(n.parentId)) groupsByParent.set(n.parentId, []);
      groupsByParent.get(n.parentId).push(n);
    } else if (n.type === 'subtopic' && n.parentId) {
      if (!subsByParent.has(n.parentId)) subsByParent.set(n.parentId, []);
      subsByParent.get(n.parentId).push(n);
    }
  }

  let currentY = 30;

  // Title banner node at the top of the spine
  const titleNodeId = '__roadmap-title__';
  if (roadmapTitle) {
    rfNodes.push({
      id: titleNodeId,
      type: 'titleNode',
      position: { x: CENTER_X - 180, y: currentY },
      data: { title: roadmapTitle },
      draggable: false,
      selectable: false,
      zIndex: 10,
    });
    currentY += 86;
  }

  let prevSpineId = roadmapTitle ? titleNodeId : null;
  let topicCounter = 0;

  for (const spineItem of spineNodes) {
    if (spineItem.type === 'label') {
      const isTierHeading = /^tier\s+[123]\b/i.test(String(spineItem.title || ''));
      if (isTierHeading && prevSpineId && prevSpineId !== titleNodeId) {
        currentY += 56;
        prevSpineId = null;
      }

      const headingW = isTierHeading ? 460 : LABEL_W;
      const headingH = isTierHeading ? 72 : LABEL_H;
      const labelX = CENTER_X - headingW / 2;
      rfNodes.push({
        id: spineItem.id,
        type: isTierHeading ? 'tierHeadingNode' : 'labelNode',
        position: { x: labelX, y: currentY },
        data: { node: spineItem, width: headingW, height: headingH },
        draggable: false,
        zIndex: 10,
      });

      if (prevSpineId && !isTierHeading) {
        rfEdges.push({
          id: `spine-${prevSpineId}-${spineItem.id}`,
          source: prevSpineId,
          target: spineItem.id,
          sourceHandle: 'bottom',
          targetHandle: 'top',
          type: 'mainSpineEdge',
          markerEnd: {
            type: 'arrowclosed',
            color: 'var(--navai-spine-color, #2F6B4F)',
            width: 16,
            height: 16,
          },
          zIndex: 1,
        });
      }

      prevSpineId = spineItem.id;
      currentY += headingH + ROW_GAP_Y * 0.75;
      continue;
    }

    // Main Topic node
    const snakeOffset = SNAKE_OFFSETS[topicCounter % SNAKE_OFFSETS.length];
    topicCounter += 1;

    const topicX = CENTER_X - TOPIC_W / 2 + snakeOffset;
    const topicH = estimateTopicHeight(spineItem.title);

    const leftBranch = measureBranchSide(spineItem.id, 'left', groupsByParent, subsByParent);
    const rightBranch = measureBranchSide(spineItem.id, 'right', groupsByParent, subsByParent);

    const rowHeight = Math.max(topicH, leftBranch.totalHeight, rightBranch.totalHeight);
    const topicY = currentY + Math.round((rowHeight - topicH) / 2);

    rfNodes.push({
      id: spineItem.id,
      type: 'topicNode',
      position: { x: topicX, y: topicY },
      data: { node: spineItem, width: TOPIC_W, height: topicH },
      draggable: false,
      zIndex: 10,
    });

    if (prevSpineId) {
      rfEdges.push({
        id: `spine-${prevSpineId}-${spineItem.id}`,
        source: prevSpineId,
        target: spineItem.id,
        sourceHandle: 'bottom',
        targetHandle: 'top',
        type: prevSpineId === titleNodeId ? 'branchEdge' : 'mainSpineEdge',
        markerEnd:
          prevSpineId === titleNodeId
            ? undefined
            : {
                type: 'arrowclosed',
                color: 'var(--navai-spine-color, #2F6B4F)',
                width: 16,
                height: 16,
              },
        zIndex: 1,
      });
    }
    prevSpineId = spineItem.id;

    // Place left & right branch blocks vertically centered within rowHeight
    const placeSide = (branch, side) => {
      if (!branch.blocks.length) return;
      let blockY = currentY + Math.round((rowHeight - branch.totalHeight) / 2);

      for (const blk of branch.blocks) {
        const blockX =
          side === 'left'
            ? topicX - BRANCH_OFFSET_X - blk.width
            : topicX + TOPIC_W + BRANCH_OFFSET_X;

        if (blk.kind === 'group') {
          const grpId = blk.groupNode.id;
          rfNodes.push({
            id: grpId,
            type: 'groupContainerNode',
            position: { x: blockX, y: blockY },
            data: { node: blk.groupNode, width: blk.width, height: blk.height },
            style: { width: blk.width, height: blk.height },
            draggable: false,
            zIndex: 2,
          });

          // Directional edge: Left group -> Topic -> Right group
          rfEdges.push({
            id: `branch-${spineItem.id}-${grpId}`,
            source: side === 'left' ? grpId : spineItem.id,
            target: side === 'left' ? spineItem.id : grpId,
            sourceHandle: 'right',
            targetHandle: 'left',
            type: 'branchEdge',
            markerEnd: {
              type: 'arrowclosed',
              color: 'var(--navai-branch-color, #6E8776)',
              width: 14,
              height: 14,
            },
            zIndex: 1,
          });

          // Place child subtopics inside group coordinates (absolute canvas coords for crisp handles/selection)
          let cy = blockY + GRP_PAD_TOP;
          for (let r = 0; r < blk.rowHeights.length; r++) {
            const rh = blk.rowHeights[r];
            for (let c = 0; c < blk.cols; c++) {
              const idx = r * blk.cols + c;
              const ch = blk.children[idx];
              if (!ch) continue;
              const cx = blockX + GRP_PAD_X + c * (SUB_W + SUB_GAP_X);
              const chH = estimateSubtopicHeight(ch.title);
              rfNodes.push({
                id: ch.id,
                type: 'subtopicNode',
                position: { x: cx, y: cy },
                data: { node: ch, width: SUB_W, height: chH, inGroup: true, stepIndex: idx + 1 },
                draggable: false,
                zIndex: 10,
              });
            }
            cy += rh + SUB_GAP_Y;
          }
        } else {
          // Ungrouped subtopics in 1 or 2 columns
          let cy = blockY;
          for (let r = 0; r < blk.rowHeights.length; r++) {
            const rh = blk.rowHeights[r];
            for (let c = 0; c < blk.cols; c++) {
              const idx = r * blk.cols + c;
              const ch = blk.children[idx];
              if (!ch) continue;
              const cx = blockX + c * (SUB_W + SUB_GAP_X);
              const chH = estimateSubtopicHeight(ch.title);
              rfNodes.push({
                id: ch.id,
                type: 'subtopicNode',
                position: { x: cx, y: cy },
                data: { node: ch, width: SUB_W, height: chH, inGroup: false, stepIndex: idx + 1 },
                draggable: false,
                zIndex: 10,
              });

              // Connect outer or single-column subtopic to Topic with directional edge
              const isEdgeCol = side === 'left' ? c === blk.cols - 1 : c === 0;
              if (isEdgeCol) {
                rfEdges.push({
                  id: `branch-${spineItem.id}-${ch.id}`,
                  source: side === 'left' ? ch.id : spineItem.id,
                  target: side === 'left' ? spineItem.id : ch.id,
                  sourceHandle: 'right',
                  targetHandle: 'left',
                  type: 'branchEdge',
                  markerEnd: {
                    type: 'arrowclosed',
                    color: 'var(--navai-branch-color, #6E8776)',
                    width: 14,
                    height: 14,
                  },
                  zIndex: 1,
                });
              }
            }
            cy += rh + SUB_GAP_Y;
          }
        }

        blockY += blk.height + BRANCH_STACK_GAP;
      }
    };

    placeSide(leftBranch, 'left');
    placeSide(rightBranch, 'right');

    currentY += rowHeight + ROW_GAP_Y;
  }

  return { nodes: rfNodes, edges: rfEdges, totalHeight: currentY + 40 };
}
