import React from 'react';

const PILLARS = [
  {
    number: '01',
    title: 'Resume Engineering',
    description: 'Build stronger resumes and identify improvement opportunities.',
  },
  {
    number: '02',
    title: 'Interview Preparation',
    description: 'Practice real interview scenarios and improve your responses.',
  },
  {
    number: '03',
    title: 'Career Intelligence',
    description: 'Generate insights and prepare for your next opportunity.',
  },
];

const AuthShowcasePanel = ({ mode = 'login' }) => {
  const isRegister = mode === 'register';

  return (
    <div className="hidden lg:flex flex-col justify-between relative overflow-hidden bg-gradient-to-br from-[#F4F7F4] via-[#EFF4F0] to-[#E4EFE7] dark:from-[#0A0A0A] dark:via-[#080808] dark:to-[#110D0A] border-l border-[#DDE3DD] dark:border-white/10 p-8 xl:p-9 w-[400px] xl:w-[430px] flex-shrink-0 select-none">
      {/* Subtle Ambient Corner Glow */}
      <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#BBD6C3]/40 dark:bg-[#FF7028]/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-20 w-64 h-64 rounded-full bg-[#DCE9DF]/50 dark:bg-[#FF9B32]/10 blur-3xl pointer-events-none" />

      {/* Top Section: Eyebrow + Headline + Subtitle */}
      <div className="relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/85 dark:bg-white/[0.05] border border-[#D8E2DA] dark:border-white/10 backdrop-blur-sm mb-6 shadow-[0_1px_2px_rgba(23,34,27,0.03)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2F6B4F] dark:bg-[#FF7028]" />
          <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.16em] text-[#2F6B4F] dark:text-[#FF9B32]">
            {isRegister ? 'Career Intelligence Suite' : 'NavAI Workspace'}
          </span>
        </div>

        <h3 className="text-[28px] xl:text-[31px] font-bold text-[#1B3B2E] dark:text-[#F5F3F0] leading-[1.15] tracking-tight mb-3.5">
          {isRegister ? (
            <>
              Your next career
              <br />
              move starts here.
            </>
          ) : (
            <>
              Your workspace,
              <br />
              ready when you are.
            </>
          )}
        </h3>

        <p className="text-[13.5px] text-[#5B6B62] dark:text-[#9A958E] leading-relaxed max-w-[330px]">
          {isRegister
            ? 'One workspace. Everything you need to prepare, improve and move forward.'
            : 'One workspace. Everything you need to prepare, refine, and move forward.'}
        </p>
      </div>

      {/* Middle Section: Numbered Feature List */}
      <div className="relative z-10 my-5 space-y-4">
        {PILLARS.map((item) => (
          <div key={item.number} className="flex items-start gap-4">
            <div className="w-8 h-8 rounded-full bg-[#E1EBE3] dark:bg-white/[0.06] border border-[#CFE0D3] dark:border-white/10 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-[11px] font-mono font-semibold text-[#1B3B2E] dark:text-[#FF9B32]">
                {item.number}
              </span>
            </div>
            <div>
              <h4 className="text-[14.5px] font-semibold text-[#17221B] dark:text-[#F5F3F0] leading-snug mb-1">
                {item.title}
              </h4>
              <p className="text-[12.5px] text-[#5E6D64] dark:text-[#9A958E] leading-relaxed">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Tagline Footer */}
      <div className="relative z-10 pt-5 border-t border-[#D6E0D8] dark:border-white/10">
        <p className="text-[10.5px] font-mono font-semibold uppercase tracking-[0.18em] text-[#2F6B4F] dark:text-[#FF9B32]">
          Build Skills. Prepare. Move Forward.
        </p>
      </div>
    </div>
  );
};

export default AuthShowcasePanel;
