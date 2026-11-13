import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useCredits } from '../contexts/CreditContext';
import { useSidebar } from '../contexts/SidebarContext';
import html2pdf from 'html2pdf.js';
import AIDisclaimer from './AIDisclaimer';
import ThinkingOrbPill from './ThinkingOrbPill';
import { generateInterviewQuestions, generateQuestionsFromResume } from '../utils/geminiService';
import {
  uploadQuestionGeneration,
  listQuestionGenerations,
  getQuestionGeneration,
} from '../services/storage';
import { careerMetricsService } from '../services/careerMetricsService';

const AIQuestionGeneratorMain = () => {
  const { isCollapsed } = useSidebar();
  const { user, api } = useAuth();
  const { consume } = useCredits();
  const [activeTab, setActiveTab] = useState('manual');
  const [manualFormData, setManualFormData] = useState({
    jobRole: '',
    instructions: '',
    difficulty: 'Medium',
    questionType: 'Multiple Choice',
    numberOfQuestions: 5,
    aiStyle: 'formal',
    randomization: false
  });
  const [resumeFormData, setResumeFormData] = useState({
    interviewType: 'Technical',
    difficulty: 'Medium',
    numberOfQuestions: 5,
    file: null
  });
  const [generatedQuestions, setGeneratedQuestions] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [savedGenerations, setSavedGenerations] = useState([]);

  useEffect(() => {
    if (user?.id) {
      loadSavedGenerationsList();
    }
  }, [user]);

  const loadSavedGenerationsList = async () => {
    try {
      const list = await listQuestionGenerations();
      setSavedGenerations(list || []);
    } catch (err) {
      console.warn('Failed to load saved question sets:', err);
    }
  };

  const handleLoadSavedGeneration = async (generationId) => {
    setIsGenerating(true);
    try {
      const data = await getQuestionGeneration(generationId);
      if (data?.questions) {
        setGeneratedQuestions(data.questions);
      }
    } catch (err) {
      console.error('Error loading question set from storage:', err);
      alert(`Could not load saved question set: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleManualInputChange = (field, value) => {
    setManualFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleResumeInputChange = (field, value) => {
    setResumeFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleGenerateManualQuestions = async () => {
    setIsGenerating(true);
    try {
      // Server-authoritative atomic credit deduction
      const deduction = await consume('QUESTION_GENERATOR', {
        source: 'manual',
        jobRole: manualFormData.jobRole || 'Software Engineer',
        difficulty: manualFormData.difficulty,
        numberOfQuestions: manualFormData.numberOfQuestions,
      });

      if (!deduction?.success) {
        setIsGenerating(false);
        return;
      }

      // Direct high-performance call with Gemini 2.5 Flash
      const questions = await generateInterviewQuestions({
        jobRole: manualFormData.jobRole || 'Software Engineer',
        instructions: manualFormData.instructions,
        difficulty: manualFormData.difficulty,
        questionType: manualFormData.questionType,
        numberOfQuestions: manualFormData.numberOfQuestions,
        aiStyle: manualFormData.aiStyle,
        randomization: manualFormData.randomization,
      });

      if (questions && questions.length > 0) {
        setGeneratedQuestions(questions);
        careerMetricsService.recordQuestionGeneration(user?.id, {
          jobRole: manualFormData.jobRole || 'Software Engineer',
          questionCount: questions.length,
        });
        if (user?.id) {
          uploadQuestionGeneration({
            questions,
            jobRole: manualFormData.jobRole || 'Software Engineer',
          }).then(() => loadSavedGenerationsList()).catch(err => console.warn('Storage save warning:', err));
        }
      } else {
        throw new Error('No questions returned by Gemini');
      }
    } catch (error) {
      console.warn('Direct Gemini call fallback to backend:', error);
      try {
        const response = await api.post('/api/generatedQuestions/generate', {
          userId: user?.id,
          jobRole: manualFormData.jobRole,
          instructions: manualFormData.instructions,
          difficulty: manualFormData.difficulty,
          questionType: manualFormData.questionType,
          numberOfQuestions: manualFormData.numberOfQuestions,
          aiStyle: manualFormData.aiStyle,
          randomization: manualFormData.randomization
        });
        setGeneratedQuestions(response.data.questions);
      } catch (fallbackError) {
        console.error('Error generating questions:', fallbackError);
        alert(error?.message || 'Failed to generate questions. Please try again.');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateResumeQuestions = async () => {
    if (!resumeFormData.file) {
      alert('Please select a resume file first.');
      return;
    }

    setIsGenerating(true);
    try {
      // Server-authoritative atomic credit deduction
      const deduction = await consume('QUESTION_GENERATOR', {
        source: 'resume_extract',
        interviewType: resumeFormData.interviewType,
        fileName: resumeFormData.file.name,
        numberOfQuestions: resumeFormData.numberOfQuestions,
      });

      if (!deduction?.success) {
        setIsGenerating(false);
        return;
      }

      // Direct high-performance extraction with Gemini 2.5 Flash
      const questions = await generateQuestionsFromResume({
        resumeFile: resumeFormData.file,
        interviewType: resumeFormData.interviewType,
        difficulty: resumeFormData.difficulty,
        numberOfQuestions: resumeFormData.numberOfQuestions,
      });

      if (questions && questions.length > 0) {
        setGeneratedQuestions(questions);
        careerMetricsService.recordQuestionGeneration(user?.id, {
          jobRole: resumeFormData.interviewType || 'Resume Extract',
          questionCount: questions.length,
        });
        if (user?.id) {
          uploadQuestionGeneration({
            questions,
            jobRole: resumeFormData.interviewType || 'Resume Extract',
          }).then(() => loadSavedGenerationsList()).catch(err => console.warn('Storage save warning:', err));
        }
      } else {
        throw new Error('No questions extracted from resume');
      }
    } catch (error) {
      console.warn('Direct Gemini resume extraction fallback to backend:', error);
      try {
        const formData = new FormData();
        formData.append('resume', resumeFormData.file);
        formData.append('userId', user?.id);
        formData.append('interviewType', resumeFormData.interviewType);
        formData.append('difficulty', resumeFormData.difficulty);
        formData.append('numberOfQuestions', resumeFormData.numberOfQuestions);

        const response = await api.post('/api/generatedQuestions/generate-from-resume', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        setGeneratedQuestions(response.data.questions);
      } catch (fallbackError) {
        console.error('Error generating resume questions:', fallbackError);
        alert(error?.message || 'Failed to extract questions from resume.');
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportQuestions = (format) => {
    if (generatedQuestions.length === 0) return;

    if (format === 'pdf') {
      const element = document.getElementById('generated-questions-export');
      const opt = {
        margin: 1,
        filename: 'interview-questions.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
      };
      html2pdf().set(opt).from(element).save();
    }
    else if (format === 'clipboard') {
      const textContent = generatedQuestions.map((q, i) => {
        let text = `${i + 1}. ${q.question}\nType: ${q.type} | Difficulty: ${q.difficulty}`;
        if (q.options && q.options.length > 0) {
          text += '\nOptions:\n' + q.options.map((opt, oi) => `  ${String.fromCharCode(65 + oi)}. ${opt}`).join('\n');
        }
        return text;
      }).join('\n\n');

      navigator.clipboard.writeText(textContent)
        .then(() => alert('Questions copied to clipboard!'))
        .catch(err => console.error('Failed to copy code: ', err));
    }
  };

  const handleEditQuestion = (id, newQuestion) => {
    setGeneratedQuestions(prev =>
      prev.map(q => q.id === id ? { ...q, question: newQuestion } : q)
    );
  };

  const handleDeleteQuestion = (id) => {
    setGeneratedQuestions(prev => prev.filter(q => q.id !== id));
  };

  return (
    <main className={`flex-1 pt-16 md:pt-20 ml-0 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'} transition-all duration-300 ease-in-out bg-[#F7F8F3] dark:bg-[#050505] min-h-screen text-[#17221B] dark:text-[#F5F3F0] font-['Inter',sans-serif] pb-24`}>
      <div className="p-3 sm:p-6 md:p-10 max-w-6xl mx-auto space-y-6 sm:space-y-8">
        
        {/* Page header */}
        <div className="border-b border-[#DDE3DD] pb-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-[#17221B] tracking-tight">Question Bank</h1>
              <p className="text-sm text-[#667168] mt-0.5">
                Generate interview questions by role, difficulty, and type — or extract them directly from your resume.
              </p>
            </div>
            {isGenerating && (
              <div className="flex-shrink-0 mt-1">
                <ThinkingOrbPill state="weaving" size={32} text="Generating..." />
              </div>
            )}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('manual')}
            className={`py-2 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'manual'
                ? 'bg-[#17221B] text-white'
                : 'text-[#667168] hover:text-[#17221B] hover:bg-[#DDE3DD]/50'
            }`}
          >
            By role
          </button>
          <button
            onClick={() => setActiveTab('resume')}
            className={`py-2 px-4 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'resume'
                ? 'bg-[#17221B] text-white'
                : 'text-[#667168] hover:text-[#17221B] hover:bg-[#DDE3DD]/50'
            }`}
          >
            From resume
          </button>
        </div>

        {/* Tab 1: Manual Question Creation */}
        {activeTab === 'manual' && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-[#FFFFFF] rounded-3xl shadow-[0_4px_24px_rgba(23,34,27,0.02)] p-8 border border-[#DDE3DD]"
          >
          <div className="pb-5 mb-5 border-b border-[#DDE3DD]">
            <h2 className="text-base font-semibold text-[#17221B]">Role & preferences</h2>
          </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              {/* Left Column: Role Details */}
              <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-mono uppercase text-[#667168] mb-2 font-semibold">
                    Target Role / Technology
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Senior Backend Engineer, React Architect, Product Lead"
                    value={manualFormData.jobRole}
                    onChange={(e) => handleManualInputChange('jobRole', e.target.value)}
                    className="w-full p-3.5 bg-[#F7F8F3] border border-[#DDE3DD] rounded-2xl text-[#17221B] placeholder-[#8C968E] text-xs focus:outline-none focus:border-[#2F6B4F] focus:ring-1 focus:ring-[#2F6B4F] transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-[#667168] mb-2 font-semibold">
                    Seniority & Difficulty
                  </label>
                  <select
                    value={manualFormData.difficulty}
                    onChange={(e) => handleManualInputChange('difficulty', e.target.value)}
                    className="w-full p-3.5 bg-[#F7F8F3] border border-[#DDE3DD] rounded-2xl text-[#17221B] text-xs focus:outline-none focus:border-[#2F6B4F] focus:ring-1 focus:ring-[#2F6B4F] transition-all cursor-pointer"
                  >
                    <option value="Easy">Easy (Foundational / Junior)</option>
                    <option value="Medium">Medium (Mid-level / Experienced)</option>
                    <option value="Hard">Hard (Staff / Principal / Director)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-[#667168] mb-2 font-semibold">
                    Question Format
                  </label>
                  <select
                    value={manualFormData.questionType}
                    onChange={(e) => handleManualInputChange('questionType', e.target.value)}
                    className="w-full p-3.5 bg-[#F7F8F3] border border-[#DDE3DD] rounded-2xl text-[#17221B] text-xs focus:outline-none focus:border-[#2F6B4F] focus:ring-1 focus:ring-[#2F6B4F] transition-all cursor-pointer"
                  >
                    <option value="Multiple Choice">Multiple Choice (Diagnostic)</option>
                    <option value="Coding">System Design & Coding</option>
                    <option value="Behavioral">Behavioral (STAR Method)</option>
                    <option value="Open-ended">Open-ended Deep Dive</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-[#667168] mb-2 font-semibold">
                    Question Count
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="15"
                    value={manualFormData.numberOfQuestions}
                    onChange={(e) => handleManualInputChange('numberOfQuestions', parseInt(e.target.value))}
                    className="w-full p-3.5 bg-[#F7F8F3] border border-[#DDE3DD] rounded-2xl text-[#17221B] text-xs focus:outline-none focus:border-[#2F6B4F] focus:ring-1 focus:ring-[#2F6B4F] transition-all font-mono"
                  />
                </div>
              </div>

              {/* Right Column: Prompt Instructions */}
              <div>
                <label className="block text-xs font-mono uppercase text-[#667168] mb-2 font-semibold">
                  Custom Prompt Directives (Optional)
                </label>
                <textarea
                  placeholder="Specify focus areas: e.g. 'Focus heavily on distributed consensus, Kubernetes resilience patterns, and failure mode recovery...'"
                  value={manualFormData.instructions}
                  onChange={(e) => handleManualInputChange('instructions', e.target.value)}
                  className="w-full p-3.5 bg-[#F7F8F3] border border-[#DDE3DD] rounded-2xl text-[#17221B] placeholder-[#8C968E] text-xs focus:outline-none focus:border-[#2F6B4F] focus:ring-1 focus:ring-[#2F6B4F] transition-all resize-vertical min-h-[140px]"
                />
              </div>
            </div>

            {/* AI Settings Sub-panel */}
            <div className="pt-6 border-t border-[#DDE3DD] mb-8">
              <span className="text-xs font-mono uppercase tracking-widest text-[#667168] font-semibold block mb-4">
                TONE & SHUFFLE HEURISTICS
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                <div>
                  <label className="block text-xs text-[#667168] mb-1 font-medium">Interviewer Demeanor</label>
                  <select
                    value={manualFormData.aiStyle}
                    onChange={(e) => handleManualInputChange('aiStyle', e.target.value)}
                    className="w-full p-3 bg-[#F7F8F3] border border-[#DDE3DD] rounded-xl text-[#17221B] text-xs focus:outline-none focus:border-[#2F6B4F]"
                  >
                    <option value="formal">Formal & Rigorous (FAANG standard)</option>
                    <option value="casual">Conversational & Collaborative</option>
                    <option value="tricky">Edge-Case & Pressure Testing</option>
                  </select>
                </div>

                <div className="flex items-center pt-4 sm:pt-0">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={manualFormData.randomization}
                      onChange={(e) => handleManualInputChange('randomization', e.target.checked)}
                      className="w-4 h-4 text-[#2F6B4F] accent-[#2F6B4F] rounded border-[#DDE3DD]"
                    />
                    <span className="text-xs text-[#17221B] font-medium">Randomize question sequencing and choice positions</span>
                  </label>
                </div>
              </div>
            </div>

            <button
              onClick={handleGenerateManualQuestions}
              disabled={!manualFormData.jobRole || isGenerating}
              data-cursor="SYNTHESIZE"
              className={`w-full py-4 px-6 rounded-2xl font-semibold text-xs tracking-tight transition-all duration-200 flex items-center justify-center gap-2 ${
                manualFormData.jobRole && !isGenerating
                  ? 'bg-[#2F6B4F] hover:bg-[#25563e] text-white shadow-sm hover:shadow-md'
                  : 'bg-[#DDE3DD] text-[#8C968E] cursor-not-allowed'
              }`}
            >
              {isGenerating ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>Synthesizing Tailored Prompts...</span>
                </>
              ) : (
                <>
                  <span>Generate Question Set</span>
                  <span>→</span>
                </>
              )}
            </button>
          </motion.div>
        )}

        {/* Tab 2: Resume-Based Question Generation */}
        {activeTab === 'resume' && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-[#FFFFFF] rounded-3xl shadow-[0_4px_24px_rgba(23,34,27,0.02)] p-8 border border-[#DDE3DD]"
          >
            <div className="flex items-center justify-between pb-6 mb-6 border-b border-[#DDE3DD]">
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-[#2F6B4F] font-semibold block mb-1">
                  VECTOR PARSING
                </span>
                <h2 className="text-xl font-bold text-[#17221B]">Upload Resume for Contextual Extraction</h2>
              </div>
              <span className="text-xs font-mono text-[#667168]">NEURAL MATCH</span>
            </div>

            {/* Clean Dropzone */}
            <div className="border-2 border-dashed border-[#DDE3DD] hover:border-[#2F6B4F] rounded-3xl p-10 text-center mb-8 bg-[#F7F8F3] transition-colors">
              <div className="w-12 h-12 rounded-2xl bg-[#D8E8DC] text-[#2F6B4F] flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>

              {resumeFormData.file ? (
                <div className="mb-2">
                  <p className="text-sm font-bold text-[#17221B]">{resumeFormData.file.name}</p>
                  <p className="text-xs text-[#667168] mt-0.5">{(resumeFormData.file.size / 1024 / 1024).toFixed(2)} MB</p>
                  <button
                    onClick={() => setResumeFormData(prev => ({ ...prev, file: null }))}
                    className="text-rose-600 text-xs hover:underline mt-3 font-semibold"
                  >
                    Remove Selected File
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-sm font-semibold text-[#17221B] mb-1">Drag and drop your resume file</p>
                  <p className="text-xs text-[#667168] mb-4">Supports PDF and DOCX formats (up to 10MB)</p>
                  <label
                    data-cursor="UPLOAD"
                    className="inline-block px-5 py-2.5 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold cursor-pointer transition-colors shadow-sm"
                  >
                    Select Local File
                    <input
                      type="file"
                      className="hidden"
                      accept=".pdf,.docx,.doc"
                      onChange={(e) => {
                        if (e.target.files[0]) {
                          handleResumeInputChange('file', e.target.files[0]);
                        }
                      }}
                    />
                  </label>
                </>
              )}
            </div>

            {/* Target Settings */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
              <div>
                <label className="block text-xs font-mono uppercase text-[#667168] mb-2 font-semibold">
                  Interview Track
                </label>
                <select
                  value={resumeFormData.interviewType}
                  onChange={(e) => handleResumeInputChange('interviewType', e.target.value)}
                  className="w-full p-3.5 bg-[#F7F8F3] border border-[#DDE3DD] rounded-2xl text-[#17221B] text-xs focus:outline-none focus:border-[#2F6B4F]"
                >
                  <option value="Technical">Technical Architecture</option>
                  <option value="HR">HR / Leadership Culture</option>
                  <option value="Behavioral">Behavioral Competencies</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-[#667168] mb-2 font-semibold">
                  Seniority Calibration
                </label>
                <select
                  value={resumeFormData.difficulty}
                  onChange={(e) => handleResumeInputChange('difficulty', e.target.value)}
                  className="w-full p-3.5 bg-[#F7F8F3] border border-[#DDE3DD] rounded-2xl text-[#17221B] text-xs focus:outline-none focus:border-[#2F6B4F]"
                >
                  <option value="Easy">Standard</option>
                  <option value="Medium">Rigorous (Mid-Senior)</option>
                  <option value="Hard">Advanced (Lead/Director)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-[#667168] mb-2 font-semibold">
                  Question Count
                </label>
                <input
                  type="number"
                  min="1"
                  max="15"
                  value={resumeFormData.numberOfQuestions}
                  onChange={(e) => handleResumeInputChange('numberOfQuestions', parseInt(e.target.value))}
                  className="w-full p-3.5 bg-[#F7F8F3] border border-[#DDE3DD] rounded-2xl text-[#17221B] text-xs focus:outline-none focus:border-[#2F6B4F] font-mono"
                />
              </div>
            </div>

            <button
              onClick={handleGenerateResumeQuestions}
              disabled={isGenerating || !resumeFormData.file}
              data-cursor="SYNTHESIZE"
              className={`w-full py-4 px-6 rounded-2xl font-semibold text-xs tracking-tight transition-all duration-200 flex items-center justify-center gap-2 ${
                !isGenerating && resumeFormData.file
                  ? 'bg-[#2F6B4F] hover:bg-[#25563e] text-white shadow-sm hover:shadow-md'
                  : 'bg-[#DDE3DD] text-[#8C968E] cursor-not-allowed'
              }`}
            >
              {isGenerating ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>Parsing Resume and Generating Questions...</span>
                </>
              ) : (
                <>
                  <span>Extract & Generate Questions</span>
                  <span>→</span>
                </>
              )}
            </button>
          </motion.div>
        )}

        {/* Generated Questions List (Editorial Card Presentation) */}
        {generatedQuestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-[#FFFFFF] rounded-3xl shadow-[0_4px_24px_rgba(23,34,27,0.02)] p-4 sm:p-6 md:p-8 border border-[#DDE3DD]"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-[#DDE3DD] gap-4">
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-[#2F6B4F] font-semibold block mb-1">
                  OUTPUT READY // {generatedQuestions.length} ITEMS
                </span>
                <h3 className="text-xl sm:text-2xl font-bold text-[#17221B]">Generated Interview Question Bank</h3>
              </div>
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                <button
                  onClick={() => handleExportQuestions('pdf')}
                  data-cursor="EXPORT"
                  className="px-3.5 py-2 rounded-xl bg-[#D8E8DC] hover:bg-[#c9dfcf] text-[#2F6B4F] text-xs font-semibold transition-colors flex items-center gap-1.5 border border-[#2F6B4F]/20 touch-target"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  <span>Export PDF</span>
                </button>
                <button
                  onClick={() => handleExportQuestions('clipboard')}
                  data-cursor="COPY"
                  className="px-3.5 py-2 rounded-xl bg-[#F7F8F3] hover:bg-[#DDE3DD] text-[#17221B] text-xs font-semibold transition-colors flex items-center gap-1.5 border border-[#DDE3DD] touch-target"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  <span>Copy Text</span>
                </button>
              </div>
            </div>

            <div id="generated-questions-export" className="space-y-4">
              {generatedQuestions.map((question, index) => (
                <div key={question.id || index} className="p-4 sm:p-6 rounded-2xl bg-[#F7F8F3] border border-[#DDE3DD]">
                  <div className="flex items-start justify-between gap-3 sm:gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="text-xs font-mono font-bold text-[#2F6B4F]">#{index + 1}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                          question.difficulty === 'Easy' ? 'bg-[#D8E8DC] text-[#2F6B4F]' :
                          question.difficulty === 'Medium' ? 'bg-amber-100 text-amber-800' :
                          'bg-rose-100 text-rose-800'
                        }`}>
                          {question.difficulty}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-white border border-[#DDE3DD] text-[#667168]">
                          {question.type}
                        </span>
                        {question.basedOn && (
                          <span className="text-xs text-[#667168] italic break-all">[{question.basedOn}]</span>
                        )}
                      </div>

                      <h4 className="text-sm sm:text-base font-bold text-[#17221B] leading-snug wrap-break-word">
                        {question.question}
                      </h4>
                    </div>

                    <div className="flex items-center space-x-1 flex-shrink-0">
                      <button
                        onClick={() => {
                          const newQuestion = prompt('Edit question content:', question.question);
                          if (newQuestion) handleEditQuestion(question.id, newQuestion);
                        }}
                        className="p-1.5 rounded-lg text-[#667168] hover:text-[#17221B] hover:bg-white transition-colors"
                        title="Edit question"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteQuestion(question.id)}
                        className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-white transition-colors"
                        title="Delete question"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {question.options && question.options.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-[#DDE3DD]">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#667168] block mb-2 font-semibold">
                        CHOICES:
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {question.options.map((opt, oi) => (
                          <div key={oi} className="p-2.5 rounded-xl bg-white border border-[#DDE3DD] text-xs text-[#17221B] flex items-center gap-2">
                            <span className="w-5 h-5 rounded-md bg-[#D8E8DC] text-[#2F6B4F] flex items-center justify-center font-mono font-bold text-[10px] flex-shrink-0">
                              {String.fromCharCode(65 + oi)}
                            </span>
                            <span>{opt}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* AI Ethical & Advisory Disclaimer */}
        <AIDisclaimer className="mt-8" />

      </div>
    </main>
  );
};

export default AIQuestionGeneratorMain;
