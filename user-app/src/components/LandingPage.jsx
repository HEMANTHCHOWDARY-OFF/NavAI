import React, { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import { useReducedMotion } from '../hooks/useReducedMotion';

import AnimatedBackground from './landing/AnimatedBackground';
import Navbar from './landing/Navbar';
import Hero from './landing/Hero';
import IntroSection from './landing/IntroSection';
import PhilosophySection from './landing/PhilosophySection';
import FeatureExperience from './landing/FeatureExperience';
import AISection from './landing/AISection';
import CollaborationSection from './landing/CollaborationSection';
import SocialProof from './landing/SocialProof';
import PricingSection from './landing/PricingSection';
import FinalCTA from './landing/FinalCTA';
import Footer from './landing/Footer';

export const LandingPage = () => {
  const prefersReduced = useReducedMotion();
  const lenisRef = useRef(null);

  // Manage body class for theme scoping
  useEffect(() => {
    document.body.classList.add('landing-active');
    return () => {
      document.body.classList.remove('landing-active');
    };
  }, []);

  // Initialize Lenis smooth scroll
  useEffect(() => {
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenis;

    if (window.location.hash) {
      const targetId = window.location.hash.slice(1);
      setTimeout(() => {
        const el = document.getElementById(targetId) || (targetId === 'how-it-works' ? document.getElementById('pipeline') : null);
        if (el) {
          lenis.scrollTo(el, { offset: -30, duration: 1.0 });
        }
      }, 120);
    }

    let animId = null;
    function raf(time) {
      lenis.raf(time);
      animId = requestAnimationFrame(raf);
    }

    animId = requestAnimationFrame(raf);

    return () => {
      if (animId !== null) cancelAnimationFrame(animId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [prefersReduced]);

  const handleNavigateSection = (id) => {
    let el = document.getElementById(id);
    if (!el && id === 'how-it-works') el = document.getElementById('pipeline');
    if (!el && id === 'pipeline') el = document.getElementById('how-it-works');
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -30, duration: 1.4 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="landing-root min-h-screen relative w-full overflow-x-hidden selection:bg-[#D8E8DC] selection:text-[#17221B]">
      {/* Cinematic & Ambient Dynamic Background Layer */}
      <AnimatedBackground />

      {/* Floating Minimal Navigation Bar */}
      <Navbar onNavigateSection={handleNavigateSection} />

      {/* Main Continuous Visual Story */}
      <main className="relative z-10 w-full flex flex-col">
        {/* 00 Hero Section with Career Intelligence Matrix & Spoken Voice AI */}
        <Hero onExploreClick={() => handleNavigateSection('intro')} />

        {/* 01 Introduction: From blank page to signed offer */}
        <IntroSection />

        {/* 02 The 3-Step Hiring Flywheel: 01 CRAFT, 02 DIAGNOSE, 03 REHEARSE */}
        <PhilosophySection />

        {/* 03 High-Fidelity NavAI Suite Simulation (Builder, Screener, Voice Mock, Questions) */}
        <FeatureExperience />

        {/* 04 Dual-Core AI Architecture (Groq Voice AI + Gemini Resume Intelligence) */}
        <AISection />

        {/* 05 Candidate + AI Symbiosis with Preparation Balance Slider */}
        <CollaborationSection />

        {/* 06 Candidate Outcomes & Testimonials from Top Tech Loops */}
        <SocialProof />

        {/* 07 Transparent Pricing (Free ₹0, Starter ₹39, Pro ₹69, Premium ₹99) */}
        <PricingSection />

        {/* 08 Final Call-to-Action */}
        <FinalCTA onNavigateSection={handleNavigateSection} />
      </main>

      {/* Minimal Editorial Footer */}
      <Footer onNavigateSection={handleNavigateSection} />
    </div>
  );
};

export default LandingPage;
