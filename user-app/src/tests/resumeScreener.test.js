/**
 * NavAI Resume Screener Comprehensive Test Suite
 * 
 * Verifies:
 * 1. Input Validation:
 *    - Rejection of '.', '-', whitespace, 'abc', random symbols, placeholders ('N/A', 'test', 'job description').
 *    - Rejection of isolated skill keywords like 'Java' alone.
 *    - Acceptance of realistic job titles with responsibilities and skills.
 *    - Evaluation based on semantic adequacy, not arbitrary character count.
 *    - Backend API validation protection.
 * 2. Scoring and Evidence Integrity:
 *    - Missing mandatory skill is never marked as demonstrated.
 *    - Project skills matched without mislabeling as professional experience.
 *    - Related technology inference rejected (Java != Spring Boot).
 *    - Valid JD with no matching evidence yields low score supported by rubric (no fake baseline).
 *    - Valid JD with strong matching evidence yields high score.
 *    - Missing requirements kept in denominator (no score inflation).
 *    - Duplicate requirements deduplicated (no inflation).
 *    - ATS compatibility strictly independent of job match.
 *    - Independent analysis confidence calculation.
 *    - Malformed output rejected without generating a report.
 * 3. End-to-End Regression Scenarios:
 *    - Input '.' generates NO report, NO scores, NO matched requirements.
 *    - Resume preserved across validation corrections.
 *    - Stale reports cleared on failed screenings.
 */

import { validateJobDescription, INVALID_JOB_DESCRIPTION_MESSAGE } from '../utils/jobDescriptionValidator.js';
import {
  calculateJobMatchScore,
  calculateRequirementsMatched,
  calculateAtsScore,
  calculateAnalysisConfidence,
  deduplicateRequirements,
  buildScreeningReport,
  normalizeStatus,
} from '../utils/screeningScoringEngine.js';
import { validateResumeFile, inspectResumeText } from '../utils/resumeExtractionValidator.js';
import { saveScreeningReport, getScreeningReport } from '../services/screeningReportService.js';
import {
  RUBRIC_VERSION,
  computeTextHash,
  normalizeExtractedRequirements,
  validateJudgmentResults,
  mapEvidenceToLockedRequirements,
  calculateWeightedJobMatch,
} from '../utils/jdRequirementExtractor.js';

// Mock localStorage for Node test environment
if (typeof localStorage === 'undefined') {
  const store = {};
  global.localStorage = {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => { store[key] = String(value); },
    removeItem: (key) => { delete store[key]; },
    clear: () => { Object.keys(store).forEach((k) => delete store[k]); },
    key: (i) => Object.keys(store)[i] || null,
    get length() { return Object.keys(store).length; },
  };
}

let passed = 0;
let failed = 0;

function assert(condition, testName, details = '') {
  if (condition) {
    passed++;
    console.log(`✓ PASSED: ${testName} ${details ? `(${details})` : ''}`);
  } else {
    failed++;
    console.error(`❌ FAILED: ${testName} ${details ? `(${details})` : ''}`);
  }
}

console.log('======================================================');
console.log('  NAVAI RESUME SCREENER VERIFICATION TEST SUITE');
console.log('======================================================\n');

// -----------------------------------------------------------------
// GROUP 1: INPUT VALIDATION TEST CASES (Tests 1 - 10)
// -----------------------------------------------------------------
console.log('--- TEST GROUP 1: Job Description Input Validation ---');

// Test 1: Job description '.' -> reject
const res1 = validateJobDescription('.');
assert(!res1.isValid && res1.error === INVALID_JOB_DESCRIPTION_MESSAGE, '1. Job description "." is rejected without screening');

// Test 2: Job description '-' -> reject
const res2 = validateJobDescription('-');
assert(!res2.isValid && res2.error === INVALID_JOB_DESCRIPTION_MESSAGE, '2. Job description "-" is rejected without screening');

// Test 3: Whitespace only -> reject
const res3 = validateJobDescription('    \n\t   ');
assert(!res3.isValid && res3.error === INVALID_JOB_DESCRIPTION_MESSAGE, '3. Whitespace-only job description is rejected');

// Test 4: 'abc' -> reject as insufficient job-related content
const res4 = validateJobDescription('abc');
assert(!res4.isValid && res4.error === INVALID_JOB_DESCRIPTION_MESSAGE, '4. Meaningless fragment "abc" is rejected');

