import test from 'node:test';
import assert from 'node:assert/strict';

import {
  parseResumeDeterministically,
  mergeResumeProfiles,
  buildInterviewTopicBlueprint,
  pickNextBlueprintTopic,
  buildDifficultyRubric,
  buildInterviewTypeRubric,
} from '../utils/resumeInterviewBlueprint.js';
import {
  buildInterviewerPrompt,
  buildEvaluatorPrompt,
  INTERVIEW_PHASES,
} from '../utils/interviewMasterPrompt.js';
import { runInterviewTurn } from '../utils/interviewConductEngine.js';

const RICH_RESUME = `
Hemanth Chaudhary
System Design Architect
hemanth@example.com | github.com/hemanth

Summary
${'Experienced engineer building reliable distributed platforms and APIs across cloud environments. '.repeat(14)}

Technical Skills
Java, Python, Spring Boot, PostgreSQL, Redis, Kafka, Kubernetes, System Design, AWS

Experience
Senior Backend Engineer | HCLTech | Built high-throughput payment APIs handling 50k RPS

Projects
Student Management System | Java, Spring Boot, PostgreSQL | Role-based academic portal and REST APIs

Certifications
IBM Quantum Computing Course — Fundamentals of qubits, superposition, and entanglement
AWS Certified Solutions Architect
`.trim();

test('parseResumeDeterministically extracts ALL sections including past char 1200', () => {
  assert.ok(RICH_RESUME.length > 1400, 'test fixture should exceed old 1200-char cutoff');
  const parsed = parseResumeDeterministically(RICH_RESUME);

  assert.equal(parsed.candidateName, 'Hemanth Chaudhary');
  assert.match(parsed.targetRole, /System Design Architect/i);
  assert.ok(parsed.skills.includes('Java'), 'should detect Java');
  assert.ok(parsed.skills.includes('Python'), 'should detect Python');
  assert.ok(parsed.skills.includes('System Design'), 'should detect System Design');
  assert.ok(parsed.projects.length >= 1, 'should extract projects');
  assert.match(parsed.projects[0].name, /Student Management System/i);
  assert.ok(parsed.experience.length >= 1, 'should extract experience');
  assert.match(parsed.experience[0].details, /HCLTech/i);
  assert.ok(
    parsed.certifications.some((c) => /Quantum Computing/i.test(c)),
    'should extract Quantum Computing certification past char 1200'
  );
  assert.ok(
    parsed.certifications.some((c) => /AWS Certified Solutions Architect/i.test(c)),
    'should extract AWS certification'
  );
});

test('mergeResumeProfiles merges analyzeResume schema fields without losing skills or certs', () => {
  const det = parseResumeDeterministically(RICH_RESUME);
  const merged = mergeResumeProfiles(det, {
    programmingLanguages: ['Java', 'Go'],
    frameworks: ['Spring Boot'],
    technicalSkills: ['gRPC'],
    projects: [{ name: 'Distributed Cache', technologies: ['Go', 'Redis'], description: 'LRU cache cluster' }],
    experience: [{ role: 'Architect', company: 'TechCorp', highlights: ['Cut p99 latency by 40%'] }],
    certifications: ['IBM Quantum Computing Course'],
    targetRole: 'System Design Architect',
    summary: 'Distributed systems architect.',
  });

  assert.ok(merged.skills.includes('Java'));
  assert.ok(merged.skills.includes('Go'));
  assert.ok(merged.skills.includes('gRPC'));
  assert.ok(merged.skills.includes('Python'));
  assert.ok(merged.certifications.some((c) => /Quantum/i.test(c)));
  assert.match(merged.projects[0].name, /Distributed Cache/);
  assert.match(merged.experience[0].label, /Architect at TechCorp/);
});

test('Technical, Behavioral, and Combined blueprints behave distinctly', () => {
  const profile = parseResumeDeterministically(RICH_RESUME);

  const tech = buildInterviewTopicBlueprint({ resumeProfile: profile, interviewType: 'Technical', difficulty: 'Hard' });
  const kinds = tech.map((t) => t.kind);
  assert.ok(kinds.includes('skill'), 'Technical must include skills');
  assert.ok(kinds.includes('project'), 'Technical must include projects');
  assert.ok(kinds.includes('experience'), 'Technical must include experience');
  assert.ok(kinds.includes('certification'), 'Technical must include certifications/courses');
  assert.ok(kinds.includes('system_design'), 'Technical must include system design & scaling');
  assert.ok(kinds.includes('beyond'), 'Technical must include beyond-resume fundamentals');
  assert.ok(tech.some((t) => /Quantum/i.test(t.label)), 'Quantum course must appear in blueprint');
  assert.ok(!kinds.includes('behavioral'), 'Technical blueprint should not insert behavioral competencies');

  const beh = buildInterviewTopicBlueprint({ resumeProfile: profile, interviewType: 'Behavioral', difficulty: 'Medium' });
  assert.ok(beh.length >= 5);
  assert.ok(beh.every((b) => b.kind === 'behavioral'), 'Behavioral must contain ONLY STAR competencies');

  const comb = buildInterviewTopicBlueprint({ resumeProfile: profile, interviewType: 'Combined', difficulty: 'Medium' });
  assert.notEqual(comb[0].kind, 'behavioral', 'Combined should lead with a technical item');
  assert.equal(comb[1].kind, 'behavioral', 'Combined should alternate with a behavioral STAR item');
  assert.notEqual(comb[2].kind, 'behavioral', 'Combined should alternate back to technical');
  assert.equal(comb[3].kind, 'behavioral', 'Combined should alternate back to behavioral');
});

