/**
 * NavAI Resume Parser & Dynamic Interview Topic Blueprint
 *
 * Ensures every interview covers the FULL breadth of the candidate's resume:
 * - Technical Skills, Programming Languages & Frameworks (e.g., Java, Python, React, SQL)
 * - Projects (architecture, trade-offs, DB schema, personal ownership)
 * - Experience / Internships (production impact, debugging, scaling)
 * - Certifications, Courses & Training (e.g., Quantum Computing course -> asks about entanglement!)
 * - Role-level System Design & Beyond-Resume Fundamentals (e.g., scaling as a System Design Architect)
 *
 * Also enforces crisp differences across:
 * - Difficulty: Low (Easy) vs Medium vs Hard
 * - Interview Type: Technical vs Behavioral (STAR) vs Combined (alternating)
 */

const KNOWN_TECH_KEYWORDS = [
  'Java', 'Python', 'JavaScript', 'TypeScript', 'C++', 'C#', 'Go', 'Golang', 'Rust', 'Kotlin',
  'Swift', 'Ruby', 'PHP', 'Scala', 'R', 'MATLAB', 'SQL', 'PL/SQL', 'Bash', 'Shell',
  'React', 'Next.js', 'Vue', 'Angular', 'Svelte', 'Node.js', 'Express', 'NestJS',
  'Spring Boot', 'Spring', 'Hibernate', 'Django', 'FastAPI', 'Flask', '.NET', 'GraphQL', 'REST', 'gRPC',
  'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Cassandra', 'DynamoDB', 'Oracle', 'SQLite', 'Elasticsearch', 'Firebase', 'Supabase',
  'Kafka', 'RabbitMQ', 'Microservices', 'System Design', 'Distributed Systems', 'Event-Driven',
  'AWS', 'Azure', 'GCP', 'Google Cloud', 'Docker', 'Kubernetes', 'Terraform', 'CI/CD', 'Jenkins', 'GitHub Actions', 'Linux', 'Nginx',
  'Machine Learning', 'Deep Learning', 'NLP', 'Computer Vision', 'LLM', 'GenAI', 'RAG', 'TensorFlow', 'PyTorch', 'Scikit-learn', 'Pandas', 'NumPy', 'Data Science',
  'Quantum Computing', 'Qiskit', 'Blockchain', 'Solidity', 'Cybersecurity', 'OAuth', 'JWT', 'Cloudflare', 'Hadoop', 'Spark', 'Airflow', 'ETL', 'Data Engineering',
  'DSA', 'Data Structures', 'Algorithms', 'OOP', 'DBMS', 'Operating Systems', 'Computer Networks', 'Git', 'Testing', 'JUnit', 'Playwright', 'Selenium',
];

const ROLE_PATTERNS = [
  /\b(system\s+design\s+architect|solutions?\s+architect|software\s+architect|cloud\s+architect|data\s+architect|enterprise\s+architect)\b/i,
  /\b(principal|staff|lead|senior|junior|associate)?\s*(full[\s-]?stack|back[\s-]?end|front[\s-]?end|software|java|python|node\.?js|react|data|ml|ai|devops|cloud|sre|qa|security|android|ios|mobile|embedded|quantum)\s+(engineer|developer|architect|scientist|analyst)\b/i,
];

