import React from 'react';

/**
 * Clean, uniform brushed-silver backdrop for dark-mode pages.
 * Zero spotlight blobs, zero mid-page lighting bands, zero hard cuts.
 * Silver (Primary) canvas letting Pitch Black cards (Secondary) and
 * Coral-Vermilion accents (Semi-Secondary) stand out crisply.
 */
const AppAmbientBackground = () => {
  return (
    <div
      aria-hidden="true"
      className="hidden dark:block fixed inset-0 pointer-events-none z-0 overflow-hidden"
      style={{
        background:
          'linear-gradient(180deg, #252529 0%, #2E2E33 50%, #36363C 100%)',
      }}
    >
      {/* Subtle top metallic silver rim hairline */}
      <div
        className="absolute top-0 left-0 right-0 h-px opacity-55"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(229, 227, 225, 0.38) 50%, transparent 100%)',
        }}
      />

      {/* Fine uniform architectural grid */}
      <div
        className="absolute inset-0 opacity-[0.28]"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(229, 227, 225, 0.038) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(229, 227, 225, 0.038) 1px, transparent 1px)
          `,
          backgroundSize: '72px 72px',
        }}
      />
    </div>
  );
};

export default AppAmbientBackground;
