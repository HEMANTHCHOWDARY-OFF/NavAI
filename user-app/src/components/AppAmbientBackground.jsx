import React from 'react';

/**
 * Subtle dark-mode-only atmospheric backdrop for post-auth workspace pages.
 * Uses the exact same warm obsidian, amber-orange, and gold palette as
 * the landing page's AnimatedBackground and the auth pages' corner glows.
 */
const AppAmbientBackground = () => {
  return (
    <div
      aria-hidden="true"
      className="hidden dark:block fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#070709]"
    >
      {/* Top warm golden-amber rim hairline */}
      <div
        className="absolute top-0 left-0 right-0 h-px opacity-75"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(255, 112, 40, 0.30) 22%, rgba(255, 208, 120, 0.65) 50%, rgba(255, 112, 40, 0.30) 78%, transparent 100%)',
        }}
      />

      {/* Top center-right soft warm amber wash */}
      <div
        className="absolute -top-44 right-[8%] w-[640px] h-[420px] rounded-full blur-[150px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255, 120, 48, 0.13) 0%, rgba(166, 56, 18, 0.07) 48%, transparent 78%)',
        }}
      />

      {/* Top-left subtle deep burnt-amber counter glow */}
      <div
        className="absolute top-[8%] -left-40 w-[560px] h-[560px] rounded-full blur-[160px]"
        style={{
          background:
            'radial-gradient(circle, rgba(166, 56, 18, 0.12) 0%, rgba(92, 34, 14, 0.06) 45%, transparent 76%)',
        }}
      />

      {/* Bottom-left soft warm gold-orange ambient glow */}
      <div
        className="absolute -bottom-48 left-[16%] w-[680px] h-[520px] rounded-full blur-[160px]"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 155, 50, 0.10) 0%, rgba(166, 56, 18, 0.06) 48%, transparent 78%)',
        }}
      />

      {/* Bottom-right soft warm bronze ambient depth */}
      <div
        className="absolute -bottom-32 -right-32 w-[540px] h-[540px] rounded-full blur-[150px]"
        style={{
          background:
            'radial-gradient(circle, rgba(255, 112, 40, 0.09) 0%, rgba(120, 42, 16, 0.05) 48%, transparent 78%)',
        }}
      />

      {/* Subtle architectural grid so elevated cards & hairlines read crisply */}
      <div
        className="absolute inset-0 opacity-[0.38]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(255, 242, 228, 0.026) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255, 242, 228, 0.026) 1px, transparent 1px)
          `,
          backgroundSize: '72px 72px',
        }}
      />
    </div>
  );
};

export default AppAmbientBackground;