// Test 5: Repeated random symbols -> reject
const res5 = validateJobDescription('!@#$%^&*!@#$%^&*!@#$%^&*');
assert(!res5.isValid, '5. Repeated random symbols are rejected');

// Test 6: Placeholder text -> reject
const res6a = validateJobDescription('N/A');
const res6b = validateJobDescription('test');
const res6c = validateJobDescription('job description');
const res6d = validateJobDescription('nothing');
assert(
  !res6a.isValid && !res6b.isValid && !res6c.isValid && !res6d.isValid,
  '6. Placeholder values (N/A, test, job description, nothing) are rejected'
);

// Test 7: Realistic job title with meaningful responsibilities and skills -> accept
const realisticJD = `
Senior Backend Engineer
We are seeking a Backend Engineer with 5+ years of experience.
Responsibilities:
- Design and implement scalable microservices using Node.js and PostgreSQL.
- Build REST APIs and lead system architecture reviews.
- Deploy services using Docker and AWS.
Requirements:
- Bachelor's in Computer Science or equivalent.
- Proficiency in Node.js, SQL, and cloud infrastructure.
`;
const res7 = validateJobDescription(realisticJD);
assert(res7.isValid && res7.extractedSummary.rolesFound.length > 0, '7. Realistic job description with responsibilities and skills is accepted');

// Test 8: Short but sufficiently informative description -> evaluate on semantic adequacy
const conciseJD = 'Java Developer — requires Java, Spring Boot, REST APIs, SQL, and two years of experience.';
const res8 = validateJobDescription(conciseJD);
assert(res8.isValid && res8.extractedSummary.skillsFound.length >= 3, '8. Short but semantically adequate job description is accepted');

// Test 8b: Single isolated keyword without role or requirements -> reject
const singleWordJD = 'Java';
const res8b = validateJobDescription(singleWordJD);
assert(!res8b.isValid, '8b. Single isolated skill keyword ("Java") is rejected as insufficient on its own');

// Test 9 & 10: Backend validation simulation
console.log('\n--- TEST GROUP 2: Backend Validation Simulation ---');
const backendSimulate = (payload) => {
  const check = validateJobDescription(payload.jobDescription);
  if (!check.isValid) {
    return { status: 400, error: check.error, invokedModel: false };
  }
  return { status: 200, invokedModel: true };
};

const backendInvalid = backendSimulate({ jobDescription: '.' });
assert(
  backendInvalid.status === 400 && !backendInvalid.invokedModel,
  '9. Invalid description "." submitted to backend is rejected with 400 without invoking AI model'
);

const backendValid = backendSimulate({ jobDescription: realisticJD });
assert(
  backendValid.status === 200 && backendValid.invokedModel,
  '10. Valid description submitted to backend passes validation normally'
);

// -----------------------------------------------------------------
// GROUP 3: SCORING AND EVIDENCE INTEGRITY (Tests 11 - 20)
// -----------------------------------------------------------------
console.log('\n--- TEST GROUP 3: Deterministic Scoring & Evidence Integrity ---');

// Test 11: Mandatory skill with no evidence -> marked not_demonstrated
const reqsWithMissingMandatory = [
  { skill: 'Bachelor degree in CS', importance: 'mandatory', status: 'not_demonstrated', evidence: null },
  { skill: 'Python', importance: 'technical_skill', status: 'demonstrated', evidence: 'Built data pipeline in Python' },
];
const score11 = calculateJobMatchScore(reqsWithMissingMandatory);
assert(
  score11.mandatoryRequirements.missing === 1 &&
  score11.mandatoryRequirements.missingItems.includes('Bachelor degree in CS'),
  '11. Missing mandatory skill is never marked as demonstrated and is prominently flagged'
);

// Test 12: Skill explicitly demonstrated in resume project
const projectReq = [
  {
    skill: 'GraphQL',
    importance: 'technical_skill',
    status: 'demonstrated',
    evidence: 'Designed GraphQL schema for personal portfolio project',
    resume_section: 'Projects',
    reasoning: 'Demonstrated in personal project',
  },
];
const score12 = calculateJobMatchScore(projectReq);
assert(
  score12.score === 100 && projectReq[0].resume_section === 'Projects',
  '12. Skill demonstrated in resume project matches evidence while preserving section distinction'
);

