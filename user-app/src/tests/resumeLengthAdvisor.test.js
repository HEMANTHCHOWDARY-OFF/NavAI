import {
  RESUME_LENGTH_GUIDELINES,
  LENGTH_EXPLANATIONS,
  parseDurationMonths,
  estimateResumePages,
  getResumeLengthRecommendation,
} from '../utils/resumeLengthAdvisor.js';

let passed = 0;
let failed = 0;

function assert(condition, name, details = '') {
  if (condition) {
    passed++;
    console.log(`✓ PASSED: ${name}${details ? ` (${details})` : ''}`);
  } else {
    failed++;
    console.error(`❌ FAILED: ${name}${details ? ` (${details})` : ''}`);
  }
}

console.log('======================================================');
console.log('  NAVAI RESUME LENGTH ADVISOR TEST SUITE');
console.log('======================================================\n');

const refDate = new Date('2026-12-01T00:00:00Z');

// Guideline & explanation completeness
assert(RESUME_LENGTH_GUIDELINES.length === 5, 'Contains all 5 candidate categories');
assert(LENGTH_EXPLANATIONS.length === 4, 'Contains all 4 explanation points');

// Duration parsing checks
assert(parseDurationMonths('Jan 2022 - Dec 2024', refDate) === 36, 'Parses Month YYYY range (36 months)');
assert(parseDurationMonths('2020 - 2026', refDate) === 72, 'Parses YYYY - YYYY range (72 months)');
assert(parseDurationMonths('6 months', refDate) === 6, 'Parses explicit months');
assert(parseDurationMonths('2.5 years', refDate) === 30, 'Parses explicit fractional years');

// 1. College students with no experience
const studentRec = getResumeLengthRecommendation({
  formData: {
    personalInfo: { name: 'Aarav Patel', email: 'aarav@uni.edu' },
    education: [{ degree: 'B.Tech Computer Science', institution: 'NIT', graduationYear: '2027' }],
    workExperience: [{ jobTitle: '', company: '', duration: '', bullets: [''] }],
    projects: [{ title: '', technologies: '', duration: '', bullets: [''] }],
  },
  user: { career_stage: 'Student', experience_level: 'No experience' },
  referenceDate: refDate,
});
assert(studentRec.categoryId === 'student', '1. College student detected');
assert(studentRec.recommendedPages === 1, '1. Recommends 1 page for college student');
assert(studentRec.guideline?.recommendedLength === '1 Page', '1. Matches 1 Page guideline');

// 2. Freshers with projects and internships
const fresherRec = getResumeLengthRecommendation({
  formData: {
    personalInfo: { name: 'Priya Nair', email: 'priya@dev.io' },
    workExperience: [
      {
        jobTitle: 'Software Engineering Intern',
        company: 'Acme Tech',
        duration: 'May 2025 - Aug 2025',
        bullets: ['Built REST APIs in Node.js', 'Improved test coverage by 20%'],
      },
    ],
    projects: [
      {
        title: 'Task Tracker App',
        technologies: 'React, Express',
        bullets: ['Implemented auth and real-time updates'],
      },
      {
        title: 'CLI File Sync',
        technologies: 'Go',
        bullets: ['Synced local folders with delta hashing'],
      },
    ],
    education: [{ degree: 'B.E. IT', institution: 'State Univ', graduationYear: '2026' }],
  },
  user: { career_stage: 'Recent Graduate' },
  referenceDate: refDate,
});
assert(fresherRec.categoryId === 'fresher', '2. Fresher with internship & projects detected');
assert(fresherRec.recommendedPages === 1, '2. Recommends 1 page for fresher');

// 3. Professionals with 2–5 years of experience
const earlyCareerRec = getResumeLengthRecommendation({
  formData: {
    personalInfo: { name: 'Rahul Sharma', jobTitle: 'Backend Developer' },
    workExperience: [
      {
        jobTitle: 'Backend Developer',
        company: 'FinTech Corp',
        duration: 'Jan 2023 - Present',
        bullets: [
          'Designed payment microservices handling 50k daily transactions.',
          'Reduced p95 latency by 35% through Redis caching.',
        ],
      },
    ],
    education: [{ degree: 'B.Tech', institution: 'VTU', graduationYear: '2022' }],
  },
  referenceDate: refDate,
});
assert(earlyCareerRec.categoryId === 'early_career', '3. Early-career (2–5 years) detected', `${earlyCareerRec.fullTimeYears} yrs`);
assert(
  earlyCareerRec.recommendedPages >= 1 && earlyCareerRec.recommendedPages <= 2,
  '3. Recommends 1–2 pages for early-career professional'
);

