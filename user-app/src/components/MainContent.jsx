import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useCredits } from '../contexts/CreditContext.jsx';
import { useSidebar } from '../contexts/SidebarContext.jsx';
import { CACHE_POLICIES, queryKeys } from '../lib/queryClient.js';
import { useUIStateStore } from '../stores/uiStateStore.js';
import { ORDERED_SUBSCRIPTION_PLANS, SUBSCRIPTION_PLANS, FREE_BASE_CREDITS, PAID_BASE_CREDITS } from '../config/creditConfig.js';
import { NAVAI_FAQS } from '../config/faqConfig.js';
import AIDisclaimer from './AIDisclaimer.jsx';
import { BotAvatar } from 'bot-avatars';
import {
  CAREER_STAGES,
  CAREER_GOALS,
  POPULAR_TARGET_ROLES,
  EXPERIENCE_LEVELS,
  REFERRAL_SOURCES,
} from '../services/profileService.js';
import { careerMetricsService } from '../services/careerMetricsService.js';
import { submitSupportTicket, fetchUserSupportTickets } from '../services/supportService.js';

const MainContent = ({ onNavigateToAIInterview, activeSection, onNavigateSection }) => {
  const { user, updateCareerProfile, updateProfile } = useAuth();
  const navigate = useNavigate();
  const { isCollapsed } = useSidebar();
  const {
    credits,
    creditLimit,
    planType,
    planDetails,
    nextResetAt,
    subscriptionExpiresAt,
    formatTimeRemaining,
    purchase,
    fetchLedger,
    ledger,
    setIsAdminInspectorOpen,
  } = useCredits();
  const location = useLocation();

  // Billing & Subscription state
  const currentPlan = planDetails?.name || 'Free';
  const [checkoutPlan, setCheckoutPlan] = useState(null); // plan object when modal is open
  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi' | 'card' | 'netbanking'
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');
  const [checkoutIdempotencyKey, setCheckoutIdempotencyKey] = useState('');

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage('');
    }, 3500);
  };

  // FAQ Accordion & Support/Feedback UI State (preserved across navigation via Zustand)
  const qc = useQueryClient();
  const mainContentState = useUIStateStore((s) => s.mainContent);
  const updateMainContent = useUIStateStore((s) => s.updateMainContent);

  const expandedFaq = mainContentState.expandedFaq;
  const setExpandedFaq = (val) =>
    updateMainContent({ expandedFaq: typeof val === 'function' ? val(mainContentState.expandedFaq) : val });

  const supportTab = mainContentState.supportTab;
  const setSupportTab = (val) => updateMainContent({ supportTab: val });
  const supportType = mainContentState.supportType;
  const setSupportType = (val) => updateMainContent({ supportType: val });
  const supportCategory = mainContentState.supportCategory;
  const setSupportCategory = (val) => updateMainContent({ supportCategory: val });
  const supportPriority = mainContentState.supportPriority;
  const setSupportPriority = (val) => updateMainContent({ supportPriority: val });
  const supportSubject = mainContentState.supportSubject;
  const setSupportSubject = (val) => updateMainContent({ supportSubject: val });
  const supportDescription = mainContentState.supportDescription;
  const setSupportDescription = (val) => updateMainContent({ supportDescription: val });

  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [isSavingName, setIsSavingName] = useState(false);
  const [nameEditError, setNameEditError] = useState('');

  const MAX_PROFILE_NAME_LENGTH = 40;

  const handleStartEditName = () => {
    setEditedName((user?.name || '').slice(0, MAX_PROFILE_NAME_LENGTH));
    setNameEditError('');
    setIsEditingName(true);
  };

  const handleSaveName = async (e) => {
    if (e) e.preventDefault();
    const trimmed = editedName.trim();
    if (trimmed.length < 2) {
      setNameEditError('Name must be at least 2 characters.');
      return;
    }
    if (trimmed.length > MAX_PROFILE_NAME_LENGTH) {
      setNameEditError(`Name must be ${MAX_PROFILE_NAME_LENGTH} characters or fewer.`);
      return;
    }
    if (trimmed === (user?.name || '').trim()) {
      setIsEditingName(false);
      return;
    }
    try {
      setIsSavingName(true);
      setNameEditError('');
      await updateProfile({ full_name: trimmed, name: trimmed });
      setIsEditingName(false);
      showToast('✓ Profile name updated.');
    } catch (err) {
      setNameEditError(err?.message || 'Unable to update name. Please try again.');
    } finally {
      setIsSavingName(false);
    }
  };

  const [supportError, setSupportError] = useState('');
  const [supportSuccess, setSupportSuccess] = useState('');

  const {
    data: userTickets = [],
    isLoading: loadingTickets,
  } = useQuery({
    queryKey: queryKeys.supportTickets(user?.id),
    queryFn: () => fetchUserSupportTickets(user),
    enabled: activeSection === 'support' && Boolean(user),
    staleTime: CACHE_POLICIES.STANDARD.staleTime,
    gcTime: CACHE_POLICIES.STANDARD.gcTime,
  });

  const supportMutation = useMutation({
    mutationFn: (payload) => submitSupportTicket(payload),
    onSuccess: (created) => {
      qc.setQueryData(queryKeys.supportTickets(user?.id), (prev = []) => [created, ...prev]);
      qc.invalidateQueries({ queryKey: queryKeys.supportTickets(user?.id) });
      updateMainContent({ supportSubject: '', supportDescription: '' });
      setSupportSuccess(
        `${supportType === 'feedback' ? 'Feedback' : 'Ticket'} ${created.id} submitted! Our team will review it in the Support Desk.`
      );
      showToast(`✓ ${supportType === 'feedback' ? 'Feedback' : 'Support ticket'} ${created.id} submitted.`);
    },
    onError: (err) => {
      setSupportError(err.message || 'Failed to submit. Please try again.');
    },
  });

  const supportSubmitting = supportMutation.isPending;

  const handleSupportSubmit = async (e) => {
    e.preventDefault();
    setSupportError('');
    setSupportSuccess('');
    supportMutation.mutate({
      user,
      type: supportType,
      category: supportCategory,
      subject: supportSubject,
      description: supportDescription,
      priority: supportType === 'feedback' ? 'low' : supportPriority,
    });
  };

  // Time-aware greeting calculation
  const currentHour = new Date().getHours();
  const greetingTime = currentHour < 12 ? 'Good morning' : currentHour < 17 ? 'Good afternoon' : 'Good evening';
  const displayName = user?.name ? user.name.split(' ')[0] : (user?.email ? user.email.split('@')[0] : 'there');

  // Bot Avatar State & Interactive Dialog
  const [botState, setBotState] = useState('default'); // 'default' | 'working' | 'sleeping'
  const [botType, setBotType] = useState(() => {
    try {
      return localStorage.getItem('navai_bot_type') || 'blob';
    } catch {
      return 'blob';
    }
  });
  const [botMessageIdx, setBotMessageIdx] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem('navai_bot_type', botType);
    } catch {}
  }, [botType]);

  const botMessages = [
    `Ready to accelerate your career, ${displayName}?`,
    "Click me to see me jump and turn! ✨",
    "Screen your resume to benchmark your ATS match score! 📄",
    "Practice HR, Technical, or System Design drills! 🎙️",
    "Generate tailored interview question banks! 💡"
  ];

  const BOT_TYPES = ['blob', 'ghost', 'droid', 'clover', 'star', 'cat'];

  const cycleBotType = () => {
    setBotType((prev) => {
      const idx = BOT_TYPES.indexOf(prev);
      return BOT_TYPES[(idx === -1 ? 0 : idx + 1) % BOT_TYPES.length];
    });
  };

  const handleBotPoke = () => {
    setBotMessageIdx((prev) => (prev + 1) % botMessages.length);
  };


  // Real-time Functional Career Metrics State
  const [careerMetrics, setCareerMetrics] = useState(() => careerMetricsService.getMetrics(user?.id));

  useEffect(() => {
    setCareerMetrics(careerMetricsService.getMetrics(user?.id));
    const unsubscribe = careerMetricsService.subscribe(user?.id, (updated) => {
      setCareerMetrics(updated);
    });
    return unsubscribe;
  }, [user?.id]);

  // Career Profile Edit Modal State
  const [isEditCareerModalOpen, setIsEditCareerModalOpen] = useState(false);
  const [careerStageInput, setCareerStageInput] = useState('');
  const [experienceInput, setExperienceInput] = useState('');
  const [targetRoleInput, setTargetRoleInput] = useState('');
  const [customRoleInput, setCustomRoleInput] = useState('');
  const [isCustomRoleActive, setIsCustomRoleActive] = useState(false);
  const [careerGoalsInput, setCareerGoalsInput] = useState([]);
  const [referralSourceInput, setReferralSourceInput] = useState('');
  const [isSavingCareer, setIsSavingCareer] = useState(false);
  const [careerEditError, setCareerEditError] = useState('');

  // Personal Information Edit Modal State
  const [isEditPersonalModalOpen, setIsEditPersonalModalOpen] = useState(false);
  const [personalNameInput, setPersonalNameInput] = useState('');
  const [personalLocationInput, setPersonalLocationInput] = useState('');
  const [personalLinkedinInput, setPersonalLinkedinInput] = useState('');
  const [personalGithubInput, setPersonalGithubInput] = useState('');
  const [isSavingPersonal, setIsSavingPersonal] = useState(false);
  const [personalEditError, setPersonalEditError] = useState('');

  const openCareerEditModal = () => {
    const stage = user?.career_stage || user?.careerStage || '';
    const exp = user?.experience_level || user?.experienceLevel || '';
    const role = user?.target_role || user?.targetRole || '';
    const existingGoals = Array.isArray(user?.career_goals) && user.career_goals.length > 0
      ? user.career_goals
      : (Array.isArray(user?.careerGoals) && user.careerGoals.length > 0
        ? user.careerGoals
        : (user?.primaryGoal ? [user.primaryGoal] : []));
    const ref = user?.referral_source || user?.referralSource || '';

    setCareerStageInput(stage);
    setExperienceInput(exp);
    setTargetRoleInput(role);
    setCustomRoleInput('');
    setIsCustomRoleActive(false);
    setCareerGoalsInput([...existingGoals]);
    setReferralSourceInput(ref);
    setCareerEditError('');
    setIsEditCareerModalOpen(true);
  };

  const openPersonalEditModal = () => {
    setPersonalNameInput(user?.name || '');
    setPersonalLocationInput(user?.location || '');
    setPersonalLinkedinInput(user?.linkedin || '');
    setPersonalGithubInput(user?.github || '');
    setPersonalEditError('');
    setIsEditPersonalModalOpen(true);
  };

  const handleToggleGoalInEdit = (goal) => {
    setCareerGoalsInput((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const handleSaveCareer = async (e) => {
    if (e) e.preventDefault();
    if (!careerStageInput) {
      setCareerEditError('Please select a career stage.');
      return;
    }
    if (!careerGoalsInput || careerGoalsInput.length === 0) {
      setCareerEditError('Please select at least one career goal.');
      return;
    }
    const finalRole = isCustomRoleActive ? customRoleInput.trim() : targetRoleInput.trim();
    if (!finalRole || finalRole.length < 2) {
      setCareerEditError('Please specify a target role (at least 2 characters).');
      return;
    }
    if (!experienceInput) {
      setCareerEditError('Please select an experience level.');
      return;
    }

    setIsSavingCareer(true);
    setCareerEditError('');
    try {
      if (updateCareerProfile) {
        await updateCareerProfile({
          career_stage: careerStageInput,
          experience_level: experienceInput,
          target_role: finalRole,
          career_goals: careerGoalsInput,
          referral_source: referralSourceInput || 'Other',
        });
      }
      setIsEditCareerModalOpen(false);
      showToast('✓ Career information updated successfully.');
    } catch (err) {
      setCareerEditError(err.message || 'Failed to update career information.');
    } finally {
      setIsSavingCareer(false);
    }
  };

  const handleSavePersonal = async (e) => {
    if (e) e.preventDefault();
    setIsSavingPersonal(true);
    setPersonalEditError('');
    try {
      if (updateCareerProfile) {
        await updateCareerProfile({
          name: personalNameInput.trim() || user?.name,
          location: personalLocationInput.trim(),
          linkedin: personalLinkedinInput.trim(),
          github: personalGithubInput.trim(),
        });
      }
      setIsEditPersonalModalOpen(false);
      showToast('✓ Personal details updated successfully.');
    } catch (err) {
      setPersonalEditError(err.message || 'Failed to update personal details.');
    } finally {
      setIsSavingPersonal(false);
    }
  };

  const handleAction = (sectionId) => {
    if (onNavigateSection) {
      onNavigateSection(sectionId);
    } else if (sectionId === 'ai-interview' && onNavigateToAIInterview) {
      onNavigateToAIInterview();
    }
  };

  const openCheckoutModal = (plan) => {
    if (!plan || plan.id === 'free') {
      showToast('You are currently on the Free plan.');
      return;
    }
    if (planDetails.code === plan.code && plan.id !== 'free') {
      showToast(`${plan.name} is already active on your account.`);
      return;
    }
    setCheckoutError('');
    setIsProcessingPayment(false);
    setCheckoutIdempotencyKey(`navai_${plan.code}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
    setCheckoutPlan(plan);
  };

  const handleCloseCheckout = () => {
    if (isProcessingPayment) return;
    setCheckoutPlan(null);
    setCheckoutError('');
  };

  const handleConfirmPayment = async () => {
    if (!checkoutPlan || isProcessingPayment) return;
    setCheckoutError('');

    if (paymentMethod === 'upi') {
      const trimmedUpi = upiId.trim();
      if (!trimmedUpi || !trimmedUpi.includes('@')) {
        setCheckoutError('Please enter a valid UPI ID (e.g. name@okhdfcbank).');
        return;
      }
    } else if (paymentMethod === 'card') {
      const digits = cardNumber.replace(/\s+/g, '');
      if (digits.length < 12 || !cardExpiry.trim() || cardCvv.trim().length < 3) {
        setCheckoutError('Please enter valid card details to continue.');
        return;
      }
    }

    setIsProcessingPayment(true);
    try {
      const result = await purchase(checkoutPlan.code, {
        method: paymentMethod,
        upiId: paymentMethod === 'upi' ? upiId.trim() : undefined,
        bank: paymentMethod === 'netbanking' ? selectedBank : undefined,
        idempotencyKey: checkoutIdempotencyKey,
      });

      if (!result?.success) {
        throw new Error(result?.error || 'Payment verification failed. Please try again.');
      }

      const activatedName = checkoutPlan.name;
      const activatedPrice = checkoutPlan.priceDisplay;
      const activatedValidity = checkoutPlan.durationDisplay;
      setCheckoutPlan(null);
      setUpiId('');
      setCardNumber('');
      setCardExpiry('');
      setCardCvv('');
      showToast(`✓ ${activatedName} (${activatedPrice} / ${activatedValidity}) activated! ${PAID_BASE_CREDITS} daily credits ready.`);
      if (fetchLedger) {
        await fetchLedger(25);
      }
    } catch (err) {
      setCheckoutError(err?.message || 'Unable to complete payment. Please try again.');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const pricingPlans = ORDERED_SUBSCRIPTION_PLANS.map((plan) => {
    const isCurrent = planDetails.code === plan.code;
    return {
      ...plan,
      price: plan.priceDisplay,
      period: plan.durationDisplay,
      credits: plan.creditsDisplay,
      resetCycle: plan.resetPeriodDisplay,
      isCurrent,
      buttonText: isCurrent
        ? 'Current Plan'
        : plan.id === 'free'
        ? 'Included'
        : `${plan.ctaText} · ${plan.priceDisplay}`,
    };
  });

  const primaryModules = [
    {
      id: 'resume-builder',
      title: 'Resume Builder',
      description: 'Build a clean, single-column resume formatted to pass ATS scanners. Export as PDF or DOCX.',
      actionText: 'Open builder',
      actionId: 'resume-builder',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
    },
    {
      id: 'resume-screener',
      title: 'Resume Screener',
      description: "Upload an existing resume to check how it performs against common ATS parsers. See what's missing and what to fix.",
      actionText: 'Screen a resume',
      actionId: 'resume-screener',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
      ),
    },
    {
      id: 'ai-interview',
      title: 'AI Interview',
      description: 'Practice a spoken interview with an AI interviewer. Choose HR, technical, or behavioral rounds. Get feedback on your answers.',
      actionText: 'Start practice',
      actionId: 'ai-interview',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
        </svg>
      ),
    },
    {
      id: 'generate-questions',
      title: 'Question Bank',
      description: 'Generate interview questions tailored to a specific job role or pulled directly from your resume. Save and review anytime.',
      actionText: 'Generate questions',
      actionId: 'generate-questions',
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
  ];


  // SUB-SECTION 2: Pricing & Billing
  if (activeSection === 'pricing' || activeSection === 'billing') {
    const isFreeActive = planDetails.code === 'FREE';
    return (
      <main className={`flex-1 min-w-0 overflow-x-hidden pt-3 md:pt-24 ml-0 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'} transition-all duration-300 ease-in-out bg-[#F7F8F3] min-h-screen text-[#17221B] font-['Inter',sans-serif] pb-24 relative`}>
        {/* Floating Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 bg-[#17221B] text-[#F7F8F3] px-5 py-3 rounded-2xl shadow-xl text-xs font-medium border border-white/10 animate-fade-in flex items-center space-x-2">
            <span>{toastMessage}</span>
          </div>
        )}
        <div className="px-4 py-4 sm:px-6 md:p-10 max-w-7xl mx-auto space-y-6 md:space-y-8">
          
          {/* Header */}
          <div className="border-b border-[#DDE3DD] pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#17221B]">Pricing & Billing</h1>
              <p className="mt-1 text-xs sm:text-sm text-[#667168] leading-relaxed">
                Transparent plans in Indian Rupees with server-verified credits and instant activation.
              </p>
            </div>
            <div className="flex items-center gap-3 py-2 px-3.5 rounded-xl bg-[#FFFFFF] border border-[#DDE3DD] self-start sm:self-auto shadow-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2F6B4F] flex-shrink-0" />
              <div className="text-xs">
                <span className="text-[#667168] block text-[10px] font-mono uppercase tracking-wider">Current Plan</span>
                <strong className="text-[#17221B] font-semibold">
                  {planDetails.name} · {planDetails.priceDisplay}
                </strong>
              </div>
            </div>
          </div>

          {/* Active Entitlement Status Banner */}
          <div className="bg-[#FFFFFF] border border-[#DDE3DD] rounded-2xl p-5 sm:p-6 shadow-[0_2px_12px_rgba(23,34,27,0.03)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="border-b sm:border-b-0 sm:border-r border-[#DDE3DD] pb-4 sm:pb-0 sm:pr-5">
              <span className="text-[11px] font-mono text-[#667168] uppercase tracking-wider block mb-1">Available Credits</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl sm:text-3xl font-bold font-mono text-[#2F6B4F]">{credits ?? '...'}</span>
                <span className="text-xs font-mono text-[#667168]">/ {creditLimit ?? '...'}</span>
              </div>
              <div className="w-full bg-[#E5E9E5] h-1.5 rounded-full mt-2.5 overflow-hidden">
                <div 
                  className="bg-[#2F6B4F] h-full rounded-full transition-all duration-500" 
                  style={{ width: `${credits !== null && creditLimit ? Math.min(100, Math.max(0, (credits / creditLimit) * 100)) : 0}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-[#667168]">
                <span>
                  {credits === null || creditLimit === null
                    ? 'Syncing balance...'
                    : credits === creditLimit
                    ? 'Full allowance available'
                    : `${Math.max(0, creditLimit - credits)} used · ${credits} left`}
                </span>
                <button
                  type="button"
                  onClick={() => setIsAdminInspectorOpen(true)}
                  className="text-[#2F6B4F] hover:text-[#25563e] hover:underline font-semibold font-mono text-[10px] inline-flex items-center space-x-0.5 cursor-pointer"
                  title="View itemized credit deductions and transaction ledger"
                >
                  <span>Ledger</span>
                  <span>&rarr;</span>
                </button>
              </div>
            </div>

            <div className="border-b sm:border-b-0 lg:border-r border-[#DDE3DD] pb-4 sm:pb-0 lg:pr-5">
              <span className="text-[11px] font-mono text-[#667168] uppercase tracking-wider block mb-1">Next Credit Reset</span>
              <span className="text-base sm:text-lg font-bold font-mono text-[#17221B] block">
                {formatTimeRemaining(nextResetAt)}
              </span>
              <span className="text-[11px] text-[#667168] mt-1 block">
                {isFreeActive
                  ? `Resets to ${FREE_BASE_CREDITS} credits every 7 days`
                  : `Resets to ${PAID_BASE_CREDITS} credits every 24 hours`}
              </span>
            </div>

            <div className="border-b sm:border-b-0 sm:border-r border-[#DDE3DD] pb-4 sm:pb-0 sm:pr-5">
              <span className="text-[11px] font-mono text-[#667168] uppercase tracking-wider block mb-1">Subscription Validity</span>
              <span className="text-base sm:text-lg font-bold font-mono text-[#17221B] block">
                {subscriptionExpiresAt ? formatTimeRemaining(subscriptionExpiresAt) : 'Ongoing (Free)'}
              </span>
              <span className="text-[11px] text-[#667168] mt-1 block">
                {subscriptionExpiresAt
                  ? `Expires ${new Date(subscriptionExpiresAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`
                  : 'No expiration on Free plan'}
              </span>
            </div>

            <div>
              <span className="text-[11px] font-mono text-[#667168] uppercase tracking-wider block mb-1">Billing Status</span>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#17221B] mt-1">
                <span className={`w-2 h-2 rounded-full ${isFreeActive ? 'bg-[#667168]' : 'bg-[#2F6B4F]'}`} />
                <span>{isFreeActive ? 'Free Tier Active' : `${planDetails.name} Active`}</span>
              </div>
              <span className="text-[11px] text-[#667168] block mt-1">
                {isFreeActive ? 'Upgrade anytime · No auto-renew' : `Validity: ${planDetails.durationDisplay} · No auto-renew`}
              </span>
            </div>
          </div>

          {/* Pricing Grid (4 Plans) */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch pt-2">
            {pricingPlans.map((plan) => (
              <div
                key={plan.id}
                className={`relative rounded-2xl p-6 flex flex-col justify-between transition-all duration-200 ${
                  plan.popular
                    ? 'bg-[#FFFFFF] border-2 border-[#2F6B4F] shadow-[0_12px_32px_rgba(47,107,79,0.08)]'
                    : plan.isCurrent
                    ? 'bg-[#FFFFFF] border-2 border-[#17221B]/30 shadow-[0_4px_20px_rgba(23,34,27,0.04)]'
                    : 'bg-[#FFFFFF] border border-[#DDE3DD] shadow-[0_2px_12px_rgba(23,34,27,0.02)] hover:border-[#2F6B4F]/40'
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-3 left-6">
                    <span
                      className={`text-[10px] font-semibold tracking-wide uppercase px-3 py-0.5 rounded-full border ${
                        plan.popular
                          ? 'bg-[#2F6B4F] text-white border-[#2F6B4F]'
                          : 'bg-[#D8E8DC] text-[#2F6B4F] border-[#2F6B4F]/25'
                      }`}
                    >
                      {plan.badge}
                    </span>
                  </div>
                )}

                <div>
                  {/* 1. Category & 2. Plan Name */}
                  <span className="text-[11px] font-mono tracking-wider text-[#667168] uppercase font-medium block mb-1">
                    {plan.category}
                  </span>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <h2 className="text-xl font-bold text-[#17221B] tracking-tight">{plan.name}</h2>
                    {plan.isCurrent && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#D8E8DC] text-[#2F6B4F]">
                        Active
                      </span>
                    )}
                  </div>

                  {/* 3. Description */}
                  <p className="text-xs text-[#667168] leading-relaxed mb-5 min-h-[34px]">
                    {plan.description}
                  </p>

                  {/* 4. Prominent Price & 5. Validity */}
                  <div className="flex items-baseline gap-1.5 pb-4 border-b border-[#DDE3DD] mb-4">
                    <span className="text-3xl font-bold font-mono text-[#17221B] tracking-tight">
                      {plan.price}
                    </span>
                    <span className="text-xs text-[#667168] font-medium">
                      / {plan.period}
                    </span>
                  </div>

                  {/* 6. Credit Allowance & 7. Reset / Expiry Info */}
                  <div className="bg-[#F7F8F3] border border-[#DDE3DD]/80 rounded-xl p-3 mb-5 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#667168]">Allowance</span>
                      <span className="font-mono font-semibold text-[#2F6B4F]">{plan.credits}</span>
                    </div>
                    <div className="text-[11px] text-[#667168]">
                      {plan.resetCycle}
                    </div>
                  </div>

                  {/* 8. Included Capabilities */}
                  <div className="space-y-2.5 mb-6">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#667168] font-semibold block">
                      What&apos;s included
                    </span>
                    <ul className="space-y-2">
                      {plan.features.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-2 text-xs text-[#17221B]">
                          <span className="w-4 h-4 rounded-full bg-[#D8E8DC] text-[#2F6B4F] flex items-center justify-center text-[10px] font-bold mt-0.5 flex-shrink-0">
                            ✓
                          </span>
                          <span className="leading-snug text-[#4A554E]">{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* 9. Subscription Button */}
                <button
                  type="button"
                  onClick={() => openCheckoutModal(plan)}
                  disabled={plan.isCurrent || (plan.id === 'free' && !isFreeActive)}
                  data-cursor="PAY"
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold tracking-tight transition-colors duration-200 text-center ${
                    plan.isCurrent
                      ? 'bg-[#D8E8DC] text-[#2F6B4F] cursor-default'
                      : plan.id === 'free'
                      ? 'bg-[#F7F8F3] text-[#667168] border border-[#DDE3DD] cursor-default'
                      : plan.popular
                      ? 'bg-[#2F6B4F] hover:bg-[#25563e] text-white shadow-xs cursor-pointer'
                      : 'bg-[#17221B] hover:bg-[#2F6B4F] text-white cursor-pointer'
                  }`}
                >
                  {plan.buttonText}
                </button>
              </div>
            ))}
          </div>

          {/* Billing & Invoice History Table (Real Ledger) */}
          <div className="bg-[#FFFFFF] rounded-2xl p-5 sm:p-7 border border-[#DDE3DD] shadow-[0_2px_12px_rgba(23,34,27,0.02)]">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-[#DDE3DD]">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#2F6B4F] font-semibold block mb-0.5">
                  Billing & Credit Ledger
                </span>
                <h3 className="text-lg font-bold text-[#17221B]">Billing History & Usage</h3>
              </div>
              <button
                type="button"
                onClick={() => fetchLedger(25)}
                className="text-xs font-mono px-3 py-1.5 rounded-lg bg-[#F7F8F3] border border-[#DDE3DD] text-[#2F6B4F] hover:bg-[#D8E8DC]/60 transition-colors cursor-pointer"
              >
                ↻ Refresh
              </button>
            </div>

            <div className="overflow-x-auto -mx-2 sm:mx-0">
              <table className="w-full min-w-[560px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#DDE3DD] text-[#667168] font-mono text-[11px]">
                    <th className="pb-3 font-semibold">DATE</th>
                    <th className="pb-3 font-semibold">TYPE</th>
                    <th className="pb-3 font-semibold">DETAILS</th>
                    <th className="pb-3 font-semibold text-right">CREDITS</th>
                    <th className="pb-3 font-semibold text-right">BALANCE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDE3DD] text-[#17221B]">
                  {ledger && ledger.length > 0 ? (
                    ledger.map((entry) => {
                      const purchasePrice = entry.metadata?.price_inr ?? entry.metadata?.price ?? entry.metadata?.serverPriceInr;
                      const purchasePlan = entry.metadata?.plan || entry.metadata?.purchased_plan;
                      return (
                        <tr key={entry.id} className="hover:bg-[#F7F8F3]/60 transition-colors">
                          <td className="py-3 font-mono text-[11px] text-[#667168] whitespace-nowrap">
                            {new Date(entry.created_at).toLocaleString('en-IN', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </td>
                          <td className="py-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold ${
                              entry.transaction_type === 'FEATURE_USAGE'
                                ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                : entry.transaction_type === 'PERIOD_RESET'
                                ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                : entry.transaction_type === 'PLAN_PURCHASE'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-zinc-100 text-zinc-700'
                            }`}>
                              {entry.transaction_type}
                            </span>
                          </td>
                          <td className="py-3 font-medium text-[#17221B]">
                            {entry.transaction_type === 'PLAN_PURCHASE' && purchasePlan
                              ? `${purchasePlan}${purchasePrice !== undefined ? ` (₹${purchasePrice})` : ''}`
                              : entry.feature || 'SYSTEM'}
                          </td>
                          <td className={`py-3 text-right font-mono font-bold ${
                            entry.credits < 0 ? 'text-rose-600' : 'text-emerald-600'
                          }`}>
                            {entry.credits > 0 ? `+${entry.credits}` : entry.credits}
                          </td>
                          <td className="py-3 text-right font-mono text-[#667168]">
                            {entry.balance_before} → <strong className="text-[#17221B]">{entry.balance_after}</strong>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-[#667168] italic">
                        No transactions recorded yet. Take an interview or screen a resume to generate ledger entries.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Checkout Modal */}
          <AnimatePresence>
            {checkoutPlan && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#17221B]/45 backdrop-blur-xs"
                onClick={handleCloseCheckout}
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  onClick={(e) => e.stopPropagation()}
                  className="bg-[#FFFFFF] border border-[#DDE3DD] rounded-2xl p-6 sm:p-7 max-w-md w-full max-h-[92dvh] overflow-y-auto shadow-2xl space-y-5"
                >
                  <div className="flex items-start justify-between border-b border-[#DDE3DD] pb-4">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-[#2F6B4F] font-semibold block">
                        Order Summary
                      </span>
                      <h3 className="text-xl font-bold text-[#17221B] mt-0.5">
                        {checkoutPlan.name} Plan
                      </h3>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-mono font-bold text-[#17221B]">
                        {checkoutPlan.priceDisplay}
                      </span>
                      <span className="text-xs text-[#667168] block">/ {checkoutPlan.durationDisplay}</span>
                    </div>
                  </div>

                  {/* Order Breakdown */}
                  <div className="bg-[#F7F8F3] border border-[#DDE3DD] rounded-xl p-3.5 space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#667168]">Plan Validity</span>
                      <span className="font-medium text-[#17221B]">{checkoutPlan.durationDisplay} (one-time pass)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#667168]">Daily Credit Allowance</span>
                      <span className="font-mono font-medium text-[#2F6B4F]">{checkoutPlan.credits}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-[#DDE3DD]">
                      <span className="font-semibold text-[#17221B]">Total Payable</span>
                      <span className="font-mono font-bold text-[#17221B]">{checkoutPlan.priceDisplay}</span>
                    </div>
                  </div>

                  {/* Payment Method Selector */}
                  <div>
                    <label className="block text-[11px] font-mono text-[#667168] mb-2 uppercase font-semibold">
                      Payment Method
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'upi', label: 'UPI' },
                        { id: 'card', label: 'Card' },
                        { id: 'netbanking', label: 'NetBanking' },
                      ].map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          disabled={isProcessingPayment}
                          onClick={() => {
                            setPaymentMethod(m.id);
                            setCheckoutError('');
                          }}
                          className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                            paymentMethod === m.id
                              ? 'bg-[#D8E8DC] border-[#2F6B4F] text-[#2F6B4F]'
                              : 'bg-[#F7F8F3] border-[#DDE3DD] text-[#667168] hover:text-[#17221B]'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {paymentMethod === 'upi' && (
                    <div>
                      <label className="block text-xs text-[#667168] mb-1.5 font-medium">
                        UPI ID (Google Pay / PhonePe / Paytm)
                      </label>
                      <input
                        type="text"
                        placeholder="username@okhdfcbank"
                        value={upiId}
                        disabled={isProcessingPayment}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="w-full p-2.5 bg-[#F7F8F3] border border-[#DDE3DD] rounded-xl text-xs text-[#17221B] outline-none focus:border-[#2F6B4F]"
                      />
                    </div>
                  )}

                  {paymentMethod === 'card' && (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        placeholder="Card Number (4242 •••• •••• ••••)"
                        value={cardNumber}
                        disabled={isProcessingPayment}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className="w-full p-2.5 bg-[#F7F8F3] border border-[#DDE3DD] rounded-xl text-xs text-[#17221B] outline-none focus:border-[#2F6B4F]"
                      />
                      <div className="grid grid-cols-2 gap-2.5">
                        <input
                          type="text"
                          placeholder="MM/YY"
                          value={cardExpiry}
                          disabled={isProcessingPayment}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          className="p-2.5 bg-[#F7F8F3] border border-[#DDE3DD] rounded-xl text-xs text-[#17221B] outline-none focus:border-[#2F6B4F]"
                        />
                        <input
                          type="text"
                          placeholder="CVV"
                          value={cardCvv}
                          disabled={isProcessingPayment}
                          onChange={(e) => setCardCvv(e.target.value)}
                          className="p-2.5 bg-[#F7F8F3] border border-[#DDE3DD] rounded-xl text-xs text-[#17221B] outline-none focus:border-[#2F6B4F]"
                        />
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'netbanking' && (
                    <select
                      value={selectedBank}
                      disabled={isProcessingPayment}
                      onChange={(e) => setSelectedBank(e.target.value)}
                      className="w-full p-2.5 bg-[#F7F8F3] border border-[#DDE3DD] rounded-xl text-xs text-[#17221B] outline-none focus:border-[#2F6B4F]"
                    >
                      <option>HDFC Bank</option>
                      <option>ICICI Bank</option>
                      <option>State Bank of India</option>
                      <option>Axis Bank</option>
                    </select>
                  )}

                  {checkoutError && (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                      {checkoutError}
                    </div>
                  )}

                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      disabled={isProcessingPayment}
                      onClick={handleCloseCheckout}
                      className="flex-1 py-2.5 rounded-xl bg-[#F7F8F3] border border-[#DDE3DD] text-[#667168] hover:bg-[#E5E9E5] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={isProcessingPayment}
                      onClick={handleConfirmPayment}
                      className="flex-1 py-2.5 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold transition-colors shadow-xs cursor-pointer disabled:opacity-60"
                    >
                      {isProcessingPayment ? 'Verifying...' : `Pay ${checkoutPlan.priceDisplay} & Activate`}
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* AI Ethical & Advisory Disclaimer */}
          <AIDisclaimer className="mt-6" />

        </div>
      </main>
    );
  }

  // SUB-SECTION 3: User Profile
  if (activeSection === 'profile') {
    const goalsList = Array.isArray(user?.career_goals) && user.career_goals.length > 0
      ? user.career_goals
      : (Array.isArray(user?.careerGoals) && user.careerGoals.length > 0
        ? user.careerGoals
        : (user?.primaryGoal ? [user.primaryGoal] : []));

    const careerStageVal = user?.career_stage || user?.careerStage;
    const experienceVal = user?.experience_level || user?.experienceLevel;
    const targetRoleVal = user?.target_role || user?.targetRole;
    const hasOnboardingDone = !!(user?.onboarding_completed ?? user?.onboardingCompleted);

    return (
      <main className={`flex-1 min-w-0 overflow-x-hidden pt-3 md:pt-24 ml-0 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'} transition-all duration-300 ease-in-out bg-[#F7F8F3] min-h-screen text-[#17221B] font-['Inter',sans-serif] pb-24 relative`}>
        {/* Floating Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 bg-[#17221B] text-[#F7F8F3] px-5 py-3 rounded-2xl shadow-xl text-xs font-medium border border-white/10 animate-fade-in flex items-center space-x-2">
            <span>{toastMessage}</span>
          </div>
        )}

        <div className="px-4 py-3 md:p-10 max-w-5xl mx-auto space-y-5 md:space-y-8">
          
          {/* Incomplete Onboarding Banner for Existing/Skipped Users */}
          {!hasOnboardingDone && (
            <div className="bg-[#D8E8DC]/60 dark:bg-[#171514] border border-[#2F6B4F]/30 dark:border-[#FF7028]/30 rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
              <div>
                <h4 className="text-sm font-bold text-[#17221B] dark:text-[#F5F3F0]">
                  Complete your NavAI Career Setup
                </h4>
                <p className="text-xs text-[#667168] dark:text-[#9A958E] mt-0.5 max-w-xl">
                  Configure your career stage, target role, and goals so NavAI can personalize your AI interviews, resume benchmarks, and question banks.
                </p>
              </div>
              <div className="flex items-center space-x-2.5 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => navigate('/onboarding')}
                  className="px-4 py-2 rounded-xl bg-[#2F6B4F] text-white text-xs font-semibold hover:bg-[#25563e] shadow-sm transition-all"
                >
                  Start Onboarding &rarr;
                </button>
                <button
                  type="button"
                  onClick={openCareerEditModal}
                  className="px-3.5 py-2 rounded-xl border border-[#2F6B4F]/30 bg-white hover:bg-[#F7F8F3] text-xs font-semibold text-[#17221B] transition-all"
                >
                  Quick Setup
                </button>
              </div>
            </div>
          )}

          {/* Main Profile Card (Personal Information + Career Metrics) */}
          <div className="bg-[#FFFFFF] rounded-2xl md:rounded-3xl shadow-[0_4px_24px_rgba(23,34,27,0.02)] border border-[#DDE3DD] p-4 sm:p-10">
            <div className="border-b border-[#DDE3DD] pb-4 mb-5 md:pb-5 md:mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg md:text-xl font-bold text-[#17221B] tracking-tight">Your Profile</h2>
                <p className="text-xs text-[#667168] mt-0.5">Account identity, credentials, and telemetry</p>
              </div>
              <span className="text-xs font-medium px-3.5 py-1 rounded-full bg-[#F7F8F3] border border-[#DDE3DD] text-[#667168] font-mono">
                {currentPlan}
              </span>
            </div>

            {/* Profile Avatar & Primary Info */}
            <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-6">
              <div className="w-20 h-20 bg-[#2F6B4F] dark:bg-[#FF7028] rounded-3xl flex items-center justify-center text-white text-3xl font-bold shadow-sm relative flex-shrink-0">
                {user?.name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || 'U'}
                <span className="absolute bottom-1 right-1 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-white" />
              </div>
              <div className="flex-1 min-w-0">
                {isEditingName ? (
                  <form onSubmit={handleSaveName} className="space-y-2 max-w-md">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={editedName}
                        onChange={(e) => {
                          setEditedName(e.target.value);
                          if (nameEditError) setNameEditError('');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') {
                            setIsEditingName(false);
                            setNameEditError('');
                          }
                        }}
                        placeholder="Enter your name"
                        maxLength={MAX_PROFILE_NAME_LENGTH}
                        autoFocus
                        disabled={isSavingName}
                        className="flex-1 min-w-[180px] px-3 py-1.5 rounded-xl bg-[#F7F8F3] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/15 focus:border-[#2F6B4F] dark:focus:border-[#FF7028] outline-none text-sm font-medium text-[#17221B] dark:text-[#F5F3F0]"
                      />
                      <button
                        type="submit"
                        disabled={isSavingName}
                        className="px-3.5 py-1.5 rounded-xl bg-[#2F6B4F] dark:bg-[#FF7028] hover:bg-[#25563e] dark:hover:opacity-90 text-white text-xs font-semibold transition-colors disabled:opacity-50"
                      >
                        {isSavingName ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsEditingName(false);
                          setNameEditError('');
                        }}
                        disabled={isSavingName}
                        className="px-3 py-1.5 rounded-xl bg-[#F7F8F3] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 text-xs font-medium text-[#667168] dark:text-[#B2ADA7] hover:text-[#17221B] dark:hover:text-[#F5F3F0] transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      {nameEditError ? (
                        <p className="text-rose-600 dark:text-rose-400">{nameEditError}</p>
                      ) : (
                        <span className="text-[#667168] dark:text-[#8E8B85]">2–{MAX_PROFILE_NAME_LENGTH} characters</span>
                      )}
                      <span className="font-mono text-[#667168] dark:text-[#8E8B85]">
                        {editedName.length}/{MAX_PROFILE_NAME_LENGTH}
                      </span>
                    </div>
                  </form>
                ) : (
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-lg font-bold text-[#17221B] dark:text-[#F5F3F0]">
                      {user?.name || 'User'}
                    </h3>
                    {user?.role && (
                      <span className="text-xs bg-[#F7F8F3] dark:bg-[#171514] text-[#2F6B4F] dark:text-[#FF9B32] border border-[#DDE3DD] dark:border-white/10 px-2.5 py-0.5 rounded-full font-mono">
                        {user.role}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={handleStartEditName}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-[#667168] dark:text-[#B2ADA7] hover:text-[#17221B] dark:hover:text-[#F5F3F0] bg-[#F7F8F3] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 hover:border-[#2F6B4F]/40 dark:hover:border-[#FF7028]/40 transition-colors cursor-pointer"
                      title="Edit profile name"
                    >
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                      <span>Edit</span>
                    </button>
                  </div>
                )}
                <p className="text-sm text-[#667168] dark:text-[#B2ADA7] mt-1">{user?.email || 'No email set'}</p>
              </div>
            </div>

            {/* Real-time Functional Career Metrics Grid */}
            <div className="mt-8 pt-6 border-t border-[#DDE3DD]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono uppercase tracking-wider text-[#667168] font-bold">
                  Telemetry & Usage Diagnostics
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                {/* 1. Generated Resumes */}
                <div
                  onClick={() => handleAction('resume-builder')}
                  className="p-4 rounded-2xl bg-[#F7F8F3] border border-[#DDE3DD] hover:border-[#2F6B4F]/50 hover:bg-white transition-all cursor-pointer group shadow-2xs"
                  title="Click to open Resume Builder"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-[#667168] block">Generated Resumes</span>
                    <span className="text-[10px] font-mono text-[#2F6B4F] opacity-0 group-hover:opacity-100 transition-opacity">Build &rarr;</span>
                  </div>
                  <span className="text-2xl font-bold text-[#17221B] font-mono mt-1 block">
                    {careerMetrics?.generatedResumes || 0}
                  </span>
                  <span className="text-[10px] text-[#667168]">
                    {(careerMetrics?.generatedResumes || 0) > 0 ? '100% ATS Compliant' : 'Ready to Generate'}
                  </span>
                </div>

                {/* 2. Voice Sessions */}
                <div
                  onClick={() => handleAction('ai-interview')}
                  className="p-4 rounded-2xl bg-[#F7F8F3] border border-[#DDE3DD] hover:border-[#2F6B4F]/50 hover:bg-white transition-all cursor-pointer group shadow-2xs"
                  title="Click to start Voice Mock Interview"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-[#667168] block">Voice Sessions</span>
                    <span className="text-[10px] font-mono text-[#2F6B4F] opacity-0 group-hover:opacity-100 transition-opacity">Rehearse &rarr;</span>
                  </div>
                  <span className="text-2xl font-bold text-[#2F6B4F] font-mono mt-1 block">
                    {careerMetrics?.voiceSessions || 0} Completed
                  </span>
                  <span className="text-[10px] text-[#667168]">
                    {careerMetrics?.vocalMinutes || 0} mins vocal drill
                  </span>
                </div>

                {/* 3. Average ATS Match */}
                <div
                  onClick={() => handleAction('resume-screener')}
                  className="p-4 rounded-2xl bg-[#F7F8F3] border border-[#DDE3DD] hover:border-[#2F6B4F]/50 hover:bg-white transition-all cursor-pointer group shadow-2xs"
                  title="Click to screen resume against ATS schemas"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-[#667168] block">Average ATS Match</span>
                    <span className="text-[10px] font-mono text-[#2F6B4F] opacity-0 group-hover:opacity-100 transition-opacity">Audit &rarr;</span>
                  </div>
                  <span className="text-2xl font-bold text-[#17221B] font-mono mt-1 block">
                    {(careerMetrics?.atsScores && careerMetrics.atsScores.length > 0)
                      ? `${careerMetrics.averageAtsScore}%`
                      : '0%'}
                  </span>
                  <span className="text-[10px] text-[#667168]">
                    {(careerMetrics?.atsScores && careerMetrics.atsScores.length > 0)
                      ? 'Workday & Greenhouse'
                      : 'Ready to Screen'}
                  </span>
                </div>

                {/* 4. Question Sets */}
                <div
                  onClick={() => handleAction('generate-questions')}
                  className="p-4 rounded-2xl bg-[#F7F8F3] border border-[#DDE3DD] hover:border-[#2F6B4F]/50 hover:bg-white transition-all cursor-pointer group shadow-2xs"
                  title="Click to generate role question banks"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-[#667168] block">Question Sets</span>
                    <span className="text-[10px] font-mono text-[#2F6B4F] opacity-0 group-hover:opacity-100 transition-opacity">Generate &rarr;</span>
                  </div>
                  <span className="text-2xl font-bold text-[#17221B] font-mono mt-1 block">
                    {careerMetrics?.questionBanks || 0} Banks
                  </span>
                  <span className="text-[10px] text-[#667168]">
                    {careerMetrics?.customPrompts || 0} Custom Prompts
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* AI Ethical & Advisory Disclaimer (Preserved) */}
          <AIDisclaimer className="mt-8" />

        </div>

        {/* ======================================================= */}
        {/* EDIT CAREER INFORMATION MODAL                           */}
        {/* ======================================================= */}
        <AnimatePresence>
          {isEditCareerModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-3xl border border-[#DDE3DD] shadow-2xl max-w-2xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto space-y-6"
              >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-[#DDE3DD] pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#17221B]">Edit Career Information</h3>
                    <p className="text-xs text-[#667168] mt-0.5">
                      Update your career stage, experience, target role, and goals
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsEditCareerModalOpen(false)}
                    className="w-8 h-8 rounded-full border border-[#DDE3DD] flex items-center justify-center text-[#667168] hover:text-[#17221B] hover:bg-[#F7F8F3]"
                  >
                    ✕
                  </button>
                </div>

                {careerEditError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
                    {careerEditError}
                  </div>
                )}

                <form onSubmit={handleSaveCareer} className="space-y-6">
                  {/* Career Stage */}
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[#17221B] font-bold mb-2">
                      Career Stage <span className="text-[#2F6B4F]">*</span>
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {CAREER_STAGES.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setCareerStageInput(s.title)}
                          className={`p-2.5 rounded-xl border text-left text-xs transition-all ${
                            careerStageInput === s.title
                              ? 'border-[#2F6B4F] bg-[#D8E8DC]/60 text-[#2F6B4F] font-bold'
                              : 'border-[#DDE3DD] bg-[#F7F8F3] text-[#17221B] hover:border-[#2F6B4F]/40'
                          }`}
                        >
                          <span className="block truncate">{s.title}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Experience Level */}
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[#17221B] font-bold mb-2">
                      Experience Level <span className="text-[#2F6B4F]">*</span>
                    </label>
                    <select
                      value={experienceInput}
                      onChange={(e) => setExperienceInput(e.target.value)}
                      className="w-full p-3 bg-[#F7F8F3] border border-[#DDE3DD] rounded-xl text-xs text-[#17221B] outline-none focus:border-[#2F6B4F]"
                    >
                      <option value="">Select experience level...</option>
                      {EXPERIENCE_LEVELS.map((lvl) => (
                        <option key={lvl.id} value={lvl.id}>
                          {lvl.label} ({lvl.desc})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Target Role */}
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[#17221B] font-bold mb-2">
                      Target Role <span className="text-[#2F6B4F]">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Backend Developer, Data Scientist, Product Manager"
                      value={isCustomRoleActive ? customRoleInput : targetRoleInput}
                      onChange={(e) => {
                        if (isCustomRoleActive) {
                          setCustomRoleInput(e.target.value);
                        } else {
                          setTargetRoleInput(e.target.value);
                        }
                      }}
                      className="w-full p-3 bg-[#F7F8F3] border border-[#DDE3DD] rounded-xl text-xs text-[#17221B] outline-none focus:border-[#2F6B4F]"
                    />

                    {/* Quick popular chips */}
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {POPULAR_TARGET_ROLES.slice(0, 8).map((role) => (
                        <button
                          key={role}
                          type="button"
                          onClick={() => {
                            setTargetRoleInput(role);
                            setIsCustomRoleActive(false);
                          }}
                          className={`text-[10px] px-2.5 py-1 rounded-lg border transition-all ${
                            !isCustomRoleActive && targetRoleInput === role
                              ? 'bg-[#2F6B4F] text-white border-[#2F6B4F]'
                              : 'bg-[#F7F8F3] border-[#DDE3DD] text-[#667168] hover:text-[#17221B]'
                          }`}
                        >
                          {role}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Career Goals */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-xs font-mono uppercase tracking-wider text-[#17221B] font-bold">
                        Career Goals <span className="text-[#2F6B4F]">*</span>
                      </label>
                      <span className="text-[10px] text-[#667168] font-mono">
                        {careerGoalsInput.length} selected
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[160px] overflow-y-auto pr-1">
                      {CAREER_GOALS.map((g) => {
                        const isSelected = careerGoalsInput.includes(g);
                        return (
                          <button
                            key={g}
                            type="button"
                            onClick={() => handleToggleGoalInEdit(g)}
                            className={`p-2.5 rounded-xl border text-left text-xs transition-all flex items-center space-x-2 ${
                              isSelected
                                ? 'border-[#2F6B4F] bg-[#D8E8DC]/60 text-[#2F6B4F] font-semibold'
                                : 'border-[#DDE3DD] bg-[#F7F8F3] text-[#17221B] hover:border-[#2F6B4F]/40'
                            }`}
                          >
                            <span className="text-[10px] font-bold">{isSelected ? '✓' : '○'}</span>
                            <span className="truncate">{g}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Referral Source (Internal / Settings section as specified in Section 9 & 10) */}
                  <div className="pt-3 border-t border-[#DDE3DD]">
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-[#667168] font-medium mb-1.5">
                      Referral Source (Acquisition Analytics)
                    </label>
                    <select
                      value={referralSourceInput}
                      onChange={(e) => setReferralSourceInput(e.target.value)}
                      className="w-full p-2.5 bg-[#F7F8F3] border border-[#DDE3DD] rounded-xl text-xs text-[#17221B] outline-none"
                    >
                      <option value="">Select source...</option>
                      {REFERRAL_SOURCES.map((src) => (
                        <option key={src} value={src}>{src}</option>
                      ))}
                    </select>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center justify-end space-x-3 pt-4 border-t border-[#DDE3DD]">
                    <button
                      type="button"
                      onClick={() => setIsEditCareerModalOpen(false)}
                      className="px-4 py-2.5 rounded-xl border border-[#DDE3DD] bg-white text-xs font-semibold text-[#17221B] hover:bg-[#F7F8F3]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSavingCareer}
                      className="px-6 py-2.5 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold shadow-sm transition-all disabled:opacity-50 flex items-center space-x-2"
                    >
                      {isSavingCareer ? (
                        <>
                          <svg className="animate-spin w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                          </svg>
                          <span>Saving...</span>
                        </>
                      ) : (
                        <span>Save Changes</span>
                      )}
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ======================================================= */}
        {/* EDIT PERSONAL INFORMATION MODAL                         */}
        {/* ======================================================= */}
        <AnimatePresence>
          {isEditPersonalModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-xs">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-3xl border border-[#DDE3DD] shadow-2xl max-w-lg w-full max-h-[92dvh] overflow-y-auto p-5 sm:p-8 space-y-6"
              >
                <div className="flex items-center justify-between border-b border-[#DDE3DD] pb-4">
                  <div>
                    <h3 className="text-lg font-bold text-[#17221B]">Edit Personal Details</h3>
                    <p className="text-xs text-[#667168] mt-0.5">Update contact, location, and social handles</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsEditPersonalModalOpen(false)}
                    className="w-8 h-8 rounded-full border border-[#DDE3DD] flex items-center justify-center text-[#667168] hover:text-[#17221B] hover:bg-[#F7F8F3]"
                  >
                    ✕
                  </button>
                </div>

                {personalEditError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
                    {personalEditError}
                  </div>
                )}

                <form onSubmit={handleSavePersonal} className="space-y-4">
                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[#17221B] font-bold mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={personalNameInput}
                      onChange={(e) => setPersonalNameInput(e.target.value)}
                      placeholder="Your full name"
                      className="w-full p-3 bg-[#F7F8F3] border border-[#DDE3DD] rounded-xl text-xs text-[#17221B] outline-none focus:border-[#2F6B4F]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[#17221B] font-bold mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      value={personalLocationInput}
                      onChange={(e) => setPersonalLocationInput(e.target.value)}
                      placeholder="e.g. San Francisco, CA or Bangalore, India"
                      className="w-full p-3 bg-[#F7F8F3] border border-[#DDE3DD] rounded-xl text-xs text-[#17221B] outline-none focus:border-[#2F6B4F]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[#17221B] font-bold mb-1">
                      LinkedIn Profile
                    </label>
                    <input
                      type="text"
                      value={personalLinkedinInput}
                      onChange={(e) => setPersonalLinkedinInput(e.target.value)}
                      placeholder="e.g. linkedin.com/in/username"
                      className="w-full p-3 bg-[#F7F8F3] border border-[#DDE3DD] rounded-xl text-xs text-[#17221B] outline-none focus:border-[#2F6B4F]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono uppercase tracking-wider text-[#17221B] font-bold mb-1">
                      GitHub Profile
                    </label>
                    <input
                      type="text"
                      value={personalGithubInput}
                      onChange={(e) => setPersonalGithubInput(e.target.value)}
                      placeholder="e.g. github.com/username"
                      className="w-full p-3 bg-[#F7F8F3] border border-[#DDE3DD] rounded-xl text-xs text-[#17221B] outline-none focus:border-[#2F6B4F]"
                    />
                  </div>

                  <div className="flex items-center justify-end space-x-3 pt-4 border-t border-[#DDE3DD]">
                    <button
                      type="button"
                      onClick={() => setIsEditPersonalModalOpen(false)}
                      className="px-4 py-2.5 rounded-xl border border-[#DDE3DD] bg-white text-xs font-semibold text-[#17221B] hover:bg-[#F7F8F3]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSavingPersonal}
                      className="px-6 py-2.5 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold shadow-sm transition-all disabled:opacity-50 flex items-center space-x-2"
                    >
                      {isSavingPersonal ? (
                        <>
                          <svg className="animate-spin w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                          </svg>
                          <span>Saving...</span>
                        </>
                      ) : (
                        <span>Save Details</span>
                      )}
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>
    );
  }


  // SUB-SECTION 6: Help & FAQ
  if (activeSection === 'help') {
    const faqs = NAVAI_FAQS;

    return (
      <main className={`flex-1 pt-3 md:pt-20 ml-0 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'} transition-all duration-300 ease-in-out bg-[#F7F8F3] min-h-screen text-[#17221B] font-['Inter',sans-serif] pb-24 md:pb-16`}>
        <div className="px-4 py-3 md:p-10 max-w-3xl mx-auto space-y-5 md:space-y-6">

          <div>
            <button
              type="button"
              onClick={() => handleAction('home')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#667168] hover:text-[#17221B] transition-colors"
            >
              <span>←</span>
              <span>Back to Home</span>
            </button>
          </div>

          <div className="border-b border-[#DDE3DD] pb-4 md:pb-5">
            <h1 className="text-2xl font-bold tracking-tight text-[#17221B]">Help & FAQ</h1>
            <p className="mt-1 text-xs md:text-sm text-[#667168] leading-relaxed">
              Common questions about resume screening, the voice interview, and plans.
            </p>
          </div>

          <div className="divide-y divide-[#DDE3DD] border border-[#DDE3DD] rounded-2xl md:rounded-xl overflow-hidden bg-[#FFFFFF]">
            {faqs.map((faq, idx) => {
              const isExpanded = expandedFaq === idx;
              return (
                <div key={idx}>
                  <button
                    onClick={() => setExpandedFaq(isExpanded ? null : idx)}
                    className="w-full flex items-center justify-between p-4 md:p-5 text-left hover:bg-[#F7F8F3] transition-colors"
                  >
                    <span className="text-xs md:text-sm font-semibold md:font-medium text-[#17221B] pr-4">{faq.q}</span>
                    <span className="w-5 h-5 rounded-full bg-[#F7F8F3] border border-[#DDE3DD] flex items-center justify-center text-xs font-semibold text-[#667168] flex-shrink-0">
                      {isExpanded ? '−' : '+'}
                    </span>
                  </button>
                  {isExpanded && (
                    <div className="px-4 pb-4 md:px-5 md:pb-5">
                      <p className="text-xs md:text-sm text-[#667168] leading-relaxed">{faq.a}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="p-4 rounded-xl bg-[#F7F8F3] border border-[#DDE3DD] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm">
            <div>
              <span className="text-[#17221B] font-medium block">Still need help or want to report a problem?</span>
              <span className="text-xs text-[#667168]">
                Email <a href="mailto:support@navai.workspace" className="text-[#2F6B4F] font-medium hover:underline">support@navai.workspace</a> or submit a ticket directly.
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleAction('support')}
              className="flex-shrink-0 px-4 py-2 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold transition-colors"
            >
              Raise a Ticket / Send Feedback →
            </button>
          </div>

          {/* AI Ethical & Advisory Disclaimer */}
          <AIDisclaimer className="mt-8" />

        </div>
      </main>
    );
  }

  // SUB-SECTION 5: Support & Feedback
  if (activeSection === 'support') {
    const categories = [
      'Technical Issue',
      'Billing & Credits',
      'AI Interview',
      'Resume Builder / Screener',
      'Feature Request',
      'General Feedback',
    ];

    const statusBadge = (status) => {
      switch ((status || 'open').toLowerCase()) {
        case 'resolved':
          return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/50';
        case 'in_progress':
          return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/50';
        case 'closed':
          return 'bg-stone-100 text-stone-600 border-stone-200 dark:bg-white/10 dark:text-stone-400 dark:border-white/10';
        default:
          return 'bg-[#D8E8DC]/60 text-[#2F6B4F] border-[#2F6B4F]/20 dark:bg-[#FF7028]/15 dark:text-[#FF9B32] dark:border-[#FF7028]/30';
      }
    };

    return (
      <main className={`flex-1 pt-3 md:pt-20 ml-0 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'} transition-all duration-300 ease-in-out bg-[#F7F8F3] dark:bg-[#050505] min-h-screen text-[#17221B] dark:text-[#F5F3F0] font-['Inter',sans-serif] pb-24 md:pb-16 relative`}>
        {toastMessage && (
          <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 bg-[#17221B] text-[#F7F8F3] px-5 py-3 rounded-2xl shadow-xl text-xs font-medium border border-white/10 animate-fade-in flex items-center space-x-2">
            <span>{toastMessage}</span>
          </div>
        )}

        <div className="px-4 py-3 md:p-10 max-w-3xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => handleAction('help')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 text-xs font-medium text-[#667168] dark:text-[#A39E93] hover:text-[#17221B] dark:hover:text-[#F5F3F0] transition-colors"
            >
              <span>←</span>
              <span>Back to Help / FAQ</span>
            </button>
            <button
              type="button"
              onClick={() => handleAction('home')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 text-xs font-medium text-[#667168] dark:text-[#A39E93] hover:text-[#17221B] dark:hover:text-[#F5F3F0] transition-colors"
            >
              <span>←</span>
              <span>Back to Home</span>
            </button>
          </div>

          <div className="border-b border-[#DDE3DD] dark:border-white/10 pb-4 md:pb-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#17221B] dark:text-[#F5F3F0]">
                Support & Feedback
              </h1>
              <p className="mt-1 text-xs md:text-sm text-[#667168] dark:text-[#A39E93] leading-relaxed">
                Share product feedback, report bugs, or raise a support ticket for our team.
              </p>
            </div>

            <div className="inline-flex p-1 rounded-xl bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 self-start">
              <button
                type="button"
                onClick={() => setSupportTab('new')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  supportTab === 'new'
                    ? 'bg-[#2F6B4F] dark:bg-[#FF7028] text-white'
                    : 'text-[#667168] dark:text-[#8E8B85] hover:text-[#17221B] dark:hover:text-[#F5F3F0]'
                }`}
              >
                New Request
              </button>
              <button
                type="button"
                onClick={() => setSupportTab('history')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  supportTab === 'history'
                    ? 'bg-[#2F6B4F] dark:bg-[#FF7028] text-white'
                    : 'text-[#667168] dark:text-[#8E8B85] hover:text-[#17221B] dark:hover:text-[#F5F3F0]'
                }`}
              >
                <span>My Tickets</span>
                {userTickets.length > 0 && (
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                    supportTab === 'history' ? 'bg-white/20 text-white' : 'bg-[#D8E8DC] text-[#2F6B4F]'
                  }`}>
                    {userTickets.length}
                  </span>
                )}
              </button>
            </div>
          </div>

          {supportTab === 'new' ? (
            <form
              onSubmit={handleSupportSubmit}
              className="bg-[#FFFFFF] dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 rounded-2xl p-5 sm:p-7 space-y-5 shadow-[0_4px_24px_rgba(23,34,27,0.02)]"
            >
              {supportError && (
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/50 text-rose-700 dark:text-rose-300 text-xs">
                  {supportError}
                </div>
              )}

              {supportSuccess && (
                <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 text-emerald-800 dark:text-emerald-300 text-xs flex items-center justify-between gap-3">
                  <span>{supportSuccess}</span>
                  <button
                    type="button"
                    onClick={() => setSupportTab('history')}
                    className="underline font-semibold flex-shrink-0"
                  >
                    View Tickets →
                  </button>
                </div>
              )}

              {/* Type Selector */}
              <div>
                <label className="text-[11px] font-mono uppercase tracking-wider text-[#667168] dark:text-[#8E8B85] font-semibold block mb-2">
                  Request Type
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setSupportType('ticket')}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      supportType === 'ticket'
                        ? 'border-[#2F6B4F] dark:border-[#FF7028] bg-[#D8E8DC]/40 dark:bg-[#FF7028]/10 ring-1 ring-[#2F6B4F] dark:ring-[#FF7028]'
                        : 'border-[#DDE3DD] dark:border-white/10 bg-[#F7F8F3] dark:bg-[#141414]'
                    }`}
                  >
                    <span className="text-xs font-bold block text-[#17221B] dark:text-[#F5F3F0]">
                      Raise a Support Ticket
                    </span>
                    <span className="text-[11px] text-[#667168] dark:text-[#8E8B85]">
                      Report a bug, account, or billing problem
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSupportType('feedback')}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      supportType === 'feedback'
                        ? 'border-[#2F6B4F] dark:border-[#FF7028] bg-[#D8E8DC]/40 dark:bg-[#FF7028]/10 ring-1 ring-[#2F6B4F] dark:ring-[#FF7028]'
                        : 'border-[#DDE3DD] dark:border-white/10 bg-[#F7F8F3] dark:bg-[#141414]'
                    }`}
                  >
                    <span className="text-xs font-bold block text-[#17221B] dark:text-[#F5F3F0]">
                      Send Feedback
                    </span>
                    <span className="text-[11px] text-[#667168] dark:text-[#8E8B85]">
                      Suggest features or share your experience
                    </span>
                  </button>
                </div>
              </div>

              {/* Category & Priority */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-[11px] font-mono uppercase tracking-wider text-[#667168] dark:text-[#8E8B85] font-semibold block mb-1.5">
                    Category
                  </label>
                  <select
                    value={supportCategory}
                    onChange={(e) => setSupportCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8F3] dark:bg-[#141414] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#17221B] dark:text-[#F5F3F0] focus:outline-none focus:border-[#2F6B4F]"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {supportType === 'ticket' && (
                  <div>
                    <label className="text-[11px] font-mono uppercase tracking-wider text-[#667168] dark:text-[#8E8B85] font-semibold block mb-1.5">
                      Priority
                    </label>
                    <select
                      value={supportPriority}
                      onChange={(e) => setSupportPriority(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8F3] dark:bg-[#141414] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#17221B] dark:text-[#F5F3F0] focus:outline-none focus:border-[#2F6B4F]"
                    >
                      <option value="low">Low — Minor question or UI glitch</option>
                      <option value="medium">Medium — Feature partially impacted</option>
                      <option value="high">High — Blocking issue or billing error</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Subject */}
              <div>
                <label className="text-[11px] font-mono uppercase tracking-wider text-[#667168] dark:text-[#8E8B85] font-semibold block mb-1.5">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  value={supportSubject}
                  onChange={(e) => setSupportSubject(e.target.value)}
                  placeholder={
                    supportType === 'feedback'
                      ? 'e.g. Suggestion for AI Interview feedback summary'
                      : 'e.g. Resume PDF export formatting issue'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8F3] dark:bg-[#141414] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#17221B] dark:text-[#F5F3F0] placeholder-[#8C968E] focus:outline-none focus:border-[#2F6B4F]"
                />
              </div>

              {/* Description */}
              <div>
                <label className="text-[11px] font-mono uppercase tracking-wider text-[#667168] dark:text-[#8E8B85] font-semibold block mb-1.5">
                  {supportType === 'feedback' ? 'Your Feedback' : 'Describe Your Problem'}
                </label>
                <textarea
                  rows={5}
                  required
                  value={supportDescription}
                  onChange={(e) => setSupportDescription(e.target.value)}
                  placeholder={
                    supportType === 'feedback'
                      ? 'Tell us what you liked or what we can improve...'
                      : 'Please include steps to reproduce the issue, what you expected, and what happened...'
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F8F3] dark:bg-[#141414] border border-[#DDE3DD] dark:border-white/10 text-xs text-[#17221B] dark:text-[#F5F3F0] placeholder-[#8C968E] focus:outline-none focus:border-[#2F6B4F] resize-y"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => handleAction('help')}
                  className="px-4 py-2.5 rounded-xl border border-[#DDE3DD] dark:border-white/10 bg-[#FFFFFF] dark:bg-[#141414] hover:bg-[#F7F8F3] dark:hover:bg-white/5 text-xs font-semibold text-[#17221B] dark:text-[#F5F3F0] transition-colors"
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  disabled={supportSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-[#2F6B4F] dark:bg-[#FF7028] hover:bg-[#25563e] text-white text-xs font-semibold shadow-sm transition-all disabled:opacity-50"
                >
                  {supportSubmitting
                    ? 'Submitting...'
                    : supportType === 'feedback'
                    ? 'Submit Feedback →'
                    : 'Raise Support Ticket →'}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3">
              {loadingTickets ? (
                <div className="p-8 rounded-2xl bg-[#FFFFFF] dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 text-center text-xs text-[#667168]">
                  Loading your tickets...
                </div>
              ) : userTickets.length === 0 ? (
                <div className="p-8 rounded-2xl bg-[#FFFFFF] dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 text-center space-y-3">
                  <p className="text-sm font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                    No tickets or feedback submitted yet
                  </p>
                  <p className="text-xs text-[#667168] dark:text-[#8E8B85]">
                    Have a question, bug report, or suggestion? Submit a request and track its status here.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSupportTab('new')}
                    className="px-4 py-2 rounded-xl bg-[#2F6B4F] text-white text-xs font-semibold"
                  >
                    Create First Request
                  </button>
                </div>
              ) : (
                userTickets.map((t) => (
                  <div
                    key={t.id}
                    className="p-5 rounded-2xl bg-[#FFFFFF] dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-[#2F6B4F] dark:text-[#FF9B32]">
                          {t.id}
                        </span>
                        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-[#F7F8F3] dark:bg-white/5 border border-[#DDE3DD] dark:border-white/10 text-[#667168]">
                          {t.type === 'feedback' ? 'Feedback' : 'Ticket'} &bull; {t.category}
                        </span>
                      </div>
                      <span className={`text-[10px] font-mono uppercase font-semibold px-2.5 py-0.5 rounded-full border ${statusBadge(t.status)}`}>
                        {(t.status || 'open').replace('_', ' ')}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-[#17221B] dark:text-[#F5F3F0]">
                      {t.subject}
                    </h3>
                    <p className="text-xs text-[#667168] dark:text-[#A39E93] leading-relaxed whitespace-pre-wrap">
                      {t.description}
                    </p>
                    {t.admin_notes && (
                      <div className="mt-2 p-3 rounded-xl bg-[#D8E8DC]/30 dark:bg-[#171514] border border-[#2F6B4F]/20 dark:border-[#FF7028]/30 text-xs">
                        <span className="font-mono text-[10px] uppercase font-bold text-[#2F6B4F] dark:text-[#FF9B32] block mb-0.5">
                          Support Team Response
                        </span>
                        <p className="text-[#17221B] dark:text-[#F5F3F0]">{t.admin_notes}</p>
                      </div>
                    )}
                    <div className="text-[10px] font-mono text-[#8C968E] pt-1">
                      Submitted {new Date(t.created_at).toLocaleString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </main>
    );
  }

  // DEFAULT VIEW: Clean dashboard home
  return (
    <main className={`flex-1 pt-3 md:pt-20 ml-0 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'} transition-all duration-300 ease-in-out bg-[#F7F8F3] dark:bg-[#050505] min-h-screen text-[#17221B] dark:text-[#F5F3F0] font-['Inter',sans-serif] pb-24 md:pb-16 relative`}>
      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 bg-[#17221B] text-[#F7F8F3] px-5 py-3 rounded-2xl shadow-xl text-xs font-medium border border-white/10 animate-fade-in flex items-center space-x-2">
          <span>{toastMessage}</span>
        </div>
      )}

      <div className="px-4 py-3 md:p-10 max-w-5xl mx-auto space-y-8">

        {/* MOBILE HOME UI (< md) — Clean, editorial workspace layout */}
        <div className="md:hidden space-y-5">
          {/* Top Greeting Header with Compact Interactive Blob Mascot */}
          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#667168] dark:text-[#8E8B85] truncate">
                  {user?.target_role || user?.targetRole || 'Career Workspace'}
                </p>
                <button
                  type="button"
                  onClick={() => handleAction('pricing')}
                  className="flex-shrink-0 px-2 py-0.5 rounded-md bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 text-[10px] font-medium text-[#17221B] dark:text-[#E8E6E3]"
                >
                  {currentPlan}
                </button>
              </div>
              <h1 className="text-2xl font-bold text-[#17221B] dark:text-[#F5F3F0] tracking-tight leading-tight">
                <span>{greetingTime}, </span>
                <span className="text-[#2F6B4F] dark:text-[#FF7028]">{displayName}</span>
              </h1>
              <p className="mt-1 text-xs text-[#667168] dark:text-[#A39E93] leading-relaxed">
                Manage your resume, screen job descriptions, and practice interviews.
              </p>
            </div>

            {/* Compact Interactive BotAvatar (tap to cycle mascot) */}
            <button
              type="button"
              onClick={cycleBotType}
              title="Tap to switch mascot"
              className="flex-shrink-0 flex flex-col items-center justify-center p-1 rounded-2xl active:scale-95 transition-transform focus:outline-none"
            >
              <BotAvatar
                key={botType}
                type={botType}
                size={168}
                state={botState}
                interactive={true}
                shading="plastic"
                className="drop-shadow-sm select-none"
                style={{ width: 168, height: 168, minWidth: 168, minHeight: 168, aspectRatio: '1 / 1', display: 'block' }}
              />
            </button>
          </div>

          {/* Primary Next Step Card */}
          <div className="rounded-2xl bg-[#2F6B4F] dark:bg-[#171514] border border-[#2F6B4F] dark:border-white/10 p-4 text-[#F7F8F3] flex items-center justify-between gap-3 shadow-sm">
            <div className="min-w-0">
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#D8E8DC] dark:text-[#FF9B32] block mb-0.5">
                Next Session
              </span>
              <h2 className="text-sm font-semibold tracking-tight text-[#F7F8F3]">
                Practice a mock interview
              </h2>
              <p className="text-xs text-[#F7F8F3]/80 dark:text-[#A39E93] mt-0.5 leading-snug">
                Choose technical, behavioral, or HR rounds.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleAction('ai-interview')}
              className="flex-shrink-0 px-3.5 py-2 rounded-xl bg-[#F7F8F3] hover:bg-[#EBF2ED] text-[#2F6B4F] dark:bg-[#FF7028] dark:hover:bg-[#FF8547] dark:text-[#FFFFFF] text-xs font-semibold transition-colors shadow-2xs"
            >
              Start →
            </button>
          </div>

          {/* Workspace Tools Grid (2x2) */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h2 className="text-xs font-mono uppercase tracking-wider text-[#667168] dark:text-[#8E8B85]">
                Workspace Tools
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  id: 'resume-builder',
                  title: 'Resume Builder',
                  subtitle: 'Single-column ATS PDF & DOCX',
                  icon: primaryModules[0].icon,
                },
                {
                  id: 'resume-screener',
                  title: 'Resume Screener',
                  subtitle: 'JD match & keyword gaps',
                  icon: primaryModules[1].icon,
                },
                {
                  id: 'ai-interview',
                  title: 'Mock Interview',
                  subtitle: 'Spoken rounds & scoring',
                  icon: primaryModules[2].icon,
                },
                {
                  id: 'generate-questions',
                  title: 'Question Bank',
                  subtitle: 'Role-tailored prep prompts',
                  icon: primaryModules[3].icon,
                },
              ].map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => handleAction(tool.id)}
                  className="text-left p-4 rounded-2xl bg-[#FFFFFF] dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 active:scale-[0.98] transition-all flex flex-col justify-between min-h-[112px]"
                >
                  <div className="w-8 h-8 rounded-xl bg-[#F7F8F3] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 text-[#2F6B4F] dark:text-[#FF7028] flex items-center justify-center mb-3">
                    {tool.icon}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#17221B] dark:text-[#F5F3F0] tracking-tight">
                      {tool.title}
                    </h3>
                    <p className="text-[11px] text-[#667168] dark:text-[#8E8B85] mt-0.5 leading-snug">
                      {tool.subtitle}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Account & Profile Link */}
          <button
            type="button"
            onClick={() => handleAction('profile')}
            className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-[#FFFFFF] dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 active:scale-[0.99] transition-transform"
          >
            <div className="text-left">
              <span className="text-xs font-semibold text-[#17221B] dark:text-[#F5F3F0] block">
                Career Profile & Goals
              </span>
              <span className="text-[11px] text-[#667168] dark:text-[#8E8B85]">
                Update your target role, experience, and links
              </span>
            </div>
            <span className="text-xs font-medium text-[#2F6B4F] dark:text-[#FF7028]">
              Edit →
            </span>
          </button>
        </div>

        {/* DESKTOP HOME UI (md+) — Unchanged */}
        <div className="hidden md:block space-y-8">
        {/* Page header — greeting + plan status */}
        {/* Rebuilt Greeting Box with Bot Animations */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative overflow-hidden rounded-3xl bg-white dark:bg-[#111111] bg-gradient-to-br from-white via-[#FAF9F7] to-[#F3F6F4] dark:bg-none border border-[#DDE3DD] dark:border-white/10 shadow-[0_4px_24px_rgba(23,34,27,0.03)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.8)] p-6 sm:p-8 lg:p-10"
        >
          {/* Subtle ambient backdrops */}
          <div className="absolute top-0 right-1/4 w-64 h-64 bg-[#D8E8DC]/25 dark:bg-[#FF7028]/10 rounded-full blur-3xl pointer-events-none -mt-20" />
          <div className="absolute -bottom-16 -right-16 w-72 h-72 bg-[#2F6B4F]/5 dark:bg-[#A63812]/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            {/* Left Content */}
            <div className="max-w-xl space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-medium px-3 py-1 rounded-full bg-[#FFFFFF] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 text-[#667168] dark:text-[#A39E93]">
                  {currentPlan}
                </span>
              </div>

              <div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#17221B] dark:text-[#F5F3F0] tracking-tight leading-[1.08]">
                  <span>{greetingTime}, </span>
                  <span className="text-[#2F6B4F] dark:text-[#FF7028] font-semibold">{displayName}</span>
                </h1>
                <p className="mt-2.5 text-sm sm:text-base text-[#667168] dark:text-[#A39E93] leading-relaxed">
                  Your personalized career prep copilot is ready. Practice real-time vocal interview drills, benchmark ATS resumes, or generate role-specific question banks.
                </p>
              </div>

              {/* Quick direct tool launch chips */}
              <div className="pt-1 flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleAction('resume-builder')}
                  className="px-3.5 py-1.5 rounded-xl bg-[#FFFFFF] dark:bg-[#171514] hover:bg-[#D8E8DC]/60 dark:hover:bg-white/10 text-xs font-medium text-[#17221B] dark:text-[#E8E6E3] border border-[#DDE3DD] dark:border-white/10 transition-colors shadow-2xs flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2F6B4F] dark:bg-[#FF7028]" />
                  Resume Studio
                </button>
                <button
                  onClick={() => handleAction('ai-interview')}
                  className="px-3.5 py-1.5 rounded-xl bg-[#FFFFFF] dark:bg-[#171514] hover:bg-[#D8E8DC]/60 dark:hover:bg-white/10 text-xs font-medium text-[#17221B] dark:text-[#E8E6E3] border border-[#DDE3DD] dark:border-white/10 transition-colors shadow-2xs flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2F6B4F] dark:bg-[#FF7028]" />
                  Mock Interview
                </button>
                <button
                  onClick={() => handleAction('resume-screener')}
                  className="px-3.5 py-1.5 rounded-xl bg-[#FFFFFF] dark:bg-[#171514] hover:bg-[#D8E8DC]/60 dark:hover:bg-white/10 text-xs font-medium text-[#17221B] dark:text-[#E8E6E3] border border-[#DDE3DD] dark:border-white/10 transition-colors shadow-2xs flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2F6B4F] dark:bg-[#FF7028]" />
                  ATS Screener
                </button>
              </div>
            </div>

            {/* Right Side: Interactive Bot Avatar with Speech Bubble & Controls */}
            <div className="flex flex-col items-center sm:items-end justify-center gap-3 self-center lg:self-auto">
              {/* Dynamic Speech Bubble */}
              <motion.div
                key={botMessageIdx}
                initial={{ opacity: 0, scale: 0.9, y: 4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                onClick={handleBotPoke}
                className="cursor-pointer max-w-[260px] px-3.5 py-2 rounded-2xl bg-white dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 shadow-[0_4px_16px_rgba(23,34,27,0.05)] text-xs text-[#17221B] dark:text-[#F5F3F0] font-medium leading-snug text-center relative select-none hover:border-[#2F6B4F]/40 dark:hover:border-[#FF7028]/40 transition-colors"
                title="Click for next tip"
              >
                <span>{botMessages[botMessageIdx]}</span>
                {/* Speech bubble pointer beak */}
                <div className="absolute -bottom-1.5 right-12 w-3 h-3 bg-white dark:bg-[#171514] border-r border-b border-[#DDE3DD] dark:border-white/10 rotate-45" />
              </motion.div>

              {/* Bot Avatar Canvas with Grounding Shadow */}
              <div 
                className="relative flex flex-col items-center justify-center p-1 group cursor-pointer"
                onClick={handleBotPoke}
                title="Click me to hop & spin!"
              >
                <div className="relative">
                  <BotAvatar
                    key={botType}
                    type={botType}
                    size={256}
                    state={botState}
                    interactive={true}
                    shading="plastic"
                    className="drop-shadow-md select-none transform transition-transform duration-300 group-hover:scale-105 active:scale-95"
                    style={{ width: 256, height: 256, minWidth: 256, minHeight: 256, aspectRatio: '1 / 1', display: 'block' }}
                  />
                  {/* Soft ambient ground shadow */}
                  <div className="w-28 h-3 mx-auto rounded-full bg-[#17221B]/10 dark:bg-black/40 blur-xs -mt-1 pointer-events-none" />
                </div>
              </div>

              {/* Playful Bot Controls: Moods & Avatar Shapes */}
              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 shadow-2xs">
                {/* Mood switchers */}
                <button
                  type="button"
                  onClick={() => setBotState('default')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                    botState === 'default'
                      ? 'bg-[#2F6B4F] dark:bg-[#FF7028] text-white shadow-2xs'
                      : 'text-[#667168] dark:text-[#A39E93] hover:text-[#17221B] dark:hover:text-[#F5F3F0] hover:bg-[#F7F8F3] dark:hover:bg-white/5'
                  }`}
                  title="Idle state"
                >
                  Ready
                </button>
                <button
                  type="button"
                  onClick={() => setBotState('working')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                    botState === 'working'
                      ? 'bg-[#2F6B4F] dark:bg-[#FF7028] text-white shadow-2xs'
                      : 'text-[#667168] dark:text-[#A39E93] hover:text-[#17221B] dark:hover:text-[#F5F3F0] hover:bg-[#F7F8F3] dark:hover:bg-white/5'
                  }`}
                  title="Working state"
                >
                  Focus
                </button>
                <button
                  type="button"
                  onClick={() => setBotState('sleeping')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                    botState === 'sleeping'
                      ? 'bg-[#2F6B4F] dark:bg-[#FF7028] text-white shadow-2xs'
                      : 'text-[#667168] dark:text-[#A39E93] hover:text-[#17221B] dark:hover:text-[#F5F3F0] hover:bg-[#F7F8F3] dark:hover:bg-white/5'
                  }`}
                  title="Sleeping state"
                >
                  Rest
                </button>

                <div className="w-[1px] h-3.5 bg-[#DDE3DD] dark:bg-white/15 mx-0.5" />

                {/* Avatar type switcher */}
                <button
                  type="button"
                  onClick={cycleBotType}
                  className="px-2 py-1 rounded-lg text-[11px] font-medium text-[#2F6B4F] dark:text-[#FF9B32] hover:bg-[#D8E8DC]/50 dark:hover:bg-white/10 transition-colors flex items-center gap-1 cursor-pointer"
                  title="Cycle Bot Mascot"
                >
                  <span className="capitalize">{botType}</span>
                  <span className="text-[9px]">⇄</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Tool cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {primaryModules.map((tool) => (
            <button
              key={tool.id}
              onClick={() => handleAction(tool.actionId)}
              className="group text-left p-6 rounded-2xl bg-[#FFFFFF] dark:bg-[#0E0E0E] border border-[#DDE3DD] dark:border-white/10 hover:border-[#2F6B4F]/40 dark:hover:border-[#FF7028]/40 hover:shadow-[0_4px_20px_rgba(47,107,79,0.07)] dark:hover:shadow-[0_4px_20px_rgba(255,112,40,0.15)] transition-all duration-200"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-9 h-9 rounded-xl bg-[#F7F8F3] dark:bg-[#171514] border border-[#DDE3DD] dark:border-white/10 text-[#2F6B4F] dark:text-[#FF7028] flex items-center justify-center flex-shrink-0 group-hover:bg-[#D8E8DC] dark:group-hover:bg-[#1E1B19] transition-colors">
                  {tool.icon}
                </div>
                <span className="text-xs text-[#667168] dark:text-[#A39E93] opacity-0 group-hover:opacity-100 transition-opacity font-medium mt-1">
                  Open →
                </span>
              </div>
              <h3 className="text-base font-semibold text-[#17221B] dark:text-[#F5F3F0] tracking-tight mb-1">
                {tool.title}
              </h3>
              <p className="text-sm text-[#667168] dark:text-[#A39E93] leading-relaxed">
                {tool.description}
              </p>
            </button>
          ))}
        </div>

        {/* Interview CTA — simpler version */}
        <div className="flex items-center justify-between gap-4 p-5 rounded-2xl bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#FF7028] dark:to-[#FF9B32] text-white dark:shadow-[0_4px_20px_rgba(255,112,40,0.25)]">
          <div>
            <h4 className="text-sm font-semibold">Practice a mock interview</h4>
            <p className="text-xs mt-0.5 text-white/70">
              Upload your resume and pick an interview format to get started.
            </p>
          </div>
          <button
            onClick={() => handleAction('ai-interview')}
            className="flex-shrink-0 px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors border border-white/20"
          >
            Start now →
          </button>
        </div>
        </div>

      </div>
    </main>
  );
};

export default MainContent;
