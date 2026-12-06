import React from 'react';

const SkeletonBlock = ({ className = '' }) => (
  <div
    className={`bg-[#E6EAE4] dark:bg-[#171514] rounded-xl animate-pulse ${className}`}
    aria-hidden="true"
  />
);

const AuthSkeleton = () => (
  <div className="min-h-screen bg-[#FAF9F7] dark:bg-[#050505] flex items-center justify-center p-4 sm:p-6 font-['Inter',sans-serif]">
    <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
      {/* Form Card Skeleton */}
      <div className="bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-3xl p-6 sm:p-10 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <SkeletonBlock className="w-9 h-9 rounded-xl" />
            <SkeletonBlock className="w-24 h-6 rounded-lg" />
          </div>
          <SkeletonBlock className="w-16 h-8 rounded-full" />
        </div>

        <div className="space-y-2.5 pt-2">
          <SkeletonBlock className="w-44 h-7 rounded-lg" />
          <SkeletonBlock className="w-72 max-w-full h-4 rounded-md" />
        </div>

        <div className="space-y-4 pt-2">
          <div className="space-y-2">
            <SkeletonBlock className="w-20 h-3.5 rounded-md" />
            <SkeletonBlock className="w-full h-11 rounded-xl" />
          </div>
          <div className="space-y-2">
            <SkeletonBlock className="w-24 h-3.5 rounded-md" />
            <SkeletonBlock className="w-full h-11 rounded-xl" />
          </div>
          <SkeletonBlock className="w-full h-11 rounded-xl mt-2" />
        </div>

        <div className="flex items-center gap-3 pt-2">
          <div className="h-px flex-1 bg-[#DDE3DD] dark:bg-white/10" />
          <SkeletonBlock className="w-12 h-3 rounded-md" />
          <div className="h-px flex-1 bg-[#DDE3DD] dark:bg-white/10" />
        </div>

        <SkeletonBlock className="w-full h-11 rounded-xl" />
      </div>

      {/* Showcase Panel Skeleton (Desktop) */}
      <div className="hidden lg:flex flex-col justify-between bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-3xl p-8 h-[520px]">
        <div className="space-y-4">
          <SkeletonBlock className="w-32 h-6 rounded-full" />
          <SkeletonBlock className="w-4/5 h-8 rounded-lg" />
          <SkeletonBlock className="w-3/5 h-4 rounded-md" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <SkeletonBlock className="h-28 rounded-2xl" />
          <SkeletonBlock className="h-28 rounded-2xl" />
          <SkeletonBlock className="h-28 rounded-2xl" />
          <SkeletonBlock className="h-28 rounded-2xl" />
        </div>
      </div>
    </div>
  </div>
);

const OnboardingSkeleton = () => (
  <div className="min-h-screen bg-[#FAF9F7] dark:bg-[#050505] flex flex-col justify-between p-4 sm:p-8 font-['Inter',sans-serif]">
    {/* Header */}
    <div className="max-w-3xl w-full mx-auto flex items-center justify-between py-2">
      <div className="flex items-center gap-3">
        <SkeletonBlock className="w-8 h-8 rounded-xl" />
        <SkeletonBlock className="w-24 h-5 rounded-lg" />
      </div>
      <div className="flex items-center gap-3">
        <SkeletonBlock className="w-9 h-9 rounded-full" />
        <SkeletonBlock className="w-20 h-5 rounded-md" />
      </div>
    </div>

    {/* Main Card */}
    <div className="max-w-3xl w-full mx-auto bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-3xl p-6 sm:p-10 space-y-8 my-auto">
      <div className="space-y-3">
        <div className="flex justify-between">
          <SkeletonBlock className="w-24 h-3.5 rounded-md" />
          <SkeletonBlock className="w-20 h-3.5 rounded-md" />
        </div>
        <SkeletonBlock className="w-full h-2 rounded-full" />
      </div>

      <div className="space-y-2.5">
        <SkeletonBlock className="w-2/3 h-7 rounded-lg" />
        <SkeletonBlock className="w-1/2 h-4 rounded-md" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="border border-[#DDE3DD] dark:border-white/10 rounded-2xl p-4 space-y-2.5"
          >
            <SkeletonBlock className="w-9 h-9 rounded-xl" />
            <SkeletonBlock className="w-32 h-4 rounded-md" />
            <SkeletonBlock className="w-full h-3 rounded-md" />
          </div>
        ))}
      </div>

      <div className="flex justify-end pt-2">
        <SkeletonBlock className="w-32 h-11 rounded-xl" />
      </div>
    </div>

    <div className="h-6" />
  </div>
);