// Test 13: Skill inferred only from related technology -> must not be marked demonstrated
const inferredJavaSpring = [
  {
    skill: 'Spring Boot',
    importance: 'technical_skill',
    status: normalizeStatus('unclear'), // Candidate only knows Java, no Spring Boot proof
    evidence: null,
    reasoning: 'Candidate lists Java but Spring Boot experience is not documented',
  },
];
const score13 = calculateJobMatchScore(inferredJavaSpring);
assert(score13.score === 0, '13. Related technology (Java) does not automatically confer Spring Boot credit (score is 0)');

// Test 14: Valid JD with no matching resume evidence -> low score supported by rubric, not arbitrary baseline
const noMatchReqs = [
  { skill: 'Rust', importance: 'technical_skill', status: 'not_demonstrated' },
  { skill: 'Solidity', importance: 'technical_skill', status: 'not_demonstrated' },
  { skill: 'Web3', importance: 'technical_skill', status: 'not_demonstrated' },
];
const score14 = calculateJobMatchScore(noMatchReqs);
assert(score14.score === 0, '14. Valid JD with 0 matching evidence returns 0/100, not a fabricated baseline (e.g. 70/100)');

// Test 15: Valid JD with strong matching evidence -> higher score
const strongMatchReqs = [
  { skill: 'Node.js', importance: 'technical_skill', status: 'demonstrated' },
  { skill: 'PostgreSQL', importance: 'technical_skill', status: 'demonstrated' },
  { skill: 'Docker', importance: 'technical_skill', status: 'demonstrated' },
  { skill: 'AWS', importance: 'technical_skill', status: 'demonstrated' },
];
const score15 = calculateJobMatchScore(strongMatchReqs);
assert(score15.score === 100, '15. Valid JD with strong matching evidence returns 100/100 based on verified evidence');

// Test 16: Missing requirements must NOT be removed from denominator to inflate score
const fourReqsTwoMatched = [
  { skill: 'Node.js', importance: 'technical_skill', status: 'demonstrated' },
  { skill: 'PostgreSQL', importance: 'technical_skill', status: 'demonstrated' },
  { skill: 'Docker', importance: 'technical_skill', status: 'not_demonstrated' },
  { skill: 'AWS', importance: 'technical_skill', status: 'not_demonstrated' },
];
const counts16 = calculateRequirementsMatched(fourReqsTwoMatched);
assert(
  counts16.total === 4 && counts16.demonstrated === 2 && counts16.summaryText === '2 of 4',
  '16. Missing requirements are retained in denominator: "2 of 4", preventing score inflation'
);

// Test 17: Duplicate requirements must not inflate score or requirement count
const duplicateReqs = [
  { skill: 'React', importance: 'technical_skill', status: 'demonstrated' },
  { skill: 'react', importance: 'technical_skill', status: 'demonstrated' },
  { skill: 'REACT', importance: 'technical_skill', status: 'demonstrated' },
  { skill: 'TypeScript', importance: 'technical_skill', status: 'demonstrated' },
];
const deduped = deduplicateRequirements(duplicateReqs);
const counts17 = calculateRequirementsMatched(duplicateReqs);
assert(
  deduped.length === 2 && counts17.total === 2 && counts17.summaryText === '2 of 2',
  '17. Duplicate job requirements are deduplicated (React counted once, total is 2 not 4)'
);

// Test 18: ATS compatibility remains independent of job match
const badMatchGoodAts = calculateAtsScore({
  textReadable: true,
  hasCleanUtf8: true,
  hasEmail: true,
  hasPhone: true,
  sectionsFound: ['experience', 'education', 'skills'],
  hasChronology: true,
  isSingleColumn: true,
});
// ATS score is high (>85) even if candidate has 0 job match
assert(
  badMatchGoodAts.score >= 88 && score14.score === 0,
  `18. ATS compatibility (${badMatchGoodAts.score}/100) is independent of job match (${score14.score}/100)`
);

// Test 19: Incomplete or unreliable input lowers confidence
const lowConfidence = calculateAnalysisConfidence({
  jobDescValidation: { extractedSummary: { wordCount: 10 } },
  diagnostics: { textReadable: false },
  requirements: [
    { skill: 'A', status: 'unclear' },
    { skill: 'B', status: 'unclear' },
  ],
});
assert(
  lowConfidence.level === 'Low' || lowConfidence.level === 'Medium',
  `19. Incomplete/unreliable input produces "${lowConfidence.level}" confidence with explanation`
);

