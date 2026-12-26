import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useSidebar } from '../contexts/SidebarContext.jsx';
import {
  fetchTemplates,
  fetchUserRoadmaps,
  fetchRoadmapWithItems,
  createRoadmapFromTemplate,
  createBlankRoadmap,
  createRoadmapFromBlueprint,
  createRoadmapFromGraph,
  duplicateRoadmap,
  updateRoadmapMeta,
  archiveRoadmap,
  deleteRoadmap,
  upsertItem,
  updateItemFields,
  deleteItem,
  reorderItems,
  importModuleFromTemplate,
  importTopicFromTemplate,
  restoreItemsSnapshot,
  saveCanvasRoadmapState,
  bumpVersionIfSafe,
  migrateLegacyLocalStorage,
  migrateLegacyItemsToGraph,
  buildRoadmapTree,
  computeTreeStats,
  computeGraphStats,
  saveDraftCache,
  loadDraftCache,
  clearDraftCache,
  isUsingLocalFallback,
  getLocalFallbackReason,
  tryReconnectCloudSync,
  flattenTemplateModules,
} from '../services/roadmapService.js';
import { DEVOPS_SAMPLE_ROADMAP } from '../data/devopsSampleRoadmap.js';
import RoadmapSidebar from './RoadmapSidebar.jsx';
import RoadmapMain from './RoadmapMain.jsx';
import MyRoadmapsView from './roadmap/MyRoadmapsView.jsx';
import RoadmapLibraryView from './roadmap/RoadmapLibraryView.jsx';
import AICreateRoadmapView from './roadmap/AICreateRoadmapView.jsx';
import CustomRoadmapView from './roadmap/CustomRoadmapView.jsx';
import {
  ConfirmDialog,
  AIEnhanceModal,
  ImportFromTemplateModal,
  ItemDetailDrawer,
} from './roadmap/RoadmapModals.jsx';

const MAX_UNDO = 15;
const WORKSPACE_STORAGE_PREFIX = 'navai_roadmap_workspace_';

