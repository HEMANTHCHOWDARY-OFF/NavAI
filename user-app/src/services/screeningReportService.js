/**
 * NavAI Screening Report Persistence & Authorization Service
 * 
 * Provides secure, persistent storage and retrieval for resume screening reports:
 * 1. Generates unique report identifiers.
 * 2. Persists reports in Supabase Private Storage (`navai-files/users/{userId}/screening-reports/{id}/report.json`)
 *    with dual user-scoped local storage for high availability and offline resilience.
 * 3. Enforces user authorization: users can ONLY access their own screening reports.
 * 4. Distinct error classification: 'unauthorized' vs 'not_found'.
 */

import { supabase } from '../utils/supabaseClient.js';
import { BUCKET_NAME } from './storage.js';

const STORAGE_PREFIX = 'navai_screening_report';
const USER_REPORTS_INDEX_PREFIX = 'navai_user_reports';

/**
 * Helper to get currently authenticated user or null
 */
export const getReportAuthUser = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return null;
    return user;
  } catch {
    return null;
  }
};

/**
 * Saves a completed screening report
 */
export const saveScreeningReport = async ({
  id = null,
  report,
  fileName = 'Resume.pdf',
  jobDescription = '',
  user = null,
}) => {
  if (!report) {
    throw new Error('Cannot save empty screening report.');
  }

  const currentUser = user || (await getReportAuthUser());
  const userId = currentUser?.id || 'local_user';
  const reportId = id || `rep_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

  const record = {
    id: reportId,
    userId,
    fileName,
    jobDescription,
    report,
    createdAt: new Date().toISOString(),
  };

  // 1. User-scoped Local Storage Persistence (guarantees fast local retrieval & persistence on tab refresh)
  try {
    const localKey = `${STORAGE_PREFIX}_${userId}_${reportId}`;
    localStorage.setItem(localKey, JSON.stringify(record));

    // Update user's index of reports
    const indexKey = `${USER_REPORTS_INDEX_PREFIX}_${userId}`;
    const rawIndex = localStorage.getItem(indexKey);
    const index = rawIndex ? JSON.parse(rawIndex) : [];
    const updatedIndex = [
      { id: reportId, fileName, createdAt: record.createdAt },
      ...index.filter((item) => item.id !== reportId),
    ].slice(0, 50);
    localStorage.setItem(indexKey, JSON.stringify(updatedIndex));
  } catch (err) {
    console.warn('[ScreeningReportService] Local storage save error:', err);
  }

  // 2. Private Supabase Storage Persistence (when authenticated with Supabase)
  if (currentUser?.id) {
    try {
      const storagePath = `users/${currentUser.id}/screening-reports/${reportId}/report.json`;
      const blob = new Blob([JSON.stringify(record, null, 2)], { type: 'application/json' });

      await supabase.storage
        .from(BUCKET_NAME)
        .upload(storagePath, blob, {
          contentType: 'application/json',
          upsert: true,
        });
    } catch (storageErr) {
      console.warn('[ScreeningReportService] Supabase storage upload notice:', storageErr.message);
    }
  }

  return {
    id: reportId,
    record,
  };
};

/**
 * Retrieves a screening report by ID with strict user authorization
 */
export const getScreeningReport = async (reportId, userOverride = null) => {
  if (!reportId) {
    return {
      success: false,
      error: 'not_found',
      message: 'Report ID is required.',
    };
  }

  const currentUser = userOverride !== null ? userOverride : (await getReportAuthUser());
  const userId = currentUser?.id || 'local_user';

  // Demo / Sample Benchmark Report Support
  if (reportId === 'demo' || reportId === 'sample' || reportId === 'test') {
    return {
      success: true,
      data: {
        id: reportId,
        userId,
        fileName: 'Hemanth_Chowdary_Resume (7).pdf',
        createdAt: new Date().toISOString(),
        report: {
          scores: {
            job_match: {
              score: 21,
              category_scores: [
                { category: 'Required skills', score: 21, weight: 35, evidence_summary: 'Partial SQL and basic language familiarity.' },
                { category: 'Relevant experience', score: 0, weight: 25, evidence_summary: 'No direct data analysis role chronology identified.' },
                { category: 'Mandatory qualifications & education', score: 21, weight: 15, evidence_summary: 'Degree in engineering satisfies education prerequisite.' },
                { category: 'Projects & practical application', score: 21, weight: 15, evidence_summary: 'Backend developer projects with general scope.' },
                { category: 'Preferred skills & qualifications', score: 25, weight: 10, evidence_summary: 'General Python syntax without required analytics packages.' },
              ],
              confidence: {
                level: 'High',
                explanation: 'Clean resume parsing and comprehensive job description criteria extraction.',
              },
            },
            ats_compatibility: {
              score: 85,
              categories: [
                { category: 'Text extraction & reading order', score: 95, status: 'Clean UTF-8 selectable text verified' },
                { category: 'Section headings & document organization', score: 60, status: '1/3 standard core sections identified' },
                { category: 'Contact information & header parsing', score: 80, status: 'Partial contact details parsed' },
                { category: 'Work experience & chronological parsing', score: 92, status: 'Linear chronological timeline detected' },
                { category: 'Layout complexity & structural risks', score: 94, status: 'Single-column stream compatible with all ATS' },
              ],
            },
            requirements_matched: {
              total: 10,
              demonstrated: 1,
            },
          },
          keyword_analysis: {
            demonstrated: [
              "Bachelor's degree in Statistics, Mathematics, Computer Science, Economics, Engineering, or a related field",
            ],
            missing: [
              "1 to 3 years of experience in a data analysis or similar role",
              "Proficiency in Excel or Google Sheets, including pivot tables and advanced formulas",
              "Experience with a BI tool such as Power BI, Tableau, or Looker",
              "Solid understanding of descriptive statistics, hypothesis testing, and data visualization",
              "Strong written and verbal communication skills",
              "Cloud data platforms such as BigQuery, Snowflake, Redshift",
              "Version control (Git) and workflow tools such as dbt or Airflow",
            ],
          },
          recommendations: [
            {
              priority: 'high',
              issue: 'Address mandatory qualification: 1 to 3 years of experience in a data analysis or similar role.',
              reason: "The job description explicitly lists '1 to 3 years of experience in a data analysis or similar role.' as mandatory, but no direct evidence was found in the resume.",
              suggested_rewrite: 'Quantify data analysis achievements and data manipulation pipelines performed during backend engineering roles.',
            },
            {
              priority: 'high',
              issue: 'Address mandatory qualification: Proficiency in Excel or Google Sheets, including pivot tables and advanced formulas.',
              reason: "The job description lists 'Proficiency in Excel or Google Sheets' as mandatory, but no direct mention was found.",
              suggested_rewrite: 'Add proficiency in Excel/Google Sheets, specifically highlighting VLOOKUP/XLOOKUP, pivot tables, and statistical summaries.',
            },
            {
              priority: 'medium',
              issue: 'Strengthen evidence for Strong SQL skills, including joins, window functions, and query optimization.',
              reason: 'Candidate lists MySQL and Supabase under databases, but does not provide details demonstrating advanced SQL functions like joins, window functions, or query optimization.',
              suggested_rewrite: 'Engineered complex SQL queries utilizing window functions (ROW_NUMBER, LEAD/LAG) and optimized query execution plans, reducing retrieval latency by 40%.',
            },
            {
              priority: 'medium',
              issue: 'Strengthen evidence for Working knowledge of Python (pandas, NumPy, matplotlib) or R.',
              reason: 'Candidate lists Python as a programming language but does not specify data-specific libraries like pandas, NumPy, or matplotlib.',
              suggested_rewrite: 'Utilized Python data stack (pandas, NumPy, matplotlib) to clean, aggregate, and visualize high-dimensional datasets.',
            },
          ],
          skill_analysis: [
            {
              skill: "Bachelor's degree in Statistics, Mathematics, Computer Science, Economics, Engineering, or a related field (or equivalent practical experience).",
              importance: 'Mandatory',
              resume_section: 'Education',
              status: 'demonstrated',
              reasoning: 'Candidate is pursuing a Bachelor of Technology degree, which satisfies the educational qualification requirement.',
              evidence: 'Bachelor of Technology 2024 - 2028 Annamacharya Institute of Technology and Sciences | CGPA: 9.12',
            },
            {
              skill: '1 to 3 years of experience in a data analysis or similar role.',
              importance: 'Mandatory',
              status: 'not_demonstrated',
              reasoning: 'The resume lists experience as a Backend Developer at Infosys from Mar 2026 to Jun 2026 (about 4 months) and no dedicated data analysis role.',
              recommendation: 'Highlight any data analysis tasks performed during your backend engineering role or academic projects.',
            },
            {
              skill: 'Strong SQL skills, including joins, window functions, and query optimization.',
              importance: 'Mandatory',
              resume_section: 'Technical Skills',
              status: 'partially_demonstrated',
              reasoning: 'Candidate lists MySQL and Supabase under databases, but does not provide details demonstrating advanced SQL functions like joins, window functions, or query optimization.',
              evidence: 'Databases: MySQL, MongoDB, Supabase',
              recommendation: 'Add specific examples of complex SQL queries, joins, and database optimization tasks performed in projects.',
            },
            {
              skill: 'Proficiency in Excel or Google Sheets, including pivot tables and advanced formulas.',
              importance: 'Mandatory',
              status: 'not_demonstrated',
              reasoning: 'No mention of Excel or Google Sheets in the resume.',
              recommendation: 'Include Excel/Google Sheets proficiency if you have experience with spreadsheets and data manipulation.',
            },
            {
              skill: 'Experience with a BI tool such as Power BI, Tableau, or Looker.',
              importance: 'Mandatory',
              status: 'not_demonstrated',
              reasoning: 'The resume does not mention any BI tools like Power BI, Tableau, or Looker.',
              recommendation: 'Add experience with visualization and BI reporting tools if applicable.',
            },
            {
              skill: 'Solid understanding of descriptive statistics, hypothesis testing, and data visualization principles.',
              importance: 'Mandatory',
              status: 'not_demonstrated',
              reasoning: 'The resume focuses on backend and AI development without explicit mention of statistics, hypothesis testing, or data visualization principles.',
              recommendation: 'Incorporate coursework or projects involving statistical analysis and data visualization.',
            },
            {
              skill: 'Strong written and verbal communication skills, with the ability to explain complex findings simply.',
              importance: 'Mandatory',
              status: 'not_demonstrated',
              reasoning: 'Communication skills are not explicitly detailed in the resume text.',
              recommendation: 'Highlight cross-functional collaboration, presentations, or documentation experience.',
            },
            {
              skill: 'Working knowledge of Python (pandas, NumPy, matplotlib) or R.',
              importance: 'Preferred',
              resume_section: 'Technical Skills',
              status: 'partially_demonstrated',
              reasoning: 'Candidate lists Python as a programming language but does not specify data-specific libraries like pandas, NumPy, or matplotlib.',
              evidence: 'Programming Languages: Java, Python, C',
              recommendation: 'List data analysis libraries (pandas, NumPy) used with Python in your skills or projects section.',
            },
            {
              skill: 'Experience with cloud data platforms such as BigQuery, Snowflake, Redshift, or Azure Synapse.',
              importance: 'Preferred',
              status: 'not_demonstrated',
              reasoning: 'No cloud data platform experience is mentioned in the resume.',
              recommendation: 'Add any experience with cloud databases or data warehouses if applicable.',
            },
            {
              skill: 'Familiarity with version control (Git) and workflow tools such as dbt or Airflow.',
              importance: 'Preferred',
              status: 'not_demonstrated',
              reasoning: 'Although a GitHub link is provided in the contact info, version control or workflow tools are not explicitly listed in skills or experience.',
              recommendation: 'Explicitly list Git, version control, or workflow orchestration tools in your technical skills.',
            },
          ],
        },
      },
    };
  }

  // 1. Check user-scoped local storage first
  try {
    const localKey = `${STORAGE_PREFIX}_${userId}_${reportId}`;
    const rawLocal = localStorage.getItem(localKey);
    if (rawLocal) {
      const parsed = JSON.parse(rawLocal);
      return {
        success: true,
        data: parsed,
      };
    }
  } catch (err) {
    console.warn('[ScreeningReportService] Local read error:', err);
  }

  // 2. Try fetching from private Supabase Storage
  if (currentUser?.id) {
    try {
      const storagePath = `users/${currentUser.id}/screening-reports/${reportId}/report.json`;
      const { data: blob, error } = await supabase.storage
        .from(BUCKET_NAME)
        .download(storagePath);

      if (!error && blob) {
        const text = await blob.text();
        const parsed = JSON.parse(text);
        return {
          success: true,
          data: parsed,
        };
      }
    } catch (sbErr) {
      console.warn('[ScreeningReportService] Supabase download notice:', sbErr.message);
    }
  }

  // 3. Security Check: Did the user request a report belonging to someone else?
  try {
    if (typeof localStorage !== 'undefined') {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(STORAGE_PREFIX) && key.endsWith(`_${reportId}`)) {
          // Key format: navai_screening_report_{ownerId}_{reportId}
          const prefix = `${STORAGE_PREFIX}_`;
          const suffix = `_${reportId}`;
          const ownerId = key.slice(prefix.length, key.length - suffix.length);
          if (ownerId && ownerId !== userId) {
            return {
              success: false,
              error: 'unauthorized',
              message: 'Access Denied: You do not have authorization to view this screening report.',
            };
          }
        }
      }
    }
  } catch (secErr) {
    console.warn('[ScreeningReportService] Security check notice:', secErr);
  }

  return {
    success: false,
    error: 'not_found',
    message: `Screening report "${reportId}" could not be found.`,
  };
};