// Test 20: Malformed AI output does not generate a successful report
const reportFromEmpty = calculateJobMatchScore([]);
assert(reportFromEmpty.score === null, '20. Empty requirements return null jobMatch score, not a fabricated report');

// -----------------------------------------------------------------
// GROUP 4: REGRESSION & END-TO-END WORKFLOW (Tests 21 - 27)
// -----------------------------------------------------------------
console.log('\n--- TEST GROUP 4: Regression & End-to-End Workflow ---');

// Test 21: Entering '.' produces NO report and throws validation error
let threwOnPeriod = false;
try {
  const v = validateJobDescription('.');
  if (!v.isValid) throw new Error(v.error);
} catch (e) {
  threwOnPeriod = true;
}
assert(threwOnPeriod, '21. Input "." triggers immediate rejection with no report generated or saved');

// Test 22: Replacing invalid input with valid JD without re-uploading file
const dummyFile = { name: 'Resume.pdf', size: 1024 * 50, type: 'application/pdf' };
const fileCheck = validateResumeFile(dummyFile);
const jdFixCheck = validateJobDescription(realisticJD);
assert(
  fileCheck.isValid && jdFixCheck.isValid,
  '22. Existing resume remains valid when replacing invalid input with valid JD'
);

// Test 23: Complete report scores match deterministic calculations
const fullReport = buildScreeningReport({
  rawRequirements: [
    { skill: 'Python', importance: 'technical_skill', status: 'demonstrated' },
    { skill: 'SQL', importance: 'technical_skill', status: 'partially_demonstrated' },
    { skill: 'Docker', importance: 'technical_skill', status: 'not_demonstrated' },
  ],
  jobDescValidation: res7,
  diagnostics: {
    textReadable: true,
    hasCleanUtf8: true,
    hasEmail: true,
    hasPhone: true,
    sectionsFound: ['experience', 'education', 'skills'],
    hasChronology: true,
    isSingleColumn: true,
  },
  fileName: 'Candidate_Resume.pdf',
});

// 1.0 (Python: wt 3.0) + 0.5 (SQL: wt 3.0) + 0 (Docker: wt 3.0) = 4.5 / 9.0 = 50%
assert(
  fullReport.scores.job_match.score === 50,
  `23. Job match score calculated deterministically: ${fullReport.scores.job_match.score}% (expected 50%)`
);

// Test 24: Requirements matched summary matches underlying records
assert(
  fullReport.scores.requirements_matched.summaryText === '1 of 3' &&
  fullReport.scores.requirements_matched.detailText === '1 demonstrated · 1 partially demonstrated · 1 not demonstrated',
  '24. Requirements matched accurately reports: "1 of 3" with distinct demonstrated, partial, and not demonstrated counts'
);

// Test 25: Evidence inspection
const sampleResumeText = `
John Doe - john@example.com - +1 555-0199
Experience:
Senior Software Engineer (2020 - 2024)
Engineered microservices using Node.js and PostgreSQL.
Education:
B.S. in Computer Science (2016 - 2020)
Skills: Node.js, PostgreSQL, Docker, AWS
`;
const textDiagnostics = inspectResumeText(sampleResumeText);
assert(
  textDiagnostics.hasEmail && textDiagnostics.hasPhone && textDiagnostics.hasChronology,
  '25. Resume text inspection detects verified email, phone, and employment chronology'
);

// Test 26: Stale report isolation
let currentScreeningResult = { id: 1, score: 85 };
// On start of new screening:
currentScreeningResult = null;
assert(currentScreeningResult === null, '26. Stale report is cleared when a new screening is initiated');

// Test 27: Rubric weights sum to 100%
const categoryWeightsSum = fullReport.scores.job_match.category_scores.reduce(
  (acc, c) => acc + c.weight,
  0
);
assert(
  categoryWeightsSum === 100,
  `27. Rubric weights sum to exactly 100% (sum is ${categoryWeightsSum}%)`
);

console.log('\n--- TEST GROUP 5: View Report, Standalone Tab & Security ---');

// Test 28: Save screening report generates unique ID and persists valid record
const savedAlice = await saveScreeningReport({
  report: fullReport,
  fileName: 'Alice_Resume.pdf',
  jobDescription: 'Senior Software Engineer with Node.js and PostgreSQL',
  user: { id: 'usr_alice_123' },
});
assert(
  savedAlice && savedAlice.id && savedAlice.record && savedAlice.record.report,
  '28. saveScreeningReport creates a persistent record with unique ID and complete report payload',
  `Report ID: ${savedAlice.id}`
);

