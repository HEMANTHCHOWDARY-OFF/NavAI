/**
 * Test Suite: NavAI AI Interview Experience
 * Verifies round-specific question generation, difficulty calibration,
 * voice synthesis configuration, and evaluation scoring.
 */

import {
  ROUND_SPECIFICATIONS,
  DIFFICULTY_SPECIFICATIONS,
  PERSONA_SPECIFICATIONS,
  generateInterviewOpening,
  generateInterviewEvaluation,
} from '../utils/interviewQuestionEngine';
import {
  INTERVIEW_VOICE_PROFILES,
  cleanSpeechText,
  getActiveInterviewVoiceInfo,
} from '../utils/interviewVoiceSynthesis';

export const runInterviewExperienceTests = async () => {
  const results = [];
  const logTest = (name, passed, details = '') => {
    results.push({ name, passed, details });
    console.log(`${passed ? '✓ PASS' : '✗ FAIL'}: ${name} ${details ? `(${details})` : ''}`);
  };

  console.log('--- RUNNING NAVAI INTERVIEW EXPERIENCE TESTS ---');

  // Test 1: Verify 3 distinct round specifications exist and differ
  try {
    const hr = ROUND_SPECIFICATIONS.HR;
    const tech = ROUND_SPECIFICATIONS.Technical;
    const beh = ROUND_SPECIFICATIONS.Behavioral;

    const distinct =
      hr &&
      tech &&
      beh &&
      hr.focus !== tech.focus &&
      tech.focus !== beh.focus &&
      hr.evaluationCriteria.length === 5 &&
      tech.evaluationCriteria.length === 5 &&
      beh.evaluationCriteria.length === 5;

    logTest('1. Separate specifications for HR, Technical, and Behavioral rounds', distinct);
  } catch (err) {
    logTest('1. Separate specifications for HR, Technical, and Behavioral rounds', false, err.message);
  }

  // Test 2: Verify difficulty calibration levels
  try {
    const low = DIFFICULTY_SPECIFICATIONS.Low;
    const med = DIFFICULTY_SPECIFICATIONS.Medium;
    const hard = DIFFICULTY_SPECIFICATIONS.Hard;

    const diffDistinct =
      low &&
      med &&
      hard &&
      low.level !== med.level &&
      med.level !== hard.level &&
      low.questionStyle !== hard.questionStyle;

    logTest('2. Distinct difficulty calibrations (Low, Medium, Hard)', diffDistinct);
  } catch (err) {
    logTest('2. Distinct difficulty calibrations (Low, Medium, Hard)', false, err.message);
  }

  // Test 3: Verify Indian English male and British English female voice profiles
  try {
    const indiaProfile = INTERVIEW_VOICE_PROFILES.india;
    const ukProfile = INTERVIEW_VOICE_PROFILES.uk;

    const personasValid =
      indiaProfile.gender === 'male' &&
      indiaProfile.locale === 'en-IN' &&
      ukProfile.gender === 'female' &&
      ukProfile.locale === 'en-GB';

    logTest('3. Voice profiles: India (Male, en-IN) and UK (Female, en-GB)', personasValid);
  } catch (err) {
    logTest('3. Voice profiles: India (Male, en-IN) and UK (Female, en-GB)', false, err.message);
  }

  // Test 4: Verify cleanSpeechText prevents TTS from reading hidden evaluation metadata
  try {
    const textWithMetadata = `
      All right, that is helpful. Could you explain the data flow?
      evaluationCriteria: Candidate must explain React state flow.
      expectedAnswerElements: ["props", "hooks"]
      topicOrSkill: React Lifecycle
      **Bold Text** and *italic* [markdown link](http://example.com)
    `;
    const cleaned = cleanSpeechText(textWithMetadata);

    const metadataCleaned =
      !cleaned.includes('evaluationCriteria') &&
      !cleaned.includes('expectedAnswerElements') &&
      !cleaned.includes('topicOrSkill') &&
      !cleaned.includes('**') &&
      !cleaned.includes('[markdown link]') &&
      cleaned.includes('Could you explain the data flow?');

    logTest('4. cleanSpeechText strips internal metadata and markdown from TTS', metadataCleaned);
  } catch (err) {
    logTest('4. cleanSpeechText strips internal metadata and markdown from TTS', false, err.message);
  }

  // Test 5: Verify generateInterviewOpening produces structured response
  try {
    const opening = await generateInterviewOpening({
      round: 'Technical',
      difficulty: 'Medium',
      voiceType: 'uk',
      resumeSnippet: 'Candidate built an e-commerce platform with Node.js and React.',
      resumeFileName: 'Candidate_Resume.pdf',
    });

    const validOpening =
      opening &&
      typeof opening.conversationalResponse === 'string' &&
      opening.conversationalResponse.length > 20 &&
      opening.responseType === 'opening' &&
      opening.requiresInput === true &&
      !opening.conversationalResponse.includes('evaluationCriteria');

    logTest('5. Structured interview opening separates speech from metadata', validOpening);
  } catch (err) {
    logTest('5. Structured interview opening separates speech from metadata', false, err.message);
  }

  // Test 6: Verify generateInterviewEvaluation creates comprehensive round scoring
  try {
    const mockMessages = [
      { role: 'ai', content: 'Could you walk me through a challenging problem you solved?' },
      { role: 'user', content: 'In my last project, we had high API latency. I implemented Redis caching and query indexing which dropped response times by 40%.' },
      { role: 'ai', content: 'What challenges did you encounter with cache invalidation?' },
      { role: 'user', content: 'We used TTLs along with explicit event-driven invalidation when records updated.' },
    ];

    const evaluation = await generateInterviewEvaluation({
      round: 'Technical',
      difficulty: 'Medium',
      voiceType: 'india',
      messages: mockMessages,
      durationMinutes: 4,
    });

    const validEval =
      evaluation &&
      typeof evaluation.overallScore === 'number' &&
      evaluation.overallScore >= 0 &&
      evaluation.overallScore <= 100 &&
      Array.isArray(evaluation.whatWentWell) &&
      evaluation.whatWentWell.length > 0 &&
      Array.isArray(evaluation.criteriaBreakdown) &&
      evaluation.criteriaBreakdown.length === 5;

    logTest('6. Round-specific evaluation engine scoring and feedback pillars', validEval);
  } catch (err) {
    logTest('6. Round-specific evaluation engine scoring and feedback pillars', false, err.message);
  }

  const allPassed = results.every((r) => r.passed);
  console.log(`\nTEST RUN COMPLETE: ${results.filter((r) => r.passed).length}/${results.length} PASSED`);
  return { allPassed, results };
};
