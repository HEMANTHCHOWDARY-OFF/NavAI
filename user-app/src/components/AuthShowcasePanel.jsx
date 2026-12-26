import React from 'react';
import loginLightImg from '../assets/auth/login-light.webp';
import loginDarkImg from '../assets/auth/login-dark.webp';
import registerLightImg from '../assets/auth/register-light.webp';
import registerDarkImg from '../assets/auth/register-dark.webp';

const SHOWCASE_CONTENT = {
  login: {
    lightSrc: loginLightImg,
    darkSrc: loginDarkImg,
    alt: 'Student reading a book thoughtfully with a white puppy resting on their lap',
    tagline: 'Build Skills. Prepare. Move Forward.',
  },
  register: {
    lightSrc: registerLightImg,
    darkSrc: registerDarkImg,
    alt: 'Student smiling warmly while hugging a happy white puppy',
    tagline: 'Build Skills. Prepare. Move Forward.',
  },
};

const AuthShowcasePanel = ({ mode = 'login' }) => {
  const isRegister = mode === 'register';
  const content = isRegister ? SHOWCASE_CONTENT.register : SHOWCASE_CONTENT.login;

  return (
    <div className="hidden lg:flex flex-col justify-between items-center relative bg-transparent w-[410px] xl:w-[455px] flex-shrink-0 pt-5 pb-6 px-5 xl:pt-6 xl:pb-7 xl:px-7 select-none">
      {/* Hero Illustration — fills the right side directly on the unified card surface */}
      <div className="flex-1 min-h-0 w-full flex items-center justify-center">
        <div
          className={`relative flex items-end justify-center w-full ${
            isRegister ? 'max-w-[390px] xl:max-w-[420px]' : 'max-w-[375px] xl:max-w-[405px]'
          }`}
        >
          {/* Subtle elliptical ground shadow anchoring the seated character */}
          <div
            aria-hidden="true"
            className="absolute bottom-[6px] left-1/2 -translate-x-1/2 w-[68%] h-[14px] rounded-full bg-[#17221B]/[0.08] dark:bg-black/55 blur-md pointer-events-none"
          />

          {/* Light-mode edition: crisp cutout matching the white card & forest-green accent */}
          <img
            src={content.lightSrc}
            alt={content.alt}
            width={540}
            height={660}
            loading="eager"
            decoding="sync"
            draggable={false}
            className={`relative z-10 w-auto max-w-full object-contain object-bottom block dark:hidden pointer-events-none ${
              isRegister ? 'max-h-[490px] xl:max-h-[525px]' : 'max-h-[455px] xl:max-h-[485px]'
            }`}
          />

          {/* Dark-mode edition: warm terracotta sweater + soft ivory highlights on the unified obsidian card */}
          <img
            src={content.darkSrc}
            alt={content.alt}
            width={540}
            height={660}
            loading="eager"
            decoding="sync"
            draggable={false}
            className={`relative z-10 w-auto max-w-full object-contain object-bottom hidden dark:block pointer-events-none ${
              isRegister ? 'max-h-[490px] xl:max-h-[525px]' : 'max-h-[455px] xl:max-h-[485px]'
            }`}
          />
        </div>
      </div>

      {/* Minimal Bottom Tagline */}
      <p className="relative z-10 pt-3 text-center text-[10.5px] font-mono font-semibold uppercase tracking-[0.18em] text-[#2F6B4F] dark:text-[#FF9B32]">
        {content.tagline}
      </p>
    </div>
  );
};

export default AuthShowcasePanel;
