import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import ResumeBuilderSidebar from './ResumeBuilderSidebar.jsx';
import ResumeBuilderMain from './ResumeBuilderMain.jsx';
import { uploadResume } from '../services/storage';

const ResumeBuilder = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, api } = useAuth();

  const initialFormData = {
    title: 'My Resume',
    personalInfo: {
      name: '',
      jobTitle: '',
      address: '',
      email: '',
      phone: '',
      linkedin: '',
      github: '',
      portfolio: '',
      location: { city: '', country: '' }
    },
    professionalSummary: '',
    skills: [{ category: '', items: [''] }],
    workExperience: [{
      jobTitle: '',
      company: '',
      location: { city: '', country: '' },
      duration: '',
      bullets: ['']
    }],
    projects: [{
      title: '',
      technologies: '',
      duration: '',
      bullets: ['']
    }],
    education: [{
      degree: '',
      institution: '',
      duration: '',
      graduationYear: '',
      cgpaPercentage: ''
    }],
    certifications: [{
      name: '',
      authority: '',
      completionYear: '',
      validity: '',
      link: '',
      url: ''
    }],
    achievements: [{
      title: '',
      issuer: '',
      date: ''
    }],
    volunteer: [{
      role: '',
      organization: '',
      duration: '',
      contributions: ['']
    }],
    languages: [{
      name: '',
      proficiency: ''
    }],
    references: [{
      name: '',
      designation: '',
      company: '',
      email: '',
      phone: ''
    }]
  };

  const [formData, setFormData] = useState(initialFormData);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const resetForm = () => {
    setFormData(initialFormData);
  };

  const saveResume = async () => {
    if (!user) {
      alert('Please log in to save your resume.');
      return null;
    }
    try {
      // Create PDF blob/file representation of current resume form data
      const jsonBlob = new Blob([JSON.stringify(formData, null, 2)], { type: 'application/json' });
      const resumeName = `${formData.personalInfo.name.replace(/\s+/g, '_') || 'Resume'}.json`;
      const file = new File([jsonBlob], resumeName, { type: 'application/pdf' });

      // Save to private Supabase Storage and enforce MAX_RESUMES_PER_USER = 2
      const stored = await uploadResume(file);
      alert('Resume saved to Supabase Storage. (Retaining 2 newest resumes).');
      return stored;
    } catch (error) {
      console.warn('Storage save notice, attempting backend fallback:', error);
      try {
        const resumeData = { ...formData, userId: user.id };
        const response = await api.post('/api/resumes', resumeData);
        return response.data;
      } catch (backendError) {
        console.error('Error saving resume:', backendError);
        alert(error.message || 'Failed to save resume. Please try again.');
        return null;
      }
    }
  };

  const loadResume = async (resumeId) => {
    try {
      const response = await api.get(`/api/resumes/${resumeId}`);
      setFormData(response.data);
    } catch (error) {
      console.error('Error loading resume:', error);
      alert('Failed to load resume. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8F3] text-[#17221B] flex w-full font-['Inter',sans-serif] selection:bg-[#D8E8DC] selection:text-[#17221B]">
      {/* Mobile Menu Toggle */}
      <button
        onClick={toggleSidebar}
        data-cursor="MENU"
        className="fixed top-2.5 left-3 z-40 md:hidden bg-[#FFFFFF] dark:bg-[#0A0A0A] text-[#2F6B4F] dark:text-[#FF7028] p-2 rounded-xl shadow-xs hover:bg-[#D8E8DC]/50 transition-colors border border-[#DDE3DD] dark:border-white/10 touch-target flex items-center justify-center"
        aria-label="Open resume studio menu"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Resume Builder Sidebar */}
      <ResumeBuilderSidebar
        isOpen={sidebarOpen}
        toggleSidebar={toggleSidebar}
        onNewChat={resetForm}
        onLoadResume={loadResume}
        user={user}
        api={api}
      />

      {/* Resume Builder Main Content */}
      <ResumeBuilderMain
        formData={formData}
        setFormData={setFormData}
        saveResume={saveResume}
        user={user}
        api={api}
      />
    </div>
  );
};

export default ResumeBuilder;
