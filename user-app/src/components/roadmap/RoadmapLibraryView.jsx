import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Clock, Layers, Plus, Check, Eye, Sparkles, X, Code2, Briefcase, Star } from 'lucide-react';
import {
  ROADMAP_CATEGORIES,
  searchTemplates,
  computeTemplateCounts,
} from '../../data/roadmapLibrary/index.js';

const DIFFICULTY_STYLES = {
  beginner: 'bg-[#D8E8DC]/75 text-[#2F6B4F] border-[#2F6B4F]/25 dark:bg-[#F0584D]/15 dark:text-[#FF9188] dark:border-[#F0584D]/35',
  intermediate: 'bg-[#E7B65A]/20 text-[#7A5915] border-[#E7B65A]/40 dark:bg-[#E5E3E1]/15 dark:text-[#E5E3E1] dark:border-[#E5E3E1]/35',
  advanced: 'bg-[#C45C53]/10 text-[#8E2F0E] border-[#C45C53]/30 dark:bg-[#C45C53]/30 dark:text-[#FFBE99] dark:border-[#F0584D]/40',
};

const RoadmapLibraryView = ({
  templates = [],
  isLoading = false,
  onUseTemplate,
  onPreviewTemplate,
  savedTemplateIds = new Set(),
  isCreatingId = null,
  onPreviewDevOps,
}) => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewTemplate, setPreviewTemplate] = useState(null);

  const filtered = useMemo(
    () => searchTemplates(templates, searchQuery, selectedCategory),
    [templates, searchQuery, selectedCategory]
  );

  const groupedCount = useMemo(() => {
    const counts = { All: templates.length };
    for (const cat of ROADMAP_CATEGORIES) {
      counts[cat] = templates.filter((t) => t.category === cat).length;
    }
    return counts;
  }, [templates]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-48 rounded-2xl bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 animate-pulse p-5"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search + Category Filters */}
      <section className="rounded-3xl bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 p-5 sm:p-6 space-y-6 shadow-[0_4px_24px_rgba(23,34,27,0.03)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.45)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#17221B] dark:text-[#F0EEEC] tracking-tight">
              Explore Roadmap Library
            </h2>
            <p className="text-xs text-[#667168] dark:text-[#A8A6A3] mt-0.5">
              {templates.length} curated roadmaps across {ROADMAP_CATEGORIES.length} fields, including complete career tracks with practice problems. Using a template creates your own private copy.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#667168] dark:text-[#969491] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search fields, languages, topics..."
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#17221B] dark:text-[#F0EEEC] placeholder-[#667168] dark:placeholder-[#969491] focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/25 dark:focus:ring-[#F0584D]/35"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#667168] hover:text-[#17221B] dark:hover:text-white"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 overflow-x-auto pt-1 pb-3.5 no-scrollbar">
          {['All', ...ROADMAP_CATEGORIES].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all flex-shrink-0 ${
                  active
                    ? 'bg-[#2F6B4F] dark:bg-[#DC443C] text-white border-transparent font-semibold shadow-sm'
                    : 'bg-[#F7F8F3] dark:bg-[#17171A] text-[#667168] dark:text-[#A8A6A3] border-[#DDE3DD] dark:border-white/10 hover:text-[#17221B] dark:hover:text-white'
                }`}
              >
                {cat} ({groupedCount[cat] || 0})
              </button>
            );
          })}
        </div>
      </section>

      {/* Template Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 p-12 text-center space-y-2">
          <p className="text-sm font-semibold text-[#17221B] dark:text-[#F0EEEC]">
            No templates match your search
          </p>
          <p className="text-xs text-[#667168] dark:text-[#969491]">
            Try clearing your filter or switching categories.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((tpl) => {
            const counts = computeTemplateCounts(tpl);
            const isBusy = isCreatingId === tpl.id;
            const isAdded = savedTemplateIds instanceof Set ? savedTemplateIds.has(tpl.id) : false;
            return (
              <article
                key={tpl.id}
                onClick={() => (onPreviewTemplate ? onPreviewTemplate(tpl) : setPreviewTemplate(tpl))}
                className="cursor-pointer flex flex-col justify-between rounded-2xl bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 p-5 shadow-[0_4px_20px_rgba(23,34,27,0.03)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.4)] hover:border-[#2F6B4F]/45 dark:hover:border-[#F0584D]/45 transition-all"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#2F6B4F] dark:text-[#F47167]">
                      {tpl.category}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {tpl.priority && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-bold bg-[#E7B65A]/20 text-[#7A5915] dark:bg-[#E5E3E1]/15 dark:text-[#E5E3E1] border border-[#E7B65A]/40 dark:border-[#E5E3E1]/35">
                          <Star className="w-2.5 h-2.5" />
                          {tpl.priority}
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize border ${
                          DIFFICULTY_STYLES[tpl.difficulty] || DIFFICULTY_STYLES.beginner
                        }`}
                      >
                        {tpl.difficulty}
                      </span>
                    </div>
                  </div>
                  <h3 className="text-base font-bold text-[#17221B] dark:text-[#F0EEEC] leading-snug">
                    {tpl.title}
                  </h3>
                  <p className="text-xs text-[#667168] dark:text-[#A8A6A3] leading-relaxed line-clamp-3">
                    {tpl.description}
                  </p>
                  {Array.isArray(tpl.careerRoles) && tpl.careerRoles.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <Briefcase className="w-3 h-3 text-[#667168] dark:text-[#969491] flex-shrink-0" />
                      {tpl.careerRoles.slice(0, 3).map((role) => (
                        <span
                          key={role}
                          className="px-2 py-0.5 rounded-md bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-[10px] font-medium text-[#496354] dark:text-[#C8C3BC]"
                        >
                          {role}
                        </span>
                      ))}
                      {tpl.careerRoles.length > 3 && (
                        <span className="text-[10px] font-mono text-[#667168] dark:text-[#969491]">
                          +{tpl.careerRoles.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-5 space-y-3">
                  <div className="flex flex-col gap-1.5 text-[11px] font-mono text-[#667168] dark:text-[#969491] tabular-nums">
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <span className="inline-flex items-center gap-1 truncate">
                        <Layers className="w-3 h-3 flex-shrink-0" />
                        {counts.isMainRoadmap
                          ? `${counts.modules} stages · ${counts.topics}t · ${counts.subtopics} sub`
                          : `${counts.modules}m · ${counts.topics}t`}
                      </span>
                      <span className="inline-flex items-center gap-1 whitespace-nowrap flex-shrink-0">
                        <Clock className="w-3 h-3 flex-shrink-0" />
                        ~{counts.estimatedHours}h
                      </span>
                    </div>
                    {counts.isMainRoadmap && counts.practiceProblems > 0 && (
                      <div className="flex items-center">
                        <span className="inline-flex items-center gap-1 text-[#2F6B4F] dark:text-[#F47167] font-semibold">
                          <Code2 className="w-3 h-3 flex-shrink-0" />
                          {counts.practiceProblems} practice
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onPreviewTemplate) {
                          onPreviewTemplate(tpl);
                        } else {
                          setPreviewTemplate(tpl);
                        }
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] text-[#17221B] dark:text-[#F0EEEC] text-xs font-semibold border border-[#DDE3DD] dark:border-white/10 hover:bg-[#D8E8DC]/40 dark:hover:bg-white/10 transition-colors"
                      aria-label={`Preview ${tpl.title}`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(isCreatingId) || isAdded}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!isAdded) onUseTemplate(tpl);
                      }}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                        isAdded
                          ? 'bg-[#D8E8DC]/70 dark:bg-[#231615] text-[#2F6B4F] dark:text-[#E5E3E1] border border-[#2F6B4F]/25 dark:border-[#F0584D]/35 cursor-default'
                          : 'bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] text-white hover:opacity-95 disabled:opacity-50'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Added to My Roadmaps</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>{isBusy ? 'Adding...' : 'Add to My Roadmaps'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Template Preview Modal */}
      <AnimatePresence>
        {previewTemplate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17221B]/40 dark:bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-[#DDE3DD] dark:border-white/10 flex items-start justify-between gap-4">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#2F6B4F] dark:text-[#F47167]">
                    {previewTemplate.category} · {previewTemplate.difficulty}
                  </span>
                  <h3 className="text-xl font-bold text-[#17221B] dark:text-[#F0EEEC] mt-1">
                    {previewTemplate.title}
                  </h3>
                  <p className="text-xs text-[#667168] dark:text-[#A8A6A3] mt-1">
                    {previewTemplate.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewTemplate(null)}
                  className="p-1.5 rounded-xl text-[#667168] hover:text-[#17221B] dark:hover:text-white hover:bg-[#F7F8F3] dark:hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {(previewTemplate.modules || []).map((m, mi) => (
                  <div
                    key={mi}
                    className="rounded-2xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-[#17221B] dark:text-[#F0EEEC]">
                        {mi + 1}. {m.title}
                      </h4>
                      <span className="text-[11px] font-mono text-[#667168] dark:text-[#969491]">
                        ~{m.estimatedHours || 0}h
                      </span>
                    </div>
                    <p className="text-xs text-[#667168] dark:text-[#A8A6A3]">{m.description}</p>
                    <div className="space-y-2.5 pt-1">
                      {(m.topics || []).map((tp, ti) => (
                        <div key={ti} className="rounded-xl bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 p-3 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#17221B] dark:text-[#F0EEEC]">
                              {tp.title}
                            </span>
                            <span className="text-[10px] font-mono text-[#667168] dark:text-[#969491] whitespace-nowrap">
                              {(tp.subtopics || []).length} subtopics · ~{tp.estimatedHours || 0}h
                            </span>
                          </div>
                          {tp.description && (
                            <p className="text-[11px] text-[#667168] dark:text-[#A8A6A3]">{tp.description}</p>
                          )}
                          {(tp.subtopics || []).length > 0 && (
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                              {tp.subtopics.map((sub, si) => (
                                <li
                                  key={si}
                                  className="text-[11px] text-[#17221B] dark:text-[#D8D4CD] bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5"
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#2F6B4F] dark:bg-[#F47167] mt-1.5 flex-shrink-0" />
                                  <span>{sub.title}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 border-t border-[#DDE3DD] dark:border-white/10 flex items-center justify-between gap-3 bg-[#F7F8F3]/60 dark:bg-[#131316]">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-[#667168] dark:text-[#A8A6A3]">
                  <Sparkles className="w-3.5 h-3.5 text-[#2F6B4F] dark:text-[#F47167]" />
                  Creates a personal copy you can freely edit
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const chosen = previewTemplate;
                    setPreviewTemplate(null);
                    onUseTemplate(chosen);
                  }}
                  className="px-4 py-2 rounded-xl bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] text-white text-xs font-semibold hover:opacity-95"
                >
                  Add to My Roadmaps
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RoadmapLibraryView;
