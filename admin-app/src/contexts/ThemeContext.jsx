import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('navai_admin_theme');
      if (saved === 'dark' || saved === 'light') return saved;
      const userSaved = localStorage.getItem('navai_theme');
      if (userSaved === 'dark' || userSaved === 'light') return userSaved;
      return 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    const body = document.body;

    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
      root.style.colorScheme = 'dark';
      body.style.backgroundColor = '#050505';
      body.style.color = '#F5F3F0';
    } else {
      root.classList.remove('dark');
      root.classList.add('light');
      root.style.colorScheme = 'light';
      body.style.backgroundColor = '#FAF9F7';
      body.style.color = '#171615';
    }

    try {
      localStorage.setItem('navai_admin_theme', theme);
    } catch (e) {
      console.warn('Unable to persist theme to localStorage', e);
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme, isDark: theme === 'dark' }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

/**
 * Premium ThemeToggle pill button matched with User Application
 */
export const ThemeToggle = ({ className = '', showLabel = false }) => {
  const { toggleTheme, isDark } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isDark ? 'Switch to Clean Light Theme' : 'Switch to Cinematic Dark Theme'}
      aria-label={isDark ? 'Activate Light Theme' : 'Activate Cinematic Dark Theme'}
      className={`relative inline-flex items-center justify-center gap-2 px-2.5 py-1.5 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#2F6B4F]/40 dark:focus:ring-[#FF7028]/40 active:scale-95 ${
        isDark
          ? 'bg-[#171514] text-[#FFD078] border border-[rgba(255,255,255,0.12)] shadow-[0_0_15px_rgba(255,112,40,0.15)] hover:border-[#FF7028]/50 hover:bg-[#1f1c1a]'
          : 'bg-[#FFFFFF] text-[#171615] border border-[#DDE3DD] shadow-sm hover:border-[#2F6B4F]/40 hover:bg-[#F2F0ED]'
      } ${className}`}
    >
      <div className="relative w-4 h-4 flex items-center justify-center">
        {isDark ? (
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 text-[#FFD078] transition-transform duration-500 rotate-0 hover:rotate-45"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="4" fill="#FFD078" fillOpacity="0.25" />
            <path
              d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
              stroke="#FF7028"
            />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4 text-[#2F6B4F] transition-transform duration-500 hover:-rotate-12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="#2F6B4F" fillOpacity="0.15" />
          </svg>
        )}
      </div>
      {showLabel && (
        <span className="text-xs font-medium tracking-tight">
          {isDark ? 'Dark' : 'Light'}
        </span>
      )}
    </button>
  );
};
