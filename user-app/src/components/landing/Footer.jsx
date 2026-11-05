import React from 'react';

export const Footer = () => {
  return (
    <footer className="w-full py-16 px-6 sm:px-10 lg:px-16 bg-transparent border-t border-[#DDE3DD] text-[#17221B]">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-[#DDE3DD]">
          
          {/* Brand Column */}
          <div className="md:col-span-4 flex flex-col items-start">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-7 h-7 flex items-center justify-center">
                <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z" stroke="#17221B" strokeWidth="1.5" strokeLinejoin="round" />
                  <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#2F6B4F" strokeWidth="1.5" strokeLinecap="round" />
                  <polygon points="16,3 28,9.5 16,16" fill="#2F6B4F" fillOpacity="0.2" />
                  <polygon points="4,9.5 16,16 4,22.5" fill="#D8E8DC" fillOpacity="0.5" />
                  <circle cx="16" cy="16" r="2.2" fill="#E7B65A" />
                </svg>
              </div>
              <span className="font-semibold tracking-[-0.04em] text-lg text-[#17221B] font-['Inter',sans-serif]">
                Nav<span className="text-[#2F6B4F]">AI</span>
              </span>
            </div>
            <p className="text-xs text-[#667168] max-w-sm leading-relaxed mb-4">
              The AI-powered career platform uniting ATS resume engineering, candidate job-description screening, and conversational voice mock interviews.
            </p>
          </div>

          {/* Links Column 1: Platform Modules */}
          <div className="md:col-span-3">
            <span className="text-xs font-mono uppercase tracking-wider text-[#667168] block mb-4">
              Platform Modules
            </span>
            <ul className="space-y-2.5 text-xs">
              <li><a href="#features" className="text-[#17221B] hover:text-[#2F6B4F] transition-colors">ATS Resume Builder</a></li>
              <li><a href="#pipeline" className="text-[#17221B] hover:text-[#2F6B4F] transition-colors">Resume Screener</a></li>
              <li><a href="#voice-interview" className="text-[#17221B] hover:text-[#2F6B4F] transition-colors">Voice AI Interviewer</a></li>
              <li><a href="#features" className="text-[#17221B] hover:text-[#2F6B4F] transition-colors">Question Generator</a></li>
              <li><a href="#pricing" className="text-[#17221B] hover:text-[#2F6B4F] transition-colors">Pricing & Passes</a></li>
            </ul>
          </div>

          {/* Links Column 2: Preparation Resources */}
          <div className="md:col-span-3">
            <span className="text-xs font-mono uppercase tracking-wider text-[#667168] block mb-4">
              Career Resources
            </span>
            <ul className="space-y-2.5 text-xs">
              <li><span className="text-[#17221B] cursor-pointer hover:text-[#2F6B4F]">ATS Formatting Guide</span></li>
              <li><span className="text-[#17221B] cursor-pointer hover:text-[#2F6B4F]">STAR Framework Blueprint</span></li>
              <li><span className="text-[#17221B] cursor-pointer hover:text-[#2F6B4F]">System Design Rubrics</span></li>
              <li><span className="text-[#17221B] cursor-pointer hover:text-[#2F6B4F]">Changelog</span></li>
            </ul>
          </div>

          {/* Links Column 3: Trust & Security */}
          <div className="md:col-span-2">
            <span className="text-xs font-mono uppercase tracking-wider text-[#667168] block mb-4">
              Trust & Privacy
            </span>
            <ul className="space-y-2.5 text-xs">
              <li><span className="text-[#17221B] cursor-pointer hover:text-[#2F6B4F]">Candidate Privacy</span></li>
              <li><span className="text-[#17221B] cursor-pointer hover:text-[#2F6B4F]">Terms of Service</span></li>
              <li><span className="text-[#17221B] cursor-pointer hover:text-[#2F6B4F]">Data Sovereignty</span></li>
              <li><span className="text-[#17221B] cursor-pointer hover:text-[#2F6B4F]">Security Standards</span></li>
            </ul>
          </div>
        </div>

        {/* Bottom Strip */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#667168] font-mono gap-4">
          <div>
            © 2026 NavAI Technologies. Engineered for modern tech careers.
          </div>
          <div className="flex items-center gap-6">
            <span>Powered by Groq & Gemini</span>
            <span>v2.4.0</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
