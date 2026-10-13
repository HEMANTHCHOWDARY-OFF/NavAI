import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useCredits } from '../contexts/CreditContext';
import { useSidebar } from '../contexts/SidebarContext';
import AIDisclaimer from './AIDisclaimer';
import ThinkingOrbPill from './ThinkingOrbPill';
import { screenResumeWithGemini } from '../utils/geminiService';
import { listUserResumes, BUCKET_NAME } from '../services/storage';
import { supabase } from '../utils/supabaseClient';
import { careerMetricsService } from '../services/careerMetricsService';
import { validateJobDescription, INVALID_JOB_DESCRIPTION_MESSAGE } from '../utils/jobDescriptionValidator';
import { saveScreeningReport } from '../services/screeningReportService';

const ResumeScreenerMain = () => {
  const { isCollapsed } = useSidebar();
  const { user, api } = useAuth();
  const { consume } = useCredits();
  const [uploadedFile, setUploadedFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [atsScore, setAtsScore] = useState(null);
  const [keywords, setKeywords] = useState([]);
  const [overallScore, setOverallScore] = useState(null);
  const [feedback, setFeedback] = useState([]);
  const [jobMatchScore, setJobMatchScore] = useState(null);
  const [missingKeywords, setMissingKeywords] = useState([]);
  const [jobMatchFeedback, setJobMatchFeedback] = useState([]);
  const [screeningReport, setScreeningReport] = useState(null);
  const [currentReportId, setCurrentReportId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [savedResumes, setSavedResumes] = useState([]);
  const [processingState, setProcessingState] = useState('ready'); // ready, validating, extracting, matching, calculating, completed, invalid_input, analysis_failed
  const [processingMessage, setProcessingMessage] = useState('');
  const activeRequestIdRef = useRef(0);

  useEffect(() => {
    if (user?.id) {
      listUserResumes().then(resumes => setSavedResumes(resumes || [])).catch(() => {});
    }
  }, [user]);

  const applyResult = (result, reportId = null) => {
    setAtsScore(result.atsScore);
    setKeywords(result.keywords || []);
    setOverallScore(result.overallScore);
    setFeedback(result.feedback || []);
    setJobMatchScore(result.jobMatchScore ?? null);
    setMissingKeywords(result.missingKeywords || []);
    setJobMatchFeedback(result.jobMatchFeedback || []);
    setScreeningReport(result.report || null);
    setCurrentReportId(reportId || null);

    if (result.atsScore !== undefined && result.atsScore !== null) {
      careerMetricsService.recordResumeScreening(user?.id, {
        atsScore: result.atsScore,
        fileName: uploadedFile?.name || 'Resume.pdf',
      });
    }
  };

  const handleSelectStoredResume = async (resume) => {
    setError(null);
    setLoading(true);
    try {
      const { data: blob, error: dlErr } = await supabase.storage
        .from(BUCKET_NAME)
        .download(resume.storage_path);

      if (dlErr || !blob) throw new Error(dlErr?.message || 'Could not fetch saved resume.');

      const file = new File([blob], resume.file_name, { type: resume.file_type });
      setUploadedFile(file);
    } catch (err) {
      console.error('Error loading saved resume:', err);
      setError(`Failed to select stored resume: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      setError(null);
      setProcessingState('ready');
    }
  };

  const handleClearFile = () => {
    setUploadedFile(null);
    const input = document.getElementById('resume-upload');
    if (input) input.value = '';
    const inputChange = document.getElementById('resume-upload-change');
    if (inputChange) inputChange.value = '';
  };

  const handleRunAnalysis = async () => {
    // Stage 1: Pre-validation checks
    if (!uploadedFile) {
      setError('Please upload or select a resume in Step 01.');
      setProcessingState('invalid_input');
      return;
    }
    if (!jobDescription || !jobDescription.trim()) {
      setError('Job description is required (Step 02). Please paste the target job description before generating the report.');
      setProcessingState('invalid_input');
      return;
    }

    // Stage 2: Strict Job Description Validation (Frontend safeguard)
    const jdCheck = validateJobDescription(jobDescription);
    if (!jdCheck.isValid) {
      setError(jdCheck.error || INVALID_JOB_DESCRIPTION_MESSAGE);
      setProcessingState('invalid_input');
      return;
    }

    // Clear previous reports so failed new screenings never show stale reports
    setScreeningReport(null);
    setCurrentReportId(null);
    setJobMatchScore(null);
    setAtsScore(null);
    setOverallScore(null);
    setKeywords([]);
    setFeedback([]);
    setMissingKeywords([]);
    setJobMatchFeedback([]);
    setError(null);
    setLoading(true);

    const requestId = ++activeRequestIdRef.current;
    setProcessingState('validating');
    setProcessingMessage('Validating input parameters...');

    try {
      // Server-authoritative credit deduction ONLY after input validation passes
      const deduction = await consume('RESUME_SCREENING', {
        source: 'manual_trigger',
        fileName: uploadedFile.name,
        hasJobDescription: true,
      });

      if (!deduction?.success) {
        setLoading(false);
        setProcessingState('ready');
        return;
      }

      if (activeRequestIdRef.current !== requestId) return;

      setProcessingState('extracting');
      setProcessingMessage('Extracting resume content & structure...');

      // Execute 3-layer deterministic screening pipeline
      const result = await screenResumeWithGemini(uploadedFile, jobDescription.trim());

      if (activeRequestIdRef.current !== requestId) return;

      setProcessingState('calculating');
      setProcessingMessage('Computing verified scores and rubric metrics...');

      // Persist completed screening report with unique ID for standalone viewing
      const reportId = `rep_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      await saveScreeningReport({
        id: reportId,
        report: result.report,
        fileName: uploadedFile.name,
        jobDescription: jobDescription.trim(),
        user,
      });

      applyResult(result, reportId);
      setProcessingState('completed');
      setProcessingMessage('');
    } catch (err) {
      if (activeRequestIdRef.current !== requestId) return;
      console.warn('Screening pipeline error:', err);
      setError(err.message || 'Analysis failed. Please check document format and try again.');
      setProcessingState('analysis_failed');
      setProcessingMessage('');
    } finally {
      if (activeRequestIdRef.current === requestId) {
        setLoading(false);
      }
    }
  };

  const handleNewAnalysis = () => {
    handleClearFile();
    setJobDescription('');
    setAtsScore(null);
    setKeywords([]);
    setOverallScore(null);
    setFeedback([]);
    setJobMatchScore(null);
    setMissingKeywords([]);
    setJobMatchFeedback([]);
    setScreeningReport(null);
    setCurrentReportId(null);
    setError(null);
    setProcessingState('ready');
    setProcessingMessage('');
  };

  const isReadyToAnalyze = Boolean(uploadedFile && jobDescription && jobDescription.trim().length > 0);
  const hasResults = atsScore !== null && screeningReport !== null;

  return (
    <main className={`flex-1 pt-20 ml-0 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'} transition-all duration-300 ease-in-out bg-[#F7F8F3] dark:bg-[#050505] min-h-screen text-[#17221B] dark:text-[#F5F3F0] font-['Inter',sans-serif]`}>
      <div className="p-6 md:p-10 max-w-6xl mx-auto">

        {/* Page header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-[#17221B] tracking-tight">Resume Screener</h1>
              <p className="text-sm text-[#667168] mt-0.5">
                Upload your resume and provide the target job description to run an evidence-based ATS audit and job match analysis.
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-start gap-2.5 p-3 rounded-xl bg-[#F7F8F3] border border-[#DDE3DD]">
            <svg className="w-3.5 h-3.5 text-[#2F6B4F] flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-xs text-[#667168] leading-relaxed">
              Powered by NavAI Intelligent Resume Screening Engine: 10-phase evidence-based audit, ATS formatting analysis, and transparent requirement matching.
            </p>
          </div>
        </div>

        {/* Input Row: Upload + Job Description side by side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

          {/* Card 1: Upload Dropzone */}
          <div className="bg-[#FFFFFF] rounded-3xl p-6 sm:p-8 border border-[#DDE3DD] shadow-[0_4px_24px_rgba(23,34,27,0.03)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-[#D8E8DC] text-[#2F6B4F] rounded-xl flex items-center justify-center font-bold">
                    ↑
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-[#17221B] tracking-tight">Upload Document</h2>
                    <p className="text-xs text-[#667168]">PDF, DOCX format up to 10MB</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#F7F8F3] border border-[#2F6B4F]/30 text-[#2F6B4F] font-semibold">
                  Step 01 · Required
                </span>
              </div>

              {uploadedFile ? (
                <div className="border-2 border-[#2F6B4F]/30 bg-[#F7F8F3]/60 rounded-2xl p-6 text-center mt-4">
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-[#D8E8DC] text-[#2F6B4F] flex items-center justify-center mb-3">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.5L19 7.5V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#D8E8DC] text-[#2F6B4F] text-[10px] font-mono font-semibold mb-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2F6B4F]" />
                    Document Attached
                  </div>
                  <p className="text-sm font-bold text-[#17221B] break-all max-w-full px-2">
                    {uploadedFile.name}
                  </p>
                  <p className="text-xs text-[#667168] mt-1 font-mono">
                    {uploadedFile.size ? `${(uploadedFile.size / 1024).toFixed(1)} KB` : 'Attached'}
                  </p>

                  <div className="flex items-center justify-center gap-2 mt-4">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="resume-upload-change"
                      disabled={loading}
                    />
                    <label
                      htmlFor="resume-upload-change"
                      className="cursor-pointer px-3 py-1.5 rounded-xl border border-[#DDE3DD] bg-white text-[#2F6B4F] hover:bg-[#D8E8DC]/40 text-xs font-medium transition-colors"
                    >
                      Change File
                    </label>
                    <button
                      type="button"
                      onClick={handleClearFile}
                      disabled={loading}
                      className="px-3 py-1.5 rounded-xl border border-[#DDE3DD] bg-white text-rose-600 hover:bg-rose-50 text-xs font-medium transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border-2 border-dashed border-[#DDE3DD] rounded-2xl p-8 text-center bg-[#F7F8F3]/50 hover:bg-[#F7F8F3] hover:border-[#2F6B4F]/40 transition-colors mt-4">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="resume-upload"
                    disabled={loading}
                  />
                  <label
                    htmlFor="resume-upload"
                    data-cursor="UPLOAD"
                    className="cursor-pointer flex flex-col items-center"
                  >
                    <svg className="w-10 h-10 text-[#667168] mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                    </svg>
                    <span className="text-xs sm:text-sm text-[#2F6B4F] font-semibold hover:underline">
                      Select resume file or drop here
                    </span>
                    <span className="text-[11px] text-[#667168] mt-1 font-mono">Selectable text required (PDF, DOCX)</span>
                  </label>
                </div>
              )}

              {/* Saved Resume Reuse Selector (Zero Duplicate Storage) */}
              {savedResumes && savedResumes.length > 0 && (
                <div className="mt-4 pt-3 border-t border-[#DDE3DD]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono text-[#667168] uppercase tracking-wider font-semibold">
                      Reuse Saved Resume (Storage)
                    </span>
                    <span className="text-[10px] font-mono text-[#2F6B4F] bg-[#D8E8DC] px-2 py-0.5 rounded-full">
                      {savedResumes.length}/2 Stored
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {savedResumes.map((r) => {
                      const isSelected = uploadedFile?.name === r.file_name;
                      return (
                        <button
                          key={r.id}
                          type="button"
                          disabled={loading}
                          onClick={() => handleSelectStoredResume(r)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition-colors ${
                            isSelected
                              ? 'bg-[#D8E8DC] border-[#2F6B4F] text-[#2F6B4F] font-semibold shadow-sm'
                              : 'bg-white hover:bg-[#D8E8DC]/50 text-[#17221B] border-[#DDE3DD]'
                          }`}
                        >
                          <svg className="w-3.5 h-3.5 text-[#2F6B4F]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.5L19 7.5V19a2 2 0 01-2 2z" />
                          </svg>
                          <span className="truncate max-w-[120px]">{r.file_name}</span>
                          {isSelected && <span className="text-[10px] text-[#2F6B4F]">✓</span>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Card 2: Job Description Input */}
          <div className="bg-[#FFFFFF] rounded-3xl p-6 sm:p-8 border border-[#DDE3DD] shadow-[0_4px_24px_rgba(23,34,27,0.03)] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-[#D8E8DC] text-[#2F6B4F] rounded-xl flex items-center justify-center font-bold text-sm">
                  JD
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#17221B] tracking-tight">Job Description</h2>
                  <p className="text-xs text-[#667168]">Required — Target role to audit against</p>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#F7F8F3] border border-[#2F6B4F]/30 text-[#2F6B4F] font-semibold">
                Step 02 · Required
              </span>
            </div>

            <textarea
              id="job-description-input"
              value={jobDescription}
              onChange={(e) => {
                setJobDescription(e.target.value);
                if (error) setError(null);
              }}
              placeholder={`Paste the target job description here (Required)...\n\ne.g. We are looking for a Senior Backend Engineer with 5+ years of experience in Node.js, PostgreSQL, and cloud infrastructure (AWS/GCP). Responsibilities include designing scalable microservices, leading API architecture reviews, and mentoring junior engineers...`}
              disabled={loading}
              rows={10}
              className={`flex-1 w-full resize-none rounded-2xl border p-4 text-xs text-[#17221B] placeholder-[#9BA89E] font-mono leading-relaxed focus:outline-none transition-colors ${
                error && !jobDescription.trim()
                  ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500'
                  : 'border-[#DDE3DD] bg-[#F7F8F3]/60 focus:border-[#2F6B4F] focus:bg-white'
              }`}
            />

            <div className="flex items-center justify-between mt-3">
              <p className="text-[10px] text-[#9BA89E] font-mono">
                {jobDescription.trim().length > 0
                  ? `${jobDescription.trim().split(/\s+/).length} words · ready for match analysis`
                  : 'Paste role description to enable match scoring & keyword gap analysis'}
              </p>
              {jobDescription.length > 0 && (
                <button
                  type="button"
                  onClick={() => setJobDescription('')}
                  className="text-[10px] font-mono text-[#667168] hover:text-rose-500 transition-colors"
                >
                  Clear ✕
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Error notification if any */}
        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-rose-700 animate-fadeIn">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 flex-shrink-0 mt-0.5 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="text-xs">
                <p className="font-semibold">{error}</p>
              </div>
            </div>
            {processingState === 'analysis_failed' && (
              <button
                type="button"
                onClick={handleRunAnalysis}
                className="px-3.5 py-1.5 rounded-xl bg-white border border-rose-300 text-rose-700 hover:bg-rose-100 text-xs font-semibold transition-colors flex-shrink-0 shadow-sm"
              >
                Retry Analysis ↻
              </button>
            )}
          </div>
        )}

        {/* Step 03: Analyze Action Banner */}
        <div className="bg-[#FFFFFF] rounded-3xl p-6 sm:p-7 border border-[#DDE3DD] shadow-[0_4px_24px_rgba(23,34,27,0.03)] mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 w-full md:w-auto">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm transition-colors ${
              isReadyToAnalyze ? 'bg-[#D8E8DC] text-[#2F6B4F]' : 'bg-[#F0F2EF] text-[#667168]'
            }`}>
              {isReadyToAnalyze ? '✓' : '03'}
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[#17221B]">
                {loading
                  ? (processingMessage || 'Screening in progress...')
                  : isReadyToAnalyze
                  ? 'Ready for screening audit'
                  : 'Complete Steps 01 & 02 to analyze'}
              </h3>
              <p className="text-xs text-[#667168]">
                {loading
                  ? 'Executing 3-layer deterministic screening: validation → structured extraction → mathematical scoring.'
                  : !uploadedFile && !jobDescription.trim()
                  ? 'Upload your resume in Step 01 and paste the job description in Step 02.'
                  : !uploadedFile
                  ? 'Step 01 required: Please upload or select a resume file.'
                  : !jobDescription.trim()
                  ? 'Step 02 required: Please paste the target job description to match against.'
                  : '1 credit will be used · Neural ATS audit, keyword gap analysis, and requirement match will be computed.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            {(uploadedFile || jobDescription) && (
              <button
                type="button"
                onClick={handleNewAnalysis}
                disabled={loading}
                className="px-4 py-2.5 rounded-xl border border-[#DDE3DD] text-[#667168] hover:text-[#17221B] hover:bg-[#F7F8F3] text-xs font-medium transition-colors"
              >
                Reset All
              </button>
            )}
            <button
              type="button"
              onClick={handleRunAnalysis}
              disabled={loading || !isReadyToAnalyze}
              className={`px-7 py-3 rounded-xl text-xs font-semibold tracking-tight transition-all flex items-center justify-center gap-2 shadow-sm ${
                isReadyToAnalyze && !loading
                  ? 'bg-[#2F6B4F] hover:bg-[#25563e] text-white shadow-[0_4px_16px_rgba(47,107,79,0.25)] cursor-pointer'
                  : 'bg-[#E5E9E5] text-[#9BA89E] cursor-not-allowed'
              }`}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <ThinkingOrbPill state="searching" size={20} text={processingMessage || 'Screening...'} />
                </div>
              ) : (
                <>
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span>Analyze Resume</span>
                  <span>→</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Results Section: Display only the two options without the inline report */}
        <AnimatePresence>
          {hasResults && (
            <motion.div
              key="screener-results-actions"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
              className="flex flex-wrap items-center justify-center gap-3 my-8"
            >
              {currentReportId && (
                <button
                  type="button"
                  onClick={() => window.open(`/resume-screener/report/${currentReportId}`, '_blank')}
                  data-cursor="VIEW_REPORT"
                  className="bg-[#2F6B4F] hover:bg-[#25563e] text-white px-7 py-3 rounded-full text-xs sm:text-sm font-semibold tracking-tight shadow-[0_4px_16px_rgba(47,107,79,0.25)] transition-all inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>View Report</span>
                  <span className="text-sm font-bold">↗</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleNewAnalysis}
                data-cursor="RESET"
                className="bg-white hover:bg-[#F7F8F3] text-[#17221B] border border-[#DDE3DD] px-7 py-3 rounded-full text-xs sm:text-sm font-semibold tracking-tight transition-all inline-flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <span>Analyze Another Resume</span>
                <span>→</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
};

export default ResumeScreenerMain;
