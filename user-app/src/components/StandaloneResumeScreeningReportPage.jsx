import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import { CACHE_POLICIES, queryKeys } from '../lib/queryClient';
import { getScreeningReport } from '../services/screeningReportService';
import ResumeScreeningReport from './ResumeScreeningReport';
import ApplicationDecisionGuide from './ApplicationDecisionGuide';
import ResumeScreeningReportPDF from './ResumeScreeningReportPDF';
import AppAmbientBackground from './AppAmbientBackground';
import { ThemeToggle } from '../contexts/ThemeContext';

const StandaloneResumeScreeningReportPage = () => {
  const { reportId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const {
    data: queryResult,
    isLoading: loading,
    error: queryError,
  } = useQuery({
    queryKey: queryKeys.screeningReport(user?.id, reportId),
    queryFn: () => getScreeningReport(reportId),
    enabled: Boolean(reportId),
    staleTime: CACHE_POLICIES.STATIC.staleTime,
    gcTime: CACHE_POLICIES.STATIC.gcTime,
  });

  const reportRecord = queryResult?.success && queryResult?.data ? queryResult.data : null;
  const errorType = !reportId
    ? 'not_found'
    : queryError
    ? 'error'
    : queryResult && !queryResult.success
    ? queryResult.error || 'not_found'
    : null;
  const errorMessage = !reportId
    ? 'No report ID provided.'
    : queryError
    ? queryError.message || 'Failed to load report.'
    : queryResult && !queryResult.success
    ? queryResult.message || 'Unable to retrieve screening report.'
    : '';

  const handleBackToScreener = () => {
    // 1. If opened in a new tab via window.open, attempt to close the tab
    if (window.opener && !window.opener.closed) {
      window.close();
      return;
    }

    // 2. Try window.close regardless
    try {
      window.close();
    } catch {}

    // 3. Fallback: navigate back in history if possible, or return to /app with resume-screener active
    setTimeout(() => {
      if (!window.closed) {
        if (window.history.length > 1) {
          window.history.back();
        } else {
          try {
            sessionStorage.setItem('navai_active_section', 'resume-screener');
          } catch {}
          navigate('/app');
        }
      }
    }, 100);
  };

  const handlePrint = () => {
    const cleanFileName = (reportRecord?.fileName || 'Resume_Screening_Report')
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_');

    const originalTitle = document.title;
    document.title = `NavAI_Screening_Report_${cleanFileName}`;
    window.print();
    setTimeout(() => {
      document.title = originalTitle;
    }, 1500);
  };

  // 1. Loading State
  if (loading) {
    return (
      <div className="app-shell min-h-screen bg-[#F7F8F3] text-[#17221B] flex flex-col items-center justify-center p-6 font-['Inter',sans-serif] relative overflow-x-hidden">
        <AppAmbientBackground />
        <div className="text-center max-w-sm mx-auto relative z-10">
          <div className="w-14 h-14 bg-[#D8E8DC] rounded-2xl border border-[#2F6B4F]/20 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z" stroke="#17221B" strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#2F6B4F" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="16" cy="16" r="2.5" fill="#E7B65A" />
            </svg>
          </div>
          <h2 className="text-base font-bold text-[#17221B] tracking-tight">Retrieving Screening Report</h2>
          <p className="text-xs text-[#667168] mt-1 font-mono">
            Loading verified evidence for ID: {reportId}...
          </p>
        </div>
      </div>
    );
  }

  // 2. Error / Not Found / Unauthorized State
  if (errorType || !reportRecord) {
    const isUnauthorized = errorType === 'unauthorized';

    return (
      <div className="app-shell min-h-screen bg-[#F7F8F3] text-[#17221B] flex flex-col items-center justify-center p-6 font-['Inter',sans-serif] relative overflow-x-hidden">
        <AppAmbientBackground />
        <div className="relative z-10 bg-white rounded-3xl p-8 sm:p-10 border border-[#DDE3DD] shadow-[0_4px_24px_rgba(23,34,27,0.04)] max-w-md w-full text-center">
          <div className={`w-14 h-14 mx-auto rounded-2xl flex items-center justify-center mb-4 ${
            isUnauthorized ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-700'
          }`}>
            {isUnauthorized ? (
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0 0v2m0-2h2m-2 0H10m4-9V4a2 2 0 00-2-2H8a2 2 0 00-2 2v4m12 0a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2v-8a2 2 0 012-2h12z" />
              </svg>
            ) : (
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            )}
          </div>

          <h2 className="text-lg font-bold text-[#17221B] tracking-tight">
            {isUnauthorized ? 'Access Denied' : 'Report Not Found'}
          </h2>

          <p className="text-xs text-[#667168] mt-2 leading-relaxed">
            {errorMessage || (isUnauthorized
              ? 'You do not have authorization to view this screening report.'
              : `The screening report "${reportId}" could not be located.`)}
          </p>

          <div className="mt-6 flex flex-col gap-2">
            <button
              type="button"
              onClick={handleBackToScreener}
              className="w-full py-2.5 px-4 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold tracking-tight transition-colors shadow-sm cursor-pointer"
            >
              Return to Resume Screener
            </button>
            <Link
              to="/landing"
              className="text-xs text-[#667168] hover:text-[#17221B] py-1.5 transition-colors"
            >
              NavAI Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { report, fileName, createdAt } = reportRecord;
  const formattedDate = createdAt
    ? new Date(createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return (
    <div className="app-shell min-h-screen bg-[#F7F8F3] text-[#17221B] font-['Inter',sans-serif] selection:bg-[#D8E8DC] selection:text-[#17221B] relative overflow-x-hidden">
      <AppAmbientBackground />
      {/* Clean Print Stylesheet - Suppresses browser headers, URLs, and localhost */}
      <style>{`
        @media print {
          @page {
            margin: 0;
            size: A4 portrait;
          }
          body {
            margin: 0 !important;
            padding: 0 !important;
            background-color: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print, header, #screening-report-content {
            display: none !important;
          }
          #navai-dedicated-pdf-export {
            display: block !important;
            position: static !important;
            width: 794px !important;
            margin: 0 auto !important;
            background-color: #ffffff !important;
          }
          .pdf-page-break-after {
            page-break-after: always !important;
            break-after: page !important;
          }
          .pdf-avoid-break {
            break-inside: avoid !important;
            page-break-inside: avoid !important;
          }
        }
      `}</style>

      {/* Top Standalone Header Bar */}
      <header className="no-print sticky top-0 z-40 bg-white/90 dark:bg-[#121110]/90 backdrop-blur-md border-b border-[#DDE3DD] dark:border-white/[0.16]">
        <div className="max-w-6xl mx-auto px-6 py-3.5 flex items-center justify-between gap-4">
          {/* Brand & Context */}
          <div className="flex items-center gap-3">
            <Link to="/app" className="flex items-center gap-2 text-[#17221B] font-bold text-sm tracking-tight hover:opacity-80 transition-opacity">
              <div className="w-8 h-8 bg-[#D8E8DC] rounded-xl flex items-center justify-center text-[#2F6B4F]">
                <svg viewBox="0 0 32 32" className="w-4 h-4" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z" stroke="#17221B" strokeWidth="1.5" strokeLinejoin="round" />
                  <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#2F6B4F" strokeWidth="1.5" strokeLinecap="round" />
                  <circle cx="16" cy="16" r="2.5" fill="#E7B65A" />
                </svg>
              </div>
              <span>NavAI</span>
            </Link>

            {formattedDate && (
              <span className="hidden sm:inline-block text-[11px] text-[#667168] font-mono">
                {formattedDate}
              </span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <button
              type="button"
              onClick={handleBackToScreener}
              className="px-3.5 py-1.5 rounded-xl border border-[#DDE3DD] bg-white hover:bg-[#F7F8F3] text-xs font-semibold text-[#17221B] transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
              title="Return to the Resume Screener workspace"
            >
              <span>←</span>
              <span>Back to Screener</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="px-4 py-1.5 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold tracking-tight transition-all flex items-center gap-2 shadow-[0_2px_8px_rgba(47,107,79,0.2)] cursor-pointer"
              title="Print report or save as a publication-ready PDF"
            >
              <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              <span>Print / Save as PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Report Container - Displays the Complete Interactive Verified Report on Screen */}
      <main id="screening-report-content" className="relative z-10 max-w-6xl mx-auto p-4 sm:p-6 md:p-10 print-container">
        {/* Document Header */}
        <div className="pb-5 mb-6 border-b border-[#DDE3DD] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-[#D8E8DC] rounded-xl flex items-center justify-center text-[#2F6B4F] flex-shrink-0">
              <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z" stroke="#17221B" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#2F6B4F" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="16" cy="16" r="2.5" fill="#E7B65A" />
              </svg>
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-[#17221B] tracking-tight">NavAI Verified Resume Screening Report</h1>
              <p className="text-xs text-[#667168]">Official deterministic evaluation · {fileName || 'Uploaded Resume'}</p>
            </div>
          </div>
          {formattedDate && (
            <span className="text-xs font-mono text-[#667168]">
              Evaluation Date: {formattedDate}
            </span>
          )}
        </div>

        {/* Application Decision Guide */}
        <div className="mb-6 break-inside-avoid">
          <ApplicationDecisionGuide
            currentScore={report?.scores?.job_match?.score ?? null}
          />
        </div>

        {/* The Complete Interactive Report */}
        <ResumeScreeningReport
          report={report}
          fileName={fileName}
          hasJobDescription={true}
          isStandalone={true}
          allSectionsVisible={true}
        />
      </main>

      {/* Dedicated A4 Print & PDF Document (Hidden on screen, captured during export/print) */}
      <div id="navai-dedicated-pdf-export" style={{ display: 'none' }}>
        <ResumeScreeningReportPDF
          report={report}
          fileName={fileName}
          formattedDate={formattedDate}
        />
      </div>
    </div>
  );
};

export default StandaloneResumeScreeningReportPage;