// 4. Professionals with 5–10 years of experience
const experiencedRec = getResumeLengthRecommendation({
  formData: {
    personalInfo: { name: 'Neha Verma', jobTitle: 'Senior Software Engineer' },
    workExperience: [
      {
        jobTitle: 'Senior Software Engineer',
        company: 'CloudScale',
        duration: 'Jan 2022 - Present',
        bullets: ['Led platform team of 6 engineers.', 'Migrated monolith to Kubernetes.'],
      },
      {
        jobTitle: 'Software Engineer',
        company: 'WebWorks',
        duration: 'Jun 2019 - Dec 2021',
        bullets: ['Built distributed job queue.', 'Automated CI/CD pipelines.'],
      },
    ],
  },
  referenceDate: refDate,
});
assert(experiencedRec.categoryId === 'experienced', '4. Experienced (5–10 years) detected', `${experiencedRec.fullTimeYears} yrs`);
assert(experiencedRec.recommendedPages === 2, '4. Recommends 2 pages for experienced professional');

// 5. Senior professionals with extensive experience (2–3 pages, if justified)
const manyBullets = Array.from({ length: 12 }, (_, i) =>
  `Delivered enterprise-scale distributed architecture initiative #${i + 1} across global engineering teams with measurable reliability, observability, latency, and cost improvements.`
);
const seniorRec = getResumeLengthRecommendation({
  formData: {
    personalInfo: { name: 'Vikram Rao', jobTitle: 'Principal Architect' },
    professionalSummary: 'Principal engineer with 12+ years leading cloud-native platforms, reliability engineering, and multi-region systems.',
    skills: [
      { category: 'Architecture', items: ['Distributed Systems', 'Kubernetes', 'Kafka', 'gRPC', 'Terraform'] },
      { category: 'Languages', items: ['Go', 'Java', 'TypeScript', 'Python', 'Rust'] },
    ],
    workExperience: [
      { jobTitle: 'Principal Architect', company: 'GlobalBank', duration: 'Jan 2021 - Present', bullets: manyBullets },
      { jobTitle: 'Staff Engineer', company: 'PayNet', duration: 'Jan 2017 - Dec 2020', bullets: manyBullets },
      { jobTitle: 'Senior Engineer', company: 'DataSys', duration: 'Jan 2014 - Dec 2016', bullets: manyBullets },
      { jobTitle: 'Software Engineer', company: 'CoreTech', duration: 'Jun 2012 - Dec 2013', bullets: manyBullets.slice(0, 8) },
    ],
    projects: [
      { title: 'Open Source Mesh', technologies: 'Go, Envoy', bullets: manyBullets.slice(0, 6) },
    ],
    education: [{ degree: 'M.Tech Computer Science', institution: 'IIT', graduationYear: '2012' }],
  },
  referenceDate: refDate,
});
assert(seniorRec.categoryId === 'senior', '5. Senior (10+ years) detected', `${seniorRec.fullTimeYears} yrs`);
assert(seniorRec.recommendedPages >= 2 && seniorRec.recommendedPages <= 3, '5. Allows 2–3 pages when justified');
assert(seniorRec.fitStatus === 'justified_multi_page', '5. Confirms multi-page is justified for extensive experience');

// 6. Manual selection & unavailable experience fallback
const unavailableRec = getResumeLengthRecommendation({
  formData: {},
  user: { isDemo: true, career_stage: 'Job Seeker', experience_level: 'Mid Level' },
  preferredLength: '2',
  referenceDate: refDate,
});
assert(unavailableRec.experienceAvailable === false, '6a. Detects unavailable experience when form is empty');
assert(unavailableRec.targetPages === 2, '6a. Respects manual 2-page selection');

const overcrowdedOnePageRec = getResumeLengthRecommendation({
  formData: {
    personalInfo: { name: 'Vikram Rao', jobTitle: 'Principal Architect' },
    professionalSummary: 'Experienced architect leading distributed backend platforms and high-throughput microservices.',
    skills: [
      { category: 'Backend', items: ['Go', 'Java', 'Kafka', 'PostgreSQL', 'Redis', 'Kubernetes'] },
    ],
    workExperience: [
      { jobTitle: 'Principal Architect', company: 'GlobalBank', duration: 'Jan 2021 - Present', bullets: manyBullets },
      { jobTitle: 'Staff Engineer', company: 'PayNet', duration: 'Jan 2017 - Dec 2020', bullets: manyBullets },
    ],
    education: [{ degree: 'B.Tech CS', institution: 'NIT', graduationYear: '2016' }],
  },
  preferredLength: '1',
  referenceDate: refDate,
});
assert(overcrowdedOnePageRec.fitStatus === 'exceeds_one_page', '6b. Warns when 1-page selection cannot fit without hurting readability');
assert(overcrowdedOnePageRec.fitMessage.includes('readability'), '6b. Explains readability trade-off clearly');

const pageEstimate = estimateResumePages({
  personalInfo: { name: 'Test User', email: 'test@example.com' },
  professionalSummary: 'Concise summary.',
  skills: [{ category: 'Languages', items: ['JavaScript', 'Python'] }],
});
assert(pageEstimate.estimatedPages === 1, '7. Concise resume estimates cleanly at 1 page');

console.log('\n======================================================');
console.log(`  RESUME LENGTH ADVISOR SUITE: ${passed} Passed, ${failed} Failed`);
console.log('======================================================');

if (failed > 0) {
  process.exit(1);
}
