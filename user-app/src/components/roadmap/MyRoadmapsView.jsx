import React, { useState } from 'react';
import {
  Plus,
  Sparkles,
  BookOpen,
  Archive,
  ArchiveRestore,
  Trash2,
  Clock,
  FolderOpen,
} from 'lucide-react';

function formatRelativeDate(iso) {
  if (!iso) return 'Just now';
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return 'Recently';
  const diffMin = Math.floor((Date.now() - ts) / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return new Date(iso).toLocaleDateString();
}

const MyRoadmapsView = ({
  roadmaps = [],
  isLoading = false,
  error = '',
  onRetry,
  onOpenRoadmap,
  onCreateBlank,
  onOpenAICreate,
  onExploreLibrary,
  onRenameRoadmap,
  onDuplicateRoadmap,
  onToggleArchive,
  onRequestDelete,
}) => {
  const [filter, setFilter] = useState('active'); // 'active' | 'archived'
  const [renamingId, setRenamingId] = useState(null);
  const [renameDraft, setRenameDraft] = useState('');

  const visible = roadmaps.filter((r) => (filter === 'archived' ? r.is_archived : !r.is_archived));
  const activeCount = roadmaps.filter((r) => !r.is_archived).length;
  const archivedCount = roadmaps.filter((r) => r.is_archived).length;

  const startRename = (r) => {
    setRenamingId(r.id);
    setRenameDraft(r.title);
  };

  const commitRename = (r) => {
    const trimmed = renameDraft.trim();
    if (trimmed && trimmed !== r.title) {
      onRenameRoadmap(r.id, trimmed);
    }
    setRenamingId(null);
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-44 rounded-2xl bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <section className="rounded-3xl bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-[0_4px_24px_rgba(23,34,27,0.03)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.45)]">
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-[#17221B] dark:text-[#F0EEEC] tracking-tight">
            My Roadmaps
          </h2>
          <p className="text-xs text-[#667168] dark:text-[#A8A6A3]">
            Personal learning paths saved permanently to your account.
          </p>
          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFilter('active')}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                filter === 'active'
                  ? 'bg-[#2F6B4F] dark:bg-[#DC443C] text-white border-transparent font-semibold'
                  : 'bg-[#F7F8F3] dark:bg-[#17171A] text-[#667168] dark:text-[#A8A6A3] border-[#DDE3DD] dark:border-white/10'
              }`}
            >
              Active ({activeCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('archived')}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                filter === 'archived'
                  ? 'bg-[#2F6B4F] dark:bg-[#DC443C] text-white border-transparent font-semibold'
                  : 'bg-[#F7F8F3] dark:bg-[#17171A] text-[#667168] dark:text-[#A8A6A3] border-[#DDE3DD] dark:border-white/10'
              }`}
            >
              Archived ({archivedCount})
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExploreLibrary}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] text-[#17221B] dark:text-[#F0EEEC] text-xs font-semibold border border-[#DDE3DD] dark:border-white/10 hover:bg-[#D8E8DC]/40 dark:hover:bg-white/10 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Explore Library</span>
          </button>
        </div>
      </section>

      {error && (
        <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-500/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-rose-700 dark:text-rose-200">{error}</p>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold self-start sm:self-auto"
            >
              Retry
            </button>
          )}
        </div>
      )}

      {/* Grid or Empty State */}
      {visible.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 p-12 text-center space-y-3">
          <FolderOpen className="w-10 h-10 mx-auto text-[#667168]/60 dark:text-[#969491]" />
          <h3 className="text-sm font-bold text-[#17221B] dark:text-[#F0EEEC]">
            {filter === 'archived' ? 'No archived roadmaps' : 'You have no roadmaps yet'}
          </h3>
          <p className="text-xs text-[#667168] dark:text-[#969491] max-w-md mx-auto">
            {filter === 'archived'
              ? 'Archived roadmaps stay safely stored here and can be restored anytime.'
              : 'Start from a curated template in the library, build from a blank canvas, or generate a custom plan with AI.'}
          </p>
          {filter === 'active' && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <button
                type="button"
                onClick={onExploreLibrary}
                className="px-4 py-2 rounded-xl bg-[#2F6B4F] dark:bg-[#DC443C] text-white text-xs font-semibold"
              >
                Browse Templates
              </button>
              <button
                type="button"
                onClick={onCreateBlank}
                className="px-4 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs font-semibold"
              >
                Create Blank Roadmap
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visible.map((rm) => {
            const st = rm.stats || { totalModules: 0, totalTopics: 0, doneTopics: 0, totalHours: 0, masteryPercent: 0 };
            const isRenaming = renamingId === rm.id;

            return (
              <article
                key={rm.id}
                className="flex flex-col justify-between rounded-2xl bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 p-5 shadow-[0_4px_20px_rgba(23,34,27,0.03)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.4)] hover:border-[#2F6B4F]/45 dark:hover:border-[#F0584D]/45 transition-all"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    {isRenaming ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          commitRename(rm);
                        }}
                        className="flex-1 flex items-center gap-1.5"
                      >
                        <input
                          autoFocus
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          onBlur={() => commitRename(rm)}
                          className="w-full px-2.5 py-1 rounded-lg bg-[#F7F8F3] dark:bg-[#17171A] border border-[#2F6B4F]/40 dark:border-[#F0584D]/40 text-sm font-bold text-[#17221B] dark:text-[#F0EEEC] focus:outline-none"
                        />
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onOpenRoadmap(rm.id)}
                        className="text-left group flex-1 min-w-0"
                      >
                        <h3 className="text-base font-bold text-[#17221B] dark:text-[#F0EEEC] group-hover:text-[#2F6B4F] dark:group-hover:text-[#F47167] transition-colors truncate">
                          {rm.title}
                        </h3>
                      </button>
                    )}
                    <span className="text-[11px] font-mono font-bold text-[#2F6B4F] dark:text-[#F47167] flex-shrink-0">
                      {st.masteryPercent}%
                    </span>
                  </div>

                  {rm.description && (
                    <p className="text-xs text-[#667168] dark:text-[#A8A6A3] line-clamp-2 leading-relaxed">
                      {rm.description}
                    </p>
                  )}

                  {/* Progress Bar */}
                  <div className="h-1.5 rounded-full bg-[#EFECE5] dark:bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#2F6B4F] dark:bg-[#DC443C] transition-all duration-500"
                      style={{ width: `${st.masteryPercent}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-[#667168] dark:text-[#969491]">
                    <span>{st.totalModules}m · {st.doneTopics}/{st.totalTopics} topics</span>
                    <span>~{st.totalHours}h</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatRelativeDate(rm.last_opened_at)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#DDE3DD] dark:border-white/10 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenRoadmap(rm.id)}
                    className="px-3 py-1.5 rounded-lg bg-[#2F6B4F] dark:bg-[#DC443C] text-white text-xs font-semibold hover:opacity-90 transition-opacity"
                  >
                    Open
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleArchive?.(rm);
                      }}
                      title={rm.is_archived ? 'Restore' : 'Archive'}
                      className="p-1.5 rounded-lg text-[#667168] hover:text-[#17221B] dark:hover:text-white hover:bg-[#F7F8F3] dark:hover:bg-white/10"
                    >
                      {rm.is_archived ? (
                        <ArchiveRestore className="w-3.5 h-3.5" />
                      ) : (
                        <Archive className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onRequestDelete?.(rm);
                      }}
                      title="Delete"
                      className="p-1.5 rounded-lg text-[#667168] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MyRoadmapsView;
