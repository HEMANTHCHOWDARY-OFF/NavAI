import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ThemeToggle } from '../../contexts/ThemeContext.jsx';

export const Navbar = ({ onNavigateSection }) => {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Resume Builder', id: 'features' },
    { label: 'Resume Screener', id: 'pipeline' },
    { label: 'Voice Interview', id: 'voice-interview' },
    { label: 'Dual-AI Core', id: 'intelligence' },
    { label: 'Pricing', id: 'pricing' },
  ];

  const handleLinkClick = (id) => {
    setMobileMenuOpen(false);
    if (onNavigateSection) {
      onNavigateSection(id);
    } else {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-center px-4 sm:px-6 pt-5 pb-3 pointer-events-none transition-all duration-300">
      <motion.nav
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className={`pointer-events-auto flex items-center justify-between gap-6 px-4 sm:px-6 py-2.5 rounded-full transition-all duration-500 max-w-5xl w-full ${
          scrolled
            ? 'bg-[#F7F8F3]/85 backdrop-blur-xl border border-[#DDE3DD] shadow-[0_8px_30px_rgb(0,0,0,0.04)]'
            : 'bg-[#F7F8F3]/40 backdrop-blur-sm border border-[#DDE3DD]/50'
        }`}
      >
        {/* Original Abstract Logo */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-3 group focus:outline-none"
          data-cursor="TOP"
        >
          <div className="relative w-8 h-8 flex items-center justify-center">
            {/* Geometric origami node: interlocking subtle faceted planes in emerald and gold */}
            <svg
              viewBox="0 0 32 32"
              className="w-7 h-7 transform group-hover:rotate-12 transition-transform duration-500 ease-out"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z"
                stroke="#17221B"
                strokeWidth="1.25"
                strokeLinejoin="round"
                className="opacity-40 group-hover:opacity-100 transition-opacity"
              />
              <path
                d="M16 3V16M16 16L28 22.5M16 16L4 22.5"
                stroke="#2F6B4F"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <polygon
                points="16,3 28,9.5 16,16"
                fill="#2F6B4F"
                fillOpacity="0.12"
              />
              <polygon
                points="4,9.5 16,16 4,22.5"
                fill="#D8E8DC"
                fillOpacity="0.45"
              />
              <circle cx="16" cy="16" r="2.2" fill="#E7B65A" />
            </svg>
          </div>
          <span className="font-semibold tracking-[-0.04em] text-lg text-[#17221B] font-['Inter',sans-serif]">
            Nav<span className="text-[#2F6B4F]">AI</span>
          </span>
        </a>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-7">
          {navLinks.map((item) => (
            <button
              key={item.id}
              onClick={() => handleLinkClick(item.id)}
              className="text-[13px] tracking-[-0.01em] font-medium text-[#667168] hover:text-[#17221B] transition-colors relative py-1 focus:outline-none"
              data-cursor="VIEW"
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2.5">
          {/* Top Theme Changer Button */}
          <ThemeToggle />

          <button
            onClick={() => navigate('/login')}
            className="hidden sm:inline-flex text-[13px] font-medium text-[#17221B] px-3.5 py-1.5 hover:text-[#2F6B4F] transition-colors focus:outline-none"
          >
            Sign in
          </button>
          <button
            onClick={() => navigate('/register')}
            data-cursor="JOIN"
            className="group relative inline-flex items-center justify-center px-4 py-1.5 text-[13px] font-medium tracking-tight text-[#F7F8F3] bg-[#2F6B4F] hover:bg-[#25563e] rounded-full transition-all duration-300 shadow-[0_2px_8px_rgba(47,107,79,0.25)] hover:shadow-[0_4px_14px_rgba(47,107,79,0.35)] focus:outline-none active:scale-[0.98]"
          >
            <span>Get Started</span>
            <span className="inline-block ml-1.5 transform group-hover:translate-x-0.5 transition-transform duration-200">
              →
            </span>
          </button>

          {/* Mobile menu toggle button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 text-[#17221B] hover:text-[#2F6B4F] focus:outline-none ml-1"
            aria-label="Toggle Navigation Menu"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </motion.nav>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden absolute top-20 left-4 right-4 bg-[#F7F8F3] border border-[#DDE3DD] rounded-2xl p-5 shadow-xl flex flex-col gap-3 pointer-events-auto"
          >
            <div className="flex items-center justify-between py-2 border-b border-[#DDE3DD]/50">
              <span className="text-sm font-medium text-[#17221B]">Theme</span>
              <ThemeToggle showLabel />
            </div>

            {navLinks.map((item) => (
              <button
                key={item.id}
                onClick={() => handleLinkClick(item.id)}
                className="text-left text-sm font-medium text-[#17221B] py-2 border-b border-[#DDE3DD]/50"
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 flex flex-col gap-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/login');
                }}
                className="text-sm font-medium text-[#667168] py-2 text-center"
              >
                Sign in
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('/register');
                }}
                className="w-full py-2.5 text-sm font-medium text-white bg-[#2F6B4F] rounded-full text-center"
              >
                Get Started
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Navbar;
