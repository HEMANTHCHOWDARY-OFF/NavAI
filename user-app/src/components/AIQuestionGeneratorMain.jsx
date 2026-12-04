import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useCredits } from '../contexts/CreditContext';
import { useSidebar } from '../contexts/SidebarContext';
import html2pdf from 'html2pdf.js';
import AIDisclaimer from './AIDisclaimer';
import ThinkingOrbPill from './ThinkingOrbPill';
import {
  generateInterviewQuestions,
  generateQuestionsFromResume,
  regenerateSingleQuestion,
  evaluateQuestionAnswers,
} from '../utils/geminiService';
import {
  validateResumeFile,
  validateResumeText,
  extractTextFromFile,
} from '../utils/resumeValidator';
import {
  uploadQuestionGeneration,
  listQuestionGenerations,
  getQuestionGeneration,
  updateQuestionGeneration,
  deleteQuestionGeneration,
} from '../services/storage';
import { careerMetricsService } from '../services/careerMetricsService';

const ROLE_PRESETS = [
  'Java Backend Developer',
  'Spring Boot Developer',
  'Full Stack Developer',
  'React Developer',
  'Python Developer',
  'Data Analyst',
  'Software Engineer',
  'DevOps Engineer',
  'AI/ML Engineer',
];

const AIQuestionGeneratorMain = ({
  onWorkflowStepChange,
  onSavedGenerationsChange,
  activeGenerationId = null,
  onActiveGenerationIdChange,
  pendingLoadRequest = null,
  pendingDeleteRequest = null,
}) => {
  const { isCollapsed } = useSidebar();
  const { user } = useAuth();
  const { consume } = useCredits();

  const [activeTab, setActiveTab] = useState('manual');
  const [manualFormData, setManualFormData] = useState({
    jobRole: '',
    instructions: '',
    difficulty: 'Medium',
    questionType: 'Multiple Choice',
    numberOfQuestions: 5,
    aiStyle: 'formal',
    randomization: false,
  });
  const [resumeFormData, setResumeFormData] = useState({
    interviewType: 'Technical Architecture',
    difficulty: 'Medium',
    numberOfQuestions: 5,
    file: null,
  });

  const [generatedQuestions, setGeneratedQuestions] = useState([]);
  const [activeRoleContext, setActiveRoleContext] = useState('Software Engineer');
  const [activeDifficultyContext, setActiveDifficultyContext] = useState('Medium');
  const [activeSourceType, setActiveSourceType] = useState('manual'); // 'manual' | 'resume'
  const [isGenerating, setIsGenerating] = useState(false);
  const [processingStage, setProcessingStage] = useState('');
  const [regeneratingQuestionId, setRegeneratingQuestionId] = useState(null);
  const [savedGenerations, setSavedGenerations] = useState([]);

  // Interactive practice & evaluation state
  const [userAnswers, setUserAnswers] = useState({});
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationResults, setEvaluationResults] = useState(null);
  const [revealedAnswers, setRevealedAnswers] = useState({});
  const [collapsedCards, setCollapsedCards] = useState({});
  const [revealAll, setRevealAll] = useState(false);
  const [includeAnswersInExport, setIncludeAnswersInExport] = useState(true);

  // Bank management & inline editing
  const [isRenamingBank, setIsRenamingBank] = useState(false);
  const [renameText, setRenameText] = useState('');
  const [isAddingQuestion, setIsAddingQuestion] = useState(false);
  const [newQuestionDraft, setNewQuestionDraft] = useState({
    question: '',
    type: 'Technical',
    difficulty: 'Medium',
    basedOn: '',
    sampleAnswer: '',
  });
  const [confirmDeleteQuestionId, setConfirmDeleteQuestionId] = useState(null);
  const [confirmDeleteBankId, setConfirmDeleteBankId] = useState(null);

  // Inline UI states
  const [errorMessage, setErrorMessage] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [extractedResumeText, setExtractedResumeText] = useState('');
  const [isValidatingResume, setIsValidatingResume] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState(null);
  const [editingText, setEditingText] = useState('');

  const showTransientStatus = useCallback((msg) => {
    setStatusMessage(msg);
    setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? '' : prev));
    }, 3500);
  }, []);

  const resetPracticeState = () => {
    setUserAnswers({});
    setEvaluationResults(null);
    setRevealedAnswers({});
    setCollapsedCards({});
    setRevealAll(false);
    setEditingQuestionId(null);
    setEditingText('');
    setConfirmDeleteQuestionId(null);
  };

  const loadSavedGenerationsList = useCallback(async () => {
    try {
      const list = await listQuestionGenerations();
      const safeList = list || [];
      setSavedGenerations(safeList);
      if (onSavedGenerationsChange) onSavedGenerationsChange(safeList);
    } catch (err) {
      console.warn('Failed to load saved question sets:', err);
    }
  }, [onSavedGenerationsChange]);

  useEffect(() => {
    if (user?.id) {
      loadSavedGenerationsList();
    }
  }, [user, loadSavedGenerationsList]);

  // Update sidebar workflow step dynamically
  useEffect(() => {
    if (!onWorkflowStepChange) return;
    if (generatedQuestions.length > 0) {
      onWorkflowStepChange(3);
    } else if (
      (activeTab === 'manual' && manualFormData.jobRole.trim().length > 0) ||
      (activeTab === 'resume' && resumeFormData.file)
    ) {
      onWorkflowStepChange(2);
    } else {
      onWorkflowStepChange(1);
    }
  }, [generatedQuestions.length, activeTab, manualFormData.jobRole, resumeFormData.file, onWorkflowStepChange]);

  const handleLoadSavedGeneration = useCallback(async (generationId) => {
    if (!generationId) return;
    setErrorMessage('');
    setIsGenerating(true);
    setProcessingStage('Loading saved question bank...');
    try {
      const data = await getQuestionGeneration(generationId);
      if (data?.questions?.length) {
        setGeneratedQuestions(data.questions);
        setActiveRoleContext(data.job_role || 'Saved Question Set');
        setActiveDifficultyContext(data.questions[0]?.difficulty || 'Medium');
        if (onActiveGenerationIdChange) onActiveGenerationIdChange(generationId);
        resetPracticeState();
        showTransientStatus(`Loaded "${data.job_role || 'Saved Bank'}" (${data.questions.length} questions).`);
      }
    } catch (err) {
      console.error('Error loading question set from storage:', err);
      setErrorMessage(`Could not load saved question set: ${err.message}`);
    } finally {
      setIsGenerating(false);
      setProcessingStage('');
    }
  }, [onActiveGenerationIdChange, showTransientStatus]);

  useEffect(() => {
    if (pendingLoadRequest?.id) {
      handleLoadSavedGeneration(pendingLoadRequest.id);
    }
  }, [pendingLoadRequest, handleLoadSavedGeneration]);

  useEffect(() => {
    if (pendingDeleteRequest?.id) {
      setConfirmDeleteBankId(pendingDeleteRequest.id);
    }
  }, [pendingDeleteRequest]);

  const persistBankChanges = async (updatedQuestions, updatedTitle = activeRoleContext) => {
    if (!user?.id || !activeGenerationId) return;
    try {
      await updateQuestionGeneration(activeGenerationId, {
        questions: updatedQuestions,
        jobRole: updatedTitle,
      });
      await loadSavedGenerationsList();
    } catch (err) {
      console.warn('Could not persist bank changes:', err?.message);
    }
  };

  const handleConfirmDeleteBank = async (bankId) => {
    if (!bankId) return;
    try {
      await deleteQuestionGeneration(bankId);
      if (activeGenerationId === bankId) {
        if (onActiveGenerationIdChange) onActiveGenerationIdChange(null);
        setGeneratedQuestions([]);
        resetPracticeState();
      }
      setConfirmDeleteBankId(null);
      await loadSavedGenerationsList();
      showTransientStatus('Question bank deleted.');
    } catch (err) {
      setErrorMessage(`Failed to delete question bank: ${err.message}`);
      setConfirmDeleteBankId(null);
    }
  };

  const handleSaveBankRename = async () => {
    const trimmed = renameText.trim();
    if (!trimmed) return;
    setActiveRoleContext(trimmed);
    setIsRenamingBank(false);
    await persistBankChanges(generatedQuestions, trimmed);
    showTransientStatus(`Renamed question bank to "${trimmed}".`);
  };

  const handleManualInputChange = (field, value) => {
    setManualFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleResumeInputChange = (field, value) => {
    setResumeFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleCountChange = (setter, value) => {
    if (value === '') {
      setter('');
      return;
    }
    const parsed = parseInt(value, 10);
    if (!Number.isNaN(parsed)) {
      setter(Math.min(15, Math.max(1, parsed)));
    }
  };

  const handleGenerateManualQuestions = async () => {
    if (isGenerating) return;
    const targetRole = manualFormData.jobRole.trim();
    if (!targetRole) {
      setErrorMessage('Target Role / Technology is required.');
      return;
    }

    const safeCount = Math.min(15, Math.max(1, Number(manualFormData.numberOfQuestions) || 5));
    if (manualFormData.numberOfQuestions !== safeCount) {
      handleManualInputChange('numberOfQuestions', safeCount);
    }

    setErrorMessage('');
    setIsGenerating(true);
    setProcessingStage('Synthesizing role-tailored interview questions...');
    try {
      const deduction = await consume('QUESTION_GENERATOR', {
        source: 'manual',
        jobRole: targetRole,
        difficulty: manualFormData.difficulty,
        numberOfQuestions: safeCount,
      });

      if (!deduction?.success) {
        setIsGenerating(false);
        setProcessingStage('');
        return;
      }

      const questions = await generateInterviewQuestions({
        jobRole: targetRole,
        instructions: manualFormData.instructions.trim(),
        difficulty: manualFormData.difficulty,
        questionType: manualFormData.questionType,
        numberOfQuestions: safeCount,
        aiStyle: manualFormData.aiStyle,
        randomization: manualFormData.randomization,
      });

      if (questions && questions.length > 0) {
        setGeneratedQuestions(questions);
        setActiveRoleContext(targetRole);
        setActiveDifficultyContext(manualFormData.difficulty);
        setActiveSourceType('manual');
        resetPracticeState();

        careerMetricsService.recordQuestionGeneration(user?.id, {
          jobRole: targetRole,
          questionCount: questions.length,
        });

        if (user?.id) {
          uploadQuestionGeneration({
            questions,
            jobRole: targetRole,
          })
            .then((res) => {
              if (res?.generationId && onActiveGenerationIdChange) {
                onActiveGenerationIdChange(res.generationId);
              }
              return loadSavedGenerationsList();
            })
            .catch((err) => console.warn('Storage save warning:', err));
        }

        setTimeout(() => {
          document.getElementById('generated-questions-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      } else {
        throw new Error('No questions were returned. Please adjust your prompt and try again.');
      }
    } catch (error) {
      console.error('Error generating questions:', error);
      setErrorMessage(error?.message || 'Failed to generate questions. Please try again.');
    } finally {
      setIsGenerating(false);
      setProcessingStage('');
    }
  };

  const handleResumeFileSelect = async (file) => {
    if (!file) return;
    const fileCheck = validateResumeFile(file);
    if (!fileCheck.isValid) {
      handleResumeInputChange('file', null);
      setExtractedResumeText('');
      setErrorMessage(fileCheck.message || fileCheck.error || 'Invalid resume file.');
      return;
    }

    setErrorMessage('');
    setIsValidatingResume(true);
    try {
      const text = await extractTextFromFile(file);
      const textCheck = validateResumeText(text);
      if (!textCheck.isValid) {
        handleResumeInputChange('file', null);
        setExtractedResumeText('');
        setErrorMessage(textCheck.message || textCheck.error || 'The uploaded file does not appear to be a valid resume.');
        return;
      }
      setExtractedResumeText(text);
      handleResumeInputChange('file', file);
      showTransientStatus(`Resume verified (${file.name}).`);
    } catch (err) {
      handleResumeInputChange('file', null);
      setExtractedResumeText('');
      setErrorMessage(err?.message || 'Could not inspect the uploaded resume file.');
    } finally {
      setIsValidatingResume(false);
    }
  };

  const handleGenerateResumeQuestions = async () => {
    if (isGenerating || isValidatingResume) return;
    if (!resumeFormData.file) {
      setErrorMessage('Please select a valid PDF or DOCX resume file first.');
      return;
    }

    const fileCheck = validateResumeFile(resumeFormData.file);
    if (!fileCheck.isValid) {
      setErrorMessage(fileCheck.message || fileCheck.error || 'Invalid resume file.');
      return;
    }

    const safeCount = Math.min(15, Math.max(1, Number(resumeFormData.numberOfQuestions) || 5));
    if (resumeFormData.numberOfQuestions !== safeCount) {
      handleResumeInputChange('numberOfQuestions', safeCount);
    }

    setErrorMessage('');
    setIsGenerating(true);
    setProcessingStage('Validating & extracting resume content...');
    try {
      const textToVerify = extractedResumeText || (await extractTextFromFile(resumeFormData.file));
      const textCheck = validateResumeText(textToVerify);
      if (!textCheck.isValid) {
        setErrorMessage(textCheck.message || textCheck.error || 'The uploaded file does not appear to be a valid resume.');
        setIsGenerating(false);
        setProcessingStage('');
        return;
      }

      const deduction = await consume('QUESTION_GENERATOR', {
        source: 'resume_extract',
        interviewType: resumeFormData.interviewType,
        fileName: resumeFormData.file.name,
        numberOfQuestions: safeCount,
      });

      if (!deduction?.success) {
        setIsGenerating(false);
        setProcessingStage('');
        return;
      }

      setProcessingStage('Analyzing projects & generating personalized questions...');
      const questions = await generateQuestionsFromResume({
        resumeFile: resumeFormData.file,
        interviewType: resumeFormData.interviewType,
        difficulty: resumeFormData.difficulty,
        numberOfQuestions: safeCount,
      });

      if (questions && questions.length > 0) {
        const label = `${resumeFormData.interviewType} (${resumeFormData.file.name.replace(/\.[^/.]+$/, '')})`;
        setGeneratedQuestions(questions);
        setActiveRoleContext(label);
        setActiveDifficultyContext(resumeFormData.difficulty);
        setActiveSourceType('resume');
        resetPracticeState();

        careerMetricsService.recordQuestionGeneration(user?.id, {
          jobRole: label,
          questionCount: questions.length,
        });

        if (user?.id) {
          uploadQuestionGeneration({
            questions,
            jobRole: label,
          })
            .then((res) => {
              if (res?.generationId && onActiveGenerationIdChange) {
                onActiveGenerationIdChange(res.generationId);
              }
              return loadSavedGenerationsList();
            })
            .catch((err) => console.warn('Storage save warning:', err));
        }

        setTimeout(() => {
          document.getElementById('generated-questions-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
      } else {
        throw new Error('No questions could be extracted from your resume.');
      }
    } catch (error) {
      console.error('Error generating resume questions:', error);
      setErrorMessage(error?.message || 'Failed to extract questions from resume. Please try again.');
    } finally {
      setIsGenerating(false);
      setProcessingStage('');
    }
  };

  const handleRegenerateAll = () => {
    if (activeSourceType === 'resume' && resumeFormData.file) {
      handleGenerateResumeQuestions();
    } else if (manualFormData.jobRole.trim()) {
      handleGenerateManualQuestions();
    } else {
      setErrorMessage('Enter a target role or upload a resume to regenerate the set.');
    }
  };

  const handleRegenerateSingle = async (question) => {
    if (regeneratingQuestionId) return;
    setErrorMessage('');
    setRegeneratingQuestionId(question.id);
    try {
      const replacement = await regenerateSingleQuestion({
        question,
        roleOrContext: activeRoleContext,
        difficulty: question.difficulty || activeDifficultyContext,
        questionType: question.type || manualFormData.questionType,
        existingQuestions: generatedQuestions,
      });

      const updated = generatedQuestions.map((q) =>
        q.id === question.id ? { ...replacement, id: question.id } : q
      );
      setGeneratedQuestions(updated);
      setUserAnswers((prev) => {
        const next = { ...prev };
        delete next[question.id];
        return next;
      });
      setEvaluationResults(null);
      await persistBankChanges(updated);
      showTransientStatus(`Regenerated question #${question.id}.`);
    } catch (err) {
      setErrorMessage(err?.message || 'Failed to regenerate question.');
    } finally {
      setRegeneratingQuestionId(null);
    }
  };

  const handleShuffleQuestions = async () => {
    if (generatedQuestions.length < 2) return;
    const arr = [...generatedQuestions];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    setGeneratedQuestions(arr);
    await persistBankChanges(arr);
    showTransientStatus('Questions shuffled.');
  };

  const handleAddCustomQuestion = async (e) => {
    e.preventDefault();
    const trimmedQ = newQuestionDraft.question.trim();
    if (!trimmedQ) {
      setErrorMessage('Please enter a question text.');
      return;
    }

    const nextId =
      generatedQuestions.reduce((max, q) => Math.max(max, Number(q.id) || 0), 0) + 1;
    const added = {
      id: nextId,
      question: trimmedQ,
      type: newQuestionDraft.type || 'Technical',
      difficulty: newQuestionDraft.difficulty || activeDifficultyContext,
      basedOn: newQuestionDraft.basedOn.trim() || activeRoleContext,
      options: [],
      correctOptionIndex: null,
      sampleAnswer: newQuestionDraft.sampleAnswer.trim(),
      keyPoints: [],
      followUp: '',
    };

    const updated = [...generatedQuestions, added];
    setGeneratedQuestions(updated);
    setNewQuestionDraft({
      question: '',
      type: 'Technical',
      difficulty: activeDifficultyContext,
      basedOn: '',
      sampleAnswer: '',
    });
    setIsAddingQuestion(false);
    await persistBankChanges(updated);
    showTransientStatus('Added custom question to bank.');
  };

  const handleSelectOption = (questionId, optionIndex) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const handleTextAnswerChange = (questionId, text) => {
    setUserAnswers((prev) => ({
      ...prev,
      [questionId]: text,
    }));
  };

  const handleEvaluateAnswers = async () => {
    if (generatedQuestions.length === 0) return;

    setErrorMessage('');
    setIsEvaluating(true);
    try {
      const results = await evaluateQuestionAnswers({
        questions: generatedQuestions,
        userAnswers,
        jobRole: activeRoleContext,
      });
      setEvaluationResults(results);

      const allRevealed = {};
      generatedQuestions.forEach((q) => {
        allRevealed[q.id] = true;
      });
      setRevealedAnswers(allRevealed);
      setRevealAll(true);

      setTimeout(() => {
        document.getElementById('question-results-summary')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err) {
      console.error('Error evaluating answers:', err);
      setErrorMessage(err?.message || 'Could not evaluate answers. Please try again.');
    } finally {
      setIsEvaluating(false);
    }
  };

  const toggleRevealAnswer = (questionId) => {
    setRevealedAnswers((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  const toggleCollapseCard = (questionId) => {
    setCollapsedCards((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  const handleToggleRevealAll = () => {
    const next = !revealAll;
    setRevealAll(next);
    const map = {};
    generatedQuestions.forEach((q) => {
      map[q.id] = next;
    });
    setRevealedAnswers(map);
  };

  const handleStartEdit = (question) => {
    setEditingQuestionId(question.id);
    setEditingText(question.question);
  };

  const handleSaveEdit = async (id) => {
    const trimmed = editingText.trim();
    if (trimmed) {
      const updated = generatedQuestions.map((q) =>
        q.id === id ? { ...q, question: trimmed } : q
      );
      setGeneratedQuestions(updated);
      await persistBankChanges(updated);
      showTransientStatus('Question updated.');
    }
    setEditingQuestionId(null);
    setEditingText('');
  };

  const handleDeleteQuestion = async (id) => {
    const updated = generatedQuestions.filter((q) => q.id !== id);
    setGeneratedQuestions(updated);
    setConfirmDeleteQuestionId(null);
    setUserAnswers((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    if (evaluationResults?.evaluationsById?.[id]) {
      setEvaluationResults(null);
    }
    await persistBankChanges(updated);
    showTransientStatus('Question removed from bank.');
  };

  const handleCopySingleQuestion = (q, index) => {
    let text = `${index + 1}. ${q.question}`;
    if (q.scenario) text += `\nScenario: ${q.scenario}`;
    if (q.examples) text += `\nExamples: ${q.examples}`;
    if (q.options?.length) {
      text += '\n' + q.options.map((o, oi) => `  ${String.fromCharCode(65 + oi)}. ${o}`).join('\n');
    }
    navigator.clipboard
      .writeText(text)
      .then(() => showTransientStatus(`Copied question #${index + 1}.`))
      .catch(() => setErrorMessage('Could not copy question.'));
  };

  const escapeCsvField = (value) => {
    const str = String(value ?? '').replace(/"/g, '""');
    return `"${str}"`;
  };

  const handleExportQuestions = (format) => {
    if (generatedQuestions.length === 0) return;

    if (format === 'pdf') {
      const element = document.getElementById('generated-questions-pdf-doc');
      const opt = {
        margin: [0.55, 0.55, 0.65, 0.55],
        filename: `${activeRoleContext.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-questions.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
      };
      html2pdf().set(opt).from(element).save();
      showTransientStatus('Exported formatted PDF.');
      return;
    }

    if (format === 'csv') {
      const headers = [
        'Number',
        'Type',
        'Topic',
        'Difficulty',
        'Question',
        'Scenario / Examples',
        'Options',
        ...(includeAnswersInExport ? ['Correct Answer', 'Explanation / Model Answer', 'Key Points'] : []),
        ...(evaluationResults ? ['Your Answer', 'Score', 'Verdict'] : []),
      ];

      const rows = generatedQuestions.map((q, idx) => {
        const evalItem = evaluationResults?.evaluationsById?.[q.id];
        const ans = userAnswers[q.id];
        const formattedUserAns =
          typeof ans === 'number' && q.options?.[ans]
            ? `${String.fromCharCode(65 + ans)}. ${q.options[ans]}`
            : typeof ans === 'string'
              ? ans
              : '';
        const correctOpt =
          typeof q.correctOptionIndex === 'number' && q.options?.[q.correctOptionIndex]
            ? `${String.fromCharCode(65 + q.correctOptionIndex)}. ${q.options[q.correctOptionIndex]}`
            : '';

        const extraContext = [q.scenario, q.examples, q.constraints].filter(Boolean).join(' | ');

        return [
          idx + 1,
          q.type,
          q.basedOn,
          q.difficulty,
          q.question,
          extraContext,
          (q.options || []).map((o, oi) => `${String.fromCharCode(65 + oi)}. ${o}`).join(' | '),
          ...(includeAnswersInExport
            ? [correctOpt, q.sampleAnswer || '', (q.keyPoints || []).join('; ')]
            : []),
          ...(evaluationResults
            ? [formattedUserAns, evalItem ? `${evalItem.score}%` : '', evalItem ? evalItem.verdict : '']
            : []),
        ]
          .map(escapeCsvField)
          .join(',');
      });

      const csvContent = [headers.map(escapeCsvField).join(','), ...rows].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${activeRoleContext.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-questions.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showTransientStatus('Downloaded CSV file.');
      return;
    }

    if (format === 'clipboard') {
      const textContent = generatedQuestions
        .map((q, i) => {
          let text = `${i + 1}. ${q.question}\nType: ${q.type} | Difficulty: ${q.difficulty} | Topic: ${q.basedOn}`;
          if (q.scenario) text += `\nScenario: ${q.scenario}`;
          if (q.examples) text += `\nExamples: ${q.examples}`;
          if (q.options && q.options.length > 0) {
            text +=
              '\nOptions:\n' +
              q.options.map((opt, oi) => `  ${String.fromCharCode(65 + oi)}. ${opt}`).join('\n');
          }
          if (includeAnswersInExport && q.sampleAnswer) {
            text += `\nModel Answer: ${q.sampleAnswer}`;
          }
          return text;
        })
        .join('\n\n');

      navigator.clipboard
        .writeText(textContent)
        .then(() => showTransientStatus('Questions copied to clipboard!'))
        .catch(() => setErrorMessage('Could not copy to clipboard.'));
    }
  };

  const answeredCount = generatedQuestions.filter((q) => {
    const ans = userAnswers[q.id];
    return typeof ans === 'number' || (typeof ans === 'string' && ans.trim().length > 0);
  }).length;

  const uniqueCategories = Array.from(
    new Set(generatedQuestions.map((q) => q.type).filter(Boolean))
  );

  return (
    <main
      className={`flex-1 min-w-0 w-full overflow-x-hidden pt-3 md:pt-20 ml-0 ${
        isCollapsed ? 'md:ml-16' : 'md:ml-64'
      } transition-all duration-300 ease-in-out bg-[#F7F8F3] dark:bg-[#050505] min-h-screen text-[#17221B] dark:text-[#F5F3F0] font-['Inter',sans-serif] pb-24`}
    >
      <div className="px-4 py-3 sm:p-6 md:p-10 max-w-6xl mx-auto space-y-5 sm:space-y-8">
        {/* Page header */}
        <div className="border-b border-[#DDE3DD] dark:border-white/10 pb-4 sm:pb-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-[#17221B] dark:text-[#F5F3F0] tracking-tight">
                Question Bank
              </h1>
              <p className="text-xs md:text-sm text-[#667168] dark:text-[#8E8B85] mt-1 md:mt-0.5 leading-relaxed">
                Generate tailored interview questions by role or resume, practice answers directly, and export formatted study guides.
              </p>
            </div>
            {(isGenerating || isEvaluating) && (
              <div className="flex-shrink-0 mt-1">
                <ThinkingOrbPill
                  state="weaving"
                  size={32}
                  text={isEvaluating ? 'Evaluating...' : processingStage || 'Generating...'}
                />
              </div>
            )}
          </div>
        </div>

        {/* Delete Bank Confirmation */}
        {confirmDeleteBankId && (
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-xs">
            <span className="font-semibold text-rose-900 dark:text-rose-200">
              Delete this saved question bank permanently? This cannot be undone.
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleConfirmDeleteBank(confirmDeleteBankId)}
                className="px-3.5 py-1.5 rounded-xl bg-rose-600 text-white font-semibold hover:bg-rose-700"
              >
                Confirm Delete
              </button>
              <button
                onClick={() => setConfirmDeleteBankId(null)}
                className="px-3.5 py-1.5 rounded-xl bg-white dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Inline Status Banner */}

        {statusMessage && (
          <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#D8E8DC]/70 dark:bg-[#2F6B4F]/20 border border-[#2F6B4F]/30 text-[#17221B] dark:text-[#F5F3F0] text-xs font-medium">
            <span>{statusMessage}</span>
            <button
              onClick={() => setStatusMessage('')}
              className="text-[#2F6B4F] dark:text-[#FF7028] font-semibold hover:underline"
            >
              OK
            </button>
          </div>
        )}

        {/* Saved Question Sets Bar */}
        {savedGenerations.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FFFFFF] dark:bg-[#111111] px-4 py-3 rounded-2xl border border-[#DDE3DD] dark:border-white/10">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#667168] dark:text-[#8E8B85] font-semibold">
              Saved Question Banks
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {savedGenerations.map((gen) => (
                <button
                  key={gen.id}
                  onClick={() => handleLoadSavedGeneration(gen.id)}
                  disabled={isGenerating}
                  className={`px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors flex items-center gap-2 ${
                    activeGenerationId === gen.id
                      ? 'bg-[#D8E8DC]/70 dark:bg-[#FF7028]/20 border-[#2F6B4F] text-[#17221B] dark:text-[#F5F3F0]'
                      : 'bg-[#F7F8F3] dark:bg-[#1A1918] hover:bg-[#D8E8DC]/60 dark:hover:bg-white/10 border-[#DDE3DD] dark:border-white/10 text-[#17221B] dark:text-[#F5F3F0]'
                  }`}
                >
                  <span>{gen.job_role || 'Question Set'}</span>
                  <span className="text-[10px] font-mono text-[#2F6B4F] dark:text-[#FF7028]">
                    {gen.question_count}Q
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="inline-flex items-center p-1 rounded-2xl bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 shadow-xs gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('manual')}
            className={`py-2 px-4 rounded-xl text-xs md:text-sm font-semibold transition-all ${
              activeTab === 'manual'
                ? 'bg-[#2F6B4F] dark:bg-[#FF7028] text-white shadow-sm'
                : 'text-[#667168] dark:text-[#8E8B85] hover:text-[#17221B] dark:hover:text-white hover:bg-[#F7F8F3] dark:hover:bg-white/5'
            }`}
          >
            By role
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('resume')}
            className={`py-2 px-4 rounded-xl text-xs md:text-sm font-semibold transition-all ${
              activeTab === 'resume'
                ? 'bg-[#2F6B4F] dark:bg-[#FF7028] text-white shadow-sm'
                : 'text-[#667168] dark:text-[#8E8B85] hover:text-[#17221B] dark:hover:text-white hover:bg-[#F7F8F3] dark:hover:bg-white/5'
            }`}
          >
            From resume
          </button>
        </div>

        {/* Tab 1: Manual Question Creation */}
        {activeTab === 'manual' && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-[#FFFFFF] dark:bg-[#111111] rounded-2xl sm:rounded-3xl shadow-[0_4px_24px_rgba(23,34,27,0.02)] p-4 sm:p-8 border border-[#DDE3DD] dark:border-white/10"
          >
            <div className="pb-4 mb-4 sm:pb-5 sm:mb-5 border-b border-[#DDE3DD] dark:border-white/10">
              <h2 className="text-sm sm:text-base font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                Role & preferences
              </h2>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {ROLE_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => handleManualInputChange('jobRole', preset)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                      manualFormData.jobRole === preset
                        ? 'bg-[#2F6B4F] text-white border-[#2F6B4F]'
                        : 'bg-[#F7F8F3] dark:bg-[#1A1918] text-[#667168] dark:text-[#A39E93] border-[#DDE3DD] dark:border-white/10 hover:border-[#2F6B4F]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-mono uppercase text-[#667168] dark:text-[#8E8B85] mb-2 font-semibold">
                    Target Role / Technology <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Java Backend Developer, Spring Boot, React"
                    value={manualFormData.jobRole}
                    onChange={(e) => handleManualInputChange('jobRole', e.target.value)}
                    className="w-full p-3.5 bg-[#F7F8F3] dark:bg-[#1A1918] border border-[#DDE3DD] dark:border-white/10 rounded-2xl text-[#17221B] dark:text-[#F5F3F0] placeholder-[#8C968E] text-xs focus:outline-none focus:border-[#2F6B4F] focus:ring-1 focus:ring-[#2F6B4F] transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-[#667168] dark:text-[#8E8B85] mb-2 font-semibold">
                    Seniority & Difficulty
                  </label>
                  <select
                    value={manualFormData.difficulty}
                    onChange={(e) => handleManualInputChange('difficulty', e.target.value)}
                    className="w-full p-3.5 bg-[#F7F8F3] dark:bg-[#1A1918] border border-[#DDE3DD] dark:border-white/10 rounded-2xl text-[#17221B] dark:text-[#F5F3F0] text-xs focus:outline-none focus:border-[#2F6B4F] focus:ring-1 focus:ring-[#2F6B4F] transition-all cursor-pointer"
                  >
                    <option value="Easy">Easy (Foundational / Junior)</option>
                    <option value="Medium">Medium (Mid-level / Experienced)</option>
                    <option value="Hard">Hard (Staff / Principal / Director)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-[#667168] dark:text-[#8E8B85] mb-2 font-semibold">
                    Question Format
                  </label>
                  <select
                    value={manualFormData.questionType}
                    onChange={(e) => handleManualInputChange('questionType', e.target.value)}
                    className="w-full p-3.5 bg-[#F7F8F3] dark:bg-[#1A1918] border border-[#DDE3DD] dark:border-white/10 rounded-2xl text-[#17221B] dark:text-[#F5F3F0] text-xs focus:outline-none focus:border-[#2F6B4F] focus:ring-1 focus:ring-[#2F6B4F] transition-all cursor-pointer"
                  >
                    <option value="Multiple Choice">Multiple Choice (MCQ)</option>
                    <option value="Technical">Technical Questions</option>
                    <option value="Conceptual">Conceptual Questions</option>
                    <option value="Scenario-Based">Scenario-Based Questions</option>
                    <option value="Coding">Coding Questions</option>
                    <option value="Behavioral">Behavioral (STAR Method)</option>
                    <option value="Mixed">Mixed Interview Questions</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-[#667168] dark:text-[#8E8B85] mb-2 font-semibold">
                    Question Count (1–15)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="15"
                    value={manualFormData.numberOfQuestions}
                    onChange={(e) =>
                      handleCountChange((v) => handleManualInputChange('numberOfQuestions', v), e.target.value)
                    }
                    className="w-full p-3.5 bg-[#F7F8F3] dark:bg-[#1A1918] border border-[#DDE3DD] dark:border-white/10 rounded-2xl text-[#17221B] dark:text-[#F5F3F0] text-xs focus:outline-none focus:border-[#2F6B4F] focus:ring-1 focus:ring-[#2F6B4F] transition-all font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-[#667168] dark:text-[#8E8B85] mb-2 font-semibold">
                  Custom Prompt Directives (Optional)
                </label>
                <textarea
                  placeholder="Specify focus areas: e.g. 'Focus on Spring Boot JWT authentication, microservices resilience, or SQL indexing...'"
                  value={manualFormData.instructions}
                  onChange={(e) => handleManualInputChange('instructions', e.target.value)}
                  className="w-full p-3.5 bg-[#F7F8F3] dark:bg-[#1A1918] border border-[#DDE3DD] dark:border-white/10 rounded-2xl text-[#17221B] dark:text-[#F5F3F0] placeholder-[#8C968E] text-xs focus:outline-none focus:border-[#2F6B4F] focus:ring-1 focus:ring-[#2F6B4F] transition-all resize-vertical min-h-[140px]"
                />
              </div>
            </div>

            <div className="pt-6 border-t border-[#DDE3DD] dark:border-white/10 mb-8">
              <span className="text-xs font-mono uppercase tracking-widest text-[#667168] dark:text-[#8E8B85] font-semibold block mb-4">
                TONE & SHUFFLE HEURISTICS
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                <div>
                  <label className="block text-xs text-[#667168] dark:text-[#8E8B85] mb-1 font-medium">
                    Interviewer Demeanor
                  </label>
                  <select
                    value={manualFormData.aiStyle}
                    onChange={(e) => handleManualInputChange('aiStyle', e.target.value)}
                    className="w-full p-3 bg-[#F7F8F3] dark:bg-[#1A1918] border border-[#DDE3DD] dark:border-white/10 rounded-xl text-[#17221B] dark:text-[#F5F3F0] text-xs focus:outline-none focus:border-[#2F6B4F]"
                  >
                    <option value="formal">Formal & Rigorous (FAANG standard)</option>
                    <option value="casual">Conversational & Collaborative</option>
                    <option value="tricky">Edge-Case & Pressure Testing</option>
                  </select>
                </div>

                <div className="flex items-center pt-4 sm:pt-0">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={manualFormData.randomization}
                      onChange={(e) => handleManualInputChange('randomization', e.target.checked)}
                      className="w-4 h-4 text-[#2F6B4F] accent-[#2F6B4F] rounded border-[#DDE3DD]"
                    />
                    <span className="text-xs text-[#17221B] dark:text-[#F5F3F0] font-medium">
                      Randomize question sequencing and choice positions
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {errorMessage && (
              <div className="mb-4 flex items-start justify-between gap-3 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/50 text-rose-800 dark:text-rose-200 text-xs">
                <span className="leading-relaxed">{errorMessage}</span>
                <button
                  type="button"
                  onClick={() => setErrorMessage('')}
                  className="text-rose-600 dark:text-rose-300 font-semibold hover:underline flex-shrink-0"
                >
                  Dismiss
                </button>
              </div>
            )}

            <button
              onClick={handleGenerateManualQuestions}
              disabled={!manualFormData.jobRole.trim() || isGenerating}
              data-cursor="SYNTHESIZE"
              className={`w-full py-4 px-6 rounded-2xl font-semibold text-xs tracking-tight transition-all duration-200 flex items-center justify-center gap-2 ${
                manualFormData.jobRole.trim() && !isGenerating
                  ? 'bg-[#2F6B4F] hover:bg-[#25563e] text-white shadow-sm hover:shadow-md'
                  : 'bg-[#DDE3DD] dark:bg-white/10 text-[#8C968E] cursor-not-allowed'
              }`}
            >
              {isGenerating ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>{processingStage || 'Synthesizing Tailored Prompts...'}</span>
                </>
              ) : (
                <>
                  <span>Generate Question Set</span>
                  <span>→</span>
                </>
              )}
            </button>
          </motion.div>
        )}

        {/* Tab 2: Resume-Based Question Generation */}
        {activeTab === 'resume' && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-[#FFFFFF] dark:bg-[#111111] rounded-2xl sm:rounded-3xl shadow-[0_4px_24px_rgba(23,34,27,0.02)] p-4 sm:p-8 border border-[#DDE3DD] dark:border-white/10"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 sm:pb-6 sm:mb-6 border-b border-[#DDE3DD] dark:border-white/10">
              <div>
                <span className="text-[11px] sm:text-xs font-mono uppercase tracking-widest text-[#2F6B4F] dark:text-[#FF7028] font-semibold block mb-1">
                  CONTEXTUAL EXTRACTION
                </span>
                <h2 className="text-sm sm:text-xl font-bold text-[#17221B] dark:text-[#F5F3F0]">
                  Upload Resume for Personalized Questions
                </h2>
              </div>
              <span className="text-[11px] sm:text-xs font-mono text-[#667168] dark:text-[#8E8B85]">
                PDF / DOCX • MAX 10MB
              </span>
            </div>

            {/* Interactive Drag & Dropzone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingFile(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setIsDraggingFile(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingFile(false);
                if (e.dataTransfer.files?.[0]) {
                  handleResumeFileSelect(e.dataTransfer.files[0]);
                }
              }}
              className={`border-2 border-dashed rounded-2xl sm:rounded-3xl p-5 sm:p-10 text-center mb-5 sm:mb-8 transition-colors ${
                isDraggingFile
                  ? 'border-[#2F6B4F] bg-[#D8E8DC]/40 dark:bg-[#2F6B4F]/20'
                  : 'border-[#DDE3DD] dark:border-white/15 hover:border-[#2F6B4F] bg-[#F7F8F3] dark:bg-[#1A1918]'
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-[#D8E8DC] text-[#2F6B4F] flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.75}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
              </div>

              {isValidatingResume ? (
                <div className="mb-2 flex flex-col items-center gap-2">
                  <span className="w-5 h-5 rounded-full border-2 border-[#2F6B4F] border-t-transparent animate-spin" />
                  <p className="text-xs font-semibold text-[#2F6B4F] dark:text-[#FF7028]">
                    Validating resume document...
                  </p>
                </div>
              ) : resumeFormData.file ? (
                <div className="mb-2">
                  <p className="text-sm font-bold text-[#17221B] dark:text-[#F5F3F0]">
                    {resumeFormData.file.name}
                  </p>
                  <p className="text-xs text-[#2F6B4F] dark:text-[#7FD1A6] font-medium mt-0.5">
                    {resumeFormData.file.size < 1024 * 1024
                      ? `${Math.max(1, Math.round(resumeFormData.file.size / 1024))} KB`
                      : `${(resumeFormData.file.size / 1024 / 1024).toFixed(2)} MB`}{' '}
                    • Valid resume verified
                  </p>
                  <button
                    onClick={() => {
                      handleResumeInputChange('file', null);
                      setExtractedResumeText('');
                    }}
                    className="text-rose-600 text-xs hover:underline mt-3 font-semibold"
                  >
                    Remove Selected File
                  </button>
                </div>
              ) : (
                <>
                  <p className="text-sm font-semibold text-[#17221B] dark:text-[#F5F3F0] mb-1">
                    Drag and drop your resume file
                  </p>
                  <p className="text-xs text-[#667168] dark:text-[#8E8B85] mb-4">
                    Supports PDF and DOCX formats (up to 10MB)
                  </p>
                  <label
                    data-cursor="UPLOAD"
                    className="inline-block px-5 py-2.5 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold cursor-pointer transition-colors shadow-sm"
                  >
                    Select Local File
                    <input
                      type="file"
                      className="hidden"
                      accept=".pdf,.docx,.doc"
                      onChange={(e) => {
                        if (e.target.files?.[0]) {
                          handleResumeFileSelect(e.target.files[0]);
                        }
                      }}
                    />
                  </label>
                </>
              )}
            </div>

            {/* Target Settings */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
              <div>
                <label className="block text-xs font-mono uppercase text-[#667168] dark:text-[#8E8B85] mb-2 font-semibold">
                  Interview Track
                </label>
                <select
                  value={resumeFormData.interviewType}
                  onChange={(e) => handleResumeInputChange('interviewType', e.target.value)}
                  className="w-full p-3.5 bg-[#F7F8F3] dark:bg-[#1A1918] border border-[#DDE3DD] dark:border-white/10 rounded-2xl text-[#17221B] dark:text-[#F5F3F0] text-xs focus:outline-none focus:border-[#2F6B4F]"
                >
                  <option value="Technical Architecture">Technical Architecture</option>
                  <option value="Core Technical">Core Technical</option>
                  <option value="Project-Based">Project-Based Deep Dive</option>
                  <option value="HR / Behavioral">HR / Behavioral</option>
                  <option value="Problem Solving">Problem Solving</option>
                  <option value="Mixed Interview">Mixed Interview</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-[#667168] dark:text-[#8E8B85] mb-2 font-semibold">
                  Seniority Calibration
                </label>
                <select
                  value={resumeFormData.difficulty}
                  onChange={(e) => handleResumeInputChange('difficulty', e.target.value)}
                  className="w-full p-3.5 bg-[#F7F8F3] dark:bg-[#1A1918] border border-[#DDE3DD] dark:border-white/10 rounded-2xl text-[#17221B] dark:text-[#F5F3F0] text-xs focus:outline-none focus:border-[#2F6B4F]"
                >
                  <option value="Easy">Easy (Junior / Entry)</option>
                  <option value="Medium">Medium (Mid-Senior)</option>
                  <option value="Hard">Hard (Lead / Staff / Director)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-[#667168] dark:text-[#8E8B85] mb-2 font-semibold">
                  Question Count (1–15)
                </label>
                <input
                  type="number"
                  min="1"
                  max="15"
                  value={resumeFormData.numberOfQuestions}
                  onChange={(e) =>
                    handleCountChange((v) => handleResumeInputChange('numberOfQuestions', v), e.target.value)
                  }
                  className="w-full p-3.5 bg-[#F7F8F3] dark:bg-[#1A1918] border border-[#DDE3DD] dark:border-white/10 rounded-2xl text-[#17221B] dark:text-[#F5F3F0] text-xs focus:outline-none focus:border-[#2F6B4F] font-mono"
                />
              </div>
            </div>

            {errorMessage && (
              <div className="mb-4 flex items-start justify-between gap-3 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/50 text-rose-800 dark:text-rose-200 text-xs">
                <span className="leading-relaxed">{errorMessage}</span>
                <button
                  type="button"
                  onClick={() => setErrorMessage('')}
                  className="text-rose-600 dark:text-rose-300 font-semibold hover:underline flex-shrink-0"
                >
                  Dismiss
                </button>
              </div>
            )}

            <button
              onClick={handleGenerateResumeQuestions}
              disabled={isGenerating || !resumeFormData.file}
              data-cursor="SYNTHESIZE"
              className={`w-full py-4 px-6 rounded-2xl font-semibold text-xs tracking-tight transition-all duration-200 flex items-center justify-center gap-2 ${
                !isGenerating && resumeFormData.file
                  ? 'bg-[#2F6B4F] hover:bg-[#25563e] text-white shadow-sm hover:shadow-md'
                  : 'bg-[#DDE3DD] dark:bg-white/10 text-[#8C968E] cursor-not-allowed'
              }`}
            >
              {isGenerating ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>{processingStage || 'Parsing Resume and Generating Questions...'}</span>
                </>
              ) : (
                <>
                  <span>Extract & Generate Questions</span>
                  <span>→</span>
                </>
              )}
            </button>
          </motion.div>
        )}

        {/* Evaluation Results Summary Banner */}
        {evaluationResults && (
          <motion.div
            id="question-results-summary"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#FFFFFF] dark:bg-[#111111] rounded-2xl sm:rounded-3xl p-5 sm:p-8 border-2 border-[#2F6B4F]/40 dark:border-[#FF7028]/40 shadow-sm"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-widest text-[#2F6B4F] dark:text-[#FF7028] font-semibold block mb-1">
                  ASSESSMENT RESULTS // {evaluationResults.performanceTier.toUpperCase()}
                </span>
                <h3 className="text-lg sm:text-2xl font-bold text-[#17221B] dark:text-[#F5F3F0]">
                  Your Practice Score: {evaluationResults.overallScore}%
                </h3>
                <p className="text-xs sm:text-sm text-[#667168] dark:text-[#A39E93] mt-1">
                  {evaluationResults.summary}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="px-4 py-2.5 rounded-2xl bg-[#F7F8F3] dark:bg-[#1A1918] border border-[#DDE3DD] dark:border-white/10 text-center">
                  <div className="text-base font-bold text-[#17221B] dark:text-[#F5F3F0]">
                    {evaluationResults.answeredCount}/{evaluationResults.totalQuestions}
                  </div>
                  <div className="text-[10px] font-mono uppercase text-[#667168] dark:text-[#8E8B85]">
                    Answered
                  </div>
                </div>
                <div className="px-4 py-2.5 rounded-2xl bg-[#D8E8DC]/50 dark:bg-[#2F6B4F]/20 border border-[#2F6B4F]/30 text-center">
                  <div className="text-base font-bold text-[#2F6B4F] dark:text-[#7FD1A6]">
                    {evaluationResults.correctOrStrongCount}
                  </div>
                  <div className="text-[10px] font-mono uppercase text-[#2F6B4F] dark:text-[#7FD1A6]">
                    Strong / Correct
                  </div>
                </div>
                <button
                  onClick={resetPracticeState}
                  className="px-4 py-2.5 rounded-xl bg-[#F7F8F3] dark:bg-[#1A1918] hover:bg-[#DDE3DD] dark:hover:bg-white/10 text-xs font-semibold text-[#17221B] dark:text-[#F5F3F0] border border-[#DDE3DD] dark:border-white/10 transition-colors"
                >
                  Retake Quiz
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Generated Questions List */}
        {generatedQuestions.length > 0 && (
          <motion.div
            id="generated-questions-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="bg-[#FFFFFF] dark:bg-[#111111] rounded-2xl sm:rounded-3xl shadow-[0_4px_24px_rgba(23,34,27,0.02)] p-4 sm:p-6 md:p-8 border border-[#DDE3DD] dark:border-white/10"
          >
            {/* Header + Metadata + Rename */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-4 mb-4 sm:pb-6 sm:mb-6 border-b border-[#DDE3DD] dark:border-white/10 gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#2F6B4F] dark:text-[#FF7028] font-semibold">
                  <span>{generatedQuestions.length} QUESTIONS</span>
                  <span>•</span>
                  <span>{activeDifficultyContext}</span>
                  <span>•</span>
                  <span>{uniqueCategories.join(', ')}</span>
                  <span>•</span>
                  <span>{answeredCount}/{generatedQuestions.length} ANSWERED</span>
                </div>

                {isRenamingBank ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={renameText}
                      onChange={(e) => setRenameText(e.target.value)}
                      className="px-3 py-1.5 rounded-xl bg-[#F7F8F3] dark:bg-[#1A1918] border border-[#2F6B4F] text-sm font-bold text-[#17221B] dark:text-[#F5F3F0] focus:outline-none"
                    />
                    <button
                      onClick={handleSaveBankRename}
                      className="px-3 py-1.5 rounded-xl bg-[#2F6B4F] text-white text-xs font-semibold"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setIsRenamingBank(false)}
                      className="px-3 py-1.5 rounded-xl bg-[#F7F8F3] dark:bg-[#1A1918] text-xs font-semibold border border-[#DDE3DD] dark:border-white/10"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <h3 className="text-base sm:text-2xl font-bold text-[#17221B] dark:text-[#F5F3F0]">
                      {activeRoleContext}
                    </h3>
                    <button
                      onClick={() => {
                        setRenameText(activeRoleContext);
                        setIsRenamingBank(true);
                      }}
                      title="Rename question bank"
                      className="p-1 rounded-lg text-[#667168] hover:text-[#17221B] dark:hover:text-white hover:bg-[#F7F8F3] dark:hover:bg-white/10"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                  </div>
                )}
              </div>

              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleRegenerateAll}
                  disabled={isGenerating}
                  className="px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#1A1918] hover:bg-[#DDE3DD] dark:hover:bg-white/10 text-[#17221B] dark:text-[#F5F3F0] text-xs font-semibold transition-colors border border-[#DDE3DD] dark:border-white/10"
                >
                  Regenerate All
                </button>
                <button
                  onClick={handleShuffleQuestions}
                  className="px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#1A1918] hover:bg-[#DDE3DD] dark:hover:bg-white/10 text-[#17221B] dark:text-[#F5F3F0] text-xs font-semibold transition-colors border border-[#DDE3DD] dark:border-white/10"
                >
                  Shuffle
                </button>
                <button
                  onClick={() => setIsAddingQuestion((v) => !v)}
                  className="px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#1A1918] hover:bg-[#DDE3DD] dark:hover:bg-white/10 text-[#17221B] dark:text-[#F5F3F0] text-xs font-semibold transition-colors border border-[#DDE3DD] dark:border-white/10"
                >
                  + Add Question
                </button>
                <button
                  onClick={handleToggleRevealAll}
                  className="px-3 py-2 rounded-xl bg-[#F7F8F3] dark:bg-[#1A1918] hover:bg-[#DDE3DD] dark:hover:bg-white/10 text-[#17221B] dark:text-[#F5F3F0] text-xs font-semibold transition-colors border border-[#DDE3DD] dark:border-white/10"
                >
                  {revealAll ? 'Hide All Answers' : 'View All Answers'}
                </button>
              </div>
            </div>

            {/* Export Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 p-3.5 rounded-2xl bg-[#F7F8F3] dark:bg-[#1A1918] border border-[#DDE3DD] dark:border-white/10">
              <label className="flex items-center gap-2.5 cursor-pointer text-xs text-[#17221B] dark:text-[#F5F3F0] font-medium">
                <input
                  type="checkbox"
                  checked={includeAnswersInExport}
                  onChange={(e) => setIncludeAnswersInExport(e.target.checked)}
                  className="w-4 h-4 accent-[#2F6B4F] rounded"
                />
                <span>Include answers &amp; explanations in export</span>
              </label>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleExportQuestions('pdf')}
                  data-cursor="EXPORT"
                  className="px-3.5 py-2 rounded-xl bg-[#D8E8DC] hover:bg-[#c9dfcf] text-[#2F6B4F] text-xs font-semibold transition-colors border border-[#2F6B4F]/20"
                >
                  Export PDF
                </button>
                <button
                  onClick={() => handleExportQuestions('csv')}
                  className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#111111] hover:bg-[#DDE3DD] dark:hover:bg-white/10 text-[#17221B] dark:text-[#F5F3F0] text-xs font-semibold transition-colors border border-[#DDE3DD] dark:border-white/10"
                >
                  Export CSV
                </button>
                <button
                  onClick={() => handleExportQuestions('clipboard')}
                  data-cursor="COPY"
                  className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#111111] hover:bg-[#DDE3DD] dark:hover:bg-white/10 text-[#17221B] dark:text-[#F5F3F0] text-xs font-semibold transition-colors border border-[#DDE3DD] dark:border-white/10"
                >
                  Copy All
                </button>
              </div>
            </div>

            {/* Add Custom Question Form */}
            {isAddingQuestion && (
              <form
                onSubmit={handleAddCustomQuestion}
                className="mb-6 p-4 sm:p-5 rounded-2xl bg-[#F7F8F3] dark:bg-[#1A1918] border border-[#2F6B4F]/40 space-y-3"
              >
                <h4 className="text-xs font-mono uppercase font-bold text-[#2F6B4F] dark:text-[#FF7028]">
                  Add Custom Question
                </h4>
                <input
                  type="text"
                  placeholder="Question text..."
                  value={newQuestionDraft.question}
                  onChange={(e) => setNewQuestionDraft((p) => ({ ...p, question: e.target.value }))}
                  className="w-full p-2.5 rounded-xl bg-white dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#17221B] dark:text-[#F5F3F0]"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={newQuestionDraft.type}
                    onChange={(e) => setNewQuestionDraft((p) => ({ ...p, type: e.target.value }))}
                    className="p-2.5 rounded-xl bg-white dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#17221B] dark:text-[#F5F3F0]"
                  >
                    <option value="Technical">Technical</option>
                    <option value="Conceptual">Conceptual</option>
                    <option value="Scenario-Based">Scenario-Based</option>
                    <option value="Coding">Coding</option>
                    <option value="Behavioral">Behavioral</option>
                  </select>
                  <select
                    value={newQuestionDraft.difficulty}
                    onChange={(e) => setNewQuestionDraft((p) => ({ ...p, difficulty: e.target.value }))}
                    className="p-2.5 rounded-xl bg-white dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#17221B] dark:text-[#F5F3F0]"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Topic tag (optional)"
                    value={newQuestionDraft.basedOn}
                    onChange={(e) => setNewQuestionDraft((p) => ({ ...p, basedOn: e.target.value }))}
                    className="p-2.5 rounded-xl bg-white dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#17221B] dark:text-[#F5F3F0]"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Model answer / explanation (optional)..."
                  value={newQuestionDraft.sampleAnswer}
                  onChange={(e) => setNewQuestionDraft((p) => ({ ...p, sampleAnswer: e.target.value }))}
                  className="w-full p-2.5 rounded-xl bg-white dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#17221B] dark:text-[#F5F3F0]"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingQuestion(false)}
                    className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-xl bg-[#2F6B4F] text-white text-xs font-semibold"
                  >
                    Add to Bank
                  </button>
                </div>
              </form>
            )}

            {/* Question Cards */}
            <div className="space-y-4">
              {generatedQuestions.map((question, index) => {
                const isMcq = Array.isArray(question.options) && question.options.length > 0;
                const selectedOpt = userAnswers[question.id];
                const textAnswer = typeof selectedOpt === 'string' ? selectedOpt : '';
                const evalResult = evaluationResults?.evaluationsById?.[question.id];
                const isRevealed = Boolean(revealedAnswers[question.id]);
                const isCardCollapsed = Boolean(collapsedCards[question.id]);
                const isRegenThis = regeneratingQuestionId === question.id;

                return (
                  <div
                    key={question.id || index}
                    className="p-4 sm:p-6 rounded-2xl bg-[#F7F8F3] dark:bg-[#1A1918] border border-[#DDE3DD] dark:border-white/10"
                  >
                    <div className="flex items-start justify-between gap-3 sm:gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className="text-xs font-mono font-bold text-[#2F6B4F] dark:text-[#FF7028]">
                            #{index + 1}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                              question.difficulty === 'Easy'
                                ? 'bg-[#D8E8DC] text-[#2F6B4F]'
                                : question.difficulty === 'Medium'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {question.difficulty}
                          </span>
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-white dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 text-[#667168] dark:text-[#A39E93]">
                            {question.type}
                          </span>
                          {question.basedOn && (
                            <span className="text-xs text-[#667168] dark:text-[#8E8B85] italic break-all">
                              [{question.basedOn}]
                            </span>
                          )}
                          {evalResult && (
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                                evalResult.score >= 75
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : evalResult.score >= 50
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {evalResult.verdict} ({evalResult.score}%)
                            </span>
                          )}
                        </div>

                        {editingQuestionId === question.id ? (
                          <div className="flex flex-col sm:flex-row gap-2 mt-2">
                            <input
                              type="text"
                              value={editingText}
                              onChange={(e) => setEditingText(e.target.value)}
                              className="flex-1 p-2.5 rounded-xl bg-white dark:bg-[#111111] border border-[#2F6B4F] text-xs sm:text-sm text-[#17221B] dark:text-[#F5F3F0] focus:outline-none"
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleSaveEdit(question.id)}
                                className="px-3 py-1.5 rounded-xl bg-[#2F6B4F] text-white text-xs font-semibold"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setEditingQuestionId(null)}
                                className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 text-xs font-semibold"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <h4 className="text-sm sm:text-base font-bold text-[#17221B] dark:text-[#F5F3F0] leading-snug break-words">
                            {question.question}
                          </h4>
                        )}
                      </div>

                      {/* Card Controls */}
                      <div className="flex items-center space-x-1 flex-shrink-0">
                        <button
                          onClick={() => toggleCollapseCard(question.id)}
                          className="p-1.5 rounded-lg text-[#667168] hover:text-[#17221B] dark:hover:text-white hover:bg-white dark:hover:bg-white/10 transition-colors text-xs font-mono"
                          title={isCardCollapsed ? 'Expand question' : 'Collapse question'}
                        >
                          {isCardCollapsed ? '+' : '−'}
                        </button>
                        <button
                          onClick={() => handleCopySingleQuestion(question, index)}
                          className="p-1.5 rounded-lg text-[#667168] hover:text-[#17221B] dark:hover:text-white hover:bg-white dark:hover:bg-white/10 transition-colors"
                          title="Copy question"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => setConfirmDeleteQuestionId(question.id)}
                          className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-white dark:hover:bg-white/10 transition-colors"
                          title="Delete question"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>

                    {/* Delete Question Confirmation */}
                    {confirmDeleteQuestionId === question.id && (
                      <div className="mt-3 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 flex items-center justify-between gap-2 text-xs">
                        <span className="text-rose-800 dark:text-rose-200 font-medium">
                          Remove this question from the bank?
                        </span>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleDeleteQuestion(question.id)}
                            className="px-3 py-1 rounded-lg bg-rose-600 text-white font-semibold"
                          >
                            Delete
                          </button>
                          <button
                            onClick={() => setConfirmDeleteQuestionId(null)}
                            className="px-3 py-1 rounded-lg bg-white dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 font-semibold"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}

                    {!isCardCollapsed && (
                      <>
                        {/* Scenario / Coding Examples & Constraints */}
                        {question.scenario && (
                          <div className="mt-3 p-3 rounded-xl bg-white dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 text-xs">
                            <span className="font-mono text-[10px] uppercase font-bold text-[#2F6B4F] dark:text-[#FF7028] block mb-1">
                              Scenario
                            </span>
                            <p className="text-[#17221B] dark:text-[#F5F3F0] leading-relaxed">
                              {question.scenario}
                            </p>
                          </div>
                        )}

                        {(question.examples || question.constraints) && (
                          <div className="mt-3 p-3 rounded-xl bg-white dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 text-xs space-y-1.5 font-mono">
                            {question.examples && (
                              <p className="text-[#17221B] dark:text-[#F5F3F0] whitespace-pre-wrap">
                                <span className="font-bold text-[#2F6B4F] dark:text-[#FF7028]">Examples: </span>
                                {question.examples}
                              </p>
                            )}
                            {question.constraints && (
                              <p className="text-[#667168] dark:text-[#A39E93]">
                                <span className="font-bold">Constraints: </span>
                                {question.constraints}
                              </p>
                            )}
                          </div>
                        )}

                        {/* Interactive Answer Area (MCQs) */}
                        {isMcq && (
                          <div className="mt-4 pt-3 border-t border-[#DDE3DD] dark:border-white/10">
                            <span className="text-[10px] font-mono uppercase tracking-wider text-[#667168] dark:text-[#8E8B85] block mb-2 font-semibold">
                              SELECT YOUR ANSWER:
                            </span>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              {question.options.map((opt, oi) => {
                                const isSelected = selectedOpt === oi;
                                const isCorrectOpt = evalResult && question.correctOptionIndex === oi;
                                const isWrongSelected = evalResult && isSelected && !isCorrectOpt;

                                let optionStyle =
                                  'bg-white dark:bg-[#111111] border-[#DDE3DD] dark:border-white/10 text-[#17221B] dark:text-[#F5F3F0] hover:border-[#2F6B4F]';
                                if (isCorrectOpt) {
                                  optionStyle =
                                    'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-semibold';
                                } else if (isWrongSelected) {
                                  optionStyle =
                                    'bg-rose-50 dark:bg-rose-950/40 border-rose-500 text-rose-900 dark:text-rose-200';
                                } else if (isSelected) {
                                  optionStyle =
                                    'bg-[#D8E8DC]/60 dark:bg-[#2F6B4F]/30 border-[#2F6B4F] text-[#17221B] dark:text-[#F5F3F0] font-semibold';
                                }

                                return (
                                  <button
                                    key={oi}
                                    type="button"
                                    onClick={() => handleSelectOption(question.id, oi)}
                                    className={`p-3 rounded-xl border text-xs text-left flex items-center gap-2.5 transition-all ${optionStyle}`}
                                  >
                                    <span
                                      className={`w-6 h-6 rounded-md flex items-center justify-center font-mono font-bold text-[10px] flex-shrink-0 ${
                                        isSelected || isCorrectOpt
                                          ? 'bg-[#2F6B4F] text-white'
                                          : 'bg-[#D8E8DC] text-[#2F6B4F]'
                                      }`}
                                    >
                                      {String.fromCharCode(65 + oi)}
                                    </span>
                                    <span className="flex-1">{opt}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Per-question Evaluation Feedback */}
                        {evalResult && (
                          <div className="mt-3 p-3.5 rounded-xl bg-white dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 text-xs space-y-1.5">
                            <p className="font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                              Feedback:{' '}
                              <span className="font-normal text-[#667168] dark:text-[#A39E93]">
                                {evalResult.feedback}
                              </span>
                            </p>
                            {evalResult.strengths?.length > 0 && (
                              <p className="text-emerald-700 dark:text-emerald-300">
                                <span className="font-semibold">Strengths:</span>{' '}
                                {evalResult.strengths.join(' • ')}
                              </p>
                            )}
                            {evalResult.improvements?.length > 0 && (
                              <p className="text-amber-700 dark:text-amber-300">
                                <span className="font-semibold">To Improve:</span>{' '}
                                {evalResult.improvements.join(' • ')}
                              </p>
                            )}
                          </div>
                        )}

                        {/* Model Answer & Key Points Toggle */}
                        {(question.sampleAnswer || question.keyPoints?.length > 0 || question.followUp) && (
                          <div className="mt-3">
                            <button
                              type="button"
                              onClick={() => toggleRevealAnswer(question.id)}
                              className="text-[11px] font-semibold text-[#2F6B4F] dark:text-[#FF7028] hover:underline"
                            >
                              {isRevealed ? 'Hide Answer & Explanation ▲' : 'View Answer & Explanation ▼'}
                            </button>

                            {isRevealed && (
                              <div className="mt-2.5 p-3.5 rounded-xl bg-[#D8E8DC]/35 dark:bg-[#111111] border border-[#2F6B4F]/20 dark:border-white/10 text-xs space-y-2">
                                {isMcq && typeof question.correctOptionIndex === 'number' && question.options?.[question.correctOptionIndex] && (
                                  <p className="font-semibold text-[#2F6B4F] dark:text-[#7FD1A6]">
                                    Correct Answer: {String.fromCharCode(65 + question.correctOptionIndex)}.{' '}
                                    {question.options[question.correctOptionIndex]}
                                  </p>
                                )}
                                {question.sampleAnswer && (
                                  <div>
                                    <span className="font-mono text-[10px] uppercase font-bold text-[#2F6B4F] dark:text-[#FF7028] block mb-0.5">
                                      Explanation / Model Answer
                                    </span>
                                    <p className="text-[#17221B] dark:text-[#F5F3F0] leading-relaxed whitespace-pre-wrap">
                                      {question.sampleAnswer}
                                    </p>
                                  </div>
                                )}
                                {question.keyPoints?.length > 0 && (
                                  <div>
                                    <span className="font-mono text-[10px] uppercase font-bold text-[#667168] dark:text-[#8E8B85] block mb-0.5">
                                      Key Evaluation Points
                                    </span>
                                    <ul className="list-disc list-inside text-[#17221B] dark:text-[#A39E93] space-y-0.5">
                                      {question.keyPoints.map((kp, ki) => (
                                        <li key={ki}>{kp}</li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                                {question.followUp && (
                                  <p className="text-[#667168] dark:text-[#8E8B85] italic">
                                    <span className="font-semibold not-italic">Follow-up:</span> {question.followUp}
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Submit & Get Results Action Bar (for MCQs) */}
            {generatedQuestions.some((q) => Array.isArray(q.options) && q.options.length > 0) && (
              <div className="mt-6 pt-6 border-t border-[#DDE3DD] dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs text-[#667168] dark:text-[#8E8B85]">
                  {answeredCount === 0
                    ? 'Select your choices above, then submit to check your results.'
                    : `Ready to grade ${answeredCount} of ${generatedQuestions.length} answered question(s).`}
                </p>
                <button
                  onClick={handleEvaluateAnswers}
                  disabled={isEvaluating}
                  className={`w-full sm:w-auto px-6 py-3.5 rounded-2xl font-semibold text-xs tracking-tight transition-all flex items-center justify-center gap-2 ${
                    isEvaluating
                      ? 'bg-[#DDE3DD] text-[#8C968E] cursor-not-allowed'
                      : 'bg-[#2F6B4F] hover:bg-[#25563e] text-white shadow-sm hover:shadow-md'
                  }`}
                >
                  {isEvaluating ? (
                    <>
                      <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                      <span>Evaluating Your Answers...</span>
                    </>
                  ) : (
                    <span>{evaluationResults ? 'Re-evaluate Results →' : 'Submit & Get Results →'}</span>
                  )}
                </button>
              </div>
            )}

            {/* Off-screen Print/PDF Container (accessible to html2canvas) */}
            <div style={{ position: 'fixed', left: '-10000px', top: 0, width: '780px', pointerEvents: 'none' }} aria-hidden="true">
              <div id="generated-questions-pdf-doc" style={{ fontFamily: 'Inter, Arial, sans-serif', color: '#17221B', padding: '16px', backgroundColor: '#FFFFFF' }}>
                <div style={{ borderBottom: '2px solid #2F6B4F', paddingBottom: '12px', marginBottom: '20px' }}>
                  <h1 style={{ fontSize: '20px', fontWeight: 'bold', margin: '0 0 6px 0' }}>
                    NavAI Interview Question Bank: {activeRoleContext}
                  </h1>
                  <p style={{ fontSize: '12px', color: '#667168', margin: 0 }}>
                    Difficulty: {activeDifficultyContext} | Total Questions: {generatedQuestions.length} | Categories: {uniqueCategories.join(', ')}
                  </p>
                </div>

                {generatedQuestions.map((q, idx) => (
                  <div
                    key={q.id || idx}
                    style={{
                      marginBottom: '16px',
                      padding: '12px',
                      border: '1px solid #DDE3DD',
                      borderRadius: '8px',
                      pageBreakInside: 'avoid',
                    }}
                  >
                    <p style={{ fontSize: '11px', color: '#2F6B4F', fontWeight: 'bold', margin: '0 0 4px 0' }}>
                      Q{idx + 1} • {q.type} • {q.difficulty} {q.basedOn ? `• ${q.basedOn}` : ''}
                    </p>
                    <p style={{ fontSize: '13px', fontWeight: 'bold', margin: '0 0 8px 0', lineHeight: 1.4 }}>
                      {q.question}
                    </p>
                    {q.scenario && (
                      <p style={{ fontSize: '11px', margin: '0 0 6px 0', color: '#333' }}>
                        <strong>Scenario:</strong> {q.scenario}
                      </p>
                    )}
                    {q.examples && (
                      <p style={{ fontSize: '11px', margin: '0 0 6px 0', fontFamily: 'monospace', color: '#333' }}>
                        <strong>Examples:</strong> {q.examples}
                      </p>
                    )}
                    {q.options?.length > 0 && (
                      <ul style={{ listStyle: 'none', paddingLeft: '8px', margin: '4px 0 8px 0', fontSize: '11px' }}>
                        {q.options.map((opt, oi) => (
                          <li key={oi} style={{ marginBottom: '3px' }}>
                            <strong>{String.fromCharCode(65 + oi)}.</strong> {opt}
                          </li>
                        ))}
                      </ul>
                    )}
                    {includeAnswersInExport && (
                      <div style={{ marginTop: '8px', paddingTop: '6px', borderTop: '1px dashed #DDE3DD', fontSize: '11px', color: '#2F6B4F' }}>
                        {q.options?.length > 0 && typeof q.correctOptionIndex === 'number' && q.options[q.correctOptionIndex] && (
                          <p style={{ margin: '0 0 4px 0', fontWeight: 'bold' }}>
                            Correct Answer: {String.fromCharCode(65 + q.correctOptionIndex)}. {q.options[q.correctOptionIndex]}
                          </p>
                        )}
                        {q.sampleAnswer && (
                          <p style={{ margin: '0 0 4px 0', color: '#17221B' }}>
                            <strong>Explanation / Model Answer:</strong> {q.sampleAnswer}
                          </p>
                        )}
                        {q.keyPoints?.length > 0 && (
                          <p style={{ margin: 0, color: '#667168' }}>
                            <strong>Key Points:</strong> {q.keyPoints.join(' • ')}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* AI Ethical & Advisory Disclaimer */}
        <AIDisclaimer className="mt-8" />
      </div>
    </main>
  );
};

export default AIQuestionGeneratorMain;
