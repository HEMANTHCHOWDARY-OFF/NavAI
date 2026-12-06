import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

export const Footer = ({ onNavigateSection }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleSectionLink = (e, id) => {
    e.preventDefault();
    if (onNavigateSection && (location.pathname === '/' || location.pathname === '/landing')) {
      onNavigateSection(id);
      return;
    }
    if (location.pathname !== '/' && location.pathname !== '/landing') {
      navigate(`/#${id}`);
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const productLinks = [
    { label: 'Overview', id: 'intro' },
    { label: 'Features', id: 'features' },
    { label: 'AI Interview', id: 'voice-interview' },
    { label: 'Resume Screener', id: 'features' },
    { label: 'Pricing', id: 'pricing' },
  ];

  const resourceLinks = [
    { label: 'How It Works', id: 'how-it-works', type: 'section' },
    { label: 'FAQs', to: '/faq', type: 'route' },
    { label: 'Contact Us', href: 'mailto:support@navai.workspace', type: 'email' },
    { label: 'Support', href: 'mailto:support@navai.workspace', type: 'email' },
  ];

  const aboutLinks = [
    { label: 'About Us', to: '/about' },
    { label: 'Our Mission', to: '/mission' },
  ];

  const legalLinks = [
    { label: 'Privacy Policy', to: '/privacy' },
    { label: 'Terms of Service', to: '/terms' },
    { label: 'Refund Policy', to: '/refund-policy' },
  ];

  const linkClass =
    'inline-flex items-center min-h-[36px] py-1 text-sm text-[#17221B] dark:text-[#D4CFC9] hover:text-[#2F6B4F] dark:hover:text-[#FF7028] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6B4F] dark:focus-visible:ring-[#FF7028] rounded';

  return (
    <footer className="relative z-10 w-full py-12 sm:py-14 px-4 sm:px-10 lg:px-16 bg-transparent border-t border-[#DDE3DD] dark:border-white/10 text-[#17221B] dark:text-[#F5F3F0] font-['Inter',sans-serif]">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr] gap-8 sm:gap-10 pb-10 border-b border-[#DDE3DD] dark:border-white/10">
          {/* Column 1 – Brand */}
          <div className="col-span-2 lg:col-span-1 flex flex-col items-start">
            <a
              href="#hero"
              onClick={(e) => handleSectionLink(e, 'hero')}
              className="flex items-center gap-2.5 mb-3.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6B4F] dark:focus-visible:ring-[#FF7028] rounded"
            >
              <div className="w-7 h-7 flex items-center justify-center">
                <svg viewBox="0 0 32 32" className="w-6 h-6" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z"
                    stroke="#17221B"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                    className="dark:stroke-[#F5F3F0]/50"
                  />
                  <path
                    d="M16 3V16M16 16L28 22.5M16 16L4 22.5"
                    stroke="#2F6B4F"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    className="dark:stroke-[#FF7028]"
                  />
                  <polygon points="16,3 28,9.5 16,16" fill="#2F6B4F" fillOpacity="0.2" />
                  <polygon
                    points="4,9.5 16,16 4,22.5"
                    fill="#D8E8DC"
                    fillOpacity="0.5"
                    className="dark:fill-[#2A2A2A]"
                  />
                  <circle cx="16" cy="16" r="2.2" fill="#E7B65A" />
                </svg>
              </div>
              <span className="font-semibold tracking-[-0.04em] text-lg text-[#17221B] dark:text-[#F5F3F0]">
                Nav<span className="text-[#2F6B4F] dark:text-[#FF7028]">AI</span>
              </span>
            </a>
            <p className="text-sm text-[#667168] dark:text-[#B2ADA7] max-w-xs leading-relaxed">
              Navigate your career with confidence. Build skills, prepare for interviews, and move towards your goals.
            </p>
          </div>

          {/* Column 2 – Product */}
          <nav aria-label="Product">
            <span className="text-xs font-mono uppercase tracking-wider text-[#667168] dark:text-[#8E8880] block mb-3">
              Product
            </span>
            <ul className="space-y-1">
              {productLinks.map((item) => (
                <li key={item.label}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => handleSectionLink(e, item.id)}
                    className={linkClass}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 3 – Resources */}
          <nav aria-label="Resources">
            <span className="text-xs font-mono uppercase tracking-wider text-[#667168] dark:text-[#8E8880] block mb-3">
              Resources
            </span>
            <ul className="space-y-1">
              {resourceLinks.map((item) => (
                <li key={item.label}>
                  {item.type === 'section' ? (
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => handleSectionLink(e, item.id)}
                      className={linkClass}
                    >
                      {item.label}
                    </a>
                  ) : item.type === 'route' ? (
                    <Link to={item.to} className={linkClass}>
                      {item.label}
                    </Link>
                  ) : (
                    <a href={item.href} className={linkClass}>
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          {/* Column 4 – About NavAI */}
          <nav aria-label="About NavAI" className="col-span-2 sm:col-span-1">
            <span className="text-xs font-mono uppercase tracking-wider text-[#667168] dark:text-[#8E8880] block mb-3">
              About NavAI
            </span>
            <ul className="space-y-1">
              {aboutLinks.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Bottom Legal & Copyright Row */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#667168] dark:text-[#8E8880]">
          <p>© 2026 NavAI</p>
          <nav aria-label="Legal" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {legalLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="py-1 hover:text-[#17221B] dark:hover:text-[#F5F3F0] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2F6B4F] dark:focus-visible:ring-[#FF7028] rounded"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