const SECTION_HEADER_REGEX =
  /^\s*(?:#+\s*)?(summary|objective|profile|about|technical\s+skills|core\s+skills|skills|key\s+skills|technologies|tools|experience|work\s+experience|professional\s+experience|employment|internships?|projects?|key\s+projects|academic\s+projects|personal\s+projects|certifications?|certificates?|courses?|licenses?(?:\s*&\s*certifications?)?|training|workshops?|education|academic|achievements?|awards?|honors?|publications?)\s*[:\-–—]?\s*$/i;

function normalizeSectionKey(header) {
  const h = header.toLowerCase().replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim();
  if (/skill|technolog|tool/.test(h)) return 'skills';
  if (/project/.test(h)) return 'projects';
  if (/experience|employment|internship/.test(h)) return 'experience';
  if (/certif|course|license|training|workshop/.test(h)) return 'certifications';
  if (/education|academic/.test(h)) return 'education';
  if (/achieve|award|honor|publication/.test(h)) return 'achievements';
  if (/summary|objective|profile|about/.test(h)) return 'summary';
  return '';
}

function cleanBullet(line) {
  return String(line || '')
    .replace(/^[\s•●▪◦\-*–—►\d.)]+/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function dedupeStrings(arr, limit = 20) {
  const seen = new Set();
  const out = [];
  for (const item of arr || []) {
    const val = String(item || '').replace(/\s+/g, ' ').trim();
    if (!val || val.length < 2) continue;
    const key = val.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(val);
    if (out.length >= limit) break;
  }
  return out;
}

function normalizeProjectList(projects) {
  if (!Array.isArray(projects)) return [];
  return projects
    .map((p) => {
      if (typeof p === 'string') {
        const clean = cleanBullet(p);
        return clean ? { name: clean.slice(0, 120), details: clean } : null;
      }
      if (p && typeof p === 'object') {
        const name = String(p.name || p.title || '').trim();
        const techs = Array.isArray(p.technologies) ? p.technologies.filter(Boolean).join(', ') : '';
        const desc = String(p.description || p.architecture || '').trim();
        const details = [name, techs ? `[${techs}]` : '', desc].filter(Boolean).join(' — ');
        return name || details ? { name: (name || details).slice(0, 120), details: details.slice(0, 260) } : null;
      }
      return null;
    })
    .filter(Boolean)
    .slice(0, 8);
}

function normalizeExperienceList(experience) {
  if (!Array.isArray(experience)) return [];
  return experience
    .map((e) => {
      if (typeof e === 'string') {
        const clean = cleanBullet(e);
        return clean ? { label: clean.slice(0, 120), details: clean.slice(0, 260) } : null;
      }
      if (e && typeof e === 'object') {
        if (e.label || e.details) {
          const label = String(e.label || e.details).trim();
          const details = String(e.details || e.label).trim();
          return { label: label.slice(0, 120), details: details.slice(0, 260) };
        }
        const role = String(e.role || e.title || '').trim();
        const company = String(e.company || '').trim();
        const highlights = Array.isArray(e.highlights) ? e.highlights.filter(Boolean).slice(0, 2).join('; ') : '';
        const label = [role, company ? `at ${company}` : ''].filter(Boolean).join(' ');
        const details = [label, highlights].filter(Boolean).join(' — ');
        return label || details ? { label: (label || details).slice(0, 120), details: details.slice(0, 260) } : null;
      }
      return null;
    })
    .filter(Boolean)
    .slice(0, 6);
}

/**
 * Normalizes difficulty string to 'Low' | 'Medium' | 'Hard'.
 */
export function normalizeDifficulty(raw) {
  const s = String(raw || 'Medium').trim().toLowerCase();
  if (s === 'low' || s === 'easy' || s === 'beginner' || s === 'fresher') return 'Low';
  if (s === 'hard' || s === 'senior' || s === 'advanced' || s === 'staff') return 'Hard';
  return 'Medium';
}

/**
 * Normalizes interview type string to 'Technical' | 'Behavioral' | 'Combined'.
 */
export function normalizeInterviewTypeKey(raw) {
  const s = String(raw || 'Technical').trim().toLowerCase();
  if (s.includes('combined') || s.includes('mixed') || s.includes('both')) return 'Combined';
  if (s.includes('behav') || s === 'hr' || s.includes('/hr') || s.includes('soft')) return 'Behavioral';
  return 'Technical';
}

/**
 * Fast, deterministic resume parser (0ms, zero LLM needed) so EVERY section —
 * skills, languages, projects, experience, certifications, courses, quantum/cloud/AI keywords,
 * education, achievements, target role, and name — is available from Turn 1 even past char 1200.
 */
export function parseResumeDeterministically(resumeText = '') {
  const raw = String(resumeText || '').replace(/\r\n/g, '\n');
  if (raw.trim().length < 15) {
    return {
      candidateName: '',
      targetRole: 'Software Engineer',
      skills: [],
      projects: [],
      experience: [],
      certifications: [],
      education: [],
      achievements: [],
      summary: '',
    };
  }

  const lines = raw.split('\n').map((l) => l.trim()).filter(Boolean);

  // 1. Candidate name from top lines
  let candidateName = '';
  const rejectName = /(@|http|www|phone|mobile|email|resume|curriculum|vitae|summary|objective|education|skills|experience|projects|linkedin|github|\d{4,})/i;
  for (const line of lines.slice(0, 5)) {
    if (rejectName.test(line)) continue;
    const cleaned = line.replace(/[^a-zA-Z.\s'-]/g, ' ').replace(/\s+/g, ' ').trim();
    const parts = cleaned.split(' ').filter(Boolean);
    if (parts.length >= 2 && parts.length <= 4 && cleaned.length >= 5 && cleaned.length <= 45) {
      if (parts.every((p) => /^[A-Z][a-zA-Z.'-]*$/.test(p) || /^[A-Z]\.?$/.test(p))) {
        candidateName = cleaned;
        break;
      }
    }
  }

  // 2. Target role / headline
  let targetRole = '';
  const headerSlice = lines.slice(0, 12).join(' | ');
  for (const re of ROLE_PATTERNS) {
    const m = headerSlice.match(re) || raw.match(re);
    if (m && m[0]) {
      targetRole = m[0].replace(/\s+/g, ' ').trim();
      break;
    }
  }

  // 3. Section splitting across the ENTIRE resume (never truncated at 1200 chars!)
  const buckets = {
    summary: [],
    skills: [],
    projects: [],
    experience: [],
    certifications: [],
    education: [],
    achievements: [],
  };

  let currentSection = '';
  for (const line of lines.slice(0, 260)) {
    const headerMatch = line.match(SECTION_HEADER_REGEX);
    if (headerMatch) {
      const key = normalizeSectionKey(headerMatch[1]);
      if (key) {
        currentSection = key;
        continue;
      }
    }
    // Also detect inline "Skills: Java, Python, ..." or "Certifications: ..."
    const inlineMatch = line.match(/^([A-Za-z\s&]+):\s+(.+)$/);
    if (inlineMatch) {
      const key = normalizeSectionKey(inlineMatch[1]);
      if (key && buckets[key]) {
        currentSection = key;
        buckets[key].push(inlineMatch[2].trim());
        continue;
      }
    }
    if (currentSection && buckets[currentSection]) {
      buckets[currentSection].push(line);
    }
  }

  // 4. Extract skills from both skills section AND full-text keyword scan
  const parsedSkills = [];
  for (const line of buckets.skills) {
    const stripped = line.replace(/^[A-Za-z\s&]+:\s*/, '');
    const tokens = stripped.split(/[,;|•●▪/]+/).map(cleanBullet).filter((t) => t.length >= 2 && t.length <= 40);
    parsedSkills.push(...tokens);
  }
  const keywordHits = [];
  for (const kw of KNOWN_TECH_KEYWORDS) {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re =
      kw.length <= 2
        ? new RegExp(`(?:^|[^a-zA-Z0-9+])${escaped}(?:$|[^a-zA-Z0-9+])`, 'i')
        : new RegExp(`\\b${escaped}\\b`, 'i');
    if (re.test(raw)) {
      keywordHits.push(kw);
    }
  }
  const skills = dedupeStrings([...keywordHits, ...parsedSkills], 24);

  // 5. Extract certifications / courses (also scan full text for course/certification lines)
  const certLines = buckets.certifications.map(cleanBullet).filter((l) => l.length >= 4 && l.length <= 180);
  if (certLines.length === 0) {
    for (const line of lines) {
      if (/\b(certified|certification|certificate|coursera|udemy|edx|nptel|ibm\s+quantum|quantum\s+computing\s+course|aws\s+certified|google\s+cloud\s+certified|azure\s+certified|oracle\s+certified|completed\s+(?:a|the)\s+.{3,40}\s+course)\b/i.test(line)) {
        certLines.push(cleanBullet(line).slice(0, 180));
      }
    }
  }
  const certifications = dedupeStrings(certLines, 8);

  // 6. Group project & experience lines cleanly
  const projects = buckets.projects
    .map(cleanBullet)
    .filter((l) => l.length >= 6 && l.length <= 220)
    .slice(0, 8)
    .map((line) => {
      const titlePart = line.split(/[|:\u2013\u2014-]/)[0]?.trim() || line;
      return {
        name: titlePart.slice(0, 100),
        details: line.slice(0, 240),
      };
    });

  const experience = buckets.experience
    .map(cleanBullet)
    .filter((l) => l.length >= 6 && l.length <= 220)
    .slice(0, 8)
    .map((line) => ({
      label: line.split(/[|:\u2013\u2014]/)[0]?.trim().slice(0, 100) || line.slice(0, 100),
      details: line.slice(0, 240),
    }));

  const education = dedupeStrings(buckets.education.map(cleanBullet).filter((l) => l.length >= 5), 5);
  const achievements = dedupeStrings(buckets.achievements.map(cleanBullet).filter((l) => l.length >= 5), 6);

  // 7. Build a rich non-truncated compact summary covering EVERY section
  const summaryParts = [];
  if (buckets.summary.length > 0) summaryParts.push(buckets.summary.slice(0, 3).join(' ').slice(0, 350));
  if (targetRole) summaryParts.push(`Role focus: ${targetRole}.`);
  if (skills.length > 0) summaryParts.push(`Skills: ${skills.slice(0, 18).join(', ')}.`);
  if (projects.length > 0) summaryParts.push(`Projects: ${projects.slice(0, 4).map((p) => p.name).join('; ')}.`);
  if (experience.length > 0) summaryParts.push(`Experience: ${experience.slice(0, 4).map((e) => e.label).join('; ')}.`);
  if (certifications.length > 0) summaryParts.push(`Certifications/Courses: ${certifications.slice(0, 5).join('; ')}.`);
  if (achievements.length > 0) summaryParts.push(`Achievements: ${achievements.slice(0, 3).join('; ')}.`);

  return {
    candidateName,
    targetRole: targetRole || 'Software Engineer',
    skills,
    projects,
    experience,
    certifications,
    education,
    achievements,
    summary: summaryParts.join(' ').slice(0, 2600),
  };
}

/**
 * Merges deterministic resume extraction with LLM analyzeResume() output,
 * properly reading technicalSkills, programmingLanguages, frameworks, projects,
 * experience, certifications, education, achievements, targetRole, and summary.
 */
export function mergeResumeProfiles(deterministic = {}, llmAnalysis = null) {
  const det = deterministic || {};
  const llm = llmAnalysis && typeof llmAnalysis === 'object' ? llmAnalysis : {};

  const skills = dedupeStrings(
    [
      ...(Array.isArray(llm.programmingLanguages) ? llm.programmingLanguages : []),
      ...(Array.isArray(llm.frameworks) ? llm.frameworks : []),
      ...(Array.isArray(llm.technicalSkills) ? llm.technicalSkills : []),
      ...(Array.isArray(llm.skills) ? llm.skills : []),
      ...(Array.isArray(det.skills) ? det.skills : []),
    ],
    24
  );

  const projects =
    normalizeProjectList(llm.projects).length > 0
      ? normalizeProjectList(llm.projects)
      : normalizeProjectList(det.projects);

  const experience =
    normalizeExperienceList(llm.experience).length > 0
      ? normalizeExperienceList(llm.experience)
      : normalizeExperienceList(det.experience);

  const certifications = dedupeStrings(
    [
      ...(Array.isArray(llm.certifications) ? llm.certifications : []),
      ...(Array.isArray(llm.courses) ? llm.courses : []),
      ...(Array.isArray(det.certifications) ? det.certifications : []),
    ],
    10
  );

  const education = dedupeStrings(
    [
      ...(Array.isArray(llm.education) ? llm.education : []),
      ...(Array.isArray(det.education) ? det.education : []),
    ],
    6
  );

  const achievements = dedupeStrings(
    [
      ...(Array.isArray(llm.achievements) ? llm.achievements : []),
      ...(Array.isArray(det.achievements) ? det.achievements : []),
    ],
    8
  );

  const targetRole = String(
    (llm.targetRole && llm.targetRole !== 'Software Engineer' ? llm.targetRole : '') ||
      det.targetRole ||
      llm.targetRole ||
      'Software Engineer'
  ).trim();

  const candidateName = String(llm.candidateName || det.candidateName || '').trim();

  const summaryParts = [];
  if (llm.summary) summaryParts.push(String(llm.summary).trim());
  if (skills.length > 0) summaryParts.push(`Skills: ${skills.slice(0, 18).join(', ')}.`);
  if (projects.length > 0) summaryParts.push(`Projects: ${projects.slice(0, 4).map((p) => p.details || p.name).join(' | ')}.`);
  if (experience.length > 0) summaryParts.push(`Experience: ${experience.slice(0, 4).map((e) => e.details || e.label).join(' | ')}.`);
  if (certifications.length > 0) summaryParts.push(`Certifications/Courses: ${certifications.slice(0, 5).join(' | ')}.`);
  if (achievements.length > 0) summaryParts.push(`Achievements: ${achievements.slice(0, 4).join(' | ')}.`);

  return {
    candidateName,
    targetRole,
    skills,
    projects,
    experience,
    certifications,
    education,
    achievements,
    summary: (summaryParts.join(' ') || det.summary || '').slice(0, 2800),
  };
}

/**
 * Distinct, concrete difficulty calibration rubric for Low/Easy, Medium, and Hard.
 */
export function buildDifficultyRubric(difficulty = 'Medium') {
  const level = normalizeDifficulty(difficulty);
  if (level === 'Low') {
    return `DIFFICULTY: LOW / EASY (Foundations & Fresher Bar)
- Ask clear, foundational conceptual and practical-usage questions (e.g., core OOP/language basics, simple SQL joins, how their project works end-to-end, core idea of a certification/course).
- Avoid deep distributed-systems trivia or extreme scale traps unless they claim expertise.
- Keep questions approachable and concrete; probe gently for basic understanding and one example.`;
  }
  if (level === 'Hard') {
    return `DIFFICULTY: HARD (Senior / Staff / Google Bar)
- Push relentlessly on internals, concurrency, memory/complexity bounds, failure modes, edge cases, quantitative latency/throughput/cost trade-offs, and multi-region/10M+ scale architecture.
- Challenge hand-wavy claims ("it scales", "we use Redis", "it uses microservices") immediately. Ask "what breaks first?", "how do you prevent consistency anomalies?", and "why this design over the alternative?".
- For certifications/specialized courses (e.g., quantum computing, ML, cloud), ask deep mechanistic questions (e.g., entanglement, decoherence, attention math, consensus protocols), not surface definitions.`;
  }
  return `DIFFICULTY: MEDIUM (Mid-Level / Product & HCLTech Senior Bar)
- Ask real-world implementation, internals, debugging, schema/API design, and comparative trade-off questions ("why X over Y?", "what happens under 10k-100k users?").
- Expect practical depth beyond textbook definitions — always probe for concrete examples from their projects, skills, or coursework.`;
}

/**
 * Distinct, concrete interview type rubric for Technical, Behavioral, and Combined.
 */
export function buildInterviewTypeRubric(interviewType = 'Technical') {
  const type = normalizeInterviewTypeKey(interviewType);
  if (type === 'Behavioral') {
    return `INTERVIEW TYPE: BEHAVIORAL / HR (STRICT STAR LOCK)
- Ask ONLY behavioral, situational, leadership, teamwork, ownership, conflict, failure, feedback, and prioritization questions.
- Ground stories in the candidate's real roles, projects, and achievements when available.
- Evaluate using STAR (Situation, Task, personal Action with "I" not just "we", concrete measurable Result & learning).
- NEVER ask coding, syntax, or technical trivia questions.`;
  }
  if (type === 'Combined') {
    return `INTERVIEW TYPE: COMBINED (ALTERNATING TECHNICAL + BEHAVIORAL)
- Alternate deliberately between deep technical questions (skills, projects, certifications, architecture) and behavioral STAR questions (ownership, conflict, failure, collaboration, trade-off decisions).
- Follow the [NEXT TOPIC TO COVER] strictly so both technical mastery and behavioral judgment are thoroughly assessed.`;
  }
  return `INTERVIEW TYPE: TECHNICAL (FULL-RESUME + BEYOND-RESUME BAR)
- Cover ALL sections of the candidate's resume — NOT just projects! Rotate across Technical Skills/Languages/Frameworks (e.g., Java, Python, SQL), Projects, Experience, Certifications/Courses (e.g., quantum computing, cloud, ML), Role Architecture/System Design (e.g., scaling applications if architect/backend), AND fundamentals beyond what is literally written in the resume.`;
}

const BEHAVIORAL_COMPETENCIES = [
  { id: 'beh_ownership', section: 'BEHAVIORAL (STAR)', label: 'Ownership under pressure', promptHint: 'Ask about a time they took end-to-end ownership of a risky or ambiguous deliverable, probing personal Action ("I") and Result.' },
  { id: 'beh_conflict', section: 'BEHAVIORAL (STAR)', label: 'Conflict resolution & disagreement', promptHint: 'Ask about a technical or team disagreement with a teammate/lead and how they resolved it constructively using data.' },
  { id: 'beh_failure', section: 'BEHAVIORAL (STAR)', label: 'Handling failure or production mistake', promptHint: 'Ask about a time something failed or missed expectations because of their decision, what they fixed, and what changed afterward.' },
  { id: 'beh_prioritization', section: 'BEHAVIORAL (STAR)', label: 'Tight deadline & prioritization', promptHint: 'Ask how they handled competing priorities or a tight deadline, what they cut or deferred, and the measurable outcome.' },
  { id: 'beh_feedback', section: 'BEHAVIORAL (STAR)', label: 'Receiving critical feedback', promptHint: 'Ask about a tough piece of feedback they received and the specific action they took to improve.' },
  { id: 'beh_ambiguity', section: 'BEHAVIORAL (STAR)', label: 'Working through ambiguity', promptHint: 'Ask about a situation with unclear requirements where they had to define the path forward themselves.' },
  { id: 'beh_collaboration', section: 'BEHAVIORAL (STAR)', label: 'Cross-team collaboration / mentoring', promptHint: 'Ask how they aligned multiple stakeholders or unblocked a teammate to ship an outcome.' },
];

/**
 * Generates an ordered, balanced, non-repetitive interview blueprint tailored to
 * the candidate's FULL resume, target role, interview type, and difficulty.
 */
export function buildInterviewTopicBlueprint({
  resumeProfile = {},
  interviewType = 'Technical',
  difficulty = 'Medium',
} = {}) {
  const type = normalizeInterviewTypeKey(interviewType);
  const level = normalizeDifficulty(difficulty);
  const skills = Array.isArray(resumeProfile.skills) ? resumeProfile.skills : [];
  const projects = normalizeProjectList(resumeProfile.projects);
  const experience = normalizeExperienceList(resumeProfile.experience);
  const certifications = Array.isArray(resumeProfile.certifications) ? resumeProfile.certifications : [];
  const achievements = Array.isArray(resumeProfile.achievements) ? resumeProfile.achievements : [];
  const targetRole = String(resumeProfile.targetRole || 'Software Engineer').trim();

  if (type === 'Behavioral') {
    return BEHAVIORAL_COMPETENCIES.map((b, idx) => {
      const anchorItem = experience[idx % Math.max(1, experience.length)]?.label || projects[idx % Math.max(1, projects.length)]?.name || '';
      return {
        id: b.id,
        section: b.section,
        kind: 'behavioral',
        label: b.label,
        promptHint: anchorItem
          ? `${b.promptHint} You may connect it to "${anchorItem}" if relevant.`
          : b.promptHint,
      };
    });
  }

  // Build section-specific technical queues
  const skillItems = skills.slice(0, 6).map((skill, idx) => ({
    id: `skill_${idx}_${skill.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`,
    section: 'TECHNICAL SKILL',
    kind: 'skill',
    label: `Skill: ${skill}`,
    promptHint: `Ask a focused ${level}-level technical question specifically testing "${skill}" (listed in the candidate's resume skills) — ${
      level === 'Low'
        ? 'core fundamentals and practical usage'
        : level === 'Hard'
        ? 'deep internals, edge cases, performance/concurrency, and trade-offs'
        : 'internals, real-world usage, and "why X over Y" trade-offs'
    }. Do NOT drift back to a project summary unless probing how they used ${skill}.`,
  }));

  const projectItems = projects.slice(0, 2).map((p, idx) => ({
    id: `project_${idx}`,
    section: 'RESUME PROJECT',
    kind: 'project',
    label: `Project: ${p.name}`,
    promptHint: `Probe the architecture, personal ownership, tech choices, database/API design, and toughest trade-off in their project "${p.details || p.name}" at ${level} difficulty. Never claim they already mentioned it unless they did in chat.`,
  }));

  const expItems = experience.slice(0, 2).map((e, idx) => ({
    id: `experience_${idx}`,
    section: 'EXPERIENCE',
    kind: 'experience',
    label: `Experience: ${e.label}`,
    promptHint: `Ask about a concrete technical responsibility, production challenge, debugging story, or measurable impact from "${e.details || e.label}" at ${level} difficulty.`,
  }));

  const certItems = certifications.slice(0, 3).map((cert, idx) => ({
    id: `cert_${idx}`,
    section: 'CERTIFICATION / COURSE',
    kind: 'certification',
    label: `Certification/Course: ${cert}`,
    promptHint: `The candidate's resume lists "${cert}". Acknowledge briefly that it's on their resume (never assume they spoke about it yet) and ask a genuine ${level}-level conceptual question directly from that course/certification's subject matter (e.g., if Quantum Computing, ask about quantum entanglement, superposition, or qubits; if AWS/Cloud, ask about VPC/IAM/fault tolerance; if ML/AI, ask about overfitting/bias-variance/attention).`,
  }));

  const isArchitectOrSenior =
    /architect|principal|staff|lead|senior|system\s+design|distributed|backend|cloud/i.test(targetRole) ||
    skills.some((s) => /system\s+design|distributed|microservices|kafka|kubernetes|aws|gcp|azure/i.test(s));

  const beyondItems = [
    {
      id: 'beyond_system_design',
      section: 'SYSTEM DESIGN & SCALING',
      kind: 'system_design',
      label: `Scaling & Architecture (${targetRole})`,
      promptHint:
        level === 'Low'
          ? `Ask a clear ${targetRole}-level practical scenario about structuring an application cleanly when users grow (e.g., API/database basics, indexing, simple caching).`
          : level === 'Hard'
          ? `Ask a Staff/Google-level system design question tailored to ${targetRole}: designing and scaling a critical service to 10M+ users, addressing bottlenecks, partitioning/sharding, consistency vs availability, backpressure, caching invalidation, and failure recovery.`
          : `Ask a practical scaling & debugging scenario tailored to ${targetRole}: how they would diagnose and scale an application going from 1k to 100k+ concurrent users, covering bottlenecks, caching, database indexing, and trade-offs.`,
    },
    ...(achievements.length > 0
      ? [
          {
            id: 'achievement_0',
            section: 'ACHIEVEMENT',
            kind: 'achievement',
            label: `Achievement: ${achievements[0].slice(0, 60)}`,
            promptHint: `Ask specifically what problem they solved, their individual technical contribution, and what they would improve now regarding "${achievements[0]}".`,
          },
        ]
      : []),
    {
      id: 'beyond_fundamentals',
      section: 'BEYOND RESUME FUNDAMENTALS',
      kind: 'beyond',
      label: `Core Engineering Beyond Resume (${targetRole})`,
      promptHint: isArchitectOrSenior
        ? `Go beyond the resume and test an essential ${targetRole} topic at ${level} difficulty (e.g., observability/SLOs, CAP theorem, idempotency, zero-downtime migrations, security threats, or reliability engineering).`
        : `Go beyond the resume and test a core CS / engineering fundamental expected for ${targetRole} at ${level} difficulty (e.g., concurrency/threads, HTTP/networking, DB transactions/ACID, memory management, or testing/debugging strategy).`,
    },
  ];

  // Interleave Technical sections so Skills, Projects, Experience, Certifications, System Design, and Beyond ALL get asked!
  const technicalQueue = [];
  if (skillItems[0]) technicalQueue.push(skillItems[0]);
  if (projectItems[0]) technicalQueue.push(projectItems[0]);
  if (skillItems[1]) technicalQueue.push(skillItems[1]);
  if (certItems[0]) technicalQueue.push(certItems[0]);
  if (expItems[0]) technicalQueue.push(expItems[0]);
  if (skillItems[2]) technicalQueue.push(skillItems[2]);
  technicalQueue.push(beyondItems[0]); // System Design & Scaling
  if (certItems[1]) technicalQueue.push(certItems[1]);
  if (skillItems[3]) technicalQueue.push(skillItems[3]);
  if (projectItems[1]) technicalQueue.push(projectItems[1]);
  if (expItems[1]) technicalQueue.push(expItems[1]);
  if (certItems[2]) technicalQueue.push(certItems[2]);
  if (skillItems[4]) technicalQueue.push(skillItems[4]);
  for (const b of beyondItems.slice(1)) technicalQueue.push(b);
  if (skillItems[5]) technicalQueue.push(skillItems[5]);

  if (type === 'Technical') {
    return technicalQueue;
  }

  // Combined: strictly alternate Technical and Behavioral (STAR)
  const combinedQueue = [];
  const maxLen = Math.max(technicalQueue.length, BEHAVIORAL_COMPETENCIES.length);
  for (let i = 0; i < maxLen; i++) {
    if (technicalQueue[i]) combinedQueue.push(technicalQueue[i]);
    if (BEHAVIORAL_COMPETENCIES[i]) {
      const b = BEHAVIORAL_COMPETENCIES[i];
      combinedQueue.push({
        id: b.id,
        section: b.section,
        kind: 'behavioral',
        label: b.label,
        promptHint: b.promptHint,
      });
    }
  }
  return combinedQueue;
}

/**
 * Selects the next uncovered blueprint topic respecting time phase rules.
 */
export function pickNextBlueprintTopic({
  blueprint = [],
  coveredBlueprintIds = [],
  elapsedSeconds = 0,
  introAnswered = false,
  targetRole = 'Software Engineer',
  difficulty = 'Medium',
  interviewType = 'Technical',
} = {}) {
  if (!introAnswered && elapsedSeconds < 810) {
    return {
      id: 'introduction',
      section: 'INTRODUCTION',
      kind: 'introduction',
      label: 'Introduction & Background',
      promptHint: 'Keep the candidate in INTRODUCTION until they genuinely introduce themselves and clear any resume/identity mismatch.',
    };
  }
  if (elapsedSeconds >= 870) {
    return {
      id: 'closing',
      section: 'CLOSING',
      kind: 'closing',
      label: 'Closing',
      promptHint: 'Close the interview politely and ask if the candidate has any questions for you.',
    };
  }
  if (elapsedSeconds >= 810) {
    return {
      id: 'hr_wrapup',
      section: 'HR & WRAP-UP',
      kind: 'behavioral',
      label: 'HR & Role Fit',
      promptHint: `Ask one concise HR/role-fit question (strengths, why this ${targetRole} role, or next-step goals). Do NOT start a deep technical topic after 13:30.`,
    };
  }

  const coveredSet = new Set(coveredBlueprintIds || []);
  const next = blueprint.find((item) => item && !coveredSet.has(item.id));
  if (next) return next;

  // All resume blueprint items covered before 13:30 -> push deeper beyond the resume
  const level = normalizeDifficulty(difficulty);
  const type = normalizeInterviewTypeKey(interviewType);
  if (type === 'Behavioral') {
    return {
      id: `beyond_beh_${Math.floor(elapsedSeconds)}`,
      section: 'BEHAVIORAL (STAR)',
      kind: 'behavioral',
      label: 'Leadership & Reflection',
      promptHint: 'Ask about a defining career lesson or a time they raised the bar for their entire team (STAR format).',
    };
  }
  return {
    id: `beyond_role_${Math.floor(elapsedSeconds)}`,
    section: 'BEYOND RESUME FUNDAMENTALS',
    kind: 'beyond',
    label: `Advanced ${targetRole} Depth`,
    promptHint: `All core resume sections have been sampled! Ask a fresh, non-repetitive ${level}-level question beyond the resume relevant to ${targetRole} (architecture trade-offs, security, observability, performance optimization, or CS fundamentals).`,
  };
}