function saveWorkspaceState(userId, state) {
  if (!userId || typeof window === 'undefined') return;
  try {
    localStorage.setItem(`${WORKSPACE_STORAGE_PREFIX}${userId}`, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

function loadWorkspaceState(userId) {
  if (!userId || typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(`${WORKSPACE_STORAGE_PREFIX}${userId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const Roadmap = () => {
  const { user } = useAuth();
  const { isCollapsed } = useSidebar();
  const userId = user?.id && !user?.isDemo ? user.id : null;

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [viewMode, setViewMode] = useState('library'); // 'library' | 'my-roadmaps' | 'create-ai' | 'custom-roadmap' | 'editor'
  const [returnView, setReturnView] = useState('library');

  // Library templates
  const [templates, setTemplates] = useState([]);
  const [isLoadingTemplates, setIsLoadingTemplates] = useState(true);
  const [creatingTemplateId, setCreatingTemplateId] = useState(null);

  // User roadmaps list
  const [roadmaps, setRoadmaps] = useState([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  const [listError, setListError] = useState('');

  // Active open roadmap
  const [activeRoadmap, setActiveRoadmap] = useState(null);
  const [items, setItems] = useState([]);
  const [isLoadingActive, setIsLoadingActive] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [saveStatus, setSaveStatus] = useState('saved'); // 'saved' | 'saving' | 'failed' | 'conflict'
  const [saveError, setSaveError] = useState('');
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [syncNotice, setSyncNotice] = useState('');
  const pendingRetryRef = useRef(null);
  const canvasSaveTimerRef = useRef(null);
  const latestCanvasRef = useRef(null);
  const [undoStack, setUndoStack] = useState([]);
  const [toast, setToast] = useState('');

  // Modals & Drawers
  const [selectedItem, setSelectedItem] = useState(null);
  const [isCreatingBlank, setIsCreatingBlank] = useState(false);
  const [isAIEnhanceOpen, setIsAIEnhanceOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [confirmState, setConfirmState] = useState(null); // { title, message, onConfirm }

  const isExplorerPreview = Boolean(activeRoadmap?.isSamplePreview);
  const effectiveEditMode = !isExplorerPreview && editMode;

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  }, []);

  const tree = useMemo(() => buildRoadmapTree(items), [items]);
  const graphNodes = useMemo(() => migrateLegacyItemsToGraph(items), [items]);
  const stats = useMemo(() => {
    const gs = computeGraphStats(graphNodes);
    const ts = computeTreeStats(items, true);
    return {
      ...ts,
      totalTopics: gs.totalTopics || ts.totalTopics,
      doneTopics: gs.doneTopics,
      totalSubtopics: gs.totalSubtopics || ts.totalSubtopics,
      doneSubtopics: gs.doneSubtopics,
      totalHours: gs.totalHours || ts.totalHours,
      masteryPercent: gs.trackableTotal > 0 ? gs.masteryPercent : ts.masteryPercent,
    };
  }, [items, graphNodes]);

  const SAMPLE_STORAGE_KEY = 'navai_devops_sample_items_v2';

  const openDevOpsSample = useCallback(() => {
    setActiveRoadmap({
      id: DEVOPS_SAMPLE_ROADMAP.id,
      title: DEVOPS_SAMPLE_ROADMAP.title,
      description: DEVOPS_SAMPLE_ROADMAP.description,
      level: DEVOPS_SAMPLE_ROADMAP.level,
      related: DEVOPS_SAMPLE_ROADMAP.related,
      faq: DEVOPS_SAMPLE_ROADMAP.faq,
      isSamplePreview: true,
    });
    let restored = null;
    try {
      const raw = localStorage.getItem(SAMPLE_STORAGE_KEY);
      if (raw) restored = JSON.parse(raw);
    } catch {
      restored = null;
    }
    if (Array.isArray(restored) && restored.length > 0) {
      setItems(restored);
    } else {
      // Convert graph nodes to flat item rows so existing state/drawer/status handlers work seamlessly
      setItems(
        DEVOPS_SAMPLE_ROADMAP.nodes.map((n) => ({
          id: n.id,
          item_type: n.type,
          parent_id: n.parentId,
          title: n.title,
          description: n.description,
          difficulty: n.level,
          estimated_hours: n.estimatedHours,
          resources: n.resources,
          notes: n.notes || '',
          status: n.status || 'not_started',
          order_index: n.order,
          branch_side: n.side,
          badge: n.badge,
        }))
      );
    }
    setUndoStack([]);
    setEditMode(false);
    setReturnView('library');
    setViewMode('editor');
  }, []);

  useEffect(() => {
    if (activeRoadmap?.isSamplePreview && items.length > 0) {
      try {
        localStorage.setItem(SAMPLE_STORAGE_KEY, JSON.stringify(items));
      } catch {
        // ignore quota errors
      }
    }
  }, [activeRoadmap, items]);

  const openTemplatePreview = useCallback(
    (template) => {
      if (!template) return;
      const previewId = `preview-${template.id}`;
      const rows = flattenTemplateModules(template.modules || [], {
        roadmapId: previewId,
        userId: userId || 'guest',
        sourceTemplateId: template.id || null,
        startOrder: 0,
      });
      setActiveRoadmap({
        id: previewId,
        title: template.title,
        description: template.description || '',
        level: template.difficulty || null,
        priority: template.priority || null,
        career_roles: Array.isArray(template.careerRoles) ? template.careerRoles : [],
        is_main_roadmap: Boolean(template.isMainRoadmap),
        related: Array.isArray(template.related) ? template.related : [],
        faq: Array.isArray(template.faq) ? template.faq : [],
        source_template_id: template.id,
        isSamplePreview: true,
        previewTemplate: template,
      });
      setItems(rows);
      setUndoStack([]);
      setEditMode(false);
      setReturnView('library');
      setViewMode('editor');
    },
    [userId]
  );

  // Load templates (works for guests & authenticated users)
  useEffect(() => {
    let alive = true;
    setIsLoadingTemplates(true);
    fetchTemplates()
      .then((list) => {
        if (alive) setTemplates(list);
      })
      .finally(() => {
        if (alive) setIsLoadingTemplates(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const loadRoadmapsList = useCallback(async () => {
    if (!userId) {
      setRoadmaps([]);
      setListError('');
      return;
    }
    setIsLoadingList(true);
    setListError('');
    try {
      const list = await fetchUserRoadmaps(userId);
      setRoadmaps(list);
    } catch (err) {
      setListError(err?.message || 'Could not load your roadmaps.');
    } finally {
      setIsLoadingList(false);
    }
  }, [userId]);

  const initializedUserRef = useRef(null);
  const workspaceReadyRef = useRef(false);

  // First-login idempotent migration + load user roadmaps (preserving active workspace)
  useEffect(() => {
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const wantsDevOpsSample = params?.get('sample') === 'devops';

    if (!userId) {
      initializedUserRef.current = null;
      workspaceReadyRef.current = false;
      setRoadmaps([]);
      if (wantsDevOpsSample) {
        openDevOpsSample();
      } else {
        setActiveRoadmap(null);
        setItems([]);
        setViewMode('library');
      }
      return;
    }

    // Do not reset active view/editor if the same user session refreshes (e.g. tab switch / token refresh)
    if (initializedUserRef.current === userId) {
      return;
    }
    initializedUserRef.current = userId;
    workspaceReadyRef.current = false;

    let alive = true;
    (async () => {
      try {
        const res = await migrateLegacyLocalStorage(userId);
        if (alive && res?.migrated) {
          showToast('Your previous roadmap progress was imported to your account.');
        }
      } catch {
        // migration skipped safely
      }
      if (!alive) return;

      await loadRoadmapsList();
      if (!alive) return;

      if (wantsDevOpsSample) {
        openDevOpsSample();
        workspaceReadyRef.current = true;
        return;
      }

      const savedWorkspace = loadWorkspaceState(userId);
      if (savedWorkspace?.viewMode === 'editor' && savedWorkspace?.activeRoadmapId) {
        setIsLoadingActive(true);
        setReturnView(savedWorkspace.returnView || 'my-roadmaps');
        setViewMode('editor');
        setEditMode(Boolean(savedWorkspace.editMode));
        try {
          const data = await fetchRoadmapWithItems(userId, savedWorkspace.activeRoadmapId);
          if (!alive) return;
          const draft = loadDraftCache(userId, savedWorkspace.activeRoadmapId);
          const draftItems = draft?.payload?.items;
          const draftEdges = draft?.payload?.edges;
          if (Array.isArray(draftItems) && Array.isArray(draftEdges)) {
            setActiveRoadmap({ ...data.roadmap, canvas_edges: draftEdges });
            setItems(draftItems);
            // Persist any uncommitted local draft back to My Roadmaps
            saveCanvasRoadmapState(
              userId,
              data.roadmap.id,
              draftItems,
              draftEdges,
              data.roadmap.version ?? null
            )
              .then((res) => {
                if (res?.version) {
                  setActiveRoadmap((prev) =>
                    prev && prev.id === data.roadmap.id ? { ...prev, version: res.version } : prev
                  );
                }
                clearDraftCache(userId, data.roadmap.id);
                loadRoadmapsList();
              })
              .catch(() => {});
          } else {
            setActiveRoadmap(data.roadmap);
            setItems(data.items);
          }
          if (data.roadmap?.builder_mode === 'canvas' && (!data.items || data.items.length === 0) && !draftItems) {
            setEditMode(true);
          }
        } catch {
          if (alive) setViewMode('my-roadmaps');
        } finally {
          if (alive) {
            setIsLoadingActive(false);
            workspaceReadyRef.current = true;
          }
        }
        return;
      }

      if (
        savedWorkspace?.viewMode &&
        ['my-roadmaps', 'create-ai', 'custom-roadmap', 'library'].includes(savedWorkspace.viewMode)
      ) {
        setViewMode(savedWorkspace.viewMode);
      } else {
        setViewMode('library');
      }
      workspaceReadyRef.current = true;
    })();
    return () => {
      alive = false;
    };
  }, [userId, loadRoadmapsList, showToast, openDevOpsSample]);

  // Persist active roadmap workspace so tab switches, inactivity, or reloads never lose your place
  useEffect(() => {
    if (!userId || !workspaceReadyRef.current) return;
    if (activeRoadmap?.isSamplePreview) return;
    saveWorkspaceState(userId, {
      viewMode,
      activeRoadmapId: viewMode === 'editor' ? activeRoadmap?.id || null : null,
      editMode: viewMode === 'editor' ? editMode : false,
      returnView,
    });
  }, [userId, viewMode, activeRoadmap?.id, activeRoadmap?.isSamplePreview, editMode, returnView]);

  const openRoadmap = useCallback(
    async (roadmapId) => {
      if (!userId || !roadmapId) return;
      setIsLoadingActive(true);
      setSaveStatus('saved');
      setSaveError('');
      setUndoStack([]);
      setEditMode(false);
      setReturnView('my-roadmaps');
      setViewMode('editor');
      try {
        const data = await fetchRoadmapWithItems(userId, roadmapId);
        const draft = loadDraftCache(userId, roadmapId);
        const draftItems = draft?.payload?.items;
        const draftEdges = draft?.payload?.edges;
        if (Array.isArray(draftItems) && Array.isArray(draftEdges)) {
          setActiveRoadmap({ ...data.roadmap, canvas_edges: draftEdges });
          setItems(draftItems);
          saveCanvasRoadmapState(
            userId,
            data.roadmap.id,
            draftItems,
            draftEdges,
            data.roadmap.version ?? null
          )
            .then(() => clearDraftCache(userId, data.roadmap.id))
            .catch(() => {});
        } else {
          setActiveRoadmap(data.roadmap);
          setItems(data.items);
        }
        if (data.roadmap?.builder_mode === 'canvas' && (!data.items || data.items.length === 0) && !draftItems) {
          setEditMode(true);
        }
        if (typeof window !== 'undefined') window.scrollTo(0, 0);
      } catch (err) {
        setSaveStatus('failed');
        setSaveError(err?.message || 'Failed to open roadmap.');
      } finally {
        setIsLoadingActive(false);
      }
    },
    [userId]
  );

  // Sync wrapper with optimistic concurrency check + retry support
  const runSyncedMutation = useCallback(
    async (operationFn, { trackUndo = false, reloadAfter = false } = {}) => {
      if (!userId || !activeRoadmap || activeRoadmap.isSamplePreview) return;
      const snapshot = items;
      if (trackUndo) {
        setUndoStack((prev) => [...prev.slice(-(MAX_UNDO - 1)), snapshot]);
      }

      setSaveStatus('saving');
      setSaveError('');
      saveDraftCache(userId, activeRoadmap.id, items);

      try {
        const bump = await bumpVersionIfSafe(activeRoadmap.id, activeRoadmap.version ?? null);
        if (bump && bump.conflict) {
          setSaveStatus('conflict');
          setSaveError('Updated in another tab or device.');
          pendingRetryRef.current = null;
          return;
        }

        await operationFn();

        if (reloadAfter) {
          const fresh = await fetchRoadmapWithItems(userId, activeRoadmap.id, { touchLastOpened: false });
          setActiveRoadmap(fresh.roadmap);
          setItems(fresh.items);
        } else if (bump?.version) {
          setActiveRoadmap((prev) => (prev ? { ...prev, version: bump.version } : prev));
        }

        clearDraftCache(userId, activeRoadmap.id);
        setSaveStatus('saved');
        pendingRetryRef.current = null;
        loadRoadmapsList();
      } catch (err) {
        setSaveStatus('failed');
        setSaveError(err?.message || 'Failed to save changes. Your edit is cached locally.');
        pendingRetryRef.current = () => runSyncedMutation(operationFn, { trackUndo: false, reloadAfter });
      }
    },
    [userId, activeRoadmap, items, loadRoadmapsList]
  );

  const handleRetrySave = () => {
    if (pendingRetryRef.current) {
      pendingRetryRef.current();
    }
  };

  const handleReconnectCloudSync = useCallback(async () => {
    if (!userId || isReconnecting) return;
    setIsReconnecting(true);
    setSyncNotice('');
    try {
      const res = await tryReconnectCloudSync(userId);
      if (res.synced) {
        await loadRoadmapsList();
        if (activeRoadmap?.id) {
          await openRoadmap(activeRoadmap.id);
        }
      } else if (res.reason === 'permission') {
        setSyncNotice('Firestore rules denied access. Changes remain saved on this device.');
      } else {
        setSyncNotice('Still unable to reach cloud sync. Changes remain saved on this device.');
      }
    } finally {
      setIsReconnecting(false);
    }
  }, [userId, isReconnecting, activeRoadmap?.id, loadRoadmapsList, openRoadmap]);

  useEffect(() => {
    if (!userId || typeof window === 'undefined') return undefined;
    const onOnline = () => {
      if (isUsingLocalFallback()) {
        handleReconnectCloudSync();
      }
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [userId, handleReconnectCloudSync]);

  const handleReloadLatest = async () => {
    if (!activeRoadmap) return;
    await openRoadmap(activeRoadmap.id);
    showToast('Reloaded latest version.');
  };

  const savedTemplateIds = useMemo(
    () => new Set(roadmaps.map((r) => r.source_template_id).filter(Boolean)),
    [roadmaps]
  );

  // --- Template & Roadmap Creation ---
  const handleUseTemplate = async (template, { stayInLibrary = false } = {}) => {
    if (!userId) {
      showToast('Please sign in to save your own roadmap copy.');
      return;
    }
    if (savedTemplateIds.has(template.id)) {
      showToast(`"${template.title}" is already in My Roadmaps.`);
      return;
    }
    setCreatingTemplateId(template.id);
    try {
      const created = await createRoadmapFromTemplate(userId, template);
      setRoadmaps((prev) => [created.roadmap, ...prev]);
      if (!stayInLibrary) {
        setActiveRoadmap(created.roadmap);
        setItems(created.items);
        setUndoStack([]);
        setEditMode(false);
        setViewMode('editor');
      }
      loadRoadmapsList();
      showToast(`Added "${template.title}" to My Roadmaps.`);
    } catch (err) {
      setListError(err?.message || 'Could not copy template.');
      if (!stayInLibrary) setViewMode('my-roadmaps');
    } finally {
      setCreatingTemplateId(null);
    }
  };

  const flushCanvasSave = useCallback(
    async (snapshotOverride = null) => {
      if (canvasSaveTimerRef.current) {
        clearTimeout(canvasSaveTimerRef.current);
        canvasSaveTimerRef.current = null;
      }
      const target = snapshotOverride || latestCanvasRef.current;
      if (!target || !userId || !target.roadmapId) return;
      latestCanvasRef.current = null;

      setSaveStatus('saving');
      setSaveError('');
      try {
        const res = await saveCanvasRoadmapState(
          userId,
          target.roadmapId,
          target.items,
          target.edges,
          target.version ?? null
        );
        if (res?.conflict) {
          setSaveStatus('conflict');
          setSaveError('Updated in another tab or device.');
          pendingRetryRef.current = null;
          return;
        }
        if (res?.version) {
          setActiveRoadmap((prev) =>
            prev && prev.id === target.roadmapId
              ? { ...prev, version: res.version, canvas_edges: target.edges }
              : prev
          );
        }
        clearDraftCache(userId, target.roadmapId);
        setSaveStatus('saved');
        pendingRetryRef.current = null;
        loadRoadmapsList();
      } catch (err) {
        setSaveStatus('failed');
        setSaveError(err?.message || 'Failed to save canvas changes.');
        pendingRetryRef.current = () => flushCanvasSave(target);
      }
    },
    [userId, loadRoadmapsList]
  );

  const flushCanvasSaveRef = useRef(flushCanvasSave);
  useEffect(() => {
    flushCanvasSaveRef.current = flushCanvasSave;
  }, [flushCanvasSave]);

  // Flush pending canvas edits when switching apps/tabs, closing browser, or navigating away
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const flushIfPending = () => {
      if (latestCanvasRef.current) {
        flushCanvasSaveRef.current?.();
      }
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flushIfPending();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', flushIfPending);
    window.addEventListener('beforeunload', flushIfPending);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', flushIfPending);
      window.removeEventListener('beforeunload', flushIfPending);
      flushIfPending();
    };
  }, []);

  const handleCommitCanvasState = useCallback(
    (nextItems, nextEdges) => {
      if (!userId || !activeRoadmap || activeRoadmap.isSamplePreview) return;
      setItems(nextItems);
      setActiveRoadmap((prev) => (prev ? { ...prev, canvas_edges: nextEdges } : prev));
      setSaveStatus('saving');
      setSaveError('');
      saveDraftCache(userId, activeRoadmap.id, { items: nextItems, edges: nextEdges });

      latestCanvasRef.current = {
        roadmapId: activeRoadmap.id,
        items: nextItems,
        edges: nextEdges,
        version: activeRoadmap.version ?? null,
      };

      if (canvasSaveTimerRef.current) {
        clearTimeout(canvasSaveTimerRef.current);
      }
      canvasSaveTimerRef.current = setTimeout(() => {
        flushCanvasSave();
      }, 900);
    },
    [userId, activeRoadmap, flushCanvasSave]
  );

  const handleCreateBlank = async (payload) => {
    if (!userId) {
      showToast('Please sign in to create a custom roadmap.');
      return;
    }
    setIsCreatingBlank(true);
    try {
      const created = await createBlankRoadmap(userId, { ...payload, builderMode: 'canvas' });
      setActiveRoadmap(created.roadmap);
      setItems([]);
      setUndoStack([]);
      setEditMode(true);
      setReturnView('my-roadmaps');
      setViewMode('editor');
      saveWorkspaceState(userId, {
        viewMode: 'editor',
        activeRoadmapId: created.roadmap.id,
        editMode: true,
        returnView: 'my-roadmaps',
      });
      if (typeof window !== 'undefined') window.scrollTo(0, 0);
      loadRoadmapsList();
      showToast('Custom roadmap canvas created.');
    } catch (err) {
      setListError(err?.message || 'Could not create roadmap.');
    } finally {
      setIsCreatingBlank(false);
    }
  };

  const handleSaveAIBlueprint = async (blueprint) => {
    if (!userId) {
      throw new Error('Please sign in to save AI-generated roadmaps.');
    }
    const created = blueprint?.isGraph
      ? await createRoadmapFromGraph(userId, blueprint)
      : await createRoadmapFromBlueprint(userId, blueprint);
    setActiveRoadmap(created.roadmap);
    setItems(created.items);
    setUndoStack([]);
    setEditMode(false);
    setReturnView('my-roadmaps');
    setViewMode('editor');
    loadRoadmapsList();
    showToast('AI roadmap saved to your account.');
  };

  const handleRenameRoadmap = async (roadmapId, newTitle) => {
    if (!userId) return;
    try {
      const res = await updateRoadmapMeta(userId, roadmapId, { title: newTitle });
      if (res.roadmap && activeRoadmap?.id === roadmapId) {
        setActiveRoadmap(res.roadmap);
      }
      await loadRoadmapsList();
      showToast('Roadmap renamed.');
    } catch (err) {
      setListError(err?.message || 'Rename failed.');
    }
  };

  const handleDuplicateRoadmap = async (rm) => {
    if (!userId) return;
    try {
      await duplicateRoadmap(userId, rm.id);
      await loadRoadmapsList();
      showToast(`Duplicated "${rm.title}".`);
    } catch (err) {
      setListError(err?.message || 'Duplicate failed.');
    }
  };

  const handleToggleArchive = async (rm) => {
    if (!userId) return;
    const nextArchived = !rm.is_archived;
    try {
      await archiveRoadmap(userId, rm.id, nextArchived);
      setRoadmaps((prev) =>
        prev.map((r) => (r.id === rm.id ? { ...r, is_archived: nextArchived } : r))
      );
      await loadRoadmapsList();
      showToast(rm.is_archived ? 'Roadmap restored.' : 'Roadmap archived.');
    } catch (err) {
      setListError(err?.message || 'Archive failed.');
    }
  };

  const handleRequestDeleteRoadmap = (rm) => {
    setConfirmState({
      title: 'Delete Roadmap?',
      message: `Permanently delete "${rm.title}" and all its modules, notes, and progress? This cannot be undone.`,
      onConfirm: async () => {
        setConfirmState(null);
        try {
          await deleteRoadmap(userId, rm.id);
          setRoadmaps((prev) => prev.filter((r) => r.id !== rm.id));
          if (activeRoadmap?.id === rm.id) {
            setActiveRoadmap(null);
            setItems([]);
            setViewMode('my-roadmaps');
          }
          await loadRoadmapsList();
          showToast('Roadmap deleted permanently.');
        } catch (err) {
          setListError(err?.message || 'Delete failed.');
        }
      },
    });
  };

  // --- Item CRUD inside active roadmap ---
  const handleSetItemStatus = async (itemId, nextStatus) => {
    if (isExplorerPreview) return;
    setItems((prev) => prev.map((it) => (it.id === itemId ? { ...it, status: nextStatus } : it)));
    await runSyncedMutation(() => updateItemFields(userId, itemId, { status: nextStatus }));
  };

  const handleSaveItemDetails = async (itemId, patch) => {
    if (isExplorerPreview || !effectiveEditMode) return;
    setItems((prev) => prev.map((it) => (it.id === itemId ? { ...it, ...patch } : it)));
    setSelectedItem(null);
    await runSyncedMutation(() => updateItemFields(userId, itemId, patch), { trackUndo: true });
    showToast('Changes saved.');
  };

  const handleAddModule = async (title) => {
    if (!activeRoadmap) return;
    const nextOrder = tree.length;
    await runSyncedMutation(
      () =>
        upsertItem(userId, activeRoadmap.id, {
          item_type: 'module',
          parent_id: null,
          title,
          description: '',
          difficulty: 'beginner',
          estimated_hours: 0,
          order_index: nextOrder,
        }),
      { trackUndo: true, reloadAfter: true }
    );
  };

  const handleAddTopic = async (moduleId, title) => {
    if (!activeRoadmap) return;
    const siblingCount = items.filter((i) => i.parent_id === moduleId && i.item_type === 'topic').length;
    await runSyncedMutation(
      () =>
        upsertItem(userId, activeRoadmap.id, {
          item_type: 'topic',
          parent_id: moduleId,
          title,
          description: '',
          difficulty: 'beginner',
          estimated_hours: 4,
          order_index: siblingCount,
        }),
      { trackUndo: true, reloadAfter: true }
    );
  };

  const handleAddSubtopic = async (topicId, branchSide, branchLabel) => {
    if (!activeRoadmap) return;
    const siblingCount = items.filter((i) => i.parent_id === topicId && i.item_type === 'subtopic').length;
    await runSyncedMutation(
      () =>
        upsertItem(userId, activeRoadmap.id, {
          item_type: 'subtopic',
          parent_id: topicId,
          title: 'New Subtopic',
          description: '',
          difficulty: 'beginner',
          estimated_hours: 1.5,
          order_index: siblingCount,
          branch_side: branchSide,
          branch_label: branchLabel,
        }),
      { trackUndo: true, reloadAfter: true }
    );
  };

  const handleRenameBranch = async (branchItems = [], nextLabel) => {
    const cleaned = String(nextLabel || '').trim();
    if (!cleaned || !branchItems.length) return;
    const ids = new Set(branchItems.map((it) => it.id));
    setItems((prev) => prev.map((it) => (ids.has(it.id) ? { ...it, branch_label: cleaned } : it)));
    await runSyncedMutation(
      async () => {
        await Promise.all(
          branchItems.map((it) => updateItemFields(userId, it.id, { branch_label: cleaned }))
        );
      },
      { trackUndo: true }
    );
    showToast(`Renamed box to "${cleaned}".`);
  };

  const handleMoveItems = async (siblings = [], index, delta) => {
    const targetIdx = index + delta;
    if (targetIdx < 0 || targetIdx >= siblings.length) return;
    const reordered = [...siblings];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    const updates = reordered.map((it, idx) => ({ id: it.id, order_index: idx }));

    setItems((prev) => {
      const map = new Map(updates.map((u) => [u.id, u.order_index]));
      return prev.map((it) => (map.has(it.id) ? { ...it, order_index: map.get(it.id) } : it));
    });

    await runSyncedMutation(() => reorderItems(userId, updates), { trackUndo: true });
  };

  // --- Graph Edit Mode handlers (works for both saved roadmaps and sample preview) ---
  const pushUndoSnapshot = useCallback((snapshot) => {
    setUndoStack((prev) => [...prev.slice(-(MAX_UNDO - 1)), snapshot]);
  }, []);

  const handleAddGraphTopic = async (afterTopicId = null) => {
    if (!activeRoadmap) return;
    const afterTopic = afterTopicId ? items.find((i) => i.id === afterTopicId) : null;
    const targetParentId =
      afterTopic?.parent_id ??
      items.find((i) => i.item_type === 'module')?.id ??
      null;
    const siblingTopics = items.filter(
      (i) => i.item_type === 'topic' && (i.parent_id || null) === targetParentId
    );
    const nextOrder = afterTopic
      ? (afterTopic.order_index ?? siblingTopics.length - 1) + 1
      : siblingTopics.length;
    const newId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `topic-${Date.now()}`;
    const newItem = {
      id: newId,
      item_type: 'topic',
      parent_id: targetParentId,
      title: 'New Topic',
      description: '',
      difficulty: 'beginner',
      estimated_hours: 4,
      resources: [],
      notes: '',
      status: 'not_started',
      order_index: nextOrder,
      branch_side: 'center',
      badge: 'recommended',
    };
    if (activeRoadmap.isSamplePreview) {
      pushUndoSnapshot(items);
      setItems((prev) => [...prev, newItem]);
      setSelectedItem(newItem);
      return;
    }
    setItems((prev) => [...prev, newItem]);
    await runSyncedMutation(() => upsertItem(userId, activeRoadmap.id, newItem), {
      trackUndo: true,
      reloadAfter: true,
    });
  };

  const handleAddGraphSubtopic = async (topicId, side = 'left') => {
    if (!activeRoadmap || !topicId) return;
    const subs = items.filter((i) => i.parent_id === topicId && i.item_type === 'subtopic');
    const sameSideSib = subs.find((s) => (s.branch_side || 'left') === side && s.branch_label);
    const branchLabel =
      sameSideSib?.branch_label || (side === 'right' ? 'PRACTICE' : 'CORE CONCEPTS');
    const newId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `sub-${Date.now()}`;
    const newItem = {
      id: newId,
      item_type: 'subtopic',
      parent_id: topicId,
      title: 'New Subtopic',
      description: '',
      difficulty: 'beginner',
      estimated_hours: 2,
      resources: [],
      notes: '',
      status: 'not_started',
      order_index: subs.length,
      branch_side: side,
      branch_label: branchLabel,
      badge: 'recommended',
    };
    if (activeRoadmap.isSamplePreview) {
      pushUndoSnapshot(items);
      setItems((prev) => [...prev, newItem]);
      setSelectedItem(newItem);
      return;
    }
    setItems((prev) => [...prev, newItem]);
    await runSyncedMutation(() => upsertItem(userId, activeRoadmap.id, newItem), {
      trackUndo: true,
      reloadAfter: true,
    });
  };

  const handleMoveGraphNode = async (graphNode, delta) => {
    if (!graphNode) return;
    const targetType = graphNode.type || graphNode.item_type;
    const targetParent = graphNode.parentId ?? graphNode.parent_id ?? null;
    const siblings = items
      .filter((i) => i.item_type === targetType && (i.parent_id || null) === targetParent)
      .sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0));
    const idx = siblings.findIndex((s) => s.id === graphNode.id);
    if (idx === -1) return;
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= siblings.length) return;

    const reordered = [...siblings];
    const [moved] = reordered.splice(idx, 1);
    reordered.splice(nextIdx, 0, moved);
    const updates = reordered.map((it, i) => ({ id: it.id, order_index: i }));
    const map = new Map(updates.map((u) => [u.id, u.order_index]));

    if (activeRoadmap?.isSamplePreview) {
      pushUndoSnapshot(items);
    }
    setItems((prev) => prev.map((it) => (map.has(it.id) ? { ...it, order_index: map.get(it.id) } : it)));
    if (!activeRoadmap?.isSamplePreview) {
      await runSyncedMutation(() => reorderItems(userId, updates), { trackUndo: true });
    }
  };

  const handleSwitchGraphSide = async (graphNode) => {
    if (!graphNode) return;
    const currentSide = (graphNode.side || graphNode.branch_side) === 'right' ? 'right' : 'left';
    const nextSide = currentSide === 'left' ? 'right' : 'left';
    if (activeRoadmap?.isSamplePreview) {
      pushUndoSnapshot(items);
    }
    setItems((prev) => prev.map((it) => (it.id === graphNode.id ? { ...it, branch_side: nextSide } : it)));
    if (!activeRoadmap?.isSamplePreview) {
      await runSyncedMutation(() => updateItemFields(userId, graphNode.id, { branch_side: nextSide }), { trackUndo: true });
    }
  };

  const handleRequestDeleteItem = (item) => {
    const itemType = item.item_type || item.type || 'node';
    setConfirmState({
      title: `Delete ${itemType}?`,
      message: `Delete "${item.title}"${itemType !== 'subtopic' ? ' and all items inside it' : ''}? You can undo right after.`,
      onConfirm: async () => {
        setConfirmState(null);
        setSelectedItem(null);
        if (activeRoadmap?.isSamplePreview) {
          pushUndoSnapshot(items);
          const toRemove = new Set([item.id]);
          let changed = true;
          while (changed) {
            changed = false;
            for (const it of items) {
              if (it.parent_id && toRemove.has(it.parent_id) && !toRemove.has(it.id)) {
                toRemove.add(it.id);
                changed = true;
              }
            }
          }
          setItems((prev) => prev.filter((it) => !toRemove.has(it.id)));
          showToast(`${itemType} deleted.`);
          return;
        }
        await runSyncedMutation(() => deleteItem(userId, item.id), { trackUndo: true, reloadAfter: true });
        showToast(`${itemType} deleted.`);
      },
    });
  };

  const handleUndo = async () => {
    if (!undoStack.length || !activeRoadmap) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    if (activeRoadmap.isSamplePreview) {
      setItems(previous);
      showToast('Undid last change.');
      return;
    }
    await runSyncedMutation(
      () => restoreItemsSnapshot(userId, activeRoadmap.id, previous),
      { trackUndo: false, reloadAfter: true }
    );
    showToast('Undid last change.');
  };

  const handleImportModule = async (sourceTemplateId, moduleObj) => {
    if (!activeRoadmap) return;
    await runSyncedMutation(
      () => importModuleFromTemplate(userId, activeRoadmap.id, sourceTemplateId, moduleObj, tree.length),
      { trackUndo: true, reloadAfter: true }
    );
    showToast(`Imported module "${moduleObj.title}".`);
  };

  const handleImportTopic = async (sourceTemplateId, targetModuleId, topicObj) => {
    if (!activeRoadmap) return;
    const count = items.filter((i) => i.parent_id === targetModuleId && i.item_type === 'topic').length;
    await runSyncedMutation(
      () => importTopicFromTemplate(userId, activeRoadmap.id, targetModuleId, sourceTemplateId, topicObj, count),
      { trackUndo: true, reloadAfter: true }
    );
    showToast(`Imported topic "${topicObj.title}".`);
  };

  const handleAcceptAISuggestion = async (sug) => {
    if (!activeRoadmap || !sug?.payload) return;
    if (sug.kind === 'add_module') {
      await handleImportModule('ai-enhance', {
        title: sug.payload.title,
        description: sug.payload.description || '',
        difficulty: sug.payload.difficulty || 'intermediate',
        estimatedHours: sug.payload.estimatedHours || 6,
        resources: sug.payload.resources || [],
        topics: [
          {
            title: sug.payload.title,
            description: sug.payload.description || '',
            difficulty: sug.payload.difficulty || 'intermediate',
            estimatedHours: sug.payload.estimatedHours || 6,
            resources: sug.payload.resources || [],
            subtopics: sug.payload.subtopics || [],
          },
        ],
      });
    } else {
      const targetModId =
        (sug.targetModuleId && tree.some((m) => m.id === sug.targetModuleId) && sug.targetModuleId) ||
        tree[0]?.id;
      if (!targetModId) {
        await handleImportModule('ai-enhance', {
          title: sug.targetModuleTitle || 'Suggested Additions',
          description: sug.reason || '',
          difficulty: sug.payload.difficulty || 'intermediate',
          estimatedHours: sug.payload.estimatedHours || 6,
          topics: [sug.payload],
        });
      } else {
        await handleImportTopic('ai-enhance', targetModId, sug.payload);
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8F3] dark:bg-[#09090B] text-[#17221B] dark:text-[#F0EEEC] flex w-full min-w-0 overflow-x-hidden font-['Inter',sans-serif] selection:bg-[#D8E8DC] selection:text-[#17221B]">
      {/* Mobile Menu Toggle */}
      <button
        onClick={() => setSidebarOpen((o) => !o)}
        className="fixed top-1.5 left-3 z-40 md:hidden bg-[#FFFFFF] dark:bg-[#09090B] text-[#2F6B4F] dark:text-[#F0584D] p-2 rounded-xl shadow-xs border border-[#DDE3DD] dark:border-white/10 touch-target flex items-center justify-center"
        aria-label="Open roadmap menu"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <RoadmapSidebar
        isOpen={sidebarOpen}
        toggleSidebar={() => setSidebarOpen((o) => !o)}
        viewMode={viewMode}
        onChangeView={(mode) => {
          flushCanvasSave();
          setViewMode(mode);
        }}
        activeRoadmap={activeRoadmap}
        stats={activeRoadmap ? stats : null}
        saveStatus={saveStatus}
        onRetrySave={handleRetrySave}
        onOpenAICreate={() => {
          flushCanvasSave();
          setViewMode('create-ai');
        }}
        onOpenCreateBlank={() => {
          flushCanvasSave();
          setViewMode('custom-roadmap');
        }}
      />

      <main
        className={`flex-1 min-w-0 bg-[#F7F8F3] dark:bg-[#09090B] min-h-screen pt-4 md:pt-24 pb-16 transition-all duration-300 ease-in-out ${
          isCollapsed ? 'md:ml-16' : 'md:ml-64'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {userId && isUsingLocalFallback() && (
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-500/30 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <strong>Saved on this device:</strong>{' '}
                {getLocalFallbackReason() === 'permission'
                  ? 'Cloud sync is blocked by Firestore permissions, so your changes are stored locally in this browser.'
                  : 'Cloud sync is temporarily unavailable. Your changes are saved locally in this browser.'}
                {syncNotice ? <span className="block mt-1 font-medium">{syncNotice}</span> : null}
              </div>
              <button
                type="button"
                onClick={handleReconnectCloudSync}
                disabled={isReconnecting}
                className="self-start sm:self-center shrink-0 px-3 py-1.5 rounded-lg bg-amber-800/10 hover:bg-amber-800/20 dark:bg-amber-200/15 dark:hover:bg-amber-200/25 font-semibold transition-colors cursor-pointer disabled:opacity-50"
              >
                {isReconnecting ? 'Syncing...' : 'Retry sync'}
              </button>
            </div>
          )}

          {!userId && (
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-500/30 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
              You are browsing in guest mode. Sign in to create, edit, and permanently save personal roadmaps to your account.
            </div>
          )}

          {viewMode === 'my-roadmaps' && (
            <MyRoadmapsView
              roadmaps={roadmaps}
              isLoading={isLoadingList}
              error={listError}
              onRetry={loadRoadmapsList}
              onOpenRoadmap={openRoadmap}
              onCreateBlank={() => setViewMode('custom-roadmap')}
              onOpenAICreate={() => setViewMode('create-ai')}
              onExploreLibrary={() => setViewMode('library')}
              onRenameRoadmap={handleRenameRoadmap}
              onDuplicateRoadmap={handleDuplicateRoadmap}
              onToggleArchive={handleToggleArchive}
              onRequestDelete={handleRequestDeleteRoadmap}
            />
          )}

          {viewMode === 'create-ai' && (
            <AICreateRoadmapView
              onSaveBlueprint={handleSaveAIBlueprint}
              onExploreLibrary={() => setViewMode('library')}
            />
          )}

          {viewMode === 'custom-roadmap' && (
            <CustomRoadmapView
              onCreate={handleCreateBlank}
              isBusy={isCreatingBlank}
              onExploreLibrary={() => setViewMode('library')}
              onViewMyRoadmaps={() => setViewMode('my-roadmaps')}
            />
          )}

          {viewMode === 'library' && (
            <RoadmapLibraryView
              templates={templates}
              isLoading={isLoadingTemplates}
              onUseTemplate={(tpl) => handleUseTemplate(tpl, { stayInLibrary: true })}
              onPreviewTemplate={openTemplatePreview}
              savedTemplateIds={savedTemplateIds}
              isCreatingId={creatingTemplateId}
              onPreviewDevOps={openDevOpsSample}
            />
          )}

          {viewMode === 'editor' && (
            <RoadmapMain
              roadmap={activeRoadmap}
              items={items}
              tree={tree}
              graphNodes={graphNodes}
              stats={stats}
              isLoading={isLoadingActive}
              isEditable={!isExplorerPreview}
              editMode={effectiveEditMode}
              onToggleEditMode={() => {
                if (isExplorerPreview) return;
                if (editMode && activeRoadmap?.builder_mode === 'canvas') {
                  flushCanvasSave();
                }
                setEditMode((v) => !v);
              }}
              canUndo={undoStack.length > 0}
              onUndo={handleUndo}
              saveStatus={saveStatus}
              saveError={saveError}
              onRetrySave={handleRetrySave}
              onReloadLatest={handleReloadLatest}
              onBackToDashboard={() => {
                flushCanvasSave();
                setViewMode(returnView);
              }}
              isInMyRoadmaps={Boolean(
                activeRoadmap &&
                  (roadmaps.some((r) => r.id === activeRoadmap.id) ||
                    (activeRoadmap.source_template_id && savedTemplateIds.has(activeRoadmap.source_template_id)))
              )}
              onAddToMyRoadmaps={async () => {
                if (!userId) {
                  showToast('Please sign in to save roadmaps to My Roadmaps.');
                  return;
                }
                if (activeRoadmap?.isSamplePreview) {
                  const targetTpl = activeRoadmap.previewTemplate || templates.find((t) => t.id === 'devops');
                  if (targetTpl) {
                    await handleUseTemplate(targetTpl);
                    return;
                  }
                }
                if (activeRoadmap && roadmaps.some((r) => r.id === activeRoadmap.id)) {
                  showToast('Already saved in My Roadmaps.');
                  return;
                }
                await loadRoadmapsList();
                showToast('Added to My Roadmaps.');
              }}
              onSelectItem={(item) => {
                // Support selecting either a graphNode or raw item
                const raw = items.find((i) => i.id === item.id) || item;
                setSelectedItem(raw);
              }}
              onSelectRelated={(item) => {
                const match = templates.find(
                  (t) =>
                    (item?.id && t.id === item.id) ||
                    (item?.slug && t.slug === item.slug) ||
                    (item?.title && t.title.toLowerCase() === String(item.title).toLowerCase())
                );
                if (match) {
                  openTemplatePreview(match);
                  if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
                } else {
                  setViewMode('library');
                }
              }}
              onSetItemStatus={handleSetItemStatus}
              onAddModule={handleAddModule}
              onAddTopic={handleAddTopic}
              onAddSubtopic={handleAddSubtopic}
              onRenameBranch={handleRenameBranch}
              onMoveItems={handleMoveItems}
              onRequestDeleteItem={handleRequestDeleteItem}
              onAddGraphTopic={handleAddGraphTopic}
              onAddGraphSubtopic={handleAddGraphSubtopic}
              onMoveGraphNode={handleMoveGraphNode}
              onSwitchGraphSide={handleSwitchGraphSide}
              onCommitCanvasState={handleCommitCanvasState}
            />
          )}
        </div>
      </main>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#17221B] dark:bg-[#F0EEEC] text-white dark:text-[#17221B] text-xs font-semibold shadow-xl">
          {toast}
        </div>
      )}

      {/* Drawers & Modals */}
      <ItemDetailDrawer
        item={selectedItem}
        readOnly={!effectiveEditMode}
        onClose={() => setSelectedItem(null)}
        onSave={handleSaveItemDetails}
        onQuickStatus={handleSetItemStatus}
        onRequestDelete={handleRequestDeleteItem}
      />

      <AIEnhanceModal
        open={isAIEnhanceOpen}
        onClose={() => setIsAIEnhanceOpen(false)}
        roadmap={activeRoadmap}
        tree={tree}
        onAcceptSuggestion={handleAcceptAISuggestion}
      />

      <ImportFromTemplateModal
        open={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        templates={templates}
        modules={tree}
        onImportModule={handleImportModule}
        onImportTopic={handleImportTopic}
      />

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title || ''}
        message={confirmState?.message || ''}
        onConfirm={confirmState?.onConfirm}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
};

export default Roadmap;
