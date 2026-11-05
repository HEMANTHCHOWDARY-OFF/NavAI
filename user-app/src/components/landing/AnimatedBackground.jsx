import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';

export const AnimatedBackground = () => {
  const { isDark } = useTheme();

  if (isDark) {
    return (
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#050505]">
        {/* Top Rim Illumination - Warm Golden Accent (from 2nd reference image) */}
        <div
          className="absolute top-0 left-0 right-0 h-[2px] opacity-70 pointer-events-none"
          style={{
            background: 'linear-gradient(90deg, transparent 0%, rgba(255, 112, 40, 0.4) 20%, rgba(255, 208, 120, 0.8) 50%, rgba(255, 112, 40, 0.4) 80%, transparent 100%)',
          }}
        />
        <div
          className="absolute -top-40 left-1/4 w-[60vw] h-[300px] rounded-full blur-[140px] pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse at 50% 0%, rgba(255, 155, 50, 0.15) 0%, rgba(166, 56, 18, 0.08) 50%, transparent 80%)',
          }}
        />

        {/* Dramatic Asymmetric Amber-Orange Illumination (Bottom-Left from primary reference image) */}
        <div
          className="absolute -bottom-24 -left-28 w-[750px] h-[750px] rounded-full blur-[130px] pointer-events-none"
          style={{
            background: 'radial-gradient(circle at 40% 60%, rgba(255, 208, 120, 0.28) 0%, rgba(255, 112, 40, 0.32) 25%, rgba(166, 56, 18, 0.22) 55%, rgba(5, 5, 5, 0) 80%)',
          }}
        />

        {/* Warm Golden Highlight Node (Center-Right ambient depth) */}
        <div
          className="absolute top-1/3 -right-32 w-[650px] h-[650px] rounded-full blur-[150px] pointer-events-none"
          style={{
            background: 'radial-gradient(circle, rgba(255, 112, 40, 0.16) 0%, rgba(166, 56, 18, 0.12) 45%, rgba(5, 5, 5, 0) 75%)',
          }}
        />

        {/* Subtle Low-Contrast Grid Texture */}
        <div
          className="absolute inset-0 opacity-[0.25] pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(255, 255, 255, 0.03) 1px, transparent 1px)
            `,
            backgroundSize: '90px 90px',
          }}
        />

        {/* Subtle Cinematic Film Grain Texture */}
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        />
      </div>
    );
  }

  // Light theme background
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#FAF9F7]">
      {/* Soft warm ambient glow orbs */}
      <div
        className="absolute -top-32 -right-24 w-[600px] h-[600px] rounded-full blur-[140px] pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(242, 240, 237, 0.8) 0%, rgba(250, 249, 247, 0) 70%)',
        }}
      />
      <div
        className="absolute top-1/2 -left-32 w-[550px] h-[550px] rounded-full blur-[150px] pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(255, 208, 120, 0.12) 0%, rgba(242, 240, 237, 0.5) 40%, rgba(250, 249, 247, 0) 75%)',
        }}
      />

      {/* Subtle fine editorial grid pattern */}
      <div
        className="absolute inset-0 opacity-[0.35] pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(0, 0, 0, 0.03) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(0, 0, 0, 0.03) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px',
        }}
      />
    </div>
  );
};

export default AnimatedBackground;