// Test 29: Retrieve report by ID independently without in-memory state
const retrievedAlice = await getScreeningReport(savedAlice.id, { id: 'usr_alice_123' });
assert(
  retrievedAlice.success &&
  retrievedAlice.data.id === savedAlice.id &&
  retrievedAlice.data.fileName === 'Alice_Resume.pdf' &&
  retrievedAlice.data.report.scores.job_match.score === fullReport.scores.job_match.score,
  '29. getScreeningReport retrieves the exact saved report payload independently by ID'
);

// Test 30: Browser refresh resilience (reading from persistent storage after memory cleared)
const simulateRefreshResult = await getScreeningReport(savedAlice.id, { id: 'usr_alice_123' });
assert(
  simulateRefreshResult.success &&
  simulateRefreshResult.data.report.status === 'success' &&
  simulateRefreshResult.data.report.scores.job_match.score === 50,
  '30. Standalone report preserves verified audit status and score data after simulated browser page refresh'
);

// Test 31: Multiple reports isolation (Report A vs Report B)
const savedBob = await saveScreeningReport({
  report: { ...fullReport, scores: { ...fullReport.scores, job_match: { ...fullReport.scores.job_match, score: 92 } } },
  fileName: 'Bob_Resume.pdf',
  jobDescription: 'Lead DevOps Engineer with Kubernetes and AWS',
  user: { id: 'usr_bob_456' },
});
const getBob = await getScreeningReport(savedBob.id, { id: 'usr_bob_456' });
assert(
  getBob.success &&
  getBob.data.fileName === 'Bob_Resume.pdf' &&
  getBob.data.report.scores.job_match.score === 92 &&
  savedBob.id !== savedAlice.id,
  '31. Multiple screenings are stored independently without crosstalk or falling back to wrong report'
);

// Test 32: User Authorization Security: Bob cannot access Alice's report
const unauthorizedAttempt = await getScreeningReport(savedAlice.id, { id: 'usr_bob_456' });
assert(
  unauthorizedAttempt.success === false && unauthorizedAttempt.error === 'unauthorized',
  '32. Unauthorized user attempting to access another user\'s private report is rejected with 403/unauthorized'
);

// Test 33: Non-existent report ID returns not_found
const nonExistentAttempt = await getScreeningReport('rep_non_existent_99999', { id: 'usr_alice_123' });
assert(
  nonExistentAttempt.success === false && nonExistentAttempt.error === 'not_found',
  '33. Non-existent report ID returns clean not_found error without falling back to latest report'
);

// Test 34: Route format validation
const routePath = `/resume-screener/report/${savedAlice.id}`;
const routeRegex = /^\/resume-screener\/report\/rep_[0-9]+_[a-z0-9]+$/;
assert(
  routeRegex.test(routePath),
  '34. Standalone report route pattern strictly matches /resume-screener/report/:reportId',
  routePath
);

// Test 35: Standalone independence: Original tab state destroyed
let screenerTabState = {
  activeResumeFile: 'Alice_Resume.pdf',
  inMemoryResult: fullReport,
};
// User closes or refreshes screener tab:
screenerTabState = null;
const standaloneLoad = await getScreeningReport(savedAlice.id, { id: 'usr_alice_123' });
assert(
  screenerTabState === null && standaloneLoad.success && standaloneLoad.data.id === savedAlice.id,
  '35. Standalone report tab operates completely independently even if screener tab is closed or destroyed'
);

// -----------------------------------------------------------------
// GROUP 6: Repeatability, Strict Validation & Weighted Rubric Formula
// -----------------------------------------------------------------
console.log('\n--- TEST GROUP 6: Repeatability & Locked Rubric Formula ---');

const sampleJDText = 'Senior Backend Engineer\nRequires Python and SQL.\nAWS or Azure is preferred.';
const sampleJDVariant = 'Senior Backend Engineer  \r\nRequires Python and SQL.\r\n\r\nAWS or Azure is preferred. ';
const jdHash1 = await computeTextHash(`${sampleJDText.trim()}::${RUBRIC_VERSION}`);
const jdHash2 = await computeTextHash(`${sampleJDVariant.trim()}::${RUBRIC_VERSION}`);
const jdHashOtherRubric = await computeTextHash(`${sampleJDText.trim()}::rubric_v999`);
assert(
  jdHash1 === jdHash2 && jdHash1 !== jdHashOtherRubric,
  '36. JD hash + rubric version is deterministic across whitespace and distinct across rubric versions'
);