const WorkspaceSkeleton = () => (
  <div
    className="min-h-screen bg-[#F7F8F3] dark:bg-[#050505] flex font-['Inter',sans-serif] relative overflow-x-hidden"
    aria-busy="true"
    aria-label="Loading workspace"
  >
    {/* Mobile Top Bar Skeleton (< md) */}
    <header className="fixed top-0 left-0 right-0 z-30 h-14 bg-[#FFFFFF]/95 dark:bg-[#0A0A0A]/95 border-b border-[#DDE3DD] dark:border-white/10 px-4 flex items-center justify-between md:hidden">
      <div className="flex items-center gap-2.5">
        <SkeletonBlock className="w-9 h-9 rounded-xl" />
        <SkeletonBlock className="w-20 h-5 rounded-lg" />
      </div>
      <div className="flex items-center gap-2">
        <SkeletonBlock className="w-16 h-7 rounded-full" />
        <SkeletonBlock className="w-8 h-8 rounded-full" />
      </div>
    </header>

    {/* Desktop Left Sidebar Skeleton (>= md) */}
    <aside className="hidden md:flex fixed left-0 top-0 h-screen w-64 bg-[#FFFFFF] dark:bg-[#0A0A0A] border-r border-[#DDE3DD] dark:border-white/10 p-5 flex-col justify-between z-20">
      <div className="space-y-8">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2.5">
            <SkeletonBlock className="w-6 h-6 rounded-lg" />
            <SkeletonBlock className="w-16 h-4 rounded-md" />
          </div>
          <SkeletonBlock className="w-7 h-7 rounded-lg" />
        </div>

        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="flex items-center gap-3 px-2 py-2">
              <SkeletonBlock className="w-5 h-5 rounded-md flex-shrink-0" />
              <SkeletonBlock className={`h-3.5 rounded-md ${idx === 0 ? 'w-28' : 'w-24'}`} />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t border-[#DDE3DD] dark:border-white/10">
        <div className="flex items-center gap-3 px-1">
          <SkeletonBlock className="w-8 h-8 rounded-full flex-shrink-0" />
          <div className="space-y-1.5 flex-1">
            <SkeletonBlock className="w-24 h-3 rounded-md" />
            <SkeletonBlock className="w-32 h-2.5 rounded-md" />
          </div>
        </div>
      </div>
    </aside>

    {/* Desktop Floating Top Navigation Pill Skeleton (>= md) */}
    <div className="hidden md:flex fixed top-4 left-64 right-0 z-20 justify-center px-6 pointer-events-none">
      <div className="flex items-center gap-4 px-5 py-2.5 rounded-full bg-[#FFFFFF]/95 dark:bg-[#111111]/95 border border-[#DDE3DD] dark:border-white/10 shadow-sm">
        <SkeletonBlock className="w-20 h-5 rounded-full" />
        <div className="flex items-center gap-2">
          <SkeletonBlock className="w-14 h-6 rounded-full" />
          <SkeletonBlock className="w-24 h-6 rounded-full" />
          <SkeletonBlock className="w-28 h-6 rounded-full" />
          <SkeletonBlock className="w-20 h-6 rounded-full" />
          <SkeletonBlock className="w-16 h-6 rounded-full" />
        </div>
        <div className="flex items-center gap-2 pl-2 border-l border-[#DDE3DD] dark:border-white/10">
          <SkeletonBlock className="w-16 h-6 rounded-full" />
          <SkeletonBlock className="w-7 h-7 rounded-full" />
        </div>
      </div>
    </div>

    {/* Main Content Skeleton */}
    <main className="flex-1 pt-16 md:pt-24 ml-0 md:ml-64 pb-24 md:pb-16">
      <div className="px-4 py-4 md:p-10 max-w-5xl mx-auto space-y-8">
        {/* Hero Greeting Card */}
        <div className="rounded-3xl bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="flex-1 space-y-4">
            <SkeletonBlock className="w-24 h-6 rounded-full" />
            <div className="space-y-2.5">
              <SkeletonBlock className="w-3/4 max-w-md h-9 rounded-xl" />
              <SkeletonBlock className="w-full max-w-lg h-4 rounded-md" />
              <SkeletonBlock className="w-2/3 max-w-sm h-4 rounded-md" />
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <SkeletonBlock className="w-28 h-8 rounded-xl" />
              <SkeletonBlock className="w-32 h-8 rounded-xl" />
              <SkeletonBlock className="w-28 h-8 rounded-xl" />
            </div>
          </div>

          <div className="flex flex-col items-center gap-3 self-center">
            <SkeletonBlock className="w-36 h-36 md:w-44 md:h-44 rounded-3xl" />
            <SkeletonBlock className="w-32 h-7 rounded-xl" />
          </div>
        </div>

        {/* Workspace Tools Grid Skeleton */}
        <div className="space-y-3">
          <SkeletonBlock className="w-36 h-4 rounded-md" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-2xl p-4 sm:p-5 space-y-3"
              >
                <SkeletonBlock className="w-10 h-10 rounded-xl" />
                <SkeletonBlock className="w-2/3 h-4 rounded-md" />
                <SkeletonBlock className="w-full h-3 rounded-md" />
                <SkeletonBlock className="w-4/5 h-3 rounded-md" />
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity / Metrics Section Skeleton */}
        <div className="bg-[#FFFFFF] dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <SkeletonBlock className="w-40 h-5 rounded-md" />
            <SkeletonBlock className="w-20 h-7 rounded-lg" />
          </div>
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-4 py-2 border-b last:border-b-0 border-[#DDE3DD]/60 dark:border-white/5"
              >
                <div className="flex items-center gap-3 flex-1">
                  <SkeletonBlock className="w-9 h-9 rounded-xl flex-shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <SkeletonBlock className="w-1/3 h-3.5 rounded-md" />
                    <SkeletonBlock className="w-1/2 h-3 rounded-md" />
                  </div>
                </div>
                <SkeletonBlock className="w-16 h-6 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>

    {/* Mobile Bottom Navigation Skeleton (< md) */}
    <nav
      aria-hidden="true"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FFFFFF]/95 dark:bg-[#0A0A0A]/95 border-t border-[#DDE3DD] dark:border-white/10 px-3 py-2 flex items-center justify-around"
    >
      {Array.from({ length: 5 }).map((_, idx) => (
        <div key={idx} className="flex flex-col items-center gap-1">
          <SkeletonBlock className="w-6 h-6 rounded-lg" />
          <SkeletonBlock className="w-10 h-2 rounded-sm" />
        </div>
      ))}
    </nav>
  </div>
);

const PageLoadingSkeleton = ({ variant = 'workspace' }) => {
  if (variant === 'auth') return <AuthSkeleton />;
  if (variant === 'onboarding') return <OnboardingSkeleton />;
  return <WorkspaceSkeleton />;
};

export default PageLoadingSkeleton;
