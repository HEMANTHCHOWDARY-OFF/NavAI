import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Document, Packer, Paragraph, TextRun, AlignmentType, BorderStyle, TabStopType } from 'docx';
import { saveAs } from 'file-saver';
import { pdf, PDFViewer } from '@react-pdf/renderer';
import ResumePDF from './ResumePDF';
import AIDisclaimer from './AIDisclaimer';
import ResumeDocumentPreview from './ResumeDocumentPreview';
import { uploadResume } from '../services/storage';
import {
  enhanceSummaryWithGemini,
  enhanceBulletWithGemini,
} from '../utils/geminiService';
import { useCredits } from '../contexts/CreditContext';
import { useSidebar } from '../contexts/SidebarContext';
import { careerMetricsService } from '../services/careerMetricsService';

const cleanUrl = (url) => {
  if (!url) return '';
  return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
};

const cleanSummary = (text) => {
  if (!text) return '';
  return text
    .split(/\n\s*\n/)
    .map(p => p.replace(/\r\n/g, '\n').replace(/\s*\n\s*/g, ' ').replace(/\s{2,}/g, ' ').trim())
    .filter(Boolean)
    .join('\n\n');
};

const cleanBulletText = (b) => {
  if (!b) return '';
  return b
    .replace(/\r\n/g, '\n')
    .replace(/\s*\n\s*/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
};

const hasMeaningfulData = (data) => {
  if (!data || typeof data !== 'object') return false;

  const pi = data.personalInfo || {};
  if (
    pi.name?.trim() ||
    pi.jobTitle?.trim() ||
    pi.email?.trim() ||
    pi.phone?.trim() ||
    pi.address?.trim() ||
    pi.linkedin?.trim() ||
    pi.github?.trim() ||
    pi.portfolio?.trim() ||
    pi.location?.city?.trim() ||
    pi.location?.country?.trim()
  ) {
    return true;
  }

  if (data.professionalSummary?.trim()) {
    return true;
  }

  if (data.title && data.title.trim() && data.title !== 'My Resume') {
    return true;
  }

  if (Array.isArray(data.skills) && data.skills.some(s => s.category?.trim() || s.items?.some(i => i?.trim()))) {
    return true;
  }

  if (Array.isArray(data.workExperience) && data.workExperience.some(w => w.jobTitle?.trim() || w.company?.trim() || w.duration?.trim() || w.bullets?.some(b => b?.trim()))) {
    return true;
  }

  if (Array.isArray(data.projects) && data.projects.some(p => p.title?.trim() || p.technologies?.trim() || p.duration?.trim() || p.bullets?.some(b => b?.trim()))) {
    return true;
  }

  if (Array.isArray(data.education) && data.education.some(e => e.degree?.trim() || e.institution?.trim() || e.graduationYear?.trim() || e.cgpaPercentage?.trim())) {
    return true;
  }

  if (Array.isArray(data.certifications) && data.certifications.some(c => c.name?.trim() || c.authority?.trim() || c.link?.trim() || c.url?.trim())) {
    return true;
  }

  if (Array.isArray(data.achievements) && data.achievements.some(a => a.title?.trim() || a.issuer?.trim())) {
    return true;
  }

  if (Array.isArray(data.volunteer) && data.volunteer.some(v => v.role?.trim() || v.organization?.trim() || v.contributions?.some(c => c?.trim()))) {
    return true;
  }

  if (Array.isArray(data.languages) && data.languages.some(l => l.name?.trim() || l.proficiency?.trim())) {
    return true;
  }

  if (Array.isArray(data.references) && data.references.some(r => r.name?.trim() || r.designation?.trim() || r.company?.trim() || r.email?.trim() || r.phone?.trim())) {
    return true;
  }

  return false;
};

const getStoredResumeData = (user) => {
  if (typeof window === 'undefined') return null;
  try {
    const userKey = user?.id ? `navai_resume_previous_data_${user.id}` : null;
    const globalKey = 'navai_resume_previous_data';
    const raw = (userKey && localStorage.getItem(userKey)) || localStorage.getItem(globalKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return hasMeaningfulData(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

const saveResumeDataLocally = (data, user) => {
  if (typeof window === 'undefined' || !data) return;
  try {
    const serialized = JSON.stringify(data);
    localStorage.setItem('navai_resume_previous_data', serialized);
    if (user?.id) {
      localStorage.setItem(`navai_resume_previous_data_${user.id}`, serialized);
    }
  } catch (err) {
    console.warn('Failed to save previous resume data locally:', err);
  }
};

const NavAiIcon = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 32 32" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <polygon points="16,3 28,9.5 28,22.5 16,29 4,22.5 4,9.5" fill="#FFFFFF" />
    <path d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z" stroke="#17221B" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#2F6B4F" strokeWidth="1.75" strokeLinecap="round" />
    <polygon points="16,3 28,9.5 16,16" fill="#2F6B4F" fillOpacity="0.15" />
    <polygon points="4,9.5 16,16 4,22.5" fill="#D8E8DC" fillOpacity="0.5" />
    <circle cx="16" cy="16" r="2.2" fill="#E7B65A" />
  </svg>
);

const ResumeBuilderMain = ({ formData, setFormData, saveResume, user, api }) => {
  const { isCollapsed } = useSidebar();
  const { consume } = useCredits();
  const [pdfLoading, setPdfLoading] = useState(false);
  const [isGeneratingDOCX, setIsGeneratingDOCX] = useState(false);
  const [isEnhancingSummary, setIsEnhancingSummary] = useState(false);
  const [prevSummary, setPrevSummary] = useState(null);
  const [enhanceError, setEnhanceError] = useState(null);
  const [enhanceModelUsed, setEnhanceModelUsed] = useState(null);
  const [mobileTab, setMobileTab] = useState('editor'); // 'editor' | 'preview' on small screens

  // Bullet point enhancement state
  const [enhancingBulletKey, setEnhancingBulletKey] = useState(null);

  // Local storage persistence state for previous entered data
  const [hasPreviousData, setHasPreviousData] = useState(() => !!getStoredResumeData(user));
  const [loadedSuccess, setLoadedSuccess] = useState(false);

  // Synchronize button visibility if user changes or local storage has saved data
  useEffect(() => {
    const existing = getStoredResumeData(user);
    if (existing) {
      setHasPreviousData(true);
    }
  }, [user?.id]);

  // Automatically save previously entered data locally whenever meaningful changes occur
  useEffect(() => {
    if (hasMeaningfulData(formData)) {
      saveResumeDataLocally(formData, user);
      setHasPreviousData(true);
    }
  }, [formData, user]);

  const handleLoadPreviousData = () => {
    const stored = getStoredResumeData(user);
    if (!stored) return;

    setFormData(prev => ({
      ...prev,
      ...stored,
      personalInfo: {
        ...prev.personalInfo,
        ...(stored.personalInfo || {}),
        location: {
          ...(prev.personalInfo?.location || {}),
          ...(stored.personalInfo?.location || {})
        }
      }
    }));

    setLoadedSuccess(true);
    setTimeout(() => {
      setLoadedSuccess(false);
    }, 2500);
  };


  const handleEnhanceBullet = async (section, index, subIndex) => {
    const key = `${section}-${index}-${subIndex}`;
    if (enhancingBulletKey) return;
    setEnhancingBulletKey(key);
    try {
      const deduction = await consume('RESUME_BUILDER', {
        action: 'enhance_bullet',
        section,
      });
      if (!deduction?.success) {
        setEnhancingBulletKey(null);
        return;
      }
      const entry = formData[section][index];
      const draftBullet = entry.bullets?.[subIndex] || '';
      const roleOrProject = entry.jobTitle || entry.title || '';
      const companyOrOrg = entry.company || entry.organization || '';
      const techStack = entry.technologies || '';

      const { enhancedBullet } = await enhanceBulletWithGemini({
        draftBullet,
        roleOrProject,
        companyOrOrg,
        techStack,
      });

      handleInputChange(section, index, 'bullets', enhancedBullet, subIndex);
    } catch (err) {
      console.error('Enhance bullet error:', err);
    } finally {
      setEnhancingBulletKey(null);
    }
  };


  const handleEnhanceSummary = async () => {
    if (isEnhancingSummary) return;
    setIsEnhancingSummary(true);
    setEnhanceError(null);
    setEnhanceModelUsed(null);
    try {
      const jobRole = formData.personalInfo?.jobTitle || formData.workExperience?.[0]?.jobTitle || '';
      const skills = (formData.skills || [])
        .flatMap((s) => (Array.isArray(s.items) ? s.items : []))
        .filter(Boolean);

      // Server-authoritative atomic credit deduction
      const deduction = await consume('RESUME_BUILDER', {
        action: 'enhance_summary',
        jobRole,
      });

      if (!deduction?.success) {
        setIsEnhancingSummary(false);
        return;
      }

      const { enhancedSummary, modelUsed } = await enhanceSummaryWithGemini({
        currentSummary: formData.professionalSummary,
        jobRole,
        skills,
      });
      setPrevSummary(formData.professionalSummary);
      handleInputChange('professionalSummary', null, null, enhancedSummary);
      setEnhanceModelUsed(modelUsed || 'Gemini');
    } catch (err) {
      console.error('AI Enhance failed:', err);
      setEnhanceError('Enhancement failed. Please try again.');
    } finally {
      setIsEnhancingSummary(false);
    }
  };

  const handleUndoEnhance = () => {
    if (prevSummary !== null) {
      handleInputChange('professionalSummary', null, null, prevSummary);
      setPrevSummary(null);
      setEnhanceModelUsed(null);
    }
  };

  const handleInputChange = (section, index, field, value, subIndex = null) => {
    setFormData(prev => {
      const newData = { ...prev };
      if (index === null && field === null) {
        newData[section] = value;
      } else if (Array.isArray(newData[section])) {
        newData[section] = [...(newData[section] || [])];
        if (subIndex !== null) {
          // For array fields like bullets, items
          const item = { ...(newData[section][index] || {}) };
          item[field] = [...(item[field] || [])];
          item[field][subIndex] = value;
          newData[section][index] = item;
        } else {
          // For object in array, like title, duration
          const item = { ...(newData[section][index] || {}) };
          if (field.includes('.')) {
            const [parent, child] = field.split('.');
            item[parent] = { ...(item[parent] || {}), [child]: value };
          } else {
            item[field] = value;
            if (section === 'certifications' && field === 'link') {
              item.url = value;
            } else if (section === 'certifications' && field === 'url') {
              item.link = value;
            }
          }
          newData[section][index] = item;
        }
      } else if (typeof newData[section] === 'object' && !Array.isArray(newData[section])) {
        // For object sections like personalInfo
        newData[section] = { ...newData[section] };
        if (field.includes('.')) {
          const [parent, child] = field.split('.');
          newData[section][parent] = { ...(newData[section][parent] || {}), [child]: value };
        } else {
          newData[section][field] = value;
        }
      } else {
        newData[section] = value;
      }
      return newData;
    });
  };

  const addField = (section, template = {}) => {
    setFormData(prev => ({
      ...prev,
      [section]: [...prev[section], template]
    }));
  };

  const removeField = (section, index) => {
    setFormData(prev => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index)
    }));
  };

  const addSubField = (section, index, field) => {
    setFormData(prev => {
      const newData = { ...prev };
      newData[section][index][field].push('');
      return newData;
    });
  };

  const removeSubField = (section, index, field, subIndex) => {
    setFormData(prev => {
      const newData = { ...prev };
      newData[section][index][field].splice(subIndex, 1);
      return newData;
    });
  };

  const validateForm = () => {
    const { personalInfo, professionalSummary, skills, workExperience, projects, education } = formData;
    if (!personalInfo.name || !personalInfo.email || !personalInfo.phone) {
      return false;
    }
    if (!professionalSummary) {
      return false;
    }
    if (skills.length === 0 || skills[0].category === '') {
      return false;
    }
    if (workExperience.length === 0 || workExperience[0].jobTitle === '') {
      return false;
    }
    if (projects.length === 0 || projects[0].title === '') {
      return false;
    }
    if (education.length === 0 || education[0].degree === '') {
      return false;
    }
    return true;
  };

  const isValid = useMemo(() => validateForm(), [formData.personalInfo.name, formData.personalInfo.email, formData.personalInfo.phone, formData.professionalSummary, formData.skills, formData.workExperience, formData.projects, formData.education]);

  const handlePdfDownload = async () => {
    setPdfLoading(true);
    try {
      const blob = await pdf(<ResumePDF data={formData} />).toBlob();
      const url = URL.createObjectURL(blob);
      const safeName = (formData?.personalInfo?.name || 'Resume').replace(/\s+/g, '_');
      const fileName = `${safeName}_Resume.pdf`;
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      // Persist to private Supabase Storage and enforce 2-resume retention
      if (user?.id) {
        const file = new File([blob], fileName, { type: 'application/pdf' });
        uploadResume(file).catch(err => console.warn('Supabase storage backup notice:', err));
      }

      // Record in real-time career metrics telemetry
      careerMetricsService.recordResumeGenerated(user?.id, { fileName, atsCompliant: true });
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setPdfLoading(false);
    }
  };

  const handleGenerateDOCX = async () => {
    setIsGeneratingDOCX(true);

    try {
      await generateDOCX(formData);
    } catch (error) {
      console.error('Error generating DOCX:', error);
      alert('Failed to generate DOCX. Please try again.');
    } finally {
      setIsGeneratingDOCX(false);
    }
  };

  const generateDOCX = async (data) => {
    const {
      personalInfo = {}, professionalSummary = '', skills = [], workExperience = [], projects = [],
      education = [], certifications = [], achievements = [], volunteer = [], languages = [], references = []
    } = data || {};

    // ── DOCX DESIGN CONSTANTS (EXACT ATS SPECIFICATION) ───────────────
    // docx sizes in half-points (e.g. 10pt = 20, 20pt = 40)
    const BLACK_HEX   = '111111';
    const MID_HEX     = '333333';
    const MUTED_HEX   = '555555';
    const LINK_HEX    = '0b4ea2';

    const SZ_NAME     = 44;  // 22pt Bold (Arial)
    const SZ_ROLE     = 22;  // 11pt Bold (Arial)
    const SZ_SECTION  = 25;  // 12.5pt Bold (Arial)
    const SZ_JOBTITLE = 22;  // 11pt Bold (Arial)
    const SZ_BODY     = 20;  // 10pt Regular (Arial)
    const SZ_SKILLS   = 20;  // 10pt (Arial)
    const SZ_META     = 20;  // 10pt (Arial)
    const SZ_CONTACT  = 20;  // 10pt (Arial)

    // A4 page = 11906 twips wide. Margins 0.65 in ≈ 936 twips
    const MARGIN_H    = 936;
    const MARGIN_V    = 864;  // ~0.6 in

    // Tab stop at right edge of text area: 11906 - 2*936 = 10034 twips
    const RIGHT_TAB   = 10034;

    const sp = (after, before = 0) => ({ after, before, line: 276, lineRule: 'auto' });

    // ── HELPERS ──────────────────────────────────────────────────────

    const cleanDocxUrl = (url) => (url ? url.trim().replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') : '');
    const formatCertText = (raw) => {
      if (!raw) return '';
      const trimmed = raw.trim();
      if (/^https?:\/\//i.test(trimmed) || trimmed.includes('.com') || trimmed.includes('.org') || trimmed.includes('.net') || trimmed.includes('.in') || trimmed.includes('.edu')) {
        const cleaned = cleanDocxUrl(trimmed);
        if (cleaned.length <= 32 && !cleaned.includes('certificate/') && !cleaned.includes('verify/')) {
          return cleaned;
        }
        return 'Certificate Link';
      }
      return trimmed.length > 35 ? `${trimmed.slice(0, 32)}...` : trimmed;
    };

    /** Black, uppercase section heading with thin black rule underneath, keep-with-next */
    const sectionHeading = (label) => new Paragraph({
      children: [new TextRun({ text: label.toUpperCase(), bold: true, size: SZ_SECTION, color: BLACK_HEX })],
      spacing: sp(50, 160),
      keepNext: true,
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 6, color: BLACK_HEX, space: 4 },
      },
    });

    /** Right-aligned date tab for entry header rows */
    const withDateTab = (leftRuns, dateText) => {
      const runs = [...leftRuns];
      if (dateText) {
        runs.push(
          new TextRun({ text: '\t' }),
          new TextRun({ text: dateText, size: SZ_META, color: MID_HEX }),
        );
      }
      return runs;
    };

    /** Single bullet paragraph — content verbatim */
    const bullet = (text, spacingObj = sp(30)) => new Paragraph({
      children: [new TextRun({ text: `\u2022  ${text}`, size: SZ_BODY, color: BLACK_HEX })],
      spacing: spacingObj,
      indent: { left: 240, hanging: 0 },
    });

    const bulletsList = (arr, isLastEntry = false) => {
      const valid = (arr || []).filter(b => b && typeof b === 'string' && b.trim());
      return valid.map((b, bi) => {
        const isLastBullet = bi === valid.length - 1;
        const spacingObj = isLastBullet ? sp(isLastEntry ? 100 : 60) : sp(30);
        return bullet(b, spacingObj);
      });
    };

    // ── DOCUMENT BODY ─────────────────────────────────────────────────
    const body = [];

    // ── 1. HEADER (Centered, ATS standard) ───────────────────────────
    if (personalInfo.name) {
      body.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new TextRun({ text: personalInfo.name, bold: true, size: SZ_NAME, color: BLACK_HEX })],
          spacing: sp(20, 0),
          keepNext: true,
        }),
      );
    }

    const jobTitle = personalInfo.jobTitle || workExperience?.[0]?.jobTitle || '';
    if (jobTitle) {
      body.push(new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: jobTitle, bold: true, size: SZ_ROLE, color: MID_HEX })],
        spacing: sp(30),
        keepNext: true,
      }));
    }

    const locationStr = [
      personalInfo.location?.city,
      personalInfo.location?.country,
    ].filter(Boolean).join(', ');

    const contactLine1 = [
      personalInfo.address,
      locationStr,
      personalInfo.email,
      personalInfo.phone,
    ].filter(p => p && p.trim());

    if (contactLine1.length > 0) {
      body.push(new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: contactLine1.join(' | '), size: SZ_CONTACT, color: MID_HEX })],
        spacing: sp(20),
        keepNext: true,
      }));
    }

    const contactLinks = [
      personalInfo.linkedin ? cleanUrl(personalInfo.linkedin) : null,
      personalInfo.github ? cleanUrl(personalInfo.github) : null,
      personalInfo.portfolio ? cleanUrl(personalInfo.portfolio) : null,
    ].filter(Boolean);

    if (contactLinks.length > 0) {
      body.push(new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: contactLinks.join(' | '), size: SZ_CONTACT, color: LINK_HEX })],
        spacing: sp(80),
      }));
    }

    // ── 2. PROFESSIONAL SUMMARY ──────────────────────────────────────
    if (professionalSummary && professionalSummary.trim()) {
      body.push(sectionHeading('Professional Summary'));
      cleanSummary(professionalSummary).split('\n\n').forEach((para) => {
        body.push(new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          children: [new TextRun({ text: para, size: SZ_BODY, color: BLACK_HEX })],
          spacing: sp(100),
        }));
      });
    }

    // ── 3. TECHNICAL SKILLS ──────────────────────────────────────────
    const hasSkills = skills.some(s => s.items?.some(i => i && i.trim()));
    if (hasSkills) {
      body.push(sectionHeading('Technical Skills'));
      skills.forEach((skill, idx) => {
        const valid = (skill.items || []).filter(i => i && i.trim());
        const cat = (skill.category || '').trim().replace(/:\s*$/, '');
        if (cat && valid.length > 0) {
          const isLast = idx === skills.length - 1;
          body.push(new Paragraph({
            children: [
              new TextRun({ text: `${cat}: `, bold: true, size: SZ_SKILLS, color: BLACK_HEX }),
              new TextRun({ text: valid.join(', '), size: SZ_SKILLS, color: BLACK_HEX }),
            ],
            spacing: sp(isLast ? 100 : 40),
          }));
        }
      });
    }

    // ── 4. EXPERIENCE ────────────────────────────────────────────────
    const expEntries = workExperience.filter(e => e.jobTitle || e.company);
    if (expEntries.length > 0) {
      body.push(sectionHeading('Experience'));
      expEntries.forEach((exp, idx) => {
        const isLast = idx === expEntries.length - 1;
        // Job title | Date
        body.push(new Paragraph({
          children: withDateTab(
            [new TextRun({ text: exp.jobTitle || '', bold: true, size: SZ_JOBTITLE, color: BLACK_HEX })],
            exp.duration || ''
          ),
          spacing: sp(20),
          keepNext: true,
          tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
        }));
        // Company | Location
        const locStr2 = [exp.location?.city, exp.location?.country].filter(Boolean).join(', ');
        const subParts = [exp.company, locStr2].filter(Boolean).join(', ');
        if (subParts) {
          body.push(new Paragraph({
            children: [new TextRun({ text: subParts, size: SZ_META, color: MID_HEX, italics: true })],
            spacing: sp(40),
            keepNext: true,
          }));
        }
        const bArr = bulletsList(exp.bullets, isLast);
        body.push(...bArr);
        if (bArr.length === 0) {
          body.push(new Paragraph({ children: [], spacing: sp(isLast ? 100 : 60) }));
        }
      });
    }

    // ── 5. PROJECTS ──────────────────────────────────────────────────
    const projEntries = projects.filter(p => p.title);
    if (projEntries.length > 0) {
      body.push(sectionHeading('Projects'));
      projEntries.forEach((proj, idx) => {
        const isLast = idx === projEntries.length - 1;
        body.push(new Paragraph({
          children: withDateTab(
            [new TextRun({ text: proj.title, bold: true, size: SZ_JOBTITLE, color: BLACK_HEX })],
            proj.duration || ''
          ),
          spacing: sp(20),
          keepNext: true,
          tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
        }));
        const rawTech = typeof proj.technologies === 'string'
          ? proj.technologies
          : (proj.technologies || []).filter(Boolean).join(', ');
        const techStr = rawTech && rawTech.toLowerCase().startsWith('tech stack:')
          ? rawTech
          : rawTech ? `Tech Stack: ${rawTech}` : '';
        if (techStr) {
          body.push(new Paragraph({
            children: [new TextRun({ text: techStr, size: SZ_META, color: MID_HEX, italics: true })],
            spacing: sp(40),
            keepNext: true,
          }));
        }
        const bArr = bulletsList(proj.bullets, isLast);
        body.push(...bArr);
        if (bArr.length === 0) {
          body.push(new Paragraph({ children: [], spacing: sp(isLast ? 100 : 60) }));
        }
      });
    }

    // ── 6. EDUCATION ─────────────────────────────────────────────────
    const eduEntries = education.filter(e => e.degree || e.institution);
    if (eduEntries.length > 0) {
      body.push(sectionHeading('Education'));
      eduEntries.forEach((edu, idx) => {
        const isLast = idx === eduEntries.length - 1;
        body.push(new Paragraph({
          children: withDateTab(
            [new TextRun({ text: edu.degree || '', bold: true, size: SZ_JOBTITLE, color: BLACK_HEX })],
            edu.duration || edu.graduationYear || ''
          ),
          spacing: sp(20),
          keepNext: true,
          tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
        }));
        const eduSub = [edu.institution, edu.cgpaPercentage].filter(Boolean).join(' | ');
        if (eduSub) {
          body.push(new Paragraph({
            children: [new TextRun({ text: eduSub, size: SZ_META, color: MID_HEX, italics: true })],
            spacing: sp(isLast ? 100 : 60),
          }));
        }
      });
    }

    // ── 7. SPOKEN LANGUAGES (Single line with middots) ─────────────
    const langEntries = languages.filter(l => l.name || l.language);
    if (langEntries.length > 0) {
      body.push(sectionHeading('Spoken Languages'));
      const langText = langEntries
        .map(l => `${l.name || l.language}${l.proficiency ? ` (${l.proficiency})` : ''}`)
        .join(' · ');
      body.push(new Paragraph({
        children: [new TextRun({ text: langText, size: SZ_BODY, color: BLACK_HEX })],
        spacing: sp(100),
      }));
    }

    // ── 8. CERTIFICATIONS ────────────────────────────────────────────
    const certEntries = certifications.filter(c => c.name);
    if (certEntries.length > 0) {
      body.push(sectionHeading('Certifications'));
      certEntries.forEach((cert, idx) => {
        const isLast = idx === certEntries.length - 1;
        body.push(new Paragraph({
          children: withDateTab(
            [new TextRun({ text: cert.name, bold: true, size: SZ_JOBTITLE, color: BLACK_HEX })],
            cert.completionYear || cert.validity || ''
          ),
          spacing: sp(20),
          keepNext: !!cert.authority,
          tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
        }));
        const certLink = cert.link || cert.url;
        if (cert.authority || certLink) {
          const metaRuns = [];
          if (cert.authority) {
            metaRuns.push(new TextRun({ text: cert.authority, size: SZ_META, color: MID_HEX, italics: true }));
          }
          if (certLink) {
            if (cert.authority) {
              metaRuns.push(new TextRun({ text: ' | ', size: SZ_META, color: MID_HEX }));
            }
            metaRuns.push(new TextRun({ text: formatCertText(certLink), size: SZ_META, color: '0b4ea2' }));
          }
          body.push(new Paragraph({
            children: metaRuns,
            spacing: sp(isLast ? 100 : 50),
          }));
        }
      });
    }

    // ── 9. ACHIEVEMENTS ──────────────────────────────────────────────
    const achEntries = achievements.filter(a => a.title || a.description);
    if (achEntries.length > 0) {
      body.push(sectionHeading('Achievements'));
      achEntries.forEach((ach, idx) => {
        const isLast = idx === achEntries.length - 1;
        body.push(new Paragraph({
          children: withDateTab(
            [new TextRun({ text: ach.title || '', bold: true, size: SZ_JOBTITLE, color: BLACK_HEX })],
            ach.date || ''
          ),
          spacing: sp(20),
          keepNext: !!(ach.issuer || ach.description),
          tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
        }));
        if (ach.issuer) {
          body.push(new Paragraph({
            children: [new TextRun({ text: ach.issuer, size: SZ_META, color: MID_HEX, italics: true })],
            spacing: sp(20),
            keepNext: !!ach.description,
          }));
        }
        if (ach.description) {
          body.push(new Paragraph({
            children: [new TextRun({ text: ach.description, size: SZ_BODY, color: BLACK_HEX })],
            spacing: sp(isLast ? 100 : 50),
          }));
        }
      });
    }

    // ── 10. VOLUNTEER ────────────────────────────────────────────────
    const volEntries = volunteer.filter(v => v.role);
    if (volEntries.length > 0) {
      body.push(sectionHeading('Volunteer Experience'));
      volEntries.forEach((vol, idx) => {
        const isLast = idx === volEntries.length - 1;
        body.push(new Paragraph({
          children: withDateTab(
            [new TextRun({ text: vol.role, bold: true, size: SZ_JOBTITLE, color: BLACK_HEX })],
            vol.duration || ''
          ),
          spacing: sp(20),
          keepNext: true,
          tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
        }));
        if (vol.organization) {
          body.push(new Paragraph({
            children: [new TextRun({ text: vol.organization, size: SZ_META, color: MID_HEX, italics: true })],
            spacing: sp(40),
            keepNext: true,
          }));
        }
        const bArr = bulletsList(vol.contributions, isLast);
        body.push(...bArr);
        if (bArr.length === 0) {
          body.push(new Paragraph({ children: [], spacing: sp(isLast ? 100 : 60) }));
        }
      });
    }

    // ── 11. REFERENCES ───────────────────────────────────────────────
    const refEntries = references.filter(r => r.name);
    if (refEntries.length > 0) {
      body.push(sectionHeading('References'));
      refEntries.forEach((ref, idx) => {
        const isLast = idx === refEntries.length - 1;
        body.push(new Paragraph({
          children: [new TextRun({ text: ref.name, bold: true, size: SZ_JOBTITLE, color: BLACK_HEX })],
          spacing: sp(20),
          keepNext: !!(ref.designation || ref.email || ref.phone),
        }));
        const refSubtitle = [ref.designation, ref.company].filter(Boolean).join(', ');
        if (refSubtitle) {
          body.push(new Paragraph({
            children: [new TextRun({ text: refSubtitle, size: SZ_META, color: MID_HEX, italics: true })],
            spacing: sp(20),
            keepNext: !!(ref.email || ref.phone),
          }));
        }
        if (ref.email || ref.phone) {
          body.push(new Paragraph({
            children: [new TextRun({
              text: [ref.email, ref.phone].filter(Boolean).join(' | '),
              size: SZ_META, color: MID_HEX,
            })],
            spacing: sp(isLast ? 100 : 60),
          }));
        }
      });
    }

    // ── ASSEMBLE DOCUMENT ─────────────────────────────────────────────
    const doc = new Document({
      styles: {
        default: {
          document: {
            run: {
              font: 'Arial',
            },
          },
        },
      },
      sections: [{
        properties: {
          page: {
            size: { width: 11906, height: 16838 }, // A4 in twips
            margin: { top: MARGIN_V, bottom: MARGIN_V, left: MARGIN_H, right: MARGIN_H },
          },
        },
        children: body,
      }],
    });

    const blob = await Packer.toBlob(doc);
    const docxName = `${(personalInfo.name || 'Resume').replace(/\s+/g, '_')}_Resume.docx`;
    saveAs(blob, docxName);
    careerMetricsService.recordResumeGenerated(user?.id, { fileName: docxName, atsCompliant: true });
  };




  return (
    <main className={`flex-1 min-w-0 w-full pt-3 md:pt-20 ml-0 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'} transition-all duration-300 ease-in-out bg-[#F7F8F3] dark:bg-[#050505] min-h-screen text-[#17221B] dark:text-[#F5F3F0] font-['Inter',sans-serif] pb-24 overflow-x-hidden`}>
      <div className="px-4 py-3 sm:p-6 md:p-10 max-w-6xl mx-auto space-y-5 sm:space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="border-b border-[#DDE3DD] dark:border-white/10 pb-4 sm:pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6"
        >
          <div>
            <h1 className="text-2xl sm:text-5xl font-bold tracking-tight text-[#17221B] dark:text-[#F5F3F0] leading-[1.08] sm:leading-[1.0]">
              Resume Studio
            </h1>
            <p className="mt-1.5 sm:mt-2 text-xs sm:text-base text-[#667168] dark:text-[#A0A8A2] max-w-xl">
              Build your ATS-optimized single-column professional resume with real-time PDF/DOCX generation.
            </p>
          </div>

          {hasPreviousData && (
            <div className="flex items-center gap-3 self-start md:self-end">
              <button
                type="button"
                onClick={handleLoadPreviousData}
                data-cursor="LOAD"
                title="Load previously entered data"
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-xs md:text-sm transition-all duration-200 cursor-pointer shadow-sm border ${
                  loadedSuccess
                    ? 'bg-[#E8F5E9] dark:bg-[#1B3320] text-[#2F6B4F] dark:text-[#4ADE80] border-[#2F6B4F]/40 dark:border-[#4ADE80]/40 shadow-[#2F6B4F]/10'
                    : 'bg-[#FFFFFF] dark:bg-[#121212] hover:bg-[#F2F6F3] dark:hover:bg-[#1C1C1C] text-[#2F6B4F] dark:text-[#D8E8DC] border-[#2F6B4F]/30 dark:border-white/15 hover:border-[#2F6B4F]/60 shadow-[0_2px_8px_rgba(23,34,27,0.04)] active:scale-[0.98]'
                }`}
              >
                {loadedSuccess ? (
                  <>
                    <svg className="w-4 h-4 text-[#2F6B4F] dark:text-[#4ADE80]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="font-semibold">Data loaded!</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 text-[#2F6B4F] dark:text-[#4ADE80]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    <span>Load previous data</span>
                  </>
                )}
              </button>
            </div>
          )}
        </motion.div>

        {/* Mobile Tab Switcher (< md) */}
        <div className="flex md:hidden items-center p-1 bg-[#D8E8DC]/40 dark:bg-white/5 rounded-2xl border border-[#DDE3DD] dark:border-white/10">
          <button
            type="button"
            onClick={() => setMobileTab('editor')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all touch-target flex items-center justify-center gap-1.5 ${
              mobileTab === 'editor'
                ? 'bg-[#2F6B4F] dark:bg-[#FF7028] text-white shadow-sm'
                : 'text-[#667168] dark:text-[#B2ADA7] hover:text-[#17221B]'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            <span>Edit Sections</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all touch-target flex items-center justify-center gap-1.5 ${
              mobileTab === 'preview'
                ? 'bg-[#2F6B4F] dark:bg-[#FF7028] text-white shadow-sm'
                : 'text-[#667168] dark:text-[#B2ADA7] hover:text-[#17221B]'
            }`}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <span>Live Preview & Export</span>
          </button>
        </div>

        {/* AI Ethical & Advisory Disclaimer */}
        <AIDisclaimer className="mb-2" />

        {/* Resume Builder Form Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08 }}
          className={`bg-[#FFFFFF] rounded-2xl sm:rounded-3xl shadow-[0_4px_24px_rgba(23,34,27,0.02)] p-4 sm:p-6 md:p-8 mb-8 border border-[#DDE3DD] ${
          mobileTab === 'editor' ? 'block' : 'hidden md:block'
        }`}>
          {/* Resume Title */}
          <div className="mb-6">
            <h2 className="text-sm sm:text-2xl font-semibold text-gray-900 mb-2.5 sm:mb-4">Resume Title</h2>
            <input
              type="text"
              placeholder="Resume Title"
              value={formData.title}
              onChange={(e) => handleInputChange('title', null, null, e.target.value)}
              className="w-full px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
            />
          </div>

          {/* Header / Contact Information */}
          <div className="mb-6">
            <h2 className="text-sm sm:text-2xl font-semibold text-gray-900 mb-2.5 sm:mb-4">Header / Contact Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Full Name *"
                value={formData.personalInfo.name}
                onChange={(e) => handleInputChange('personalInfo', null, 'name', e.target.value)}
                className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                required
              />
              <input
                type="text"
                placeholder="Target Role / Job Title (e.g., Backend Developer) *"
                value={formData.personalInfo.jobTitle || ''}
                onChange={(e) => handleInputChange('personalInfo', null, 'jobTitle', e.target.value)}
                className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
              />
              <input
                type="text"
                placeholder="Address"
                value={formData.personalInfo.address}
                onChange={(e) => handleInputChange('personalInfo', null, 'address', e.target.value)}
                className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
              />
              <input
                type="email"
                placeholder="Professional Email ID *"
                value={formData.personalInfo.email}
                onChange={(e) => handleInputChange('personalInfo', null, 'email', e.target.value)}
                className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                required
              />
              <input
                type="tel"
                placeholder="Mobile Number (e.g., +91 91002 14477) *"
                value={formData.personalInfo.phone}
                onChange={(e) => handleInputChange('personalInfo', null, 'phone', e.target.value)}
                className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                required
              />
              <input
                type="text"
                placeholder="LinkedIn Profile (e.g., linkedin.com/in/username)"
                value={formData.personalInfo.linkedin}
                onChange={(e) => handleInputChange('personalInfo', null, 'linkedin', e.target.value)}
                className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
              />
              <input
                type="text"
                placeholder="GitHub / Portfolio / Website (e.g., github.com/username)"
                value={formData.personalInfo.github || formData.personalInfo.portfolio}
                onChange={(e) => handleInputChange('personalInfo', null, 'github', e.target.value)}
                className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
              />
              <input
                type="text"
                placeholder="Location (City)"
                value={formData.personalInfo.location.city}
                onChange={(e) => handleInputChange('personalInfo', null, 'location.city', e.target.value)}
                className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
              />
              <input
                type="text"
                placeholder="Location (Country/State)"
                value={formData.personalInfo.location.country}
                onChange={(e) => handleInputChange('personalInfo', null, 'location.country', e.target.value)}
                className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
              />
            </div>
          </div>

          {/* Professional Summary */}
          <div className="mb-6">
            <h2 className="text-sm sm:text-2xl font-semibold text-gray-900 mb-2.5 sm:mb-4">Professional Summary / Objective *</h2>
            <textarea
              placeholder="2–3 line summary covering current role/qualification, key skills, career goal / desired role"
              value={formData.professionalSummary}
              onChange={(e) => {
                handleInputChange('professionalSummary', null, null, e.target.value);
                setPrevSummary(null);
                setEnhanceModelUsed(null);
              }}
              className="w-full px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm h-28"
              required
            />

            {/* Character count */}
            <p className="text-xs text-gray-400 text-right mt-1 mb-3">
              {(formData.professionalSummary || '').length} characters
            </p>

            {/* AI Enhance Button Bar */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                id="ai-enhance-summary-btn"
                onClick={handleEnhanceSummary}
                disabled={isEnhancingSummary}
                className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl font-semibold text-xs sm:text-sm text-white transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-60 disabled:cursor-not-allowed bg-gradient-to-r from-[#2F6B4F] to-[#1e5c3e] dark:from-[#FF7028] dark:to-[#FF9B32] shadow-[0_2px_8px_rgba(47,107,79,0.35)] dark:shadow-[0_4px_16px_rgba(255,112,40,0.35)]"
              >
                {isEnhancingSummary ? (
                  <>
                    <svg
                      className="animate-spin h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    Enhancing with Gemini…
                  </>
                ) : (
                  <>
                    <NavAiIcon className="w-4 h-4 flex-shrink-0" />
                    AI Enhance Summary
                  </>
                )}
              </button>

              {prevSummary !== null && !isEnhancingSummary && (
                <button
                  type="button"
                  id="undo-enhance-summary-btn"
                  onClick={handleUndoEnhance}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium border border-gray-300 dark:border-white/10 text-gray-600 dark:text-[#A39E93] bg-white dark:bg-[#171514] hover:bg-gray-50 dark:hover:bg-white/5 transition-colors duration-150"
                >
                  <span style={{ fontSize: '0.85rem' }}>↺</span> Undo
                </button>
              )}

              {enhanceModelUsed && !isEnhancingSummary && (
                <span className="text-xs text-[#2F6B4F] dark:text-[#FFD078] font-medium bg-[#eaf4ef] dark:bg-[#171514] dark:border dark:border-white/10 px-2.5 py-1 rounded-full">
                  ✓ Enhanced via {enhanceModelUsed}
                </span>
              )}
            </div>

            {enhanceError && (
              <p className="mt-2 text-xs text-red-500 font-medium">{enhanceError}</p>
            )}
          </div>

          {/* Skills */}
          <div className="mb-6">
            <h2 className="text-sm sm:text-2xl font-semibold text-gray-900 mb-2.5 sm:mb-4">Skills *</h2>
            {formData.skills.map((skill, index) => (
              <div key={index} className="mb-3 sm:mb-4 p-3 sm:p-4 border border-gray-200 rounded-xl sm:rounded-lg">
                <input
                  type="text"
                  placeholder="Category (e.g., Languages, Backend, Databases, Tools)"
                  value={skill.category}
                  onChange={(e) => handleInputChange('skills', index, 'category', e.target.value)}
                  className="w-full px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm mb-4"
                />
                {skill.items.map((item, subIndex) => (
                  <div key={subIndex} className="flex items-center mb-2">
                    <input
                      type="text"
                      placeholder="Skill"
                      value={item}
                      onChange={(e) => handleInputChange('skills', index, 'items', e.target.value, subIndex)}
                      className="flex-1 min-w-0 px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                    />
                    <button
                      onClick={() => removeSubField('skills', index, 'items', subIndex)}
                      className="ml-2 flex-shrink-0 text-xs font-medium text-red-500 hover:text-red-700"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <div className="flex items-center gap-4 mt-3">
                  <button
                    onClick={() => addSubField('skills', index, 'items')}
                    className="text-xs font-semibold text-[#2F6B4F] hover:text-[#17221B] hover:underline transition-colors cursor-pointer"
                  >
                    + Add Skill
                  </button>
                  <button
                    onClick={() => removeField('skills', index)}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-800 transition-colors cursor-pointer"
                  >
                    Remove Category
                  </button>
                </div>
              </div>
            ))}
            <button
              onClick={() => addField('skills', { category: '', items: [''] })}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              + Add Skill Category
            </button>
          </div>

          {/* Work Experience */}
          <div className="mb-6">
            <h2 className="text-sm sm:text-2xl font-semibold text-gray-900 mb-2.5 sm:mb-4">Work Experience / Internships *</h2>
            {formData.workExperience.map((exp, index) => (
              <div key={index} className="mb-3 sm:mb-4 p-3 sm:p-4 border border-gray-200 rounded-xl sm:rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <input
                    type="text"
                    placeholder="Job Title"
                    value={exp.jobTitle}
                    onChange={(e) => handleInputChange('workExperience', index, 'jobTitle', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Company Name"
                    value={exp.company}
                    onChange={(e) => handleInputChange('workExperience', index, 'company', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Location (City)"
                    value={exp.location.city}
                    onChange={(e) => handleInputChange('workExperience', index, 'location.city', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Location (Country)"
                    value={exp.location.country}
                    onChange={(e) => handleInputChange('workExperience', index, 'location.country', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Duration (Month/Year – Month/Year)"
                    value={exp.duration}
                    onChange={(e) => handleInputChange('workExperience', index, 'duration', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                </div>
                <h3 className="text-xs sm:text-sm font-semibold mb-2">Responsibilities and Achievements (3–5 bullet points)</h3>
                {exp.bullets.map((bullet, subIndex) => {
                  const bKey = `workExperience-${index}-${subIndex}`;
                  const isEnhancing = enhancingBulletKey === bKey;
                  return (
                    <div key={subIndex} className="flex flex-wrap sm:flex-nowrap items-center gap-2 mb-3 sm:mb-2">
                      <input
                        type="text"
                        placeholder="Action-verb bullet (e.g., Engineered scalable backend APIs...)"
                        value={bullet}
                        onChange={(e) => handleInputChange('workExperience', index, 'bullets', e.target.value, subIndex)}
                        className="w-full sm:w-auto sm:flex-1 min-w-0 px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => handleEnhanceBullet('workExperience', index, subIndex)}
                        disabled={isEnhancing || !bullet.trim()}
                        className="px-2.5 py-2.5 rounded-lg text-xs font-semibold bg-[#D8E8DC] text-[#2F6B4F] hover:bg-[#c2dec8] dark:bg-[#171514] dark:text-[#FFD078] dark:border dark:border-white/10 dark:hover:bg-[#25201D] disabled:opacity-50 transition-all flex items-center gap-1 flex-shrink-0"
                        title="Enhance with active verbs, metrics, and zero first-person pronouns"
                      >
                        {isEnhancing ? (
                          <span className="animate-spin text-xs">↻</span>
                        ) : (
                          <NavAiIcon className="w-3.5 h-3.5 flex-shrink-0" />
                        )}
                        <span>{isEnhancing ? 'Enhancing…' : 'AI Enhance'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSubField('workExperience', index, 'bullets', subIndex)}
                        className="p-2 text-red-500 hover:text-red-700 text-xs font-medium"
                      >
                        Remove
                      </button>
                    </div>
                  );
                })}
                <div className="flex items-center gap-4 mt-3">
                  <button
                    onClick={() => addSubField('workExperience', index, 'bullets')}
                    className="text-xs font-semibold text-[#2F6B4F] hover:text-[#17221B] hover:underline transition-colors cursor-pointer"
                  >
                    + Add Bullet
                  </button>
                  <button
                    onClick={() => removeField('workExperience', index)}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-800 transition-colors cursor-pointer"
                  >
                    Remove Experience
                  </button>
                </div>
              </div>
            ))}
            <button
              onClick={() => addField('workExperience', {
                jobTitle: '',
                company: '',
                location: { city: '', country: '' },
                duration: '',
                bullets: ['']
              })}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              + Add Work Experience
            </button>
          </div>

          {/* Projects */}
          <div className="mb-6">
            <h2 className="text-sm sm:text-2xl font-semibold text-gray-900 mb-2.5 sm:mb-4">Projects *</h2>
            {formData.projects.map((proj, index) => (
              <div key={index} className="mb-3 sm:mb-4 p-3 sm:p-4 border border-gray-200 rounded-xl sm:rounded-lg">
                <input
                  type="text"
                  placeholder="Project Title"
                  value={proj.title}
                  onChange={(e) => handleInputChange('projects', index, 'title', e.target.value)}
                  className="w-full px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm mb-4"
                />
                <input
                  type="text"
                  placeholder="Technologies / Tools used (e.g., Node.js, Express.js, React, Supabase)"
                  value={proj.technologies}
                  onChange={(e) => handleInputChange('projects', index, 'technologies', e.target.value)}
                  className="w-full px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm mb-4"
                />
                <input
                  type="text"
                  placeholder="Duration (Month/Year – Month/Year)"
                  value={proj.duration}
                  onChange={(e) => handleInputChange('projects', index, 'duration', e.target.value)}
                  className="w-full px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm mb-4"
                />
                <h3 className="text-xs sm:text-sm font-semibold mb-2">Purpose, what was built/done, outcome/impact (2–3 bullet points)</h3>
                {proj.bullets.map((bullet, subIndex) => {
                  const bKey = `projects-${index}-${subIndex}`;
                  const isEnhancing = enhancingBulletKey === bKey;
                  return (
                    <div key={subIndex} className="flex flex-wrap sm:flex-nowrap items-center gap-2 mb-3 sm:mb-2">
                      <input
                        type="text"
                        placeholder="Action-verb bullet (e.g., Developed AI-powered resume generator...)"
                        value={bullet}
                        onChange={(e) => handleInputChange('projects', index, 'bullets', e.target.value, subIndex)}
                        className="w-full sm:w-auto sm:flex-1 min-w-0 px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => handleEnhanceBullet('projects', index, subIndex)}
                        disabled={isEnhancing || !bullet.trim()}
                        className="px-2.5 py-2.5 rounded-lg text-xs font-semibold bg-[#D8E8DC] text-[#2F6B4F] hover:bg-[#c2dec8] dark:bg-[#171514] dark:text-[#FFD078] dark:border dark:border-white/10 dark:hover:bg-[#25201D] disabled:opacity-50 transition-all flex items-center gap-1 flex-shrink-0"
                        title="Enhance with active verbs, metrics, and zero first-person pronouns"
                      >
                        {isEnhancing ? (
                          <span className="animate-spin text-xs">↻</span>
                        ) : (
                          <NavAiIcon className="w-3.5 h-3.5 flex-shrink-0" />
                        )}
                        <span>{isEnhancing ? 'Enhancing…' : 'AI Enhance'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSubField('projects', index, 'bullets', subIndex)}
                        className="p-2 text-red-500 hover:text-red-700 text-xs font-medium"
                      >
                        Remove
                      </button>
                    </div>
                  );
                })}
                <div className="flex items-center gap-4 mt-3">
                  <button
                    onClick={() => addSubField('projects', index, 'bullets')}
                    className="text-xs font-semibold text-[#2F6B4F] hover:text-[#17221B] hover:underline transition-colors cursor-pointer"
                  >
                    + Add Bullet
                  </button>
                  <button
                    onClick={() => removeField('projects', index)}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-800 transition-colors cursor-pointer"
                  >
                    Remove Project
                  </button>
                </div>
              </div>
            ))}
            <button
              onClick={() => addField('projects', {
                title: '',
                technologies: '',
                duration: '',
                bullets: ['']
              })}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              + Add Project
            </button>
          </div>

          {/* Education */}
          <div className="mb-6">
            <h2 className="text-sm sm:text-2xl font-semibold text-gray-900 mb-2.5 sm:mb-4">Education *</h2>
            {formData.education.map((edu, index) => (
              <div key={index} className="mb-3 sm:mb-4 p-3 sm:p-4 border border-gray-200 rounded-xl sm:rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <input
                    type="text"
                    placeholder="Degree / Course"
                    value={edu.degree}
                    onChange={(e) => handleInputChange('education', index, 'degree', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                  <input
                    type="text"
                    placeholder="College / University Name"
                    value={edu.institution}
                    onChange={(e) => handleInputChange('education', index, 'institution', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Duration / Graduation Year"
                    value={edu.duration || edu.graduationYear}
                    onChange={(e) => handleInputChange('education', index, 'duration', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                  <input
                    type="text"
                    placeholder="CGPA / Percentage"
                    value={edu.cgpaPercentage}
                    onChange={(e) => handleInputChange('education', index, 'cgpaPercentage', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                </div>
                <div className="mt-2">
                  <button
                    onClick={() => removeField('education', index)}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-800 transition-colors cursor-pointer"
                  >
                    Remove Education
                  </button>
                </div>
              </div>
            ))}
            <button
              onClick={() => addField('education', {
                degree: '',
                institution: '',
                duration: '',
                graduationYear: '',
                cgpaPercentage: ''
              })}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              + Add Education
            </button>
          </div>

          {/* Optional Sections */}
          <details className="mb-6">
            <summary className="text-sm sm:text-2xl font-semibold text-gray-900 mb-2.5 sm:mb-4 cursor-pointer">Certifications / Training</summary>
            {formData.certifications.map((cert, index) => (
              <div key={index} className="mb-3 sm:mb-4 p-3 sm:p-4 border border-gray-200 rounded-xl sm:rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <input
                    type="text"
                    placeholder="Certification Name"
                    value={cert.name}
                    onChange={(e) => handleInputChange('certifications', index, 'name', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Issuing Authority / Platform"
                    value={cert.authority}
                    onChange={(e) => handleInputChange('certifications', index, 'authority', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Completion Year / Validity"
                    value={cert.completionYear || cert.validity}
                    onChange={(e) => handleInputChange('certifications', index, 'completionYear', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                  <input
                    type="url"
                    placeholder="Certification Link (URL)"
                    value={cert.link || cert.url || ''}
                    onChange={(e) => handleInputChange('certifications', index, 'link', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                </div>
                <div className="mt-2">
                  <button
                    onClick={() => removeField('certifications', index)}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-800 transition-colors cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
            <button
              onClick={() => addField('certifications', {
                name: '',
                authority: '',
                completionYear: '',
                validity: '',
                link: '',
                url: ''
              })}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              + Add Certification
            </button>
          </details>

          <details className="mb-6">
            <summary className="text-sm sm:text-2xl font-semibold text-gray-900 mb-2.5 sm:mb-4 cursor-pointer">Achievements / Awards</summary>
            {formData.achievements.map((ach, index) => (
              <div key={index} className="mb-3 sm:mb-4 p-3 sm:p-4 border border-gray-200 rounded-xl sm:rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <input
                    type="text"
                    placeholder="Award / Achievement Title"
                    value={ach.title}
                    onChange={(e) => handleInputChange('achievements', index, 'title', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Issuing Body / Event"
                    value={ach.issuer}
                    onChange={(e) => handleInputChange('achievements', index, 'issuer', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Date / Year"
                    value={ach.date}
                    onChange={(e) => handleInputChange('achievements', index, 'date', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                </div>
                <div className="mt-2">
                  <button
                    onClick={() => removeField('achievements', index)}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-800 transition-colors cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
            <button
              onClick={() => addField('achievements', {
                title: '',
                issuer: '',
                date: ''
              })}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              + Add Achievement
            </button>
          </details>

          <details className="mb-6">
            <summary className="text-sm sm:text-2xl font-semibold text-gray-900 mb-2.5 sm:mb-4 cursor-pointer">Volunteer Experience / Extracurriculars</summary>
            {formData.volunteer.map((vol, index) => (
              <div key={index} className="mb-3 sm:mb-4 p-3 sm:p-4 border border-gray-200 rounded-xl sm:rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <input
                    type="text"
                    placeholder="Role / Position"
                    value={vol.role}
                    onChange={(e) => handleInputChange('volunteer', index, 'role', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Organization / Event Name"
                    value={vol.organization}
                    onChange={(e) => handleInputChange('volunteer', index, 'organization', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Duration"
                    value={vol.duration}
                    onChange={(e) => handleInputChange('volunteer', index, 'duration', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                </div>
                <h3 className="text-xs sm:text-sm font-semibold mb-2">Key contributions / impact</h3>
                {vol.contributions.map((contrib, subIndex) => (
                  <div key={subIndex} className="flex items-center mb-2">
                    <input
                      type="text"
                      placeholder="Contribution"
                      value={contrib}
                      onChange={(e) => handleInputChange('volunteer', index, 'contributions', e.target.value, subIndex)}
                      className="flex-1 min-w-0 px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                    />
                    <button
                      onClick={() => removeSubField('volunteer', index, 'contributions', subIndex)}
                      className="ml-2 flex-shrink-0 text-xs font-semibold text-rose-600 hover:text-rose-800 transition-colors cursor-pointer px-2"
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <div className="flex items-center gap-4 mt-3">
                  <button
                    onClick={() => addSubField('volunteer', index, 'contributions')}
                    className="text-xs font-semibold text-[#2F6B4F] hover:text-[#17221B] hover:underline transition-colors cursor-pointer"
                  >
                    + Add Contribution
                  </button>
                  <button
                    onClick={() => removeField('volunteer', index)}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-800 transition-colors cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
            <button
              onClick={() => addField('volunteer', {
                role: '',
                organization: '',
                duration: '',
                contributions: ['']
              })}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              + Add Volunteer Experience
            </button>
          </details>

          <details className="mb-6">
            <summary className="text-sm sm:text-2xl font-semibold text-gray-900 mb-2.5 sm:mb-4 cursor-pointer">Spoken Languages</summary>
            {formData.languages.map((lang, index) => (
              <div key={index} className="mb-3 sm:mb-4 p-3 sm:p-4 border border-gray-200 rounded-xl sm:rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <input
                    type="text"
                    placeholder="Language (e.g., English)"
                    value={lang.name}
                    onChange={(e) => handleInputChange('languages', index, 'name', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                  <select
                    value={lang.proficiency}
                    onChange={(e) => handleInputChange('languages', index, 'proficiency', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  >
                    <option value="">Select Proficiency</option>
                    <option value="Native">Native</option>
                    <option value="Fluent">Fluent</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Basic">Basic</option>
                  </select>
                </div>
                <div className="mt-2">
                  <button
                    onClick={() => removeField('languages', index)}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-800 transition-colors cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
            <button
              onClick={() => addField('languages', {
                name: '',
                proficiency: ''
              })}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              + Add Spoken Language
            </button>
          </details>

          <details className="mb-6">
            <summary className="text-sm sm:text-2xl font-semibold text-gray-900 mb-2.5 sm:mb-4 cursor-pointer">References</summary>
            {formData.references.map((ref, index) => (
              <div key={index} className="mb-3 sm:mb-4 p-3 sm:p-4 border border-gray-200 rounded-xl sm:rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <input
                    type="text"
                    placeholder="Name of Referee"
                    value={ref.name}
                    onChange={(e) => handleInputChange('references', index, 'name', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Designation & Company"
                    value={ref.designation}
                    onChange={(e) => handleInputChange('references', index, 'designation', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                  <input
                    type="email"
                    placeholder="Email ID"
                    value={ref.email}
                    onChange={(e) => handleInputChange('references', index, 'email', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                  <input
                    type="tel"
                    placeholder="Phone Number"
                    value={ref.phone}
                    onChange={(e) => handleInputChange('references', index, 'phone', e.target.value)}
                    className="px-3 py-2.5 sm:p-3 border border-gray-300 rounded-xl sm:rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-blue text-xs sm:text-sm"
                  />
                </div>
                <div className="mt-2">
                  <button
                    onClick={() => removeField('references', index)}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-800 transition-colors cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
            <button
              onClick={() => addField('references', {
                name: '',
                designation: '',
                company: '',
                email: '',
                phone: ''
              })}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
            >
              + Add Reference
            </button>
          </details>
        </motion.div>

        {/* Real-Time Resume Preview & Download Options */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.14 }}
          className={`space-y-6 ${mobileTab === 'preview' ? 'block' : 'hidden md:block'}`}
        >
          <ResumeDocumentPreview formData={formData} />

          {/* Generate Resume Button */}
          <div className="bg-[#FFFFFF] dark:bg-[#111111] rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-[#DDE3DD] dark:border-white/10 shadow-[0_4px_24px_rgba(23,34,27,0.02)]">
            <button
              onClick={handlePdfDownload}
              disabled={pdfLoading || isGeneratingDOCX}
              data-cursor="EXPORT"
              className="w-full bg-[#2F6B4F] hover:bg-[#25563e] text-white p-3.5 sm:p-4 rounded-xl sm:rounded-2xl transition-all font-semibold text-xs sm:text-sm text-center block disabled:opacity-50 shadow-sm hover:shadow-md cursor-pointer touch-target flex items-center justify-center"
            >
              {pdfLoading ? 'Compiling PDF Document...' : 'Download Resume (PDF)'}
            </button>
            <button
              onClick={handleGenerateDOCX}
              disabled={isGeneratingDOCX}
              data-cursor="EXPORT"
              className="w-full bg-[#D8E8DC] hover:bg-[#cce0d1] text-[#2F6B4F] border border-[#2F6B4F]/20 p-3.5 sm:p-4 rounded-xl sm:rounded-2xl transition-all font-semibold text-xs sm:text-sm text-center block mt-3 disabled:opacity-50 shadow-sm cursor-pointer touch-target flex items-center justify-center"
            >
              {isGeneratingDOCX ? 'Compiling DOCX Document...' : 'Download Resume (DOCX)'}
            </button>
            {!isValid && (
              <p className="text-[#667168] dark:text-[#8E9B91] text-xs mt-3 text-center font-medium font-mono">
                Note: Some fields remain empty. Filling complete details maximizes ATS heuristic matching.
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </main>
  );
};

export default ResumeBuilderMain;
