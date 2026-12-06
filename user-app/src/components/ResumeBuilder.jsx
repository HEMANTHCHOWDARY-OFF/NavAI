import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import ResumeBuilderSidebar from './ResumeBuilderSidebar.jsx';
import ResumeBuilderMain from './ResumeBuilderMain.jsx';
import { supabase } from '../utils/supabaseClient';
import { BUCKET_NAME } from '../services/storage';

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
    }],
    customSections: [],
    sectionConfig: {
      isCustomOrder: false,
      sections: []
    }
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
    const safeName = `${formData.personalInfo.name.replace(/[^a-zA-Z0-9._-]/g, '_') || 'Resume'}.json`;
    try {
      // Persist draft locally for instant reload & demo mode
      localStorage.setItem(`navai_resume_draft_${user.id}`, JSON.stringify(formData));

      if (user.isDemo) {
        alert('Resume draft saved locally in Demo Mode.');
        return { id: 'demo_draft', fileName: safeName };
      }

      const jsonBlob = new Blob([JSON.stringify(formData, null, 2)], { type: 'application/json' });
      const storagePath = `users/${user.id}/resume-drafts/${safeName}`;
      const { error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(storagePath, jsonBlob, {
          contentType: 'application/json',
          upsert: true,
        });

      if (uploadError) throw uploadError;

      alert('Resume draft saved to Supabase Storage.');
      return { id: storagePath, fileName: safeName, storagePath };
    } catch (error) {
      console.error('Error saving resume draft:', error);
      alert(error.message || 'Failed to save resume. Please try again.');
      return null;
    }
  };

  const loadResume = async (storagePath) => {
    if (!user) return;
    try {
      if (user.isDemo || !storagePath) {
        const local = localStorage.getItem(`navai_resume_draft_${user.id}`);
        if (local) {
          setFormData(JSON.parse(local));
        }
        return;
      }

      const { data, error } = await supabase.storage.from(BUCKET_NAME).download(storagePath);
      if (error || !data) throw error || new Error('Draft not found');
      const text = await data.text();
      setFormData(JSON.parse(text));
    } catch (error) {
      console.error('Error loading resume:', error);
      alert('Failed to load resume. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8F3] text-[#17221B] flex w-full min-w-0 overflow-x-hidden font-['Inter',sans-serif] selection:bg-[#D8E8DC] selection:text-[#17221B]">
      {/* Mobile Menu Toggle */}
      <button
        onClick={toggleSidebar}
        data-cursor="MENU"
        className="fixed top-1.5 left-3 z-40 md:hidden bg-[#FFFFFF] dark:bg-[#0A0A0A] text-[#2F6B4F] dark:text-[#FF7028] p-2 rounded-xl shadow-xs hover:bg-[#D8E8DC]/50 transition-colors border border-[#DDE3DD] dark:border-white/10 touch-target flex items-center justify-center"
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
