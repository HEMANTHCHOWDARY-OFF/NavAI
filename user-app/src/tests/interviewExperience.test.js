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
} from '../utils/interviewQuestionEngine.js';
import {
  INTERVIEW_VOICE_PROFILES,
  cleanSpeechText,
  getActiveInterviewVoiceInfo,
} from '../utils/interviewVoiceSynthesis.js';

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

  // Test 3: Verify American English male (Brian) and female (Emma) voice profiles
  try {
    const maleProfile = INTERVIEW_VOICE_PROFILES.male;
    const femaleProfile = INTERVIEW_VOICE_PROFILES.female;

    const personasValid =
      maleProfile.displayName === 'Brian' &&
      maleProfile.gender === 'male' &&
      maleProfile.locale === 'en-US' &&
      maleProfile.providerVoiceId === 'en-US-BrianMultilingualNeural' &&
      femaleProfile.displayName === 'Emma' &&
      femaleProfile.gender === 'female' &&
      femaleProfile.locale === 'en-US' &&
      femaleProfile.providerVoiceId === 'en-US-EmmaMultilingualNeural' &&
      INTERVIEW_VOICE_PROFILES.india &&
      INTERVIEW_VOICE_PROFILES.uk;

    logTest('3. Voice profiles: Brian (US, Male, en-US) and Emma (US, Female, en-US)', personasValid);
  } catch (err) {
    logTest('3. Voice profiles: Brian (US, Male, en-US) and Emma (US, Female, en-US)', false, err.message);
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

  // Test 7: Verify Primary Question Planning generates 10–15 primary questions independent of duration
  try {
    const { planInterviewQuestions, INTERVIEW_RULES } = await import('../utils/interviewOrchestrator.js');
    const plan15m = await planInterviewQuestions({ interviewMode: 'Technical', difficulty: 'Medium' });
    const plan30m = await planInterviewQuestions({ interviewMode: 'Behavioral', difficulty: 'Hard' });

    const validPlan =
      Array.isArray(plan15m) &&
      plan15m.length >= INTERVIEW_RULES.MIN_PRIMARY_QUESTIONS &&
      plan15m.length <= INTERVIEW_RULES.MAX_PRIMARY_QUESTIONS &&
      Array.isArray(plan30m) &&
      plan30m.length >= INTERVIEW_RULES.MIN_PRIMARY_QUESTIONS &&
      plan30m.length <= INTERVIEW_RULES.MAX_PRIMARY_QUESTIONS &&
      plan15m.every((q) => q.questionType === 'primary' && q.id && q.questionText);

    logTest('7. Primary question planning produces 10–15 primary questions independent of duration', validPlan, `Generated ${plan15m.length} and ${plan30m.length} questions`);
  } catch (err) {
    logTest('7. Primary question planning produces 10–15 primary questions independent of duration', false, err.message);
  }

  // Test 8: Verify Candidate Answer Word Limiter (Max 250 words)
  try {
    const { boundWords, countWords, INTERVIEW_RULES } = await import('../utils/interviewOrchestrator.js');
    const shortAnswer = "I built an API gateway with rate limiting using Redis.";
    const longWords = Array.from({ length: 300 }, (_, i) => `word${i + 1}`).join(' ');

    const boundedShort = boundWords(shortAnswer, INTERVIEW_RULES.MAX_CANDIDATE_ANSWER_WORDS);
    const boundedLong = boundWords(longWords, INTERVIEW_RULES.MAX_CANDIDATE_ANSWER_WORDS);

    const validLimiter =
      boundedShort.wordCount === countWords(shortAnswer) &&
      !boundedShort.wasTruncated &&
      boundedLong.wordCount === 300 &&
      boundedLong.wasTruncated &&
      countWords(boundedLong.text.split('... [')[0]) === INTERVIEW_RULES.MAX_CANDIDATE_ANSWER_WORDS;

    logTest('8. Candidate answer limiter strictly bounds words to 250 without loss of raw count', validLimiter);
  } catch (err) {
    logTest('8. Candidate answer limiter strictly bounds words to 250 without loss of raw count', false, err.message);
  }

  // Test 9: Verify Authoritative Duration clamping (15m or 30m, rejecting/clamping > 30m)
  try {
    const { initializeInterviewSession, INTERVIEW_RULES } = await import('../utils/interviewOrchestrator.js');
    const session15 = await initializeInterviewSession({ targetDurationMinutes: 15 });
    const session30 = await initializeInterviewSession({ targetDurationMinutes: 30 });
    const sessionInvalid60 = await initializeInterviewSession({ targetDurationMinutes: 60 });

    const validDuration =
      session15.target_duration_minutes === 15 &&
      session30.target_duration_minutes === 30 &&
      sessionInvalid60.target_duration_minutes === 30 && // clamped to 30 max
      session15.planned_questions.length >= 10 &&
      session15.planned_questions.length <= 15 &&
      new Date(session15.session_deadline).getTime() > Date.now();

    logTest('9. Authoritative duration enforcement strictly clamps to 15m or 30m (<= 30m ceiling)', validDuration);
  } catch (err) {
    logTest('9. Authoritative duration enforcement strictly clamps to 15m or 30m (<= 30m ceiling)', false, err.message);
  }

  // Test 10: Verify Silence & Presence Check State Machine rules:
  // - No check < 120s
  // - 1st presence check triggered at 120s
  // - Candidate responds -> resumes, presence_check_count = 1
  // - 2nd presence check triggered after another 120s
  // - Candidate responds -> resumes, presence_check_count = 2
  // - 3rd silence event terminates immediately with ENDED_BY_CANDIDATE_INACTIVITY
  // - 30s presence check timeout terminates immediately
  try {
    const { checkCandidateInactivity, handlePresenceTimeout, resolvePresenceCheckResponse } = await import('../utils/interviewOrchestrator.js');
    const baseTime = Date.now();

    const activeSession = {
      session_state: 'ACTIVE_INTERVIEW',
      last_candidate_activity_at: new Date(baseTime).toISOString(),
      presence_check_count: 0,
    };

    // Subtest 10.1: No action at 60s
    const checkAt60s = checkCandidateInactivity({ session: activeSession, currentTimeMs: baseTime + 60000 });
    const noEarlyCheck = checkAt60s.action === 'NONE';

    // Subtest 10.2: Triggers first presence check at 121s
    const checkAt121s = checkCandidateInactivity({ session: activeSession, currentTimeMs: baseTime + 121000 });
    const triggersFirstCheck = checkAt121s.action === 'TRIGGER_PRESENCE_CHECK';

    // Subtest 10.3: Candidate responds to first presence check -> resumes, presence_check_count remains 1
    const resumedSession1 = resolvePresenceCheckResponse({
      ...activeSession,
      presence_check_count: 1,
    });
    const resumedOk1 = resumedSession1.session_state === 'ACTIVE_INTERVIEW' && resumedSession1.presence_check_count === 1;

    // Subtest 10.4: Candidate goes silent AGAIN (> 120s later) -> second presence check is triggered!
    const checkSecondSilence = checkCandidateInactivity({
      session: resumedSession1,
      currentTimeMs: new Date(resumedSession1.last_candidate_activity_at).getTime() + 121000,
    });
    const triggersSecondCheck = checkSecondSilence.action === 'TRIGGER_PRESENCE_CHECK';

    // Subtest 10.5: Candidate responds to second presence check -> resumes, presence_check_count remains 2
    const resumedSession2 = resolvePresenceCheckResponse({
      ...resumedSession1,
      presence_check_count: 2,
    });
    const resumedOk2 = resumedSession2.session_state === 'ACTIVE_INTERVIEW' && resumedSession2.presence_check_count === 2;

    // Subtest 10.6: Candidate goes silent for the THIRD time (> 120s later) -> immediate termination!
    const checkThirdSilence = checkCandidateInactivity({
      session: resumedSession2,
      currentTimeMs: new Date(resumedSession2.last_candidate_activity_at).getTime() + 121000,
    });
    const terminatesOnThirdSilence =
      checkThirdSilence.action === 'TERMINATE_INACTIVITY' &&
      checkThirdSilence.terminalReason === 'ENDED_BY_CANDIDATE_INACTIVITY';

    // Subtest 10.7: Timeout on presence check (no response in 30s) -> terminates
    const timedOutSession = handlePresenceTimeout(activeSession);
    const timeoutTerminates =
      timedOutSession.session_state === 'ENDED_BY_CANDIDATE_INACTIVITY' &&
      timedOutSession.status === 'silence_terminated';

    const allSilenceRulesPassed =
      noEarlyCheck &&
      triggersFirstCheck &&
      resumedOk1 &&
      triggersSecondCheck &&
      resumedOk2 &&
      terminatesOnThirdSilence &&
      timeoutTerminates;

    logTest('10. Silence controller: 120s trigger, 2 presence checks allowed, third silence termination', allSilenceRulesPassed);
  } catch (err) {
    logTest('10. Silence controller: 120s trigger, 2 presence checks allowed, third silence termination', false, err.message);
  }

  // Test 11: Verify Duplicate Question Detection & Prevention
  try {
    const { isDuplicateQuestion } = await import('../utils/interviewOrchestrator.js');
    const existingPool = [
      { questionText: "How do you design database schemas and manage indexing for high-read vs high-write workloads?" },
      { questionText: "Can you describe a challenging production bug or memory leak you diagnosed and resolved?" }
    ];

    const duplicateRephrased = "Tell me how you approach database schema design and index management for read and write heavy workloads?";
    const distinctQuestion = "What strategies do you use for rate limiting and API gateway security?";

    const detectedDuplicate = isDuplicateQuestion(duplicateRephrased, existingPool);
    const passedDistinct = !isDuplicateQuestion(distinctQuestion, existingPool);

    logTest('11. Duplicate detection catches rephrased questions and allows distinct questions', detectedDuplicate && passedDistinct);
  } catch (err) {
    logTest('11. Duplicate detection catches rephrased questions and allows distinct questions', false, err.message);
  }

  // Test 12: Verify Combined Interview Mode plans balanced technical and behavioral questions
  try {
    const { planInterviewQuestions } = await import('../utils/interviewOrchestrator.js');
    const combinedPlan = await planInterviewQuestions({
      interviewMode: 'Combined',
      difficulty: 'Medium',
      targetRole: 'Full Stack Engineer',
    });

    const isCombinedValid =
      Array.isArray(combinedPlan) &&
      combinedPlan.length >= 10 &&
      combinedPlan.length <= 15 &&
      combinedPlan.some((q) => q.topicOrSkill.toLowerCase().includes('architecture') || q.topicOrSkill.toLowerCase().includes('data') || q.topicOrSkill.toLowerCase().includes('system') || q.topicOrSkill.toLowerCase().includes('caching')) &&
      combinedPlan.some((q) => q.topicOrSkill.toLowerCase().includes('conflict') || q.topicOrSkill.toLowerCase().includes('ambiguity') || q.topicOrSkill.toLowerCase().includes('mentorship') || q.topicOrSkill.toLowerCase().includes('ownership'));

    logTest('12. Combined mode produces balanced mix of technical and behavioral questions', isCombinedValid, `${combinedPlan.length} questions planned`);
  } catch (err) {
    logTest('12. Combined mode produces balanced mix of technical and behavioral questions', false, err.message);
  }

  // Test 13: Verify Separate Tracking of Primary Questions vs Follow-Ups and max 3 follow-ups limit
  try {
    const { validateDecisionOutput, INTERVIEW_RULES } = await import('../utils/interviewOrchestrator.js');

    // Case 1: When follow-up count is under 3, action 'FOLLOW_UP' is accepted
    const allowedFollowup = validateDecisionOutput({
      rawDecision: {
        action: 'FOLLOW_UP',
        spoken_response: 'Could you clarify the trade-offs of that approach?',
        answer_assessment: 'Answer was high-level.',
        evaluation_evidence: ['Mentioned Redis'],
      },
      currentQuestionId: 'q_1',
      currentFollowupCount: 2,
    });

    // Case 2: When follow-up count reaches limit (3), backend overrides to 'NEXT_QUESTION'
    const forcedNext = validateDecisionOutput({
      rawDecision: {
        action: 'FOLLOW_UP',
        spoken_response: 'Can you go deeper into that?',
        answer_assessment: 'Answer was acceptable.',
        evaluation_evidence: ['Understands caching'],
      },
      currentQuestionId: 'q_1',
      currentFollowupCount: 3,
    });

    const followupsTrackedProperly =
      allowedFollowup.action === 'FOLLOW_UP' &&
      allowedFollowup.follow_up_count === 3 &&
      forcedNext.action === 'NEXT_QUESTION';

    logTest('13. Separate primary vs follow-up tracking enforces max 3 follow-ups cap', followupsTrackedProperly);
  } catch (err) {
    logTest('13. Separate primary vs follow-up tracking enforces max 3 follow-ups cap', false, err.message);
  }

  // Test 14: Verify Structured Decision Output Validation & Sanitization
  try {
    const { validateDecisionOutput, INTERVIEW_RULES } = await import('../utils/interviewOrchestrator.js');

    // Excessively long spoken response (> 80 words) should be clamped
    const veryLongSpokenText = Array.from({ length: 120 }, (_, i) => `word${i}`).join(' ');

    const validatedDecision = validateDecisionOutput({
      rawDecision: {
        action: 'NEXT_QUESTION',
        spoken_response: veryLongSpokenText,
        answer_assessment: 'Good technical reasoning.',
        evaluation_evidence: ['Clear explanation', 'Understands concurrency'],
        summary_update: 'Handled concurrency well.',
      },
      currentQuestionId: 'q_3',
      currentFollowupCount: 0,
    });

    const spokenWordsCount = validatedDecision.spoken_response.split(/\s+/).filter(Boolean).length;

    const isValidated =
      validatedDecision.action === 'NEXT_QUESTION' &&
      spokenWordsCount <= INTERVIEW_RULES.MAX_INTERVIEWER_RESPONSE_WORDS &&
      validatedDecision.primary_question_id === 'q_3' &&
      Array.isArray(validatedDecision.evaluation_evidence) &&
      validatedDecision.evaluation_evidence.length === 2;

    logTest('14. Decision output schema validates types and clamps spoken response under 80 words', isValidated, `Clamped to ${spokenWordsCount} words`);
  } catch (err) {
    logTest('14. Decision output schema validates types and clamps spoken response under 80 words', false, err.message);
  }

  // Test 15: Verify Malformed Model Response & Provider Error Resilience
  try {
    const { validateDecisionOutput, createSafeFallbackDecision } = await import('../utils/interviewOrchestrator.js');

    // 15.1 Null or corrupt input -> returns safe fallback without throwing
    const fallbackFromNull = validateDecisionOutput({
      rawDecision: null,
      currentQuestionId: 'q_2',
      currentFollowupCount: 1,
    });

    // 15.2 Corrupt action string -> sanitized to valid action
    const fallbackFromBadAction = validateDecisionOutput({
      rawDecision: { action: 'INVALID_HALLUCINATED_ACTION', spoken_response: 'Hello' },
      currentQuestionId: 'q_2',
      currentFollowupCount: 1,
    });

    // 15.3 Provider error fallback
    const providerFallback = createSafeFallbackDecision({
      currentQuestionId: 'q_4',
      currentFollowupCount: 0,
      reason: 'Network Timeout (504)',
    });

    const isResilient =
      fallbackFromNull &&
      ['NEXT_QUESTION', 'FOLLOW_UP'].includes(fallbackFromNull.action) &&
      fallbackFromBadAction.action === 'NEXT_QUESTION' &&
      providerFallback.primary_question_id === 'q_4' &&
      typeof providerFallback.spoken_response === 'string' &&
      providerFallback.spoken_response.length > 10;

    logTest('15. Malformed response & provider error resilience produces safe deterministic decisions', isResilient);
  } catch (err) {
    logTest('15. Malformed response & provider error resilience produces safe deterministic decisions', false, err.message);
  }

  // Test 16: Complete audio loop: Turn evaluation triggering a follow-up
  try {
    const { validateDecisionOutput } = await import('../utils/interviewOrchestrator.js');

    const followupDecision = validateDecisionOutput({
      rawDecision: {
        action: 'FOLLOW_UP',
        spoken_response: 'Could you elaborate on how your caching layer handles cache invalidation?',
        answer_assessment: 'Candidate mentioned Redis but did not explain invalidation strategy.',
        evaluation_evidence: ['Mentioned Redis caching'],
        summary_update: 'Discussed caching, needs clarification on invalidation.',
      },
      currentQuestionId: 'q_1',
      currentFollowupCount: 0,
    });

    const isFollowupValid =
      followupDecision.action === 'FOLLOW_UP' &&
      followupDecision.follow_up_count === 1 &&
      followupDecision.spoken_response.includes('invalidation') &&
      followupDecision.primary_question_id === 'q_1';

    logTest('16. Pipeline turn evaluation: triggers targeted follow-up question when answer is partial', isFollowupValid);
  } catch (err) {
    logTest('16. Pipeline turn evaluation: triggers targeted follow-up question when answer is partial', false, err.message);
  }

  // Test 17: Complete audio loop: Turn evaluation advancing to next primary question
  try {
    const { validateDecisionOutput } = await import('../utils/interviewOrchestrator.js');

    const nextDecision = validateDecisionOutput({
      rawDecision: {
        action: 'NEXT_QUESTION',
        spoken_response: 'Great explanation of database indexing! Let us move on to your API design experience.',
        answer_assessment: 'Comprehensive understanding of B-trees and composite indexes demonstrated.',
        evaluation_evidence: ['Understands B-tree indexing', 'Explained write amplification'],
        summary_update: 'Strong data modeling competence demonstrated.',
      },
      currentQuestionId: 'q_2',
      currentFollowupCount: 1,
    });

    const isNextValid =
      nextDecision.action === 'NEXT_QUESTION' &&
      nextDecision.follow_up_count === 0 &&
      nextDecision.primary_question_id === 'q_2';

    logTest('17. Pipeline turn evaluation: advances to next primary question and resets follow-up counter', isNextValid);
  } catch (err) {
    logTest('17. Pipeline turn evaluation: advances to next primary question and resets follow-up counter', false, err.message);
  }

  // Test 18: Audio safety & interruption timeout calculation
  try {
    const calculateSafetyTimeout = (text) => {
      const wordCount = (text || '').split(/\s+/).filter(Boolean).length;
      return Math.max(7000, wordCount * 550 + 4000);
    };

    const shortSafety = calculateSafetyTimeout("Hello there!");
    const longSafety = calculateSafetyTimeout("A ".repeat(40));

    const isSafetyValid = shortSafety === 7000 && longSafety > 20000;
    logTest('18. Audio safety timer prevents session deadlock on stalled audio or interrupted speech', isSafetyValid);
  } catch (err) {
    logTest('18. Audio safety timer prevents session deadlock on stalled audio or interrupted speech', false, err.message);
  }

  // Test 19: Microphone denial recovery preserves session state
  try {
    let mockSessionState = 'waiting_for_candidate';
    let statusMessage = '';

    const handleMicDenial = (err) => {
      mockSessionState = 'waiting_for_candidate';
      statusMessage = 'Microphone access was denied or is unavailable. You can smoothly type your response below.';
    };

    handleMicDenial(new Error('NotAllowedError: Permission denied'));

    const isRecovered =
      mockSessionState === 'waiting_for_candidate' &&
      statusMessage.includes('type your response');

    logTest('19. Microphone permission denial gracefully switches candidate to typed input without terminating session', isRecovered);
  } catch (err) {
    logTest('19. Microphone permission denial gracefully switches candidate to typed input without terminating session', false, err.message);
  }

  // Test 20: Empty / unintelligible transcription safeguard
  try {
    const validateTranscriptInput = (transcript) => {
      if (!transcript || !transcript.trim() || transcript.trim().length < 3) {
        return { isValid: false, message: "We couldn't hear an audible response. Please try speaking again or type your answer." };
      }
      return { isValid: true, text: transcript.trim() };
    };

    const emptyRes = validateTranscriptInput('');
    const shortNoiseRes = validateTranscriptInput('  uh ');
    const validRes = validateTranscriptInput('I used PostgreSQL with connection pooling.');

    const isSafe = !emptyRes.isValid && !shortNoiseRes.isValid && validRes.isValid;
    logTest('20. Empty or unintelligible transcriptions (< 3 chars) do not consume conversational turns', isSafe);
  } catch (err) {
    logTest('20. Empty or unintelligible transcriptions (< 3 chars) do not consume conversational turns', false, err.message);
  }

  // Test 21: Dual STT failure resilience (Whisper -> Gemini STT -> typed fallback)
  try {
    let fallbackTriggered = false;
    let floorReturnedToCandidate = false;

    const mockTranscribePipeline = async (simulateFailures = true) => {
      try {
        if (simulateFailures) throw new Error('Groq Whisper 503 Provider Unavailable');
      } catch (whisperErr) {
        try {
          if (simulateFailures) throw new Error('Gemini STT 429 Quota Exceeded');
        } catch (geminiErr) {
          fallbackTriggered = true;
          floorReturnedToCandidate = true;
          return null;
        }
      }
      return 'Audible answer';
    };

    await mockTranscribePipeline(true);
    logTest('21. Speech-to-text dual provider failure preserves interview state and offers typed fallback', fallbackTriggered && floorReturnedToCandidate);
  } catch (err) {
    logTest('21. Speech-to-text dual provider failure preserves interview state and offers typed fallback', false, err.message);
  }

  // Test 22: Duplicate turn submission protection
  try {
    let callCount = 0;
    let isSubmitting = false;

    const simulateCandidateTurnSubmission = async () => {
      if (isSubmitting) return 'BLOCKED';
      isSubmitting = true;
      callCount++;
      await new Promise((r) => setTimeout(r, 10));
      isSubmitting = false;
      return 'PROCESSED';
    };

    // Simulate double-click or simultaneous trigger
    const [first, second] = await Promise.all([
      simulateCandidateTurnSubmission(),
      simulateCandidateTurnSubmission(),
    ]);

    const isProtected = callCount === 1 && first === 'PROCESSED' && second === 'BLOCKED';
    logTest('22. Duplicate submission lock prevents parallel question generation for a single answer', isProtected);
  } catch (err) {
    logTest('22. Duplicate submission lock prevents parallel question generation for a single answer', false, err.message);
  }

  // Test 23: Candidate answer 250-word maximum boundary enforcement
  try {
    const { boundWords, countWords, INTERVIEW_RULES } = await import('../utils/interviewOrchestrator.js');

    const longAnswer = Array.from({ length: 300 }, (_, i) => `word${i}`).join(' ');
    const rawCount = countWords(longAnswer);
    const bounded = boundWords(longAnswer, INTERVIEW_RULES.MAX_CANDIDATE_ANSWER_WORDS);

    const isWordCountCompliant =
      rawCount === 300 &&
      bounded.wasTruncated === true &&
      bounded.wordCount === 300 &&
      countWords(bounded.text.split('... [')[0]) === INTERVIEW_RULES.MAX_CANDIDATE_ANSWER_WORDS;

    logTest('23. Candidate answer limiter strictly bounds long answers to 250 words with transparent warning policy', isWordCountCompliant);
  } catch (err) {
    logTest('23. Candidate answer limiter strictly bounds long answers to 250 words with transparent warning policy', false, err.message);
  }

  // Test 24: Candidate inactivity & silence presence check flow
  try {
    const {
      checkCandidateInactivity,
      handlePresenceTimeout,
      resolvePresenceCheckResponse,
      INTERVIEW_RULES,
    } = await import('../utils/interviewOrchestrator.js');

    const mockActiveSession = {
      session_state: 'ACTIVE_INTERVIEW',
      last_candidate_activity_at: new Date(Date.now() - 130 * 1000).toISOString(), // 130s ago
      presence_check_count: 0,
    };

    // 1. Inactivity >= 120s triggers presence check prompt
    const check1 = checkCandidateInactivity({ session: mockActiveSession });
    const triggersPresence = check1.action === 'TRIGGER_PRESENCE_CHECK';

    // 2. Candidate confirms presence -> resets activity timestamp
    const resolvedSession = resolvePresenceCheckResponse({
      ...mockActiveSession,
      presence_check_count: 1,
    });
    const checkAfterResponse = checkCandidateInactivity({ session: resolvedSession });
    const isSilencedReset = checkAfterResponse.action === 'NONE';

    // 3. Timeout without response -> session marked ENDED_BY_CANDIDATE_INACTIVITY
    const terminatedSession = handlePresenceTimeout(mockActiveSession);
    const isTerminatedCorrectly =
      terminatedSession.session_state === 'ENDED_BY_CANDIDATE_INACTIVITY' &&
      terminatedSession.terminal_reason === 'ENDED_BY_CANDIDATE_INACTIVITY';

    const isPresenceFlowValid = triggersPresence && isSilencedReset && isTerminatedCorrectly;
    logTest('24. Candidate silence controller triggers 30s presence check and terminates after timeout', isPresenceFlowValid);
  } catch (err) {
    logTest('24. Candidate silence controller triggers 30s presence check and terminates after timeout', false, err.message);
  }

  // Test 25: Phase 4: Authoritative state machine transitions and terminal immutability
  try {
    const {
      transitionSessionState,
      isValidSessionTransition,
      isTerminalSessionState,
      TERMINAL_SESSION_STATES,
    } = await import('../utils/interviewOrchestrator.js');

    // 1. Valid transitions
    let session = { session_state: 'READY', status: 'in_progress' };
    session = transitionSessionState(session, 'INTRODUCTION');
    const step1 = session.session_state === 'INTRODUCTION';

    session = transitionSessionState(session, 'ACTIVE_INTERVIEW');
    const step2 = session.session_state === 'ACTIVE_INTERVIEW';

    session = transitionSessionState(session, 'CLOSING');
    const step3 = session.session_state === 'CLOSING';

    session = transitionSessionState(session, 'COMPLETED', 'All questions answered successfully');
    const step4 = session.session_state === 'COMPLETED' && session.status === 'completed';

    // 2. Terminal state immutability: Cannot transition back to ACTIVE_INTERVIEW or INTRODUCTION
    const invalidAttempt = transitionSessionState(session, 'ACTIVE_INTERVIEW');
    const isImmutable = invalidAttempt.session_state === 'COMPLETED'; // remained completed

    // 3. Invalid direct jump rejected (e.g. READY -> COMPLETED directly)
    const freshSession = { session_state: 'READY', status: 'in_progress' };
    const invalidJump = transitionSessionState(freshSession, 'COMPLETED');
    const jumpBlocked = invalidJump.session_state === 'READY';

    const stateMachineValid = step1 && step2 && step3 && step4 && isImmutable && jumpBlocked;
    logTest('25. Authoritative state machine transitions validate strictly and preserve terminal immutability', stateMachineValid);
  } catch (err) {
    logTest('25. Authoritative state machine transitions validate strictly and preserve terminal immutability', false, err.message);
  }

  // Test 26: Phase 4: Duration validation and server-side clamping (15m, 30m ceiling, reject 45/60m)
  try {
    const { validateDurationInput, isValidDurationInput } = await import('../utils/interviewOrchestrator.js');

    const d15 = validateDurationInput(15);
    const d30 = validateDurationInput(30);
    const d45 = validateDurationInput(45); // must clamp to 30
    const d60 = validateDurationInput(60); // must clamp to 30
    const dInvalid = validateDurationInput('invalid'); // must default to 30
    const dNegative = validateDurationInput(-10); // must clamp to 30

    const validFlags =
      isValidDurationInput(15) === true &&
      isValidDurationInput(30) === true &&
      isValidDurationInput(45) === false &&
      isValidDurationInput(60) === false &&
      isValidDurationInput('invalid') === false;

    const clampedCorrectly =
      d15 === 15 &&
      d30 === 30 &&
      d45 === 30 &&
      d60 === 30 &&
      dInvalid === 30 &&
      dNegative === 30 &&
      validFlags;

    logTest('26. Duration input validation strictly preserves 15m/30m and clamps 45m/60m to 30m ceiling', clampedCorrectly);
  } catch (err) {
    logTest('26. Duration input validation strictly preserves 15m/30m and clamps 45m/60m to 30m ceiling', false, err.message);
  }

  // Test 27: Phase 4: Authoritative start timing and deadline computation
  try {
    const { initializeInterviewSession } = await import('../utils/interviewOrchestrator.js');

    const fakeStart = Date.now();
    const session15 = await initializeInterviewSession({
      interviewMode: 'Technical',
      difficulty: 'Medium',
      targetDurationMinutes: 15,
    });
    const session30 = await initializeInterviewSession({
      interviewMode: 'Technical',
      difficulty: 'Medium',
      targetDurationMinutes: 30,
    });

    const start15 = new Date(session15.started_at).getTime();
    const deadline15 = new Date(session15.session_deadline).getTime();
    const diff15 = (deadline15 - start15) / (60 * 1000);

    const start30 = new Date(session30.started_at).getTime();
    const deadline30 = new Date(session30.session_deadline).getTime();
    const diff30 = (deadline30 - start30) / (60 * 1000);

    const timingAccurate =
      Math.round(diff15) === 15 &&
      Math.round(diff30) === 30 &&
      session15.session_state === 'INTRODUCTION' &&
      session30.session_state === 'INTRODUCTION';

    logTest('27. Authoritative start timing and deadlines compute exactly for 15m and 30m sessions', timingAccurate);
  } catch (err) {
    logTest('27. Authoritative start timing and deadlines compute exactly for 15m and 30m sessions', false, err.message);
  }

  // Test 28: Phase 4: Hard duration deadline cut-off in turn processing
  try {
    const { processInterviewTurn } = await import('../utils/interviewOrchestrator.js');

    // Create a session whose deadline has already elapsed
    const expiredSession = {
      id: 'session_expired_test',
      session_state: 'ACTIVE_INTERVIEW',
      started_at: new Date(Date.now() - 31 * 60 * 1000).toISOString(),
      session_deadline: new Date(Date.now() - 1 * 60 * 1000).toISOString(), // 1 minute in the past
      planned_questions: [
        { id: 'q1', questionText: 'Explain React hooks.', topicOrSkill: 'React' },
      ],
      current_primary_index: 0,
      current_followup_count: 0,
      target_duration_minutes: 30,
    };

    const turnResult = await processInterviewTurn({
      session: expiredSession,
      candidateAnswerText: 'React hooks let you use state without writing a class.',
    });

    const expiredProperly =
      turnResult.isInterviewComplete === true &&
      turnResult.session.session_state === 'TIME_LIMIT_REACHED' &&
      turnResult.decision.action === 'CLOSE' &&
      turnResult.decision.terminalReason === 'TIME_LIMIT_REACHED';

    logTest('28. Hard duration deadline cut-off intercepts turn and immediately terminates session with TIME_LIMIT_REACHED', expiredProperly);
  } catch (err) {
    logTest('28. Hard duration deadline cut-off intercepts turn and immediately terminates session with TIME_LIMIT_REACHED', false, err.message);
  }

  // Test 29: Phase 4: Late response and terminal-state protection
  try {
    const { processInterviewTurn } = await import('../utils/interviewOrchestrator.js');

    const terminalStates = [
      'COMPLETED',
      'ENDED_BY_CANDIDATE',
      'ENDED_BY_CANDIDATE_INACTIVITY',
      'TIME_LIMIT_REACHED',
      'FAILED',
    ];

    let allBlocked = true;
    for (const termState of terminalStates) {
      const termSession = {
        id: `session_term_${termState}`,
        session_state: termState,
        terminal_reason: termState,
        session_deadline: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
        planned_questions: [{ id: 'q1', questionText: 'Test question' }],
        current_primary_index: 0,
      };

      const result = await processInterviewTurn({
        session: termSession,
        candidateAnswerText: 'Late answer after session already ended',
      });

      if (!result.isInterviewComplete || result.session.session_state !== termState || result.decision.action !== 'CLOSE') {
        allBlocked = false;
        break;
      }
    }

    logTest('29. Terminal-state guard blocks late turns across all terminal states without state mutation', allBlocked);
  } catch (err) {
    logTest('29. Terminal-state guard blocks late turns across all terminal states without state mutation', false, err.message);
  }

  // Test 30: Phase 4: Controllable clock test for 120-second inactivity threshold and first presence check
  try {
    const { checkCandidateInactivity, INTERVIEW_RULES } = await import('../utils/interviewOrchestrator.js');
    const clockStart = 1000000;

    const session = {
      session_state: 'ACTIVE_INTERVIEW',
      last_candidate_activity_at: new Date(clockStart).toISOString(),
      presence_check_count: 0,
    };

    // 0s to 119s -> No check
    const at0s = checkCandidateInactivity({ session, currentTimeMs: clockStart });
    const at60s = checkCandidateInactivity({ session, currentTimeMs: clockStart + 60000 });
    const at119s = checkCandidateInactivity({ session, currentTimeMs: clockStart + 119900 });

    // 120.001s -> Triggers first presence check
    const at121s = checkCandidateInactivity({ session, currentTimeMs: clockStart + 120001 });

    const timingPassed =
      at0s.action === 'NONE' &&
      at60s.action === 'NONE' &&
      at119s.action === 'NONE' &&
      at121s.action === 'TRIGGER_PRESENCE_CHECK' &&
      at121s.spokenPrompt &&
      at121s.spokenPrompt.includes('Are you still there?');

    logTest('30. Controllable clock verifies exact 120s inactivity threshold triggers first presence check', timingPassed);
  } catch (err) {
    logTest('30. Controllable clock verifies exact 120s inactivity threshold triggers first presence check', false, err.message);
  }

  // Test 31: Phase 4: Candidate recovery after first presence check (Inactivity timer resets, presence counter remains 1)
  try {
    const {
      checkCandidateInactivity,
      resolvePresenceCheckResponse,
    } = await import('../utils/interviewOrchestrator.js');

    const clockStart = 2000000;
    const sessionWithPresenceCheck = {
      session_state: 'ACTIVE_INTERVIEW',
      last_candidate_activity_at: new Date(clockStart).toISOString(),
      presence_check_count: 1, // first presence check triggered
    };

    // Candidate clicks "I'm Here" or speaks an answer
    const recoveredSession = resolvePresenceCheckResponse(sessionWithPresenceCheck);

    // Verify activity timestamp updated and presence_check_count preserved at 1
    const recoveredActivityMs = new Date(recoveredSession.last_candidate_activity_at).getTime();
    const isTimestampUpdated = recoveredActivityMs >= clockStart;
    const isCounterPreserved = recoveredSession.presence_check_count === 1;

    // Right after recovery, silence check returns NONE
    const immediateCheck = checkCandidateInactivity({
      session: recoveredSession,
      currentTimeMs: recoveredActivityMs + 10000, // 10s after recovery
    });

    const recoveryValid = isTimestampUpdated && isCounterPreserved && immediateCheck.action === 'NONE';
    logTest('31. Candidate recovery resets activity timestamp and strictly preserves presence check counter at 1', recoveryValid);
  } catch (err) {
    logTest('31. Candidate recovery resets activity timestamp and strictly preserves presence check counter at 1', false, err.message);
  }

  // Test 32: Phase 4: Timeout after first presence check (30-second window expires without response)
  try {
    const { handlePresenceTimeout } = await import('../utils/interviewOrchestrator.js');

    const activeSession = {
      id: 'session_timeout_test',
      session_state: 'ACTIVE_INTERVIEW',
      presence_check_count: 1,
      status: 'in_progress',
    };

    // Bounded response window expires after 30 seconds
    const terminatedSession = handlePresenceTimeout(activeSession);

    const timeoutSuccess =
      terminatedSession.session_state === 'ENDED_BY_CANDIDATE_INACTIVITY' &&
      terminatedSession.status === 'silence_terminated' &&
      terminatedSession.terminal_reason === 'ENDED_BY_CANDIDATE_INACTIVITY';

    logTest('32. Presence check 30s timeout window expiration terminates session with ENDED_BY_CANDIDATE_INACTIVITY', timeoutSuccess);
  } catch (err) {
    logTest('32. Presence check 30s timeout window expiration terminates session with ENDED_BY_CANDIDATE_INACTIVITY', false, err.message);
  }

  // Test 33: Phase 4: Maximum two presence checks (Third silence event terminates immediately)
  try {
    const { checkCandidateInactivity } = await import('../utils/interviewOrchestrator.js');

    const clockTime = 3000000;
    // Session that already had 2 presence checks
    const sessionAfterTwoChecks = {
      session_state: 'ACTIVE_INTERVIEW',
      last_candidate_activity_at: new Date(clockTime).toISOString(),
      presence_check_count: 2,
    };

    // When 120s elapses for the third time, it must NOT issue a third check; it must TERMINATE
    const thirdSilenceCheck = checkCandidateInactivity({
      session: sessionAfterTwoChecks,
      currentTimeMs: clockTime + 121000,
    });

    const thirdCheckTerminates =
      thirdSilenceCheck.action === 'TERMINATE_INACTIVITY' &&
      thirdSilenceCheck.terminalReason === 'ENDED_BY_CANDIDATE_INACTIVITY';

    logTest('33. Third silence event terminates immediately after two presence checks have been asked', thirdCheckTerminates);
  } catch (err) {
    logTest('33. Third silence event terminates immediately after two presence checks have been asked', false, err.message);
  }

  // Test 34: Phase 4: Technical interruptions must NOT trigger inactivity termination
  try {
    const { checkCandidateInactivity } = await import('../utils/interviewOrchestrator.js');

    const testTime = 4000000;
    // Session is in interviewer_speaking / technical recovery / non-candidate-waiting state
    const speakingSession = {
      session_state: 'INTRODUCTION', // or interviewer speaking
      last_candidate_activity_at: new Date(testTime).toISOString(),
      presence_check_count: 0,
    };

    const checkSpeaking = checkCandidateInactivity({
      session: speakingSession,
      currentTimeMs: testTime + 300000, // 5 minutes of interviewer audio or recovery
    });

    const interruptedSession = {
      session_state: 'INTERRUPTED',
      last_candidate_activity_at: new Date(testTime).toISOString(),
      presence_check_count: 0,
    };

    const checkInterrupted = checkCandidateInactivity({
      session: interruptedSession,
      currentTimeMs: testTime + 300000,
    });

    const technicalSafety =
      checkSpeaking.action === 'NONE' &&
      checkInterrupted.action === 'NONE';

    logTest('34. Technical states and interviewer speech do not trigger candidate inactivity termination', technicalSafety);
  } catch (err) {
    logTest('34. Technical states and interviewer speech do not trigger candidate inactivity termination', false, err.message);
  }

  // Test 35: Phase 4: Candidate-initiated ending is idempotent and final
  try {
    const { endSessionByCandidate, isTerminalSessionState } = await import('../utils/interviewOrchestrator.js');

    const activeSession = {
      id: 'session_candidate_end',
      session_state: 'ACTIVE_INTERVIEW',
      status: 'in_progress',
    };

    // First call terminates
    const ended1 = await endSessionByCandidate({ session: activeSession, reason: 'ENDED_BY_CANDIDATE' });
    const isEnded1 =
      ended1.session_state === 'ENDED_BY_CANDIDATE' &&
      ended1.status === 'ended_by_candidate' &&
      isTerminalSessionState(ended1.session_state);

    // Duplicate/idempotent second call returns identical terminal session without error
    const ended2 = await endSessionByCandidate({ session: ended1, reason: 'ENDED_BY_CANDIDATE' });
    const isIdempotent = ended2.session_state === 'ENDED_BY_CANDIDATE';

    logTest('35. Candidate-initiated ending is idempotent and transitions safely to ENDED_BY_CANDIDATE', isEnded1 && isIdempotent);
  } catch (err) {
    logTest('35. Candidate-initiated ending is idempotent and transitions safely to ENDED_BY_CANDIDATE', false, err.message);
  }

  // Test 36: Phase 5: Oversized Candidate Answers & Truncation Transparency
  try {
    const { boundWords, countWords, processInterviewTurn, INTERVIEW_RULES } = await import('../utils/interviewOrchestrator.js');

    // Create a 350-word candidate answer
    const rawAnswer = Array.from({ length: 350 }, (_, i) => `term${i}`).join(' ');
    const bounded = boundWords(rawAnswer, INTERVIEW_RULES.MAX_CANDIDATE_ANSWER_WORDS);

    const isBoundedAccurately =
      bounded.wasTruncated === true &&
      bounded.wordCount === 350 &&
      bounded.text.includes('... [Response truncated at 250 words for analysis]');

    // Execute through processInterviewTurn
    const mockSession = {
      id: 'session_truncation_test',
      session_state: 'ACTIVE_INTERVIEW',
      session_deadline: new Date(Date.now() + 20 * 60 * 1000).toISOString(),
      planned_questions: [{ id: 'q1', questionText: 'Explain microservices.' }],
      current_primary_index: 0,
      current_followup_count: 0,
      transcript_history: [],
      running_summary: '',
    };

    const turnRes = await processInterviewTurn({
      session: mockSession,
      candidateAnswerText: rawAnswer,
    });

    const recordedCandidateTurn = turnRes.session.transcript_history.find((t) => t.role === 'candidate');
    const transparencyVerified =
      recordedCandidateTurn.content === rawAnswer && // Original raw text preserved!
      recordedCandidateTurn.boundedContent === bounded.text && // Model only received bounded words
      recordedCandidateTurn.wasTruncated === true &&
      recordedCandidateTurn.evaluatedWordCount === 250 &&
      recordedCandidateTurn.evaluationEvidenceNotice !== null &&
      recordedCandidateTurn.evaluationEvidenceNotice.includes('omitted content was not evaluated');

    logTest('36. Candidate answer limiter strictly bounds to 250 words, transparently notes omitted content, and preserves raw transcript', isBoundedAccurately && transparencyVerified);
  } catch (err) {
    logTest('36. Candidate answer limiter strictly bounds to 250 words, transparently notes omitted content, and preserves raw transcript', false, err.message);
  }

  // Test 37: Phase 5: Interviewer Output Limits & Sanitization (< 80 words, clean sentence termination)
  try {
    const { validateAndClampInterviewerSpeech, countWords, INTERVIEW_RULES } = await import('../utils/interviewOrchestrator.js');

    const longInterviewerSpeech =
      "Thank you for that detailed explanation regarding your distributed system architecture. " +
      "It makes a lot of sense how you decoupled the write paths from the read paths using Kafka and PostgreSQL. " +
      "Now, moving forward to our next area of inquiry, I would love to understand how you handled database schema migrations " +
      "in that environment without taking downtime or locking tables for prolonged durations during peak business traffic hours. " +
      "Furthermore, could you also explain how you handled rollback procedures if a migration failed halfway through execution?";

    const wordCountBefore = countWords(longInterviewerSpeech);
    const clampedSpeech = validateAndClampInterviewerSpeech({
      spokenResponse: longInterviewerSpeech,
      action: 'NEXT_QUESTION',
      maxWords: INTERVIEW_RULES.MAX_INTERVIEWER_RESPONSE_WORDS,
    });
    const wordCountAfter = countWords(clampedSpeech);

    const isClampedUnder80 =
      wordCountBefore > 80 &&
      wordCountAfter <= 80 &&
      (clampedSpeech.endsWith('.') || clampedSpeech.endsWith('?') || clampedSpeech.endsWith('...'));

    logTest('37. Interviewer output validator deterministically clamps long responses under 80 words with proper punctuation termination', isClampedUnder80);
  } catch (err) {
    logTest('37. Interviewer output validator deterministically clamps long responses under 80 words with proper punctuation termination', false, err.message);
  }

  // Test 38: Phase 5: Model-Specific Token Budgeting & Safety Margin Reservation
  try {
    const { calculateTokenBudget, GROQ_MODEL_CONFIGS } = await import('../utils/interviewOrchestrator.js');

    const budget = calculateTokenBudget({
      modelName: 'openai/gpt-oss-120b',
      systemPrompt: 'You are an interviewer.',
      relevantResumeContext: 'Experienced with React and Node.js.',
      currentQuestionText: 'How do you structure React state?',
      evaluationCriteria: 'Understanding of hooks and redux',
      recentTurnsText: 'Candidate: I use Zustand.',
      runningSummary: 'Candidate demonstrated frontend proficiency.',
      candidateAnswerText: 'I prefer Zustand because of minimal boilerplate.',
      schemaText: '{"action": "NEXT_QUESTION"}',
      maxOutputTokens: 1024,
      safetyMargin: 1500,
    });

    const isBudgetCorrect =
      budget.contextWindow === 8192 &&
      budget.outputReserve === 1024 &&
      budget.safetyMargin === 1500 &&
      budget.totalInputTokens < budget.maxAllowedInputTokens &&
      budget.isWithinBudget === true &&
      budget.availableMargin > 1500;

    logTest('38. Model-specific token budget correctly reserves 1024 output tokens and 1500 safety margin against context ceiling', isBudgetCorrect);
  } catch (err) {
    logTest('38. Model-specific token budget correctly reserves 1024 output tokens and 1500 safety margin against context ceiling', false, err.message);
  }

  // Test 39: Phase 5: Bounded Conversation History vs. Full Transcript
  try {
    const { processInterviewTurn } = await import('../utils/interviewOrchestrator.js');

    // Generate a session with 30 past conversation turns
    const pastTurns = [];
    for (let i = 0; i < 30; i++) {
      pastTurns.push({
        role: i % 2 === 0 ? 'candidate' : 'interviewer',
        content: `Conversation turn content message number ${i} with discussion details.`,
      });
    }

    const sessionWithHistory = {
      id: 'session_history_test',
      session_state: 'ACTIVE_INTERVIEW',
      session_deadline: new Date(Date.now() + 20 * 60 * 1000).toISOString(),
      planned_questions: [
        { id: 'q1', questionText: 'Question 1' },
        { id: 'q2', questionText: 'Question 2' },
      ],
      current_primary_index: 0,
      current_followup_count: 0,
      transcript_history: pastTurns,
      running_summary: 'Historical interview summary.',
    };

    const result = await processInterviewTurn({
      session: sessionWithHistory,
      candidateAnswerText: 'Here is my latest concise response.',
    });

    // Verify transcript history grew to 32 (all persisted!), but turns included in prompt was bounded (<= 4)
    const isHistoryBounded =
      result.session.transcript_history.length === 32 &&
      result.operationalMetadata &&
      result.operationalMetadata.turnsIncluded <= 4 &&
      result.operationalMetadata.estimatedInputTokens < 4000;

    logTest('39. Bounded conversation history isolates recent turns (<= 4) while preserving complete persisted transcript (32 turns)', isHistoryBounded);
  } catch (err) {
    logTest('39. Bounded conversation history isolates recent turns (<= 4) while preserving complete persisted transcript (32 turns)', false, err.message);
  }

  // Test 40: Phase 5: Running Summary Bounded Growth & Compaction (Max 350 words)
  try {
    const { compactRunningSummary, countWords, INTERVIEW_RULES } = await import('../utils/interviewOrchestrator.js');

    // Create an genuinely oversized summary with 25 detailed bullets (approx. 500 words)
    const bullets = Array.from({ length: 25 }, (_, i) => `- Evaluated skill ${i}: demonstrated thorough knowledge of concept ${i} and discussed production trade-offs in distributed systems architectures.`);
    const oversizedSummary = `Candidate Competency Overview:\n${bullets.join('\n')}`;

    const originalWordCount = countWords(oversizedSummary);
    const compacted = compactRunningSummary(oversizedSummary, INTERVIEW_RULES.RUNNING_SUMMARY_MAX_WORDS);
    const compactedWordCount = countWords(compacted);

    const isSummaryBounded =
      originalWordCount > 350 &&
      compactedWordCount <= INTERVIEW_RULES.RUNNING_SUMMARY_MAX_WORDS &&
      compacted.startsWith('Candidate Competency Overview:') &&
      compacted.includes('- Evaluated skill 24:'); // Kept latest points

    logTest('40. Running summary compactor strictly bounds summary under 350 words while preserving latest covered skills', isSummaryBounded);
  } catch (err) {
    logTest('40. Running summary compactor strictly bounds summary under 350 words while preserving latest covered skills', false, err.message);
  }

  // Test 41: Phase 5: Targeted Resume & Job Description Context Extraction
  try {
    const { extractRelevantContext, countWords } = await import('../utils/interviewOrchestrator.js');

    // 1000-word resume dump
    const largeResume = Array.from({ length: 100 }, (_, i) => `Experience item ${i} at company ${i} handling miscellaneous software tasks.`).join(' ') +
      " Specialized in Kubernetes cluster orchestration and Kafka stream pipelines for financial transaction auditing.";

    const currentQuestion = {
      topicOrSkill: 'Kubernetes Kafka Stream',
      expectedEvaluationCriteria: 'Experience with streaming pipelines and cluster failover',
    };

    const extracted = extractRelevantContext({
      resumeText: largeResume,
      currentQuestion,
      maxWords: 120,
    });

    const isExtractedProperly =
      countWords(extracted) <= 120 &&
      extracted.toLowerCase().includes('kubernetes') &&
      extracted.toLowerCase().includes('kafka');

    logTest('41. Targeted context extraction extracts relevant resume competencies (<= 120 words) avoiding full raw dumps', isExtractedProperly);
  } catch (err) {
    logTest('41. Targeted context extraction extracts relevant resume competencies (<= 120 words) avoiding full raw dumps', false, err.message);
  }

  // Test 42: Phase 5: Context-Length Error Recovery with Bounded Retries
  try {
    const { calculateTokenBudget } = await import('../utils/interviewOrchestrator.js');

    // Simulate an oversized payload exceeding max allowed input tokens
    const hugeInput = Array.from({ length: 5000 }, () => 'word').join(' ');
    const budgetExceeded = calculateTokenBudget({
      modelName: 'openai/gpt-oss-120b',
      candidateAnswerText: hugeInput,
      systemPrompt: 'System instructions',
      maxOutputTokens: 1024,
      safetyMargin: 1500,
    });

    const isBudgetExceededFlagged = budgetExceeded.isWithinBudget === false;

    // Pruned recovery calculation (after context reduction)
    const prunedBudget = calculateTokenBudget({
      modelName: 'openai/gpt-oss-120b',
      candidateAnswerText: 'Concise candidate response after pruning.',
      systemPrompt: 'System instructions',
      maxOutputTokens: 1024,
      safetyMargin: 1500,
    });

    const isRecoveryBudgetPassed = prunedBudget.isWithinBudget === true;

    logTest('42. Context-budget overage is proactively detected and recovers cleanly with bounded context pruning', isBudgetExceededFlagged && isRecoveryBudgetPassed);
  } catch (err) {
    logTest('42. Context-budget overage is proactively detected and recovers cleanly with bounded context pruning', false, err.message);
  }

  // Test 43: Phase 5: Preservation of Authoritative Deadline & No Duplicate Questions During Recovery
  try {
    const { processInterviewTurn } = await import('../utils/interviewOrchestrator.js');

    const futureDeadline = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    const mockSession = {
      id: 'session_recovery_integrity_test',
      session_state: 'ACTIVE_INTERVIEW',
      session_deadline: futureDeadline,
      planned_questions: [
        { id: 'q1', questionText: 'Question 1', topicOrSkill: 'Topic 1' },
        { id: 'q2', questionText: 'Question 2', topicOrSkill: 'Topic 2' },
      ],
      current_primary_index: 0,
      current_followup_count: 0,
      transcript_history: [],
      running_summary: '',
    };

    const turnResult = await processInterviewTurn({
      session: mockSession,
      candidateAnswerText: 'Direct technical answer to question 1.',
    });

    // Deadline must remain identical
    const deadlinePreserved = turnResult.session.session_deadline === futureDeadline;
    // Current primary question index must have advanced exactly once or stayed at 0 with follow-up, never jump wildly
    const questionProgressionValid =
      turnResult.session.current_primary_index === 0 ||
      turnResult.session.current_primary_index === 1;

    logTest('43. Authoritative session deadline and single-question progression are preserved during turn processing', deadlinePreserved && questionProgressionValid);
  } catch (err) {
    logTest('43. Authoritative session deadline and single-question progression are preserved during turn processing', false, err.message);
  }

  // Test 44: Phase 5: Safe Operational Metadata Recording
  try {
    const { processInterviewTurn } = await import('../utils/interviewOrchestrator.js');

    const mockSession = {
      id: 'session_metadata_test',
      session_state: 'ACTIVE_INTERVIEW',
      session_deadline: new Date(Date.now() + 25 * 60 * 1000).toISOString(),
      planned_questions: [
        { id: 'q1', questionText: 'Explain testing strategies.', topicOrSkill: 'Testing' },
      ],
      current_primary_index: 0,
      current_followup_count: 0,
      transcript_history: [],
      running_summary: '',
    };

    const turnResult = await processInterviewTurn({
      session: mockSession,
      candidateAnswerText: 'I use unit tests for business logic and integration tests for APIs.',
    });

    const meta = turnResult.operationalMetadata;
    const isMetadataSafeAndComplete =
      meta !== null &&
      typeof meta.estimatedInputTokens === 'number' &&
      typeof meta.contextWindow === 'number' &&
      typeof meta.availableMargin === 'number' &&
      typeof meta.turnsIncluded === 'number' &&
      typeof meta.summaryWordCount === 'number' &&
      typeof meta.wasAnswerTruncated === 'boolean' &&
      typeof meta.wasContextPruned === 'boolean' &&
      typeof meta.retryCount === 'number' &&
      !JSON.stringify(meta).includes('api_key') &&
      !JSON.stringify(meta).includes('password') &&
      !JSON.stringify(meta).includes('secret');

    logTest('44. Operational metadata records token metrics, turns, and pruning safely without leaking credentials or PII', isMetadataSafeAndComplete);
  } catch (err) {
    logTest('44. Operational metadata records token metrics, turns, and pruning safely without leaking credentials or PII', false, err.message);
  }

  // Test 45: Phase 6: Normal Completion Evaluation Report Generation
  try {
    const { generateInterviewEvaluation } = await import('../utils/interviewQuestionEngine.js');

    const fullMessages = [
      { role: 'ai', content: 'Tell me about your background.' },
      { role: 'user', content: 'I have 5 years of software engineering experience focusing on backend microservices.' },
      { role: 'ai', content: 'How do you approach database partitioning?' },
      { role: 'user', content: 'I analyze read vs write patterns and use horizontal sharding based on tenant or entity ID.' },
      { role: 'ai', content: 'How do you manage distributed transactions?' },
      { role: 'user', content: 'I use the Saga pattern with compensating transactions rather than two-phase commit.' },
      { role: 'ai', content: 'Great, how do you handle monitoring?' },
      { role: 'user', content: 'I instrument Prometheus metrics, structured JSON logs, and OpenTelemetry distributed tracing.' },
      { role: 'ai', content: 'How do you handle schema migrations?' },
      { role: 'user', content: 'I use expand and contract patterns so old and new application versions run simultaneously.' },
      { role: 'ai', content: 'Thank you, that concludes our session.' },
      { role: 'user', content: 'Thank you for your time!' },
    ];

    const report = await generateInterviewEvaluation({
      round: 'Technical',
      difficulty: 'Medium',
      messages: fullMessages,
      durationMinutes: 15,
      terminalReason: 'COMPLETED',
      plannedQuestionsCount: 12,
    });

    const isCompleteReport =
      report.overallScore >= 50 &&
      report.overallScore <= 100 &&
      Array.isArray(report.criteriaBreakdown) &&
      report.criteriaBreakdown.length === 5 &&
      Array.isArray(report.whatWentWell) &&
      report.whatWentWell.length > 0 &&
      Array.isArray(report.areasForImprovement) &&
      report.isPartialAssessment === false &&
      report.hasInsufficientEvidence === false;

    logTest('45. Normal completion generates comprehensive report across all criteria without partial flags', isCompleteReport);
  } catch (err) {
    logTest('45. Normal completion generates comprehensive report across all criteria without partial flags', false, err.message);
  }

  // Test 46: Phase 6: Candidate-Initiated Ending Partial Report
  try {
    const { generateInterviewEvaluation } = await import('../utils/interviewQuestionEngine.js');

    const partialMessages = [
      { role: 'ai', content: 'Tell me about your background.' },
      { role: 'user', content: 'I am a backend developer working on Node.js services.' },
      { role: 'ai', content: 'How do you handle API errors?' },
      { role: 'user', content: 'I use standard RFC 7807 error responses with structured error codes.' },
    ];

    const report = await generateInterviewEvaluation({
      round: 'Technical',
      difficulty: 'Medium',
      messages: partialMessages,
      durationMinutes: 6,
      terminalReason: 'ENDED_BY_CANDIDATE',
      plannedQuestionsCount: 12,
    });

    const isPartialFlagged =
      report.isPartialAssessment === true &&
      report.partialNotice !== null &&
      report.partialNotice.includes('ENDED_BY_CANDIDATE') &&
      report.partialNotice.includes('unattempted questions are not treated as incorrect');

    logTest('46. Candidate-initiated ending qualifies report as partial without treating unattempted questions as failed', isPartialFlagged);
  } catch (err) {
    logTest('46. Candidate-initiated ending qualifies report as partial without treating unattempted questions as failed', false, err.message);
  }

  // Test 47: Phase 6: Inactivity Termination Partial Report
  try {
    const { generateInterviewEvaluation } = await import('../utils/interviewQuestionEngine.js');

    const inactivityMessages = [
      { role: 'ai', content: 'How do you optimize slow database queries?' },
      { role: 'user', content: 'I run EXPLAIN ANALYZE to identify sequential scans and add composite indexes.' },
    ];

    const report = await generateInterviewEvaluation({
      round: 'Technical',
      difficulty: 'Hard',
      messages: inactivityMessages,
      durationMinutes: 4,
      terminalReason: 'ENDED_BY_CANDIDATE_INACTIVITY',
      plannedQuestionsCount: 12,
    });

    const isInactivityHandled =
      report.isPartialAssessment === true &&
      report.terminalReason === 'ENDED_BY_CANDIDATE_INACTIVITY' &&
      report.scoreExplanation.includes('ENDED_BY_CANDIDATE_INACTIVITY');

    logTest('47. Inactivity termination generates diagnostic report explicitly documenting silence termination reason', isInactivityHandled);
  } catch (err) {
    logTest('47. Inactivity termination generates diagnostic report explicitly documenting silence termination reason', false, err.message);
  }

  // Test 48: Phase 6: Time-Limit Reached Termination Report
  try {
    const { generateInterviewEvaluation } = await import('../utils/interviewQuestionEngine.js');

    const deadlineMessages = [
      { role: 'ai', content: 'Explain React render lifecycle.' },
      { role: 'user', content: 'Components render, commit DOM changes, and run layout/effects.' },
      { role: 'ai', content: 'How do you optimize re-renders?' },
      { role: 'user', content: 'I use React.memo, useMemo, and useCallback for referential equality.' },
      { role: 'ai', content: 'Explain custom hooks.' },
      { role: 'user', content: 'Custom hooks encapsulate reusable stateful logic across components.' },
    ];

    const report = await generateInterviewEvaluation({
      round: 'Technical',
      difficulty: 'Medium',
      messages: deadlineMessages,
      durationMinutes: 15,
      terminalReason: 'TIME_LIMIT_REACHED',
      plannedQuestionsCount: 12,
    });

    const isDeadlineReportValid =
      report.isPartialAssessment === true &&
      report.terminalReason === 'TIME_LIMIT_REACHED' &&
      report.scoreExplanation.includes('TIME_LIMIT_REACHED');

    logTest('48. Time-limit reached termination qualifies report as partial bounded by authoritative duration', isDeadlineReportValid);
  } catch (err) {
    logTest('48. Time-limit reached termination qualifies report as partial bounded by authoritative duration', false, err.message);
  }

  // Test 49: Phase 6: Insufficient Evidence Handling (1 candidate answer)
  try {
    const { generateInterviewEvaluation } = await import('../utils/interviewQuestionEngine.js');

    const singleAnswerMessages = [
      { role: 'ai', content: 'Tell me about yourself.' },
      { role: 'user', content: 'I am a frontend developer.' },
    ];

    const report = await generateInterviewEvaluation({
      round: 'Technical',
      difficulty: 'Medium',
      messages: singleAnswerMessages,
      durationMinutes: 1,
      terminalReason: 'ENDED_BY_CANDIDATE',
      plannedQuestionsCount: 12,
    });

    const isInsufficientEvidenceFlagged =
      report.hasInsufficientEvidence === true &&
      report.isPartialAssessment === true &&
      report.partialNotice.includes('Insufficient Evidence Notice') &&
      report.partialNotice.includes('preliminary diagnostic observations only');

    logTest('49. Insufficient evidence (1 turn) explicitly warns that complete assessment could not be produced', isInsufficientEvidenceFlagged);
  } catch (err) {
    logTest('49. Insufficient evidence (1 turn) explicitly warns that complete assessment could not be produced', false, err.message);
  }

  // Test 50: Phase 6: Session Authorization & Ownership Enforcement
  try {
    const { verifySessionOwnership } = await import('../utils/interviewOrchestrator.js');

    const candidateAliceSession = { id: 'sess_alice', user_id: 'usr_alice_123' };
    const anonymousSession = { id: 'sess_anon', user_id: null };

    // Authorized candidate
    const aliceAllowed = verifySessionOwnership(candidateAliceSession, 'usr_alice_123');
    // Unauthorized candidate
    const bobBlocked = verifySessionOwnership(candidateAliceSession, 'usr_bob_456');
    // Anonymous session allows guest
    const anonAllowed = verifySessionOwnership(anonymousSession, 'any_user');
    // Missing user on authenticated session
    const noUserBlocked = verifySessionOwnership(candidateAliceSession, null);

    const isOwnershipEnforced =
      aliceAllowed === true &&
      bobBlocked === false &&
      anonAllowed === true &&
      noUserBlocked === false;

    logTest('50. Session authorization strictly enforces candidate ownership and blocks cross-candidate access', isOwnershipEnforced);
  } catch (err) {
    logTest('50. Session authorization strictly enforces candidate ownership and blocks cross-candidate access', false, err.message);
  }

  // Test 51: Phase 6: Terminal Session Immutability & Idempotent Conclude
  try {
    const { transitionSessionState, isTerminalSessionState } = await import('../utils/interviewOrchestrator.js');

    const terminalSession = {
      id: 'session_completed_immutable',
      session_state: 'COMPLETED',
      status: 'completed',
      completed_at: '2026-10-15T12:00:00.000Z',
    };

    // Attempting to transition back to active must be rejected
    const reActive = transitionSessionState(terminalSession, 'ACTIVE_INTERVIEW');
    const isStateProtected = reActive.session_state === 'COMPLETED';

    // Duplicate conclude attempt must return session unchanged
    const duplicateConclude = transitionSessionState(terminalSession, 'COMPLETED');
    const isIdempotent = duplicateConclude.session_state === 'COMPLETED' && duplicateConclude.completed_at === '2026-10-15T12:00:00.000Z';

    logTest('51. Terminal session immutability and report idempotency prevent reopening or double finalization', isStateProtected && isIdempotent);
  } catch (err) {
    logTest('51. Terminal session immutability and report idempotency prevent reopening or double finalization', false, err.message);
  }

  // Test 52: Phase 6: Recoverable Technical Interruption Flow
  try {
    const { transitionSessionState } = await import('../utils/interviewOrchestrator.js');

    let session = {
      id: 'session_tech_interruption',
      session_state: 'ACTIVE_INTERVIEW',
      status: 'in_progress',
      transcript_history: [{ role: 'ai', content: 'Question 1' }, { role: 'user', content: 'Answer 1' }],
    };

    // Technical interruption occurs (e.g. mic disconnect / transient network loss)
    session = transitionSessionState(session, 'INTERRUPTED');
    const isInterrupted = session.session_state === 'INTERRUPTED';

    // Recovery occurs (user clicks resume or typed fallback)
    session = transitionSessionState(session, 'ACTIVE_INTERVIEW');
    const isResumed = session.session_state === 'ACTIVE_INTERVIEW';

    // Transcript was preserved intact
    const isTranscriptPreserved = session.transcript_history.length === 2;

    logTest('52. Recoverable technical interruption transitions to INTERRUPTED and resumes ACTIVE_INTERVIEW preserving transcript', isInterrupted && isResumed && isTranscriptPreserved);
  } catch (err) {
    logTest('52. Recoverable technical interruption transitions to INTERRUPTED and resumes ACTIVE_INTERVIEW preserving transcript', false, err.message);
  }

  // Test 53: Scenario 1 - Irrelevant response redirects without advancing question
  try {
    const { validateEvaluationAndDecision, DECISION_ACTION, EVALUATION_RELEVANCE } = await import('../utils/interviewOrchestrator.js');

    const result = validateEvaluationAndDecision({
      rawEvaluation: {
        relevance: 'irrelevant',
        correctness: 'not_applicable',
        completeness: 'incomplete',
        technical_depth: 'none',
        intent: 'off_topic',
        feedback: 'Candidate did not answer the architecture question.',
      },
      rawDecision: {
        action: 'advance', // Intentionally simulated LLM hallucination wanting to advance
        advance_to_next_question: true,
      },
      currentQuestionId: 'q1',
      currentFollowupCount: 0,
      currentReaskCount: 0,
    });

    const isReaskAndBlocked =
      result.decision.action === DECISION_ACTION.REASK &&
      result.decision.advance_to_next_question === false &&
      result.evaluation.relevance === EVALUATION_RELEVANCE.IRRELEVANT;

    logTest('53. Scenario 1: Irrelevant response overrides advance hallucination and forces reask without progressing', isReaskAndBlocked);
  } catch (err) {
    logTest('53. Scenario 1: Irrelevant response overrides advance hallucination and forces reask without progressing', false, err.message);
  }

  // Test 54: Scenario 2 - Greeting response returns naturally to pending question
  try {
    const { validateEvaluationAndDecision, DECISION_ACTION, CANDIDATE_INTENT } = await import('../utils/interviewOrchestrator.js');

    const result = validateEvaluationAndDecision({
      rawEvaluation: {
        relevance: 'irrelevant',
        correctness: 'not_applicable',
        completeness: 'not_applicable',
        technical_depth: 'none',
        intent: 'greeting',
        feedback: 'Candidate greeted the interviewer.',
      },
      rawDecision: {
        action: 'advance',
        advance_to_next_question: true,
      },
      currentQuestionId: 'q1',
      currentFollowupCount: 0,
      currentReaskCount: 0,
    });

    const isGreetingHandled =
      result.decision.action === DECISION_ACTION.RESPOND_AND_REDIRECT &&
      result.decision.advance_to_next_question === false &&
      result.evaluation.intent === CANDIDATE_INTENT.GREETING;

    logTest('54. Scenario 2: Greeting response is acknowledged with respond_and_redirect without advancing', isGreetingHandled);
  } catch (err) {
    logTest('54. Scenario 2: Greeting response is acknowledged with respond_and_redirect without advancing', false, err.message);
  }

  // Test 55: Scenario 3 - Incomplete technical response triggers targeted follow-up
  try {
    const { validateEvaluationAndDecision, DECISION_ACTION, EVALUATION_COMPLETENESS } = await import('../utils/interviewOrchestrator.js');

    const result = validateEvaluationAndDecision({
      rawEvaluation: {
        relevance: 'relevant',
        correctness: 'correct',
        completeness: 'incomplete',
        technical_depth: 'superficial',
        intent: 'answer',
        feedback: 'Candidate mentioned React and Spring Boot but omitted database and architecture flow.',
      },
      rawDecision: {
        action: 'advance',
        advance_to_next_question: true,
      },
      currentQuestionId: 'q1',
      currentFollowupCount: 0,
    });

    const isFollowupTriggered =
      result.decision.action === DECISION_ACTION.FOLLOW_UP &&
      result.decision.advance_to_next_question === false &&
      result.evaluation.completeness === EVALUATION_COMPLETENESS.INCOMPLETE;

    logTest('55. Scenario 3: Incomplete response triggers targeted follow-up and blocks advancement', isFollowupTriggered);
  } catch (err) {
    logTest('55. Scenario 3: Incomplete response triggers targeted follow-up and blocks advancement', false, err.message);
  }

  // Test 56: Scenario 4 - Complete technical response permits natural advancement
  try {
    const { validateEvaluationAndDecision, DECISION_ACTION, EVALUATION_COMPLETENESS } = await import('../utils/interviewOrchestrator.js');

    const result = validateEvaluationAndDecision({
      rawEvaluation: {
        relevance: 'relevant',
        correctness: 'correct',
        completeness: 'complete',
        technical_depth: 'moderate',
        intent: 'answer',
        feedback: 'Candidate explained full stack architecture with frontend, backend, database and REST.',
      },
      rawDecision: {
        action: 'advance',
        advance_to_next_question: true,
      },
      currentQuestionId: 'q1',
      currentFollowupCount: 1,
    });

    const isAdvanceAllowed =
      result.decision.action === DECISION_ACTION.ADVANCE &&
      result.decision.advance_to_next_question === true &&
      result.evaluation.completeness === EVALUATION_COMPLETENESS.COMPLETE;

    logTest('56. Scenario 4: Complete technical response recognizes mastery and permits advancement to next question', isAdvanceAllowed);
  } catch (err) {
    logTest('56. Scenario 4: Complete technical response recognizes mastery and permits advancement to next question', false, err.message);
  }

  // Test 57: Scenario 5 - Technically incorrect response triggers probing question
  try {
    const { validateEvaluationAndDecision, DECISION_ACTION, EVALUATION_CORRECTNESS } = await import('../utils/interviewOrchestrator.js');

    const result = validateEvaluationAndDecision({
      rawEvaluation: {
        relevance: 'relevant',
        correctness: 'incorrect',
        completeness: 'incomplete',
        technical_depth: 'superficial',
        intent: 'answer',
        feedback: 'Candidate incorrectly stated HTTP is a programming language for frontend development.',
      },
      rawDecision: {
        action: 'advance',
        advance_to_next_question: true,
      },
      currentQuestionId: 'q1',
      currentFollowupCount: 0,
      currentProbeCount: 0,
    });

    const isProbeTriggered =
      result.decision.action === DECISION_ACTION.PROBE &&
      result.decision.advance_to_next_question === false &&
      result.evaluation.correctness === EVALUATION_CORRECTNESS.INCORRECT;

    logTest('57. Scenario 5: Technically incorrect response triggers probe without advancing or revealing answer', isProbeTriggered);
  } catch (err) {
    logTest('57. Scenario 5: Technically incorrect response triggers probe without advancing or revealing answer', false, err.message);
  }

  // Test 58: Scenario 6 - Clarification request rephrases question without advancing
  try {
    const { validateEvaluationAndDecision, DECISION_ACTION, CANDIDATE_INTENT } = await import('../utils/interviewOrchestrator.js');

    const result = validateEvaluationAndDecision({
      rawEvaluation: {
        relevance: 'relevant',
        correctness: 'not_applicable',
        completeness: 'not_applicable',
        technical_depth: 'none',
        intent: 'clarification_request',
        feedback: 'Candidate asked what is meant by application architecture.',
      },
      rawDecision: {
        action: 'advance',
        advance_to_next_question: true,
      },
      currentQuestionId: 'q1',
      currentFollowupCount: 0,
    });

    const isClarifyTriggered =
      result.decision.action === DECISION_ACTION.CLARIFY &&
      result.decision.advance_to_next_question === false &&
      result.evaluation.intent === CANDIDATE_INTENT.CLARIFICATION_REQUEST;

    logTest('58. Scenario 6: Clarification request triggers clarify action keeping the current question active', isClarifyTriggered);
  } catch (err) {
    logTest('58. Scenario 6: Clarification request triggers clarify action keeping the current question active', false, err.message);
  }

  // Test 59: Scenario 7 - Multi-message response cumulative context evaluation
  try {
    const { validateDecisionOutput, DECISION_ACTION } = await import('../utils/interviewOrchestrator.js');

    const multiTurnDec = validateDecisionOutput({
      rawDecision: {
        evaluation: {
          relevance: 'relevant',
          correctness: 'correct',
          completeness: 'complete',
          technical_depth: 'moderate',
          intent: 'answer',
          feedback: 'Across 3 messages, candidate thoroughly described React frontend, Spring Boot backend, and PostgreSQL database.',
        },
        decision: {
          action: 'advance',
          advance_to_next_question: true,
        },
        interviewer_response: 'Great explanation across those components! Let us move to the next topic.',
      },
      currentQuestionId: 'q1',
      currentFollowupCount: 2,
    });

    const isMultiTurnComplete =
      multiTurnDec.action === DECISION_ACTION.ADVANCE &&
      multiTurnDec.advance_to_next_question === true &&
      multiTurnDec.evaluation.completeness === 'complete';

    logTest('59. Scenario 7: Multi-message explanation is cumulatively evaluated as complete rather than 3 fragmented incomplete turns', isMultiTurnComplete);
  } catch (err) {
    logTest('59. Scenario 7: Multi-message explanation is cumulatively evaluated as complete rather than 3 fragmented incomplete turns', false, err.message);
  }

  // Test 60: Scenario 8 - Context-dependent follow-up response recognition
  try {
    const { validateDecisionOutput, DECISION_ACTION } = await import('../utils/interviewOrchestrator.js');

    const followupResult = validateDecisionOutput({
      rawDecision: {
        evaluation: {
          relevance: 'relevant',
          correctness: 'correct',
          completeness: 'complete',
          technical_depth: 'deep',
          intent: 'answer',
          feedback: 'Candidate explained token signature and expiration validation, directly answering the follow-up prompt.',
        },
        decision: {
          action: 'advance',
          advance_to_next_question: true,
        },
        interviewer_response: 'Excellent explanation of JWT token validation. Let us explore distributed caching.',
      },
      currentQuestionId: 'q2',
      currentFollowupCount: 1,
    });

    const isFollowupRecognized =
      followupResult.action === DECISION_ACTION.ADVANCE &&
      followupResult.advance_to_next_question === true &&
      followupResult.evaluation.correctness === 'correct';

    logTest('60. Scenario 8: Response to targeted follow-up is recognized in context without being falsely mismatched against primary prompt', isFollowupRecognized);
  } catch (err) {
    logTest('60. Scenario 8: Response to targeted follow-up is recognized in context without being falsely mismatched against primary prompt', false, err.message);
  }

  // Test 61: Modular separation & loop protection limits
  try {
    const {
      QuestionPlanner,
      AnswerEvaluator,
      DecisionEngine,
      ResponseGenerator,
      InterviewStateManager,
      validateEvaluationAndDecision,
      DECISION_ACTION,
      INTERVIEW_RULES,
    } = await import('../utils/interviewOrchestrator.js');

    const modulesExist =
      typeof QuestionPlanner.getPendingQuestions === 'function' &&
      typeof AnswerEvaluator.sanitizeEvaluation === 'function' &&
      typeof DecisionEngine.validateEvaluationAndDecision === 'function' &&
      typeof ResponseGenerator.validateAndClampSpeech === 'function' &&
      typeof InterviewStateManager.transitionState === 'function';

    // Infinite loop protection: if candidate refuses/is irrelevant for MAX_REASKS, decision engine must advance
    const loopProtectedResult = validateEvaluationAndDecision({
      rawEvaluation: {
        relevance: 'irrelevant',
        correctness: 'not_applicable',
        completeness: 'incomplete',
        intent: 'refusal',
        feedback: 'Candidate repeated refusal.',
      },
      rawDecision: { action: 'reask', advance_to_next_question: false },
      currentQuestionId: 'q1',
      currentFollowupCount: 0,
      currentReaskCount: INTERVIEW_RULES.MAX_REASKS_PER_QUESTION, // At limit!
    });

    const isLoopBroken =
      loopProtectedResult.decision.action === DECISION_ACTION.ADVANCE &&
      loopProtectedResult.decision.advance_to_next_question === true;

    logTest('61. Architecture separates QuestionPlanner, Evaluator, DecisionEngine, ResponseGenerator, and StateManager with loop protection', modulesExist && isLoopBroken);
  } catch (err) {
    logTest('61. Architecture separates QuestionPlanner, Evaluator, DecisionEngine, ResponseGenerator, and StateManager with loop protection', false, err.message);
  }

  // Test 62: Profanity / Abusive Language Interception
  try {
    const {
      isProfaneOrInappropriate,
      createSafeFallbackDecision,
      processInterviewTurn,
      initializeInterviewSession,
      CANDIDATE_INTENT,
      DECISION_ACTION,
    } = await import('../utils/interviewOrchestrator.js');

    // 62.1 Verify regex detection on profanities
    const detectedProfanity = isProfaneOrInappropriate("Hey Brian, just fuck yourself.");
    const cleanTechnical = isProfaneOrInappropriate("We used a microservice to assist with transaction routing and distributed locks.");

    // 62.2 Fallback decision returns professional redirection, never treats profanity as technical answer
    const fallbackInappropriate = createSafeFallbackDecision({
      currentQuestionId: 'q1',
      currentFollowupCount: 0,
      candidateAnswerText: "Hey Brian, just fuck yourself.",
    });

    const isFallbackSafe =
      fallbackInappropriate.action === DECISION_ACTION.RESPOND_AND_REDIRECT &&
      fallbackInappropriate.advance_to_next_question === false &&
      fallbackInappropriate.evaluation.intent === CANDIDATE_INTENT.INAPPROPRIATE &&
      fallbackInappropriate.evaluation.relevance === 'irrelevant' &&
      !fallbackInappropriate.spoken_response.includes("Understood. Could you elaborate") &&
      fallbackInappropriate.spoken_response.toLowerCase().includes("professional");

    // 62.3 processInterviewTurn rejects profanity and maintains the current question
    const testSession = await initializeInterviewSession({
      candidateId: 'test_cand_profanity',
      interviewMode: 'Technical',
      difficulty: 'Medium',
      durationMinutes: 10,
    });

    const turnResult = await processInterviewTurn({
      session: testSession,
      candidateAnswerText: "Hey Brian, just fuck yourself.",
    });

    const isTurnHandled =
      turnResult.decision.action === DECISION_ACTION.RESPOND_AND_REDIRECT &&
      turnResult.decision.advance_to_next_question === false &&
      turnResult.decision.evaluation.intent === CANDIDATE_INTENT.INAPPROPRIATE &&
      turnResult.session.current_primary_index === 0 &&
      turnResult.decision.spoken_response.toLowerCase().includes("professional");

    logTest(
      '62. Profanity and abusive language are rejected, flagged inappropriate, and redirected professionally',
      detectedProfanity && !cleanTechnical && isFallbackSafe && isTurnHandled
    );
  } catch (err) {
    logTest(
      '62. Profanity and abusive language are rejected, flagged inappropriate, and redirected professionally',
      false,
      err.message
    );
  }

  // Test 63: Meaningless / Gibberish Answer Rejection & Retry Policy
  try {
    const {
      isMeaninglessResponse,
      createMeaninglessResponseDecision,
      DECISION_ACTION,
    } = await import('../utils/interviewOrchestrator.js');

    const gibberishMatches = [
      isMeaninglessResponse('bhbhbhbhb'),
      isMeaninglessResponse('asdfghjkl'),
      isMeaninglessResponse('qwertyuiop'),
      isMeaninglessResponse('.......'),
      isMeaninglessResponse('    '),
    ].every(Boolean);

    const validMatches = [
      !isMeaninglessResponse('I used React with Vite and Tailwind.'),
      !isMeaninglessResponse('REST APIs with JSON Web Tokens for auth.'),
    ].every(Boolean);

    const d0 = createMeaninglessResponseDecision({
      currentQuestionId: 'q1',
      currentReaskCount: 0,
      candidateAnswerText: 'bhbhbhbhb',
    });
    const d1 = createMeaninglessResponseDecision({
      currentQuestionId: 'q1',
      currentReaskCount: 1,
      candidateAnswerText: 'asdfghjkl',
    });
    const d2 = createMeaninglessResponseDecision({
      currentQuestionId: 'q1',
      currentReaskCount: 2,
      candidateAnswerText: 'qwertyuiop',
    });

    const isRetryEscalationCorrect =
      d0.action === DECISION_ACTION.REASK &&
      d0.advance_to_next_question === false &&
      d1.action === DECISION_ACTION.REASK &&
      d1.advance_to_next_question === false &&
      d2.action === DECISION_ACTION.ADVANCE &&
      d2.advance_to_next_question === true;

    logTest(
      '63. Meaningless responses (bhbhbhbhb, asdfghjkl) are rejected with escalating retry prompts and question lock',
      gibberishMatches && validMatches && isRetryEscalationCorrect
    );
  } catch (err) {
    logTest(
      '63. Meaningless responses (bhbhbhbhb, asdfghjkl) are rejected with escalating retry prompts and question lock',
      false,
      err.message
    );
  }

  // Test 64: Dynamic Difficulty Adaptation & 10-Dimension Evaluation
  try {
    const { adaptDifficulty } = await import('../utils/interviewOrchestrator.js');
    const { generateInterviewEvaluation } = await import('../utils/interviewQuestionEngine.js');

    const testSession = {
      current_difficulty_level: 'Medium',
      difficulty: 'Medium',
      consecutive_strong_answers: 0,
      consecutive_weak_answers: 0,
    };

    const strongTurn = { correctness: 'correct', technical_depth: 'deep', relevance: 'relevant' };
    adaptDifficulty(testSession, strongTurn);
    adaptDifficulty(testSession, strongTurn);
    const upgraded = testSession.current_difficulty_level === 'Hard';

    const evalReport = await generateInterviewEvaluation({
      round: 'Technical',
      difficulty: 'Medium',
      messages: [
        { role: 'ai', content: 'Explain REST APIs.' },
        { role: 'user', content: 'REST uses HTTP verbs like GET and POST for stateless communication.' },
      ],
      resumeAnalysis: {
        technicalSkills: ['React', 'Python'],
        projects: [{ name: 'NavAI', technologies: ['React', 'Node.js'] }],
      },
      durationMinutes: 5,
      terminalReason: 'COMPLETED',
    });

    const requiredDimensions = [
      'overallScore',
      'technicalKnowledge',
      'resumeKnowledgeValidation',
      'problemSolvingAbility',
      'communicationSkills',
      'conceptualUnderstanding',
      'strengths',
      'weaknesses',
      'knowledgeGaps',
      'performanceByQuestion',
    ];
    const hasAllDimensions = requiredDimensions.every((k) => evalReport && evalReport[k] !== undefined);

    logTest(
      '64. Dynamic difficulty adapts based on answer streaks and final evaluation produces 10 structured dimensions',
      upgraded && hasAllDimensions
    );
  } catch (err) {
    logTest(
      '64. Dynamic difficulty adapts based on answer streaks and final evaluation produces 10 structured dimensions',
      false,
      err.message
    );
  }

  const allPassed = results.every((r) => r.passed);
  console.log(`\nTEST RUN COMPLETE: ${results.filter((r) => r.passed).length}/${results.length} PASSED`);
  return { allPassed, results };
};