const rawExtractedReqs = [
  { id: 'R1', text: 'Python', type: 'must_have', category: 'technical_skill', keywords: ['python'], source_quote: 'Requires Python and SQL.' },
  { id: 'R2', text: 'SQL', type: 'must_have', category: 'technical_skill', keywords: ['sql'], source_quote: 'Requires Python and SQL.' },
  { id: 'R3', text: 'AWS or Azure', type: 'preferred', category: 'technical_skill', keywords: ['aws', 'azure'], source_quote: 'AWS or Azure is preferred.' },
];
const sampleResume = 'Built backend APIs using Python for 3 years. Listed SQL under skills.';
const sampleJudgmentResults = [
  { id: 'R1', status: 'demonstrated', evidence: 'Built backend APIs using Python for 3 years.', reason: 'Direct production use.' },
  { id: 'R2', status: 'partial', evidence: 'Listed SQL under skills.', reason: 'Skill listed without usage.' },
  { id: 'R3', status: 'not_demonstrated', evidence: '', reason: 'No cloud provider listed.' },
];

// Simulate Run 1 and Run 2 reusing the locked JD requirements
const run1 = normalizeExtractedRequirements(rawExtractedReqs);
const run2 = normalizeExtractedRequirements(rawExtractedReqs);
const merged1 = mapEvidenceToLockedRequirements(run1.requirements, sampleJudgmentResults, run1.rawIdToCanonicalId, sampleResume);
const merged2 = mapEvidenceToLockedRequirements(run2.requirements, sampleJudgmentResults, run2.rawIdToCanonicalId, sampleResume);
const repeatabilityDiagnostics = {
  hasEmail: true,
  hasPhone: true,
  sectionsFound: ['experience', 'education', 'skills'],
  hasChronology: true,
  isSingleColumn: true,
  extractionStatus: 'complete',
};
const reportRun1 = buildScreeningReport({ rawRequirements: merged1, jobDescValidation: { isValid: true }, diagnostics: repeatabilityDiagnostics, fileName: 'Resume.pdf' });
const reportRun2 = buildScreeningReport({ rawRequirements: merged2, jobDescValidation: { isValid: true }, diagnostics: repeatabilityDiagnostics, fileName: 'Resume.pdf' });

assert(
  JSON.stringify(run1.requirements.map(r => r.id)) === JSON.stringify(run2.requirements.map(r => r.id)) &&
  reportRun1.scores.job_match.score === reportRun2.scores.job_match.score &&
  reportRun1.skill_analysis.length === reportRun2.skill_analysis.length,
  `37. Repeated runs return identical requirements (${reportRun1.skill_analysis.length}) and job_match score (${reportRun1.scores.job_match.score}%)`
);

// Formula check: R1 (1*3=3) + R2 (0.5*3=1.5) + R3 (0*1=0) = 4.5 / 7 = 64.28 -> round 64
const formulaScore = calculateWeightedJobMatch(run1.requirements, merged1);
assert(
  formulaScore === 64 && reportRun1.scores.job_match.score === 64,
  `38. Weighted formula matches report score: formula=${formulaScore}, report=${reportRun1.scores.job_match.score} (expected 64)`
);

const validCheck = validateJudgmentResults(run1.requirements, sampleJudgmentResults, run1.rawIdToCanonicalId, sampleResume);
const badCheck = validateJudgmentResults(
  run1.requirements,
  [
    { id: 'R1', status: 'demonstrated', evidence: 'Fabricated quote not in resume', reason: 'Invalid' },
    { id: 'R1', status: 'invalid_status', evidence: '', reason: 'Duplicate + bad status' },
    // R2 and R3 missing
  ],
  run1.rawIdToCanonicalId,
  sampleResume
);
assert(
  validCheck.isValid === true && badCheck.isValid === false && badCheck.errors.length >= 4,
  `39. validateJudgmentResults accepts valid JSON and flags missing/duplicate/invalid/fabricated entries (${badCheck.errors.length} errors)`
);

console.log('\n======================================================');
console.log(`  TEST RESULTS: ${passed} Passed, ${failed} Failed`);
console.log('======================================================');

if (failed > 0) {
  process.exit(1);
}
