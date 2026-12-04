import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useCredits } from '../contexts/CreditContext.jsx';
import { useSidebar } from '../contexts/SidebarContext.jsx';
import { SUBSCRIPTION_PLANS, FREE_BASE_CREDITS, PAID_BASE_CREDITS } from '../config/creditConfig.js';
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
  const [currentPlan, setCurrentPlan] = useState('Free Tier');
  const [checkoutPlan, setCheckoutPlan] = useState(null); // plan object when modal is open
  const [paymentMethod, setPaymentMethod] = useState('upi'); // 'upi' | 'card' | 'netbanking'
  const [upiId, setUpiId] = useState('');

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState('');

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage('');
    }, 3500);
  };

  // FAQ Accordion State
  const [expandedFaq, setExpandedFaq] = useState(null);

  // Support & Feedback State
  const [supportTab, setSupportTab] = useState('new'); // 'new' | 'history'
  const [supportType, setSupportType] = useState('ticket'); // 'ticket' | 'feedback'
  const [supportCategory, setSupportCategory] = useState('Technical Issue');
  const [supportPriority, setSupportPriority] = useState('medium');
  const [supportSubject, setSupportSubject] = useState('');
  const [supportDescription, setSupportDescription] = useState('');
  const [supportSubmitting, setSupportSubmitting] = useState(false);
  const [supportError, setSupportError] = useState('');
  const [supportSuccess, setSupportSuccess] = useState('');
  const [userTickets, setUserTickets] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(false);

  useEffect(() => {
    if (activeSection === 'support') {
      setLoadingTickets(true);
      fetchUserSupportTickets(user)
        .then((list) => setUserTickets(list))
        .finally(() => setLoadingTickets(false));
    }
  }, [activeSection, user]);

  const handleSupportSubmit = async (e) => {
    e.preventDefault();
    setSupportError('');
    setSupportSuccess('');
    setSupportSubmitting(true);
    try {
      const created = await submitSupportTicket({
        user,
        type: supportType,
        category: supportCategory,
        subject: supportSubject,
        description: supportDescription,
        priority: supportType === 'feedback' ? 'low' : supportPriority,
      });
      setUserTickets((prev) => [created, ...prev]);
      setSupportSubject('');
      setSupportDescription('');
      setSupportSuccess(
        `${supportType === 'feedback' ? 'Feedback' : 'Ticket'} ${created.id} submitted! Our team will review it in the Support Desk.`
      );
      showToast(`✓ ${supportType === 'feedback' ? 'Feedback' : 'Support ticket'} ${created.id} submitted.`);
    } catch (err) {
      setSupportError(err.message || 'Failed to submit. Please try again.');
    } finally {
      setSupportSubmitting(false);
    }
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

  const handleConfirmPayment = async () => {
    if (!checkoutPlan) return;
    try {
      await purchase(checkoutPlan.code || checkoutPlan.id, {
        method: paymentMethod,
        upiId: paymentMethod === 'upi' ? upiId : undefined,
      });
      const planName = checkoutPlan.name;
      setCheckoutPlan(null);
      showToast(`✓ Successfully activated ${planName}! Credits set to ${PAID_BASE_CREDITS}.`);
      if (fetchLedger) fetchLedger(25);
    } catch (err) {
      alert(`Activation error: ${err.message}`);
    }
  };

  const pricingPlans = [
    {
      id: 'free',
      code: 'FREE',
      name: 'Free Tier',
      tag: '01 // FOUNDATION',
      price: '₹0',
      period: 'ongoing',
      credits: `${FREE_BASE_CREDITS} credits`,
      resetCycle: 'Restores every 7 days',
      description: 'Foundational ATS screening and initial interview diagnostic benchmarking.',
      features: [
        `${FREE_BASE_CREDITS} Credits / 7-day cycle`,
        '1 Voice AI Mock Rehearsal per cycle',
        '2 Deep Neural Resume Screenings / cycle',
        'Tailored Question Prompts',
        'Zero-retention client privacy',
        'Community Discord & docs access'
      ],
      popular: false,
      buttonText: 'Current Plan',
      isCurrent: planType === 'FREE',
    },
    {
      id: 'spirit',
      code: 'SPIRIT_100',
      name: 'Spirit Pass',
      tag: '02 // SPRINT PREP',
      badge: 'INTERVIEW SPRINT',
      price: SUBSCRIPTION_PLANS.SPIRIT.priceDisplay,
      period: 'for 12 days',
      credits: `${PAID_BASE_CREDITS} credits`,
      resetCycle: 'Restores every 24 hours',
      description: 'The high-intensity 12-day sprint pass designed for active candidate interview cycles.',
      features: [
        `${PAID_BASE_CREDITS} Credits refreshed every 24h`,
        '12-day strict sprint duration',
        'Up to 5 Voice AI sessions daily',
        '10 Deep Neural Resume Screenings daily',
        'Unlimited Question Bank Synthesis',
        'Zero auto-renew traps (fixed 12 days)',
      ],
      popular: true,
      buttonText: planType === 'SPIRIT_100' ? 'Active Pass' : 'Activate 12-Day Pass (₹100)',
      isCurrent: planType === 'SPIRIT_100',
    },
    {
      id: 'pro',
      code: 'PRO_200',
      name: 'Pro Architecture',
      tag: '03 // CONTINUOUS',
      badge: 'EXECUTIVE',
      price: '₹129',
      period: 'for 30 days',
      credits: `${PAID_BASE_CREDITS} credits`,
      resetCycle: 'Restores every 24 hours',
      description: 'Continuous autonomous career intelligence for staff, principal, and executive leaders.',
      features: [
        `${PAID_BASE_CREDITS} Credits refreshed every 24h`,
        'Full 30-day comprehensive coverage',
        'Daily Voice AI Mock Drills',
        'Executive Readiness Index scoring',
        'Seniority & niche tech stack tuning',
        'Priority queue on LLM inference',
      ],
      popular: false,
      buttonText: planType === 'PRO_200' ? 'Active Plan' : 'Subscribe to Pro (₹200/30d)',
      isCurrent: planType === 'PRO_200',
    },
    {
      id: 'premium_500',
      code: 'PREMIUM_500',
      name: 'Executive Tier',
      tag: '04 // QUARTERLY',
      badge: 'BEST VALUE',
      price: '₹299',
      period: 'for 90 days',
      credits: `${PAID_BASE_CREDITS} credits`,
      resetCycle: 'Restores every 24 hours',
      description: 'Comprehensive 3-month executive career transformation pass with extended runway.',
      features: [
        `${PAID_BASE_CREDITS} Credits refreshed every 24h`,
        'Full 90-day sovereign pass duration',
        'Unlimited Voice AI Simulator drills',
        'Unlimited Neural Document Screenings',
        'Direct priority route to next-gen agents',
        'Dedicated 1-on-1 career assistance',
      ],
      popular: false,
      buttonText: planType === 'PREMIUM_500' ? 'Active Plan' : 'Activate 90-Day Pass (₹500)',
      isCurrent: planType === 'PREMIUM_500',
    },
  ];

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
    return (
      <main className={`flex-1 min-w-0 overflow-x-hidden pt-3 md:pt-24 ml-0 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'} transition-all duration-300 ease-in-out bg-[#F7F8F3] min-h-screen text-[#17221B] font-['Inter',sans-serif] pb-24 relative`}>
        {/* Floating Toast Notification */}
        {toastMessage && (
          <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 bg-[#17221B] text-[#F7F8F3] px-5 py-3 rounded-2xl shadow-xl text-xs font-medium border border-white/10 animate-fade-in flex items-center space-x-2">
            <span>{toastMessage}</span>
          </div>
        )}
        <div className="px-4 py-3 md:p-10 max-w-6xl mx-auto space-y-6 md:space-y-10">
          
          {/* Header */}
          <div className="border-b border-[#DDE3DD] pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#17221B]">Plans & Billing</h1>
              <p className="mt-1 text-xs md:text-sm text-[#667168] leading-relaxed">
                Server-enforced credit usage and subscription entitlement management.
              </p>
            </div>
            <div className="flex items-center gap-3 py-2 px-3.5 rounded-xl bg-[#FFFFFF] border border-[#DDE3DD] self-start shadow-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2F6B4F]" />
              <div className="text-xs">
                <span className="text-[#667168] block text-[10px] font-mono uppercase">CURRENT PLAN</span>
                <strong className="text-[#17221B] font-semibold">{planDetails.name}</strong>
              </div>
            </div>
          </div>

          {/* Active Entitlement Status Banner */}
          <div className="bg-[#FFFFFF] border border-[#DDE3DD] rounded-3xl p-6 sm:p-8 shadow-[0_4px_24px_rgba(23,34,27,0.02)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="border-b sm:border-b-0 sm:border-r border-[#DDE3DD] pb-4 sm:pb-0 sm:pr-4">
              <span className="text-[11px] font-mono text-[#667168] uppercase block mb-1">AVAILABLE CREDITS</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-bold font-mono text-[#2F6B4F]">{credits}</span>
                <span className="text-xs font-mono text-[#667168]">/ {creditLimit}</span>
              </div>
              <div className="w-full bg-[#E5E9E5] h-1.5 rounded-full mt-2.5 overflow-hidden">
                <div 
                  className="bg-[#2F6B4F] h-full rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, Math.max(0, (credits / creditLimit) * 100))}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-[#667168]">
                <span>
                  {credits === creditLimit
                    ? '100% allowance intact'
                    : `${creditLimit - credits} used · ${credits} remaining`}
                </span>
                <button
                  type="button"
                  onClick={() => setIsAdminInspectorOpen(true)}
                  className="text-[#2F6B4F] hover:text-[#25563e] hover:underline font-semibold font-mono text-[10px] inline-flex items-center space-x-0.5"
                  title="View itemized credit deductions and transaction ledger"
                >
                  <span>Ledger</span>
                  <span>&rarr;</span>
                </button>
              </div>
            </div>

            <div className="border-b sm:border-b-0 lg:border-r border-[#DDE3DD] pb-4 sm:pb-0 lg:pr-4">
              <span className="text-[11px] font-mono text-[#667168] uppercase block mb-1">NEXT CREDIT RESET</span>
              <span className="text-lg font-bold font-mono text-[#17221B] block">
                {formatTimeRemaining(nextResetAt)}
              </span>
              <span className="text-[11px] text-[#667168] mt-0.5 block">
                {planType === 'FREE' ? 'Every 7 days (100 cap)' : 'Every 24 hours (500 cap)'}
              </span>
            </div>

            <div className="border-b sm:border-b-0 sm:border-r border-[#DDE3DD] pb-4 sm:pb-0 sm:pr-4">
              <span className="text-[11px] font-mono text-[#667168] uppercase block mb-1">SUBSCRIPTION EXPIRATION</span>
              <span className="text-lg font-bold font-mono text-[#17221B] block">
                {subscriptionExpiresAt ? formatTimeRemaining(subscriptionExpiresAt) : 'Ongoing (Free)'}
              </span>
              <span className="text-[11px] text-[#667168] mt-0.5 block">
                {subscriptionExpiresAt ? new Date(subscriptionExpiresAt).toLocaleDateString() : 'No expiration on Free'}
              </span>
            </div>

            <div>
              <span className="text-[11px] font-mono text-[#667168] uppercase block mb-1">CONCURRENCY & SAFETY</span>
              <div className="flex items-center gap-1.5 text-xs text-emerald-800 font-medium mt-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Row-locked PostgreSQL</span>
              </div>
              <span className="text-[10px] text-[#667168] block mt-1">
                Zero client-side credit trust
              </span>
            </div>
          </div>

          {/* Pricing Grid (4 Plans) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {pricingPlans.map((plan, idx) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className={`relative rounded-3xl p-6 flex flex-col justify-between transition-all duration-300 ${
                  plan.popular
                    ? 'bg-[#FFFFFF] border-2 border-[#2F6B4F] shadow-[0_16px_40px_rgba(47,107,79,0.08)] ring-1 ring-[#2F6B4F]/20'
                    : 'bg-[#FFFFFF] border border-[#DDE3DD] shadow-[0_4px_24px_rgba(23,34,27,0.02)]'
                }`}
              >
                {plan.badge && (
                  <div className="absolute -top-3.5 left-6">
                    <span className="text-[9px] font-mono font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-[#2F6B4F] text-white border border-[#2F6B4F]">
                      {plan.badge}
                    </span>
                  </div>
                )}

                <div>
                  <span className="text-[10px] font-mono tracking-widest text-[#667168] uppercase font-semibold block mb-1.5">
                    {plan.tag}
                  </span>
                  <h3 className="text-base md:text-xl font-bold text-[#17221B] mb-1">{plan.name}</h3>
                  <p className="text-[11px] text-[#667168] leading-relaxed mb-4 min-h-[32px]">
                    {plan.description}
                  </p>

                  <div className="flex items-baseline gap-1.5 pb-4 border-b border-[#DDE3DD] mb-4">
                    <span className="text-3xl font-bold font-mono text-[#17221B] tracking-tight">
                      {plan.price}
                    </span>
                    <span className="text-[11px] font-mono text-[#667168] font-medium">
                      / {plan.period}
                    </span>
                  </div>

                  <div className="bg-[#F7F8F3] rounded-xl p-2.5 mb-4 text-[10px] font-mono space-y-1">
                    <div className="text-[#2F6B4F] font-bold">Allowance: {plan.credits}</div>
                    <div className="text-[#667168]">{plan.resetCycle}</div>
                  </div>

                  <div className="space-y-2 mb-6">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#17221B] font-bold block mb-1">
                      INCLUDED CAPABILITIES:
                    </span>
                    {plan.features.map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-start gap-2 text-[11px] text-[#17221B]">
                        <span className="w-3.5 h-3.5 rounded-full bg-[#D8E8DC] text-[#2F6B4F] flex items-center justify-center text-[9px] font-bold mt-0.5 flex-shrink-0">
                          ✓
                        </span>
                        <span className="leading-snug text-[#4A554E]">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (plan.id === 'free') {
                      showToast('You are on the Free tier.');
                    } else {
                      setCheckoutPlan(plan);
                    }
                  }}
                  disabled={plan.isCurrent}
                  data-cursor="PAY"
                  className={`w-full py-3 px-3 rounded-2xl text-xs font-semibold tracking-tight transition-all duration-200 text-center block ${
                    plan.isCurrent
                      ? 'bg-[#D8E8DC] text-[#2F6B4F] cursor-default font-bold'
                      : plan.popular
                      ? 'bg-[#2F6B4F] hover:bg-[#25563e] text-white shadow-sm hover:shadow-md cursor-pointer'
                      : 'bg-[#17221B] hover:bg-[#2F6B4F] text-white shadow-sm cursor-pointer'
                  }`}
                >
                  {plan.buttonText}
                </button>
              </motion.div>
            ))}
          </div>

          {/* Billing & Invoice History Table (Real Ledger) */}
          <div className="bg-[#FFFFFF] rounded-2xl md:rounded-3xl p-4 sm:p-8 border border-[#DDE3DD] shadow-[0_4px_24px_rgba(23,34,27,0.02)]">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 md:pb-6 md:mb-6 border-b border-[#DDE3DD]">
              <div>
                <span className="text-[11px] md:text-xs font-mono uppercase tracking-widest text-[#2F6B4F] font-semibold block mb-1">
                  SERVER TRANSACTION LEDGER
                </span>
                <h3 className="text-base md:text-xl font-bold text-[#17221B]">Audit Trail & Usage History</h3>
              </div>
              <button
                onClick={() => fetchLedger(25)}
                className="text-xs font-mono px-3 py-1 rounded-full bg-[#D8E8DC] text-[#2F6B4F] hover:bg-[#2F6B4F] hover:text-white transition-colors"
              >
                ↻ REFRESH LEDGER
              </button>
            </div>

            <div className="overflow-x-auto -mx-2 sm:mx-0">
              <table className="w-full min-w-[520px] text-left text-xs font-mono">
                <thead>
                  <tr className="border-b border-[#DDE3DD] text-[#667168]">
                    <th className="pb-3 font-semibold">DATE (UTC)</th>
                    <th className="pb-3 font-semibold">TRANSACTION TYPE</th>
                    <th className="pb-3 font-semibold">FEATURE / SCOPE</th>
                    <th className="pb-3 font-semibold text-right">CHANGE</th>
                    <th className="pb-3 font-semibold text-right">BALANCE (BEFORE → AFTER)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDE3DD] text-[#17221B]">
                  {ledger && ledger.length > 0 ? (
                    ledger.map((entry) => (
                      <tr key={entry.id} className="hover:bg-[#F7F8F3]/60 transition-colors">
                        <td className="py-3 font-mono text-[11px] text-[#667168]">
                          {new Date(entry.created_at).toLocaleString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="py-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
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
                        <td className="py-3 font-sans font-medium">
                          {entry.feature || 'SYSTEM'}
                        </td>
                        <td className={`py-3 text-right font-bold ${
                          entry.credits < 0 ? 'text-rose-600' : 'text-emerald-600'
                        }`}>
                          {entry.credits > 0 ? `+${entry.credits}` : entry.credits}
                        </td>
                        <td className="py-3 text-right text-[#667168]">
                          {entry.balance_before} → <strong className="text-[#17221B]">{entry.balance_after}</strong>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-[#667168] italic font-sans">
                        No transactions recorded yet. Take an interview or screen a resume to generate ledger entries.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Interactive Simulated Payment Modal */}
          <AnimatePresence>
            {checkoutPlan && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#17221B]/40 backdrop-blur-sm">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-[#FFFFFF] border border-[#DDE3DD] rounded-3xl p-6 sm:p-8 max-w-md w-full max-h-[92dvh] overflow-y-auto shadow-2xl space-y-6"
                >
                  <div className="flex items-center justify-between border-b border-[#DDE3DD] pb-4">
                    <div>
                      <span className="text-xs font-mono uppercase tracking-widest text-[#2F6B4F] font-semibold block">
                        CHECKOUT DESK
                      </span>
                      <h3 className="text-xl font-bold text-[#17221B] mt-0.5">
                        {checkoutPlan.name}
                      </h3>
                    </div>
                    <div className="text-right">
                      <span className="text-2xl font-mono font-bold text-[#17221B]">
                        {checkoutPlan.price}
                      </span>
                      <span className="text-xs text-[#667168] block">/ {checkoutPlan.period}</span>
                    </div>
                  </div>

                  {/* Payment Method Selector */}
                  <div>
                    <label className="block text-xs font-mono text-[#667168] mb-2 uppercase font-semibold">
                      Select Payment Rails:
                    </label>
                    <div className="grid grid-cols-3 gap-2 mb-4">
                      {[
                        { id: 'upi', label: 'UPI / QR', icon: '⚡' },
                        { id: 'card', label: 'Cards', icon: '💳' },
                        { id: 'netbanking', label: 'NetBank', icon: '🏦' },
                      ].map((m) => (
                        <button
                          key={m.id}
                          onClick={() => setPaymentMethod(m.id)}
                          className={`p-3 rounded-2xl border text-xs font-semibold flex flex-col items-center gap-1 transition-all ${
                            paymentMethod === m.id
                              ? 'bg-[#D8E8DC] border-[#2F6B4F] text-[#2F6B4F]'
                              : 'bg-[#F7F8F3] border-[#DDE3DD] text-[#667168]'
                          }`}
                        >
                          <span className="text-base">{m.icon}</span>
                          <span>{m.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {paymentMethod === 'upi' && (
                    <div>
                      <label className="block text-xs text-[#667168] mb-1 font-mono">Enter UPI ID (GPay / PhonePe / Paytm):</label>
                      <input
                        type="text"
                        placeholder="username@okhdfcbank"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="w-full p-3 bg-[#F7F8F3] border border-[#DDE3DD] rounded-xl text-xs text-[#17221B] outline-none focus:border-[#2F6B4F]"
                      />
                    </div>
                  )}

                  {paymentMethod === 'card' && (
                    <div className="space-y-2">
                      <input
                        type="text"
                        placeholder="Card Number (4242 •••• •••• ••••)"
                        className="w-full p-3 bg-[#F7F8F3] border border-[#DDE3DD] rounded-xl text-xs text-[#17221B] outline-none focus:border-[#2F6B4F]"
                      />      className="w-full p-3 bg-[#F7F8F3] border border-[#DDE3DD] rounded-xl text-xs text-[#17221B] outline-none focus:border-[#2F6B4F]"
                      /
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="MM/YY"
                          className="p-3 bg-[#F7F8F3] border border-[#DDE3DD] rounded-xl text-xs text-[#17221B] outline-none focus:border-[#2F6B4F]"
                        />
                        <input
                          type="text"
                          placeholder="CVV"
                          className="p-3 bg-[#F7F8F3] border border-[#DDE3DD] rounded-xl text-xs text-[#17221B] outline-none focus:border-[#2F6B4F]"
                        />
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'netbanking' && (
                    <select className="w-full p-3 bg-[#F7F8F3] border border-[#DDE3DD] rounded-xl text-xs text-[#17221B] outline-none focus:border-[#2F6B4F]">
                      <option>HDFC Bank</option>
                      <option>ICICI Bank</option>
                      <option>State Bank of India</option>
                      <option>Axis Bank</option>
                    </select>
                  )}

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      onClick={() => setCheckoutPlan(null)}
                      className="flex-1 py-3 rounded-2xl bg-[#F7F8F3] text-[#667168] hover:bg-[#DDE3DD] text-xs font-semibold transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleConfirmPayment}
                      className="flex-1 py-3 rounded-2xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold transition-colors shadow-sm"
                    >
                      Pay & Activate ({checkoutPlan.price})
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>

          {/* AI Ethical & Advisory Disclaimer */}
          <AIDisclaimer className="mt-8" />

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
              <div className="w-20 h-20 bg-[#2F6B4F] rounded-3xl flex items-center justify-center text-white text-3xl font-bold shadow-sm relative">
                {user?.name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                <span className="absolute bottom-1 right-1 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-3">
                  <h3 className="text-lg font-bold text-[#17221B]">
                    {user?.name || 'User'}
                  </h3>
                  {user?.role && (
                    <span className="text-xs bg-[#F7F8F3] text-[#2F6B4F] border border-[#DDE3DD] px-2.5 py-0.5 rounded-full font-mono">
                      {user.role}
                    </span>
                  )}
                </div>
                <p className="text-sm text-[#667168] mt-0.5">{user?.email || 'No email set'}</p>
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
    const faqs = [
      {
        q: 'How does NavAI guarantee 100% ATS parseability?',
        a: 'Our Resume Studio generates single-column linear hierarchies using pure semantic text blocks without tables, columns, text boxes, or floating headers. We benchmark all exports against the actual parsing schemas of Workday, Taleo, Greenhouse, and Lever.'
      },
      {
        q: 'What is the Spirit Pass (₹100 for 12 days)?',
        a: 'The Spirit Pass is an intensive 12-day sprint pass designed for candidates with active interview loops. It gives you 500 daily credits, deep resume screenings, real-time voice simulator rehearsals, and tailored question banks with zero auto-renewal traps.'
      },
      {
        q: 'What is the Pro Architecture (₹200 for 30 days)?',
        a: 'The Pro plan offers continuous career architecture with 500 daily credits, Voice AI rehearsals, resume screenings, metric bullet enhancers, and custom seniority interview rubrics.'
      },
      {
        q: 'Is my uploaded resume and vocal audio kept private?',
        a: 'Yes. NavAI adheres strictly to ephemeral client memory boundaries. Documents and audio streams are processed in temporary memory sessions and are never sold or trained on public models.'
      },
      {
        q: 'What speech synthesis engine powers the Voice AI Simulator?',
        a: 'The Voice AI Simulator uses ultra-low latency (~140ms) full-duplex neural speech models with conversational turn-taking, enabling natural interruptions and cadence feedback.'
      }
    ];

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
              onClick={() => {
                const types = ['blob', 'ghost', 'droid', 'clover', 'star', 'cat'];
                const next = types[(types.indexOf(botType) + 1) % types.length];
                setBotType(next);
              }}
              title="Tap to switch mascot"
              className="flex-shrink-0 flex flex-col items-center justify-center p-1 rounded-2xl active:scale-95 transition-transform focus:outline-none"
            >
              <BotAvatar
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
                  onClick={() => {
                    const types = ['blob', 'ghost', 'droid', 'clover', 'star', 'cat'];
                    const next = types[(types.indexOf(botType) + 1) % types.length];
                    setBotType(next);
                  }}
                  className="px-2 py-1 rounded-lg text-[11px] font-medium text-[#2F6B4F] dark:text-[#FF9B32] hover:bg-[#D8E8DC]/50 dark:hover:bg-white/10 transition-colors flex items-center gap-1"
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