test('Low, Medium, and Hard produce distinct calibration rubrics in Speaker and Judge prompts', () => {
  const lowRubric = buildDifficultyRubric('Low');
  const medRubric = buildDifficultyRubric('Medium');
  const hardRubric = buildDifficultyRubric('Hard');

  assert.match(lowRubric, /LOW \/ EASY/i);
  assert.match(medRubric, /MEDIUM/i);
  assert.match(hardRubric, /HARD/i);
  assert.notEqual(lowRubric, medRubric);
  assert.notEqual(medRubric, hardRubric);

  const behType = buildInterviewTypeRubric('Behavioral');
  assert.match(behType, /STRICT STAR LOCK/i);

  const hardPrompt = buildInterviewerPrompt({
    interviewerName: 'Ryan',
    interviewType: 'Technical',
    difficulty: 'Hard',
    targetRole: 'System Design Architect',
    skills: 'Java, Python, System Design',
    certifications: 'IBM Quantum Computing Course',
    nextTopic: {
      section: 'CERTIFICATION / COURSE',
      label: 'Certification/Course: IBM Quantum Computing Course',
      promptHint: 'Ask how two quantum states become entangled.',
    },
  });
  assert.match(hardPrompt, /DIFFICULTY: HARD/);
  assert.match(hardPrompt, /NEXT TOPIC TO COVER/);
  assert.match(hardPrompt, /IBM Quantum Computing Course/);

  const evalHard = buildEvaluatorPrompt({ interviewType: 'Technical', difficulty: 'Hard' });
  assert.match(evalHard, /DIFFICULTY CALIBRATION \(Hard\)/);
  assert.match(evalHard, /2\/10 at Hard/);
});

test('runInterviewTurn rotates from skill -> project -> certification on next_question and stays on follow_up', async () => {
  const capturedPrompts = [];
  let judgeAction = 'next_question';
  const mockLlm = {
    chat: async () =>
      JSON.stringify({
        behavior: 'professional',
        verdict: judgeAction === 'next_question' ? 'correct' : 'partial',
        severity: 0,
        score: judgeAction === 'next_question' ? 8 : 4,
        clarity: 8,
        strengths: ['Good detail'],
        gaps: judgeAction === 'next_question' ? [] : ['Missing internals'],
        anchor: 'JVM heap',
        action: judgeAction,
        directive: 'Proceed as instructed.',
      }),
    streamChat: async ({ systemPrompt, onToken }) => {
      capturedPrompts.push(systemPrompt);
      const reply = 'Next focused question based on the blueprint.';
      onToken(reply);
      return reply;
    },
  };

  const session0 = {
    id: 'blueprint-live-1',
    interview_mode: 'Technical',
    difficulty: 'Hard',
    current_difficulty_level: 'Hard',
    current_phase: INTERVIEW_PHASES.INTRODUCTION,
    pending_question: 'Tell me about yourself and your recent technical work.',
    intro_answered: false,
    covered_topics: ['Introduction'],
    evaluation_evidence: [],
  };

  // Turn 1: Intro answered -> should pick Skill #1 (Java)
  const t1 = await runInterviewTurn({
    session: session0,
    answer: 'I am Hemanth Chaudhary, a system design architect working on distributed Java and Python platforms.',
    history: [{ role: 'ai', content: 'Tell me about yourself and your recent technical work.' }],
    llm: mockLlm,
    persona: { name: 'Ryan' },
    resumeText: RICH_RESUME,
    elapsedSeconds: 90,
  });
  assert.match(capturedPrompts[0], /NEXT TOPIC TO COVER/);
  assert.match(capturedPrompts[0], /Skill: Java/i);
  assert.equal(t1.session.active_blueprint_id?.startsWith('skill_'), true);

  // Turn 2: Judge says follow_up -> must STAY on active skill item!
  judgeAction = 'follow_up';
  const activeBefore = t1.session.active_blueprint_id;
  const t2 = await runInterviewTurn({
    session: t1.session,
    answer: 'Java runs on the JVM using bytecode.',
    history: [{ role: 'ai', content: t1.decision.spoken_response }],
    llm: mockLlm,
    persona: { name: 'Ryan' },
    resumeText: RICH_RESUME,
    elapsedSeconds: 180,
  });
  assert.equal(t2.session.active_blueprint_id, activeBefore);

  // Turn 3: Judge says next_question -> must advance to Project (marking Java covered!)
  judgeAction = 'next_question';
  const t3 = await runInterviewTurn({
    session: t2.session,
    answer: 'The JIT compiler optimizes hot bytecode paths into native machine code after profiling.',
    history: [{ role: 'ai', content: t2.decision.spoken_response }],
    llm: mockLlm,
    persona: { name: 'Ryan' },
    resumeText: RICH_RESUME,
    elapsedSeconds: 260,
  });
  assert.ok(t3.session.covered_blueprint_ids.includes(activeBefore));
  assert.notEqual(t3.session.active_blueprint_id, activeBefore);
  assert.match(capturedPrompts[2], /Project:/i);

  // pickNextBlueprintTopic handles exhausted queue by going beyond the resume
  const allIds = t3.session.topic_blueprint.map((b) => b.id);
  const beyond = pickNextBlueprintTopic({
    blueprint: t3.session.topic_blueprint,
    coveredBlueprintIds: allIds,
    elapsedSeconds: 500,
    introAnswered: true,
    targetRole: 'System Design Architect',
    difficulty: 'Hard',
    interviewType: 'Technical',
  });
  assert.equal(beyond.section, 'BEYOND RESUME FUNDAMENTALS');
});
