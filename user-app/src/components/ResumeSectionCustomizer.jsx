import React, { useState } from 'react';
import { Reorder, useDragControls } from 'framer-motion';
import {
  GripVertical,
  Eye,
  EyeOff,
  Pencil,
  Check,
  X,
  Plus,
  Trash2,
  RotateCcw,
  ChevronUp,
  ChevronDown,
  Sparkles,
  SlidersHorizontal,
} from 'lucide-react';
import { sectionHasData } from '../utils/resumeSectionConfig';

const SectionRow = ({
  section,
  index,
  total,
  hasData,
  isEditing,
  editingText,
  onStartEdit,
  onEditTextChange,
  onSaveEdit,
  onCancelEdit,
  onToggleVisibility,
  onMove,
  onDeleteCustom,
}) => {
  const dragControls = useDragControls();

  return (
    <Reorder.Item
      value={section}
      id={section.id}
      dragListener={false}
      dragControls={dragControls}
      as="div"
      className={`group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border transition-colors select-none ${
        section.visible
          ? 'bg-[#FFFFFF] dark:bg-[#141414] border-[#DDE3DD] dark:border-white/10 hover:border-[#2F6B4F]/40'
          : 'bg-[#F7F8F3]/70 dark:bg-white/[0.02] border-dashed border-[#DDE3DD] dark:border-white/10 opacity-65'
      }`}
    >
      {/* Left: Drag Handle + Order Badge + Heading */}
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <button
          type="button"
          onPointerDown={(e) => dragControls.start(e)}
          title="Drag to reorder section"
          aria-label={`Drag to reorder ${section.heading}`}
          className="p-1 rounded-lg text-[#667168] hover:text-[#17221B] dark:hover:text-white hover:bg-[#F7F8F3] dark:hover:bg-white/10 cursor-grab active:cursor-grabbing touch-none shrink-0"
        >
          <GripVertical className="w-4 h-4" />
        </button>

        <span className="text-[11px] font-mono font-semibold text-[#667168] dark:text-[#8E9B91] w-5 text-center shrink-0">
          {index + 1}.
        </span>

        {isEditing ? (
          <div className="flex items-center gap-1.5 flex-1 min-w-0">
            <input
              type="text"
              value={editingText}
              onChange={(e) => onEditTextChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  onSaveEdit();
                } else if (e.key === 'Escape') {
                  e.preventDefault();
                  onCancelEdit();
                }
              }}
              autoFocus
              aria-label="Edit section heading"
              className="flex-1 min-w-0 px-2.5 py-1 text-xs sm:text-sm font-medium bg-[#F7F8F3] dark:bg-black/40 border border-[#2F6B4F] rounded-lg focus:outline-none text-[#17221B] dark:text-white"
            />
            <button
              type="button"
              onClick={onSaveEdit}
              title="Save heading"
              aria-label="Save heading"
              className="p-1.5 rounded-lg bg-[#2F6B4F] text-white hover:bg-[#25563e] cursor-pointer shrink-0"
            >
              <Check className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onCancelEdit}
              title="Cancel"
              aria-label="Cancel editing"
              className="p-1.5 rounded-lg bg-[#F7F8F3] dark:bg-white/10 text-[#667168] hover:text-[#17221B] cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 min-w-0 flex-1 flex-wrap">
            <span
              className={`text-xs sm:text-sm font-semibold truncate ${
                section.visible
                  ? 'text-[#17221B] dark:text-[#F5F3F0]'
                  : 'line-through text-[#667168] dark:text-[#8E9B91]'
              }`}
            >
              {section.heading}
            </span>

            {section.isCustom ? (
              <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded-md bg-[#E7B65A]/20 text-[#7A5915] dark:text-[#FDE68A] border border-[#E7B65A]/40 shrink-0">
                Custom
              </span>
            ) : section.isOptional ? (
              <span className="px-1.5 py-0.5 text-[10px] font-medium rounded-md bg-[#F7F8F3] dark:bg-white/5 text-[#667168] dark:text-[#A0A8A2] border border-[#DDE3DD] dark:border-white/10 shrink-0">
                Optional
              </span>
            ) : null}

            {!hasData && section.visible && (
              <span className="text-[10px] text-[#8E9B91] italic hidden sm:inline shrink-0">
                (empty)
              </span>
            )}
          </div>
        )}
      </div>

      {/* Right: Actions (Edit Heading, Move Up/Down, Show/Hide, Delete Custom) */}
      {!isEditing && (
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onStartEdit(section)}
            title="Edit section heading"
            aria-label={`Edit heading for ${section.heading}`}
            className="p-1.5 rounded-lg text-[#667168] hover:text-[#2F6B4F] hover:bg-[#D8E8DC]/40 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onMove(index, -1)}
            disabled={index === 0}
            title="Move section up"
            aria-label={`Move ${section.heading} up`}
            className="p-1.5 rounded-lg text-[#667168] hover:text-[#17221B] dark:hover:text-white hover:bg-[#F7F8F3] dark:hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onMove(index, 1)}
            disabled={index === total - 1}
            title="Move section down"
            aria-label={`Move ${section.heading} down`}
            className="p-1.5 rounded-lg text-[#667168] hover:text-[#17221B] dark:hover:text-white hover:bg-[#F7F8F3] dark:hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onToggleVisibility(section.id)}
            title={section.visible ? 'Hide section from resume' : 'Show section in resume'}
            aria-label={section.visible ? `Hide ${section.heading}` : `Show ${section.heading}`}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              section.visible
                ? 'text-[#2F6B4F] hover:bg-[#D8E8DC]/50 dark:text-[#FF9B32] dark:hover:bg-white/10'
                : 'text-[#8E9B91] hover:text-[#17221B] hover:bg-[#F7F8F3] dark:hover:bg-white/10'
            }`}
          >
            {section.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          </button>

          {section.isCustom && (
            <button
              type="button"
              onClick={() => onDeleteCustom(section.id)}
              title="Delete custom section"
              aria-label={`Delete ${section.heading}`}
              className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </Reorder.Item>
  );
};

const ResumeSectionCustomizer = ({
  resolvedConfig,
  formData,
  onReorder,
  onToggleVisibility,
  onRenameHeading,
  onAddCustomSection,
  onDeleteCustomSection,
  onResetDefault,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [newSectionTitle, setNewSectionTitle] = useState('');

  const { sections, isCustomOrder, profileLabel } = resolvedConfig;
  const visibleSections = sections.filter((s) => s.visible);

  const handleStartEdit = (sec) => {
    setEditingId(sec.id);
    setEditingText(sec.heading);
  };

  const handleSaveEdit = () => {
    if (editingId && editingText.trim()) {
      onRenameHeading(editingId, editingText.trim());
    }
    setEditingId(null);
    setEditingText('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingText('');
  };

  const handleMove = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= sections.length) return;
    const next = [...sections];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    onReorder(next);
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    const trimmed = newSectionTitle.trim();
    if (!trimmed) return;
    onAddCustomSection(trimmed);
    setNewSectionTitle('');
  };

  return (
    <div className="bg-[#FFFFFF] dark:bg-[#111111] rounded-xl sm:rounded-3xl border border-[#DDE3DD] dark:border-white/10 shadow-[0_4px_24px_rgba(23,34,27,0.02)] overflow-hidden">
      {/* Header Bar */}
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        className="w-full px-3.5 py-2.5 sm:px-6 sm:py-4 flex items-center justify-between gap-2.5 text-left hover:bg-[#F7F8F3]/60 dark:hover:bg-white/[0.02] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-[#D8E8DC]/60 dark:bg-[#FF7028]/15 text-[#2F6B4F] dark:text-[#FF9B32] flex items-center justify-center shrink-0">
            <SlidersHorizontal className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-[13px] sm:text-base font-bold text-[#17221B] dark:text-[#F5F3F0] truncate">
                Customize Resume Structure
              </h2>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#F7F8F3] dark:bg-white/5 text-[#2F6B4F] dark:text-[#FFD078] border border-[#DDE3DD] dark:border-white/15">
                <Sparkles className="w-3 h-3" />
                {isCustomOrder ? 'Custom Order' : `Smart Default: ${profileLabel}`}
              </span>
            </div>
            <p className="sm:hidden text-[11px] text-[#667168] dark:text-[#A0A8A2] truncate">
              {visibleSections.length}/{sections.length} active · {isCustomOrder ? 'Custom Order' : profileLabel}
            </p>
            <p className="hidden sm:block text-xs text-[#667168] dark:text-[#A0A8A2] mt-0.5">
              Drag &amp; drop to reorder sections, toggle optional sections, edit headings, or add custom sections.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline text-xs font-medium text-[#667168] dark:text-[#A0A8A2]">
            {visibleSections.length}/{sections.length} active
          </span>
          <span className="px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-semibold bg-[#2F6B4F] text-white">
            {isExpanded ? 'Hide' : 'Customize'}
          </span>
        </div>
      </button>

      {/* Expanded Body */}
      {isExpanded && (
        <div className="px-4 pb-5 pt-2 sm:px-6 sm:pb-6 border-t border-[#DDE3DD] dark:border-white/10 space-y-4">
          {/* Active Order Preview Strip */}
          <div className="p-3 rounded-xl bg-[#F7F8F3] dark:bg-white/[0.03] border border-[#DDE3DD] dark:border-white/10">
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#667168] dark:text-[#A0A8A2]">
                Live Section Order Preview (Preserved in PDF &amp; DOCX)
              </span>
              {isCustomOrder && (
                <button
                  type="button"
                  onClick={onResetDefault}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#2F6B4F] hover:text-[#25563e] dark:text-[#FF9B32] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset to Smart Default
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {visibleSections.map((sec, idx) => (
                <React.Fragment key={sec.id}>
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-white dark:bg-[#1A1A1A] text-[#17221B] dark:text-[#F5F3F0] border border-[#DDE3DD] dark:border-white/10">
                    {idx + 1}. {sec.heading}
                  </span>
                </React.Fragment>
              ))}
            </div>
          </div>

          {/* Drag-and-Drop Section List */}
          <Reorder.Group
            axis="y"
            values={sections}
            onReorder={onReorder}
            as="div"
            className="space-y-2"
          >
            {sections.map((section, idx) => (
              <SectionRow
                key={section.id}
                section={section}
                index={idx}
                total={sections.length}
                hasData={sectionHasData(section.id, formData)}
                isEditing={editingId === section.id}
                editingText={editingText}
                onStartEdit={handleStartEdit}
                onEditTextChange={setEditingText}
                onSaveEdit={handleSaveEdit}
                onCancelEdit={handleCancelEdit}
                onToggleVisibility={onToggleVisibility}
                onMove={handleMove}
                onDeleteCustom={onDeleteCustomSection}
              />
            ))}
          </Reorder.Group>

          {/* Add Custom Section */}
          <form onSubmit={handleAddCustom} className="flex flex-col sm:flex-row gap-2 pt-2">
            <input
              type="text"
              placeholder="New custom section title (e.g., Publications, Patents, Research)..."
              value={newSectionTitle}
              onChange={(e) => setNewSectionTitle(e.target.value)}
              className="flex-1 px-3 py-2.5 text-xs sm:text-sm border border-[#DDE3DD] dark:border-white/15 bg-[#FFFFFF] dark:bg-[#141414] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]"
            />
            <button
              type="submit"
              disabled={!newSectionTitle.trim()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] disabled:opacity-40 text-white text-xs sm:text-sm font-semibold transition-all cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              Add Custom Section
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default ResumeSectionCustomizer;
