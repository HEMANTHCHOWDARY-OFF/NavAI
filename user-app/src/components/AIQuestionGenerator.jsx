import React, { useState } from 'react';
import AIQuestionGeneratorSidebar from './AIQuestionGeneratorSidebar.jsx';
import AIQuestionGeneratorMain from './AIQuestionGeneratorMain.jsx';

const AIQuestionGenerator = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [workflowStep, setWorkflowStep] = useState(1);
  const [savedGenerations, setSavedGenerations] = useState([]);
  const [activeGenerationId, setActiveGenerationId] = useState(null);
  const [pendingLoadId, setPendingLoadId] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  const handleNewQuestionSet = () => {
    setResetKey((k) => k + 1);
    setActiveGenerationId(null);
    setWorkflowStep(1);
    setSidebarOpen(false);
  };

  const handleSelectSavedGeneration = (id) => {
    setPendingLoadId({ id, ts: Date.now() });
    setSidebarOpen(false);
  };

  const handleDeleteSavedGeneration = (id) => {
    setPendingDeleteId({ id, ts: Date.now() });
  };

  return (
    <div className="min-h-screen bg-[#F7F8F3] text-[#17221B] flex w-full min-w-0 overflow-x-hidden font-['Inter',sans-serif] selection:bg-[#D8E8DC] selection:text-[#17221B]">
      {/* Mobile Menu Toggle */}
      <button
        onClick={toggleSidebar}
        data-cursor="MENU"
        className="fixed top-1.5 left-3 z-40 md:hidden bg-[#FFFFFF] dark:bg-[#0A0A0A] text-[#2F6B4F] dark:text-[#FF7028] p-2 rounded-xl shadow-xs hover:bg-[#D8E8DC]/50 transition-colors border border-[#DDE3DD] dark:border-white/10 touch-target flex items-center justify-center"
        aria-label="Open question lab menu"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* AI Question Generator Sidebar */}
      <AIQuestionGeneratorSidebar
        isOpen={sidebarOpen}
        toggleSidebar={toggleSidebar}
        onNewQuestionSet={handleNewQuestionSet}
        currentStep={workflowStep}
        savedGenerations={savedGenerations}
        activeGenerationId={activeGenerationId}
        onSelectSavedGeneration={handleSelectSavedGeneration}
        onDeleteSavedGeneration={handleDeleteSavedGeneration}
      />

      {/* AI Question Generator Main Content */}
      <AIQuestionGeneratorMain
        key={resetKey}
        onWorkflowStepChange={setWorkflowStep}
        onSavedGenerationsChange={setSavedGenerations}
        activeGenerationId={activeGenerationId}
        onActiveGenerationIdChange={setActiveGenerationId}
        pendingLoadRequest={pendingLoadId}
        pendingDeleteRequest={pendingDeleteId}
      />
    </div>
  );
};

export default AIQuestionGenerator;
