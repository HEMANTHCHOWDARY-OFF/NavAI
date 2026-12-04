import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  normalizeGeneratedQuestions,
  evaluateQuestionAnswers,
} from '../utils/geminiService.js';
import { validateResumeFile } from '../utils/resumeExtractionValidator.js';
import { validateResumeText } from '../utils/resumeValidator.js';

test('normalizeGeneratedQuestions enforces MCQ options and preserves correctOptionIndex on shuffle', () => {
  const raw = [
    {
      id: 1,
      question: 'Which HTTP status code indicates Unauthorized?',
      type: 'Multiple Choice',
      difficulty: 'Easy',
      basedOn: 'HTTP',
      options: ['200 OK', '401 Unauthorized', '404 Not Found', '500 Server Error'],
      correctOptionIndex: 1,
      sampleAnswer: '401 indicates missing or invalid authentication credentials.',
      keyPoints: ['HTTP status codes', 'Authentication'],
    },
    {
      id: 2,
      // Duplicate question should be removed
      question: 'Which HTTP status code indicates Unauthorized?',
      type: 'Multiple Choice',
      difficulty: 'Easy',
      options: ['A', 'B', 'C', 'D'],
      correctOptionIndex: 0,
    },
  ];

  const result = normalizeGeneratedQuestions(raw, {
    difficulty: 'Easy',
    questionType: 'Multiple Choice',
    basedOnDefault: 'Backend',
    randomize: true,
    allowOptions: true,
  });

  assert.equal(result.length, 1, 'Duplicate question must be deduplicated');
  assert.equal(result[0].options.length, 4);
  assert.equal(
    result[0].options[result[0].correctOptionIndex],
    '401 Unauthorized',
    'Shuffling options must keep correctOptionIndex pointing to 401 Unauthorized'
  );
});

test('normalizeGeneratedQuestions strips MCQ options when non-MCQ format is requested', () => {
  const raw = [
    {
      id: 1,
      question: 'Explain how Spring Boot @Transactional manages database rollbacks.',
      type: 'Technical',
      options: ['Option A', 'Option B'],
      correctOptionIndex: 0,
      sampleAnswer: 'By default it rolls back on unchecked exceptions...',
    },
  ];

  const result = normalizeGeneratedQuestions(raw, {
    difficulty: 'Medium',
    questionType: 'Technical',
    basedOnDefault: 'Spring Boot',
    randomize: false,
    allowOptions: false,
  });

  assert.equal(result.length, 1);
  assert.deepEqual(result[0].options, []);
  assert.equal(result[0].correctOptionIndex, null);
});

test('evaluateQuestionAnswers grades MCQs accurately and handles skipped items', async () => {
  const questions = [
    {
      id: 1,
      question: 'What is 2 + 2?',
      type: 'Multiple Choice',
      difficulty: 'Easy',
      options: ['3', '4', '5', '6'],
      correctOptionIndex: 1,
      sampleAnswer: '2 + 2 equals 4.',
    },
    {
      id: 2,
      question: 'What is 3 + 3?',
      type: 'Multiple Choice',
      difficulty: 'Easy',
      options: ['5', '6', '7', '8'],
      correctOptionIndex: 1,
      sampleAnswer: '3 + 3 equals 6.',
    },
  ];

  const res = await evaluateQuestionAnswers({
    questions,
    userAnswers: { 1: 1 }, // Q1 correct, Q2 skipped
    jobRole: 'Software Engineer',
  });

  assert.equal(res.totalQuestions, 2);
  assert.equal(res.answeredCount, 1);
  assert.equal(res.correctOrStrongCount, 1);
  assert.equal(res.overallScore, 50);
  assert.equal(res.evaluationsById[1].isCorrect, true);
  assert.equal(res.evaluationsById[2].verdict, 'Skipped');
});

test('validateResumeFile validates PDF/DOCX, empty files, oversized files, and unsupported extensions', () => {
  const validPdf = { name: 'resume.pdf', size: 1024 * 50, type: 'application/pdf' };
  const validDocx = {
    name: 'resume.docx',
    size: 1024 * 50,
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  };
  const emptyFile = { name: 'empty.pdf', size: 0, type: 'application/pdf' };
  const hugeFile = { name: 'huge.pdf', size: 11 * 1024 * 1024, type: 'application/pdf' };
  const badExt = { name: 'malware.exe', size: 1024, type: 'application/octet-stream' };

  assert.equal(validateResumeFile(validPdf).isValid, true);
  assert.equal(validateResumeFile(validDocx).isValid, true);
  assert.equal(validateResumeFile(emptyFile).isValid, false);
  assert.equal(validateResumeFile(hugeFile).isValid, false);
  assert.equal(validateResumeFile(badExt).isValid, false);
});

test('validateResumeText rejects dummy/unrelated content and accepts a valid resume', () => {
  assert.equal(validateResumeText('').isValid, false);
  assert.equal(validateResumeText('lorem ipsum dolor sit amet').isValid, false);
  assert.equal(
    validateResumeText('The quick brown fox jumps over the lazy dog in the quiet forest every morning.').isValid,
    false
  );

  const hotelReceipt = `
    Saarthi Guide Hotel Billing & Stay Receipt
    OFFICIAL STAY RECEIPT SG-202612-0001 Date: 02 Dec 2026
    HOTEL / PROPERTY DETAILS taj Phone: 1234567981
    BILLED TO (GUEST) hemanth chowdary Phone: 9100214477 Guests: 5
    CHECK-IN 02 Dec 2026 CHECK-OUT 02 Dec 2026
    Room Charges - 5 x Standard AC Rs. 1,000.00
    Subtotal Rs. 1,000.00 Total Charges Rs. 1,000.00 Balance Due Rs. 1,000.00
    Payment: UPI Status: Paid
  `;
  assert.equal(validateResumeText(hotelReceipt).isValid, false);

  const validResume = `
    John Doe | john.doe@example.com | +1 555-010-2030
    SUMMARY
    Software Engineer with 3 years of experience building scalable Java and Spring Boot microservices.
    SKILLS
    Java, Spring Boot, PostgreSQL, Docker, Kubernetes, React
    EXPERIENCE
    Backend Developer at Acme Corp (2022 - Present)
    - Built RESTful APIs and JWT authentication services serving 50k daily active users.
    EDUCATION
    B.S. in Computer Science, State University (2021)
  `;
  assert.equal(validateResumeText(validResume).isValid, true);
});
