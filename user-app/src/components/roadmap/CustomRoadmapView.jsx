import React, { useState } from 'react';
import { Plus, BookOpen, FolderKanban } from 'lucide-react';
import { DIFFICULTIES } from '../../data/roadmapLibrary/index.js';

const CustomRoadmapView = ({ onCreate, isBusy = false, onExploreLibrary, onViewMyRoadmaps }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [level, setLevel] = useState('beginner');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || isBusy) return;
    onCreate({ title: title.trim(), description: description.trim(), level });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-3xl bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-[0_4px_24px_rgba(23,34,27,0.03)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.45)]">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#2F6B4F] dark:text-[#F47167]" />
            <h2 className="text-lg font-bold text-[#17221B] dark:text-[#F0EEEC] tracking-tight">
              Create Custom Roadmap
            </h2>
          </div>
          <p className="text-xs text-[#667168] dark:text-[#A8A6A3]">
            Start from a blank canvas and build your own modules, topics, and subtopics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onViewMyRoadmaps && (
            <button
              type="button"
              onClick={onViewMyRoadmaps}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] text-[#17221B] dark:text-[#F0EEEC] text-xs font-semibold border border-[#DDE3DD] dark:border-white/10 hover:bg-[#D8E8DC]/40 dark:hover:bg-white/10 transition-colors"
            >
              <FolderKanban className="w-3.5 h-3.5" />
              <span>My Roadmaps</span>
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

      {/* Form */}
      <section className="rounded-3xl bg-white dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 p-6 sm:p-8 shadow-[0_4px_24px_rgba(23,34,27,0.03)] dark:shadow-[0_16px_40px_rgba(0,0,0,0.45)]">
        <form onSubmit={handleSubmit} className="space-y-5 max-w-2xl">
          <div>
            <label className="block text-xs font-semibold mb-1.5 text-[#17221B] dark:text-[#F0EEEC]">
              Title *
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Backend Engineer 2027 Plan"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#17221B] dark:text-[#F0EEEC] placeholder-[#667168] dark:placeholder-[#969491] focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/25 dark:focus:ring-[#F0584D]/35"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5 text-[#17221B] dark:text-[#F0EEEC]">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What do you want to achieve?"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#17221B] dark:text-[#F0EEEC] placeholder-[#667168] dark:placeholder-[#969491] focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/25 dark:focus:ring-[#F0584D]/35"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5 text-[#17221B] dark:text-[#F0EEEC]">
              Starting Level
            </label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              className="w-full sm:w-64 px-3.5 py-2.5 rounded-xl bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-xs capitalize text-[#17221B] dark:text-[#F0EEEC] focus:outline-none"
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div className="pt-2 flex items-center gap-3">
            <button
              type="submit"
              disabled={isBusy || !title.trim()}
              className="px-5 py-2.5 rounded-xl bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] text-white text-xs font-semibold shadow-sm hover:opacity-95 disabled:opacity-50"
            >
              {isBusy ? 'Creating...' : 'Create Roadmap'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default CustomRoadmapView;
