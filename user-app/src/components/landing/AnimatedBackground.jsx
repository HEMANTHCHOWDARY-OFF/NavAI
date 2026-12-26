import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';

export const AnimatedBackground = () => {
  const { isDark } = useTheme();

  if (isDark) {
    return (
      <div
        className="fixed inset-0 pointer-events-none z-0 overflow-hidden"
        style={{
          background:
            'linear-gradient(180deg, #27272B 0%, #303035 50%, #3A3A40 100%)',
        }}
      >
        {/* Subtle top metallic silver hairline */}
        <div
          className="absolute top-0 left-0 right-0 h-px opacity-60 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(229, 227, 225, 0.35) 50%, transparent 100%)',
          }}
        />

        {/* Subtle low-contrast architectural silver grid */}
        <div
          className="absolute inset-0 opacity-[0.22] pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(229, 227, 225, 0.04) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(229, 227, 225, 0.04) 1px, transparent 1px)
            `,
            backgroundSize: '90px 90px',
          }}
        />

        {/* Ultra-fine matte grain texture */}
        <div
          className="absolute inset-0 opacity-[0.025] pointer-events-none"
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
