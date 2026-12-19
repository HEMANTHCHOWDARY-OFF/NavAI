import { tpl, mod, tp, st } from './helpers.js';

export const DEVELOPMENT_TEMPLATES = [
  tpl({
    id: 'frontend',
    category: 'Development',
    title: 'Frontend Development',
    shortTitle: 'Frontend',
    description: 'Complete Frontend Development roadmap divided into 3 priority tiers covering HTML, CSS, accessibility, JavaScript/TypeScript, React, state, testing, security, and Web Vitals.',
    difficulty: 'beginner',
    tags: ['web', 'html', 'css', 'javascript', 'typescript', 'react', 'accessibility'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority frontend core: semantic HTML, accessibility (a11y), CSS layout (Flexbox/Grid), responsive design, JavaScript & DOM, TypeScript, and React.', [
        tp('1. Semantic HTML & Document Structure', 'Landmark elements (header, nav, main, article, footer), headings, forms, and SEO basics.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'HTML', [
          st('Landmarks & Heading Hierarchy', 'Using main, nav, section, aside, and sequential h1-h6 instead of div-soup.', 'left', 'HTML', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Native Interactive Controls', 'Using <button>, <a href>, <label for>, and <input type> properly.', 'left', 'HTML', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Forms & Native HTML5 Validation', 'required, pattern, autocomplete, and accessible error association.', 'left', 'HTML', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Meta Tags, OpenGraph & SEO', 'Title, description, canonical URLs, viewport, and social preview tags.', 'left', 'HTML', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Semantic Multi-Section Landing Page', 'Verify zero div-buttons and valid heading outline.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Build an Accessible Signup Form', 'Wire <label>, aria-describedby errors, and native constraints.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('2. CSS Box Model, Specificity & Modern Selectors', 'box-sizing: border-box, cascade & specificity, CSS custom properties (--var), :has(), and @layer.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'CSS CORE', [
          st('Box Model & Sizing (border-box)', 'Margin collapse, padding, border, and predictable width/height.', 'left', 'CSS CORE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Positioning & Stacking Contexts', 'relative, absolute, fixed, sticky, and z-index stacking rules.', 'left', 'CSS CORE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Cascade, Specificity & @layer', 'Avoiding !important wars with low-specificity selectors and cascade layers.', 'left', 'CSS CORE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('CSS Custom Properties & :has()', 'Dynamic theming with --vars and parent/sibling selection via :has().', 'left', 'CSS CORE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Implement Light/Dark Theme with CSS Variables', 'Swap tokens via data-theme="dark" and prefers-color-scheme.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Fix a Z-Index Stacking Context Bug', 'Debug sticky header/dropdown overlap cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('3. Flexbox, CSS Grid & Responsive Design', '1D Flexbox alignment, 2D CSS Grid (fr, minmax, auto-fit), container queries, and fluid clamp().', { difficulty: 'beginner', hours: 3, badge: 'recommended' }, 'LAYOUT', [
          st('Flexbox (1D Alignment & Wrapping)', 'justify-content, align-items, gap, flex-wrap, and flex: 1 1 0%.', 'left', 'LAYOUT', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('CSS Grid (2D Layouts)', 'grid-template-columns, repeat(auto-fit, minmax(260px, 1fr)), and areas.', 'left', 'LAYOUT', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
          st('Mobile-First Media Queries', 'Designing base mobile layout first and scaling up with min-width.', 'left', 'LAYOUT', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Container Queries & Fluid clamp()', 'Component-level @container responsiveness and fluid typography.', 'left', 'LAYOUT', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Responsive Dashboard Shell + Card Grid', 'Adapt cleanly from 320px mobile to 1440px desktop.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Make a Card Component Adapt via @container', 'Switch card layout from stacked to horizontal based on container width.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('4. Web Accessibility (a11y & WCAG)', 'Keyboard navigation, focus management, ARIA roles/states, color contrast, and screen-reader testing.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'ACCESSIBILITY', [
          st('Keyboard Nav & :focus-visible Rings', 'Logical Tab order, focus trapping in modals, and skip-to-content links.', 'left', 'ACCESSIBILITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('First Rule of ARIA & Semantics', 'Using native HTML first; adding aria-expanded/aria-controls where needed.', 'left', 'ACCESSIBILITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Live Regions (aria-live)', 'Announcing async toast/status updates to screen readers.', 'left', 'ACCESSIBILITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('WCAG Contrast & Reduced Motion', '4.5:1 text contrast and @media (prefers-reduced-motion).', 'left', 'ACCESSIBILITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build an Accessible Modal Dialog', 'Trap focus, close on Escape, and restore focus to trigger.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Run axe-core / Lighthouse Accessibility Audit', 'Fix all contrast, label, and landmark issues.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('5. Modern JavaScript, DOM & Browser APIs', 'Closures, event loop, async/await, fetch + AbortController, event delegation, and localStorage.', { difficulty: 'beginner', hours: 3, badge: 'recommended' }, 'JS & BROWSER', [
          st('ES6+ Modules, Destructuring & Closures', 'Clean modular JS, immutability, and lexical scope.', 'left', 'JS & BROWSER', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Async JS & Event Loop', 'Promises, async/await, microtasks, and avoiding UI main-thread freezes.', 'left', 'JS & BROWSER', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('fetch API & AbortController', 'Checking res.ok, timeouts, and canceling stale requests.', 'left', 'JS & BROWSER', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('DOM Events, Delegation & URLSearchParams', 'Bubbling, textContent safety, and syncing filters to URL.', 'left', 'JS & BROWSER', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Debounced Search Widget with URL Sync', 'Cancel stale fetches and persist query in ?q=....', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Implement Event Delegation on a Dynamic List', 'Handle item actions with one parent listener.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('6. TypeScript for Frontend', 'Strict tsconfig, props/state typing, discriminated unions for async UI, generics, and Zod validation.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'TYPESCRIPT', [
          st('Typing Props, Events & Refs', 'React.ComponentProps, ChangeEvent, and useRef<HTMLInputElement>(null).', 'left', 'TYPESCRIPT', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Discriminated Unions for Async UI', 'Modeling Idle | Loading | Success<T> | Error exhaustively.', 'left', 'TYPESCRIPT', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Generic Components & Hooks', 'Typing reusable <Table<T> /> and useLocalStorage<T>().', 'left', 'TYPESCRIPT', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Runtime Schema Validation (Zod)', 'Validating untrusted API responses and form inputs.', 'left', 'TYPESCRIPT', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Type-Safe Form + Zod Validator', 'Infer TS types directly from Zod schemas.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Type a Generic Select<T> Component', 'Preserve item value type in onChange callback.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('7. React Core (Components, Hooks & Rendering)', 'JSX, props, useState, useEffect (and when NOT to use it), useRef, keys, and custom hooks.', { difficulty: 'intermediate', hours: 4, badge: 'recommended' }, 'REACT CORE', [
          st('Component Thinking & Reconciliation', 'Immutable state updates, stable key props, and avoiding index keys.', 'left', 'REACT CORE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
          st('Derived State Over Redundant useEffect', 'Computing filtered/sorted values during render instead of syncing state.', 'left', 'REACT CORE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('useEffect Discipline & Cleanup', 'Synchronizing with external systems + aborting fetches on unmount.', 'left', 'REACT CORE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Custom Hooks & Composition', 'Extracting reusable stateful logic (useDebounce, useMediaQuery).', 'left', 'REACT CORE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Filterable Data Table with Custom Hooks', 'Compute filtered/sorted rows during render without useEffect.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Fix an Infinite Re-Render Loop in useEffect', 'Remove derived state and stabilize dependencies.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('8. Routing, Server State & Forms', 'Client-side routing, TanStack Query (caching, invalidation, optimistic updates), and React Hook Form.', { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' }, 'ROUTING & STATE', [
          st('Server State vs Client UI State', 'Why TanStack Query / SWR replaces manual useEffect + Redux boilerplate.', 'left', 'ROUTING & STATE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Cache Invalidation & Optimistic Updates', 'Updating UI immediately and rolling back cleanly on mutation error.', 'left', 'ROUTING & STATE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('URL Routing & Nested Layouts', 'Protected routes, lazy route code-splitting, and search params.', 'left', 'ROUTING & STATE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Form Management & Validation', 'React Hook Form, field errors, dirty states, and submit disabling.', 'left', 'ROUTING & STATE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Paginated List + Optimistic Mutation', 'Use TanStack Query with cache invalidation and rollback.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Build a Multi-Step Form with Zod + RHF', 'Preserve step state and show accessible inline errors.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
      ]),
      mod('Tier 2 · Should Master', 'Production frontend engineering: design systems/Tailwind, global state, Vitest + Testing Library, Playwright E2E, Web Vitals, and security.', [
        tp('9. Styling Systems (Tailwind CSS, CSS Modules & Design Tokens)', 'Utility-first CSS, cva variants, design tokens, and avoiding style specificity collisions.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'STYLING SYSTEMS', [
          st('Design Tokens (Colors, Spacing, Type Scale)', 'Centralizing semantic tokens (--bg-surface, --text-primary).', 'left', 'STYLING SYSTEMS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Tailwind CSS & Class Merging (clsx / tailwind-merge)', 'Preventing conflicting utility overrides in reusable components.', 'left', 'STYLING SYSTEMS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Component Variants (CVA)', 'Structured size, intent, and disabled/loading variant APIs.', 'left', 'STYLING SYSTEMS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('CSS Modules & Zero-Runtime Tradeoffs', 'Scoped styles without runtime CSS-in-JS overhead.', 'left', 'STYLING SYSTEMS', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Build a Reusable UI Kit (Button, Input, Modal, Badge)', 'Support keyboard focus, sizes, and dark mode tokens.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Audit UI Kit for WCAG Color Contrast', 'Verify all states (hover, disabled, badge) pass 4.5:1.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('10. Client State Management (Context, Zustand, Redux Toolkit)', 'Prop drilling vs Context splitting, Zustand stores, and state machines (XState) for complex flows.', { difficulty: 'intermediate', hours: 2.5, badge: null }, 'STATE', [
          st('Context Performance Pitfalls', 'Splitting state/dispatch contexts so consumers only re-render when needed.', 'left', 'STATE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Zustand Minimal Global Stores', 'Selector-based subscriptions without Provider boilerplate.', 'left', 'STATE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Redux Toolkit & Slices', 'Predictable reducers, Immer updates, and Redux DevTools.', 'left', 'STATE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Finite State Machines for Complex UI', 'Eliminating impossible boolean state combinations.', 'left', 'STATE', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Build a Multi-Step Cart/Checkout Store', 'Test state transitions independently of UI components.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Optimize Context Re-Renders with Selectors', 'Use React DevTools Profiler to verify fewer renders.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('11. Unit, Component & E2E Testing (Vitest + Playwright)', 'Testing Library (getByRole, user-centric queries), MSW API mocking, and Playwright E2E flows.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'TESTING', [
          st('Unit Testing Pure Logic with Vitest', 'Fast isolated tests for formatters, reducers, and hooks.', 'left', 'TESTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Testing Library (getByRole Over Test IDs)', 'Testing accessible user behavior rather than internal state.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('MSW (Mock Service Worker)', 'Intercepting network requests cleanly for realistic component tests.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Playwright E2E Browser Tests', 'Auto-waiting selectors and testing real multi-page user journeys.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Write Component + Playwright E2E Tests', 'Cover login, form validation, and error states.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Mock Error & Loading States with MSW', 'Verify retry button recovers cleanly from 500 error.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('12. Core Web Vitals & Frontend Performance', 'LCP, CLS, INP, bundle splitting, image optimization (srcset, WebP/AVIF), and memoization.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'PERFORMANCE', [
          st('LCP, CLS & INP Metrics', 'Preloading hero assets, reserving image dimensions, and fast interactions.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Bundle Analysis & Code Splitting', 'React.lazy, dynamic import(), and tree-shaking heavy dependencies.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Image & Font Optimization', 'WebP/AVIF, width/height attributes, loading="lazy", and font-display: swap.', 'left', 'PERFORMANCE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('List Virtualization & Memoization', 'Windowing 10k rows with TanStack Virtual and profiling before memoizing.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Optimize a Slow Page to 95+ Lighthouse Score', 'Eliminate layout shifts, lazy-load heavy charts, and compress images.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Inspect Bundle with rollup-plugin-visualizer', 'Replace a bloated library with a lightweight alternative.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('13. Frontend Security (XSS, CSRF, CSP & Auth Flows)', 'Preventing XSS, Content Security Policy (CSP), HttpOnly cookie sessions vs tokens, and npm audit.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'SECURITY', [
          st('XSS & Safe HTML Rendering', 'Escaping user content, sanitizing markdown with DOMPurify, avoiding dangerouslySetInnerHTML.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Content Security Policy (CSP)', 'Restricting script-src and frame-ancestors to block injected scripts.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('OAuth2 / BFF Session Patterns', 'Why HttpOnly SameSite cookies beat localStorage JWTs.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Supply Chain Hygiene (npm audit / Lockfiles)', 'Reviewing third-party packages and pinning lockfiles.', 'left', 'SECURITY', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Configure a Strict CSP Header & Audit Dependencies', 'Eliminate inline script risks and vulnerable packages.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Sanitize User Markdown Preview with DOMPurify', 'Verify <script> and onerror payloads are stripped.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('14. Build Tooling (Vite, ESLint, Prettier & CI)', 'Vite HMR & Rollup builds, ESLint flat config, env vars (VITE_*), and GitHub Actions preview deploys.', { difficulty: 'beginner', hours: 2, badge: null }, 'TOOLING', [
          st('Vite Dev Server & Production Bundling', 'ESM-native dev speed, asset hashing, and chunk splitting.', 'left', 'TOOLING', { difficulty: 'beginner', hours: 0.5 }),
          st('ESLint Flat Config & Prettier', 'Enforcing React hooks rules, a11y lints, and formatting.', 'left', 'TOOLING', { difficulty: 'beginner', hours: 0.5 }),
          st('Public vs Secret Env Vars', 'Never putting API secrets in VITE_* / NEXT_PUBLIC_* client bundles.', 'left', 'TOOLING', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Set Up Vite + ESLint + Prettier + Vitest CI', 'Automate lint, typecheck, and tests on every PR.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
          st('Configure Preview Deployments on PRs', 'Verify live preview URLs before merging.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Senior frontend architecture: SSR/SSG/RSC (Next.js), animations, i18n, PWAs/offline, telemetry, and capstone.', [
        tp('15. Rendering Strategies (CSR, SSR, SSG, ISR & RSC)', 'Client-side vs Server-Side Rendering, Static Generation, Streaming SSR, and React Server Components.', { difficulty: 'advanced', hours: 3, badge: 'recommended' }, 'SSR & NEXT.JS', [
          st('CSR vs SSR vs SSG vs ISR', 'Choosing based on SEO, personalization, TTFB, and freshness.', 'left', 'SSR & NEXT.JS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Streaming SSR & Suspense Boundaries', 'Streaming shell HTML immediately while slow data resolves.', 'left', 'SSR & NEXT.JS', { difficulty: 'advanced', hours: 0.5 }),
          st('React Server Components (RSC)', 'Zero-bundle server components vs "use client" interactive islands.', 'left', 'SSR & NEXT.JS', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          st('Avoiding Hydration Mismatches', 'Handling dates, timezones, and browser-only APIs safely.', 'left', 'SSR & NEXT.JS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Build an SSR + ISR Page in Next.js / Remix', 'Combine dynamic server data with fast cached static routes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Fix a Hydration Mismatch Warning', 'Defer client-only locale/window formatting cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('16. Animations, Transitions & Canvas/SVG', 'GPU-composited properties (transform, opacity), CSS transitions/keyframes, Framer Motion, and SVG.', { difficulty: 'intermediate', hours: 2.5, badge: 'optional' }, 'ANIMATIONS', [
          st('60fps Composited Animations', 'Animating transform/opacity instead of top/left/width.', 'left', 'ANIMATIONS', { difficulty: 'intermediate', hours: 0.5 }),
          st('CSS Transitions, Keyframes & View Transitions', 'Smooth state and route transitions with minimal JS.', 'left', 'ANIMATIONS', { difficulty: 'beginner', hours: 0.5 }),
          st('Framer Motion & Layout Animations', 'AnimatePresence, spring physics, and gesture-driven UI.', 'left', 'ANIMATIONS', { difficulty: 'intermediate', hours: 0.5 }),
          st('Accessible Motion (prefers-reduced-motion)', 'Respecting user vestibular preferences automatically.', 'left', 'ANIMATIONS', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Animate a Drawer/Accordion at 60fps', 'Verify zero layout thrashing in Chrome DevTools Performance.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Add Shared-Element Layout Transition', 'Animate tab indicator smoothly with Framer Motion.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('17. Internationalization (i18n) & Localization (l10n)', 'Intl.DateTimeFormat / NumberFormat, ICU message plurals, RTL (dir="rtl"), and logical CSS (margin-inline).', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'I18N', [
          st('Browser Intl APIs & Plurals', 'Formatting dates, currencies, and plural rules natively.', 'left', 'I18N', { difficulty: 'beginner', hours: 0.5 }),
          st('Message Catalogs & Lazy Locale Loading', 'Splitting translation JSONs so users only download their locale.', 'left', 'I18N', { difficulty: 'intermediate', hours: 0.5 }),
          st('CSS Logical Properties for RTL', 'Using margin-inline-start / padding-inline over left/right.', 'left', 'I18N', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Add Multi-Locale + RTL Support to a Page', 'Test English and Arabic/Hebrew layouts with logical CSS.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Format Currencies & Relative Times via Intl', 'Avoid hardcoded "$" or English date strings.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('18. PWAs, Service Workers & Offline-First', 'Web App Manifest, Service Worker caching strategies (stale-while-revalidate), and IndexedDB.', { difficulty: 'advanced', hours: 2.5, badge: 'optional' }, 'PWA & OFFLINE', [
          st('Web App Manifest & Installability', 'Icons, display: standalone, and theme colors.', 'left', 'PWA & OFFLINE', { difficulty: 'beginner', hours: 0.5 }),
          st('Service Worker Lifecycle', 'Install, activate, skipWaiting, and avoiding stale-bundle traps.', 'left', 'PWA & OFFLINE', { difficulty: 'advanced', hours: 0.5 }),
          st('Caching Strategies (SWR, Cache-First, Network-First)', 'Choosing per asset/API route.', 'left', 'PWA & OFFLINE', { difficulty: 'intermediate', hours: 0.5 }),
          st('IndexedDB for Structured Offline State', 'Queuing offline mutations cleanly.', 'left', 'PWA & OFFLINE', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Make a Web App Installable & Offline-Capable', 'Add manifest and offline fallback page.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Test Offline Mode in Chrome DevTools', 'Verify cached shell loads with network disabled.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('19. Error Monitoring, Source Maps & Real-User Telemetry', 'Sentry error boundaries, uploading source maps privately, and tracking real-user Web Vitals (RUM).', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'TELEMETRY', [
          st('React Error Boundaries & Fallback UI', 'Isolating widget crashes so the whole app does not go blank.', 'left', 'TELEMETRY', { difficulty: 'beginner', hours: 0.5 }),
          st('Private Source Maps in CI', 'Symbolicating minified stack traces without exposing source publicly.', 'left', 'TELEMETRY', { difficulty: 'intermediate', hours: 0.5 }),
          st('Real-User Monitoring (web-vitals)', 'Measuring real p75 LCP, CLS, and INP across user devices.', 'left', 'TELEMETRY', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Log Web Vitals & React ErrorBoundary Events', 'Send metrics using web-vitals + navigator.sendBeacon.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Wrap Dashboard Widgets in ErrorBoundaries', 'Add "Try Again" recovery buttons.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('20. Production Frontend Capstone', 'Ship a responsive, accessible, strict-TS React/Next.js web app with TanStack Query, Vitest + Playwright tests, and 95+ Lighthouse.', { difficulty: 'intermediate', hours: 4.5, badge: 'recommended' }, 'CAPSTONE', [
          st('UI Craft, Accessibility & Strict TS', 'Semantic HTML, keyboard nav, design tokens, and Zod validation.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
          st('Server Cache & Optimistic UX', 'TanStack Query, URL-synced filters, loading/error boundaries.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Testing, Web Vitals & CI Deploy', 'Vitest + Playwright suite and automated production deploy.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Deploy a Full-Featured Dashboard or Storefront', 'Include search/filter URL sync, optimistic updates, and a11y audit.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Verify 95+ Lighthouse Score & Zero Console Errors', 'Run automated Playwright E2E suite against deployed preview.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
      ]),
    ],
  }),
  tpl({
    id: 'backend',
    category: 'Development',
    title: 'Backend Development',
    shortTitle: 'Backend',
    description: 'Complete Backend Development roadmap divided into 3 priority tiers covering HTTP/REST, databases, auth & security, caching, queues, testing, observability, and scaling.',
    difficulty: 'intermediate',
    tags: ['api', 'server', 'database', 'auth', 'redis', 'queues', 'observability'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority backend core: HTTP/TLS & Linux basics, service architecture, REST APIs, relational databases, transactions & indexing, authentication, and OWASP security.', [
        tp('1. HTTP, DNS, TLS & Linux Runtime Basics', 'Request/response lifecycle, status codes, headers, ports, environment variables, and graceful shutdown.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'RUNTIME & HTTP', [
          st('HTTP Lifecycle & Semantics', 'Methods (GET/POST/PUT/PATCH/DELETE), idempotency, status codes, headers.', 'left', 'RUNTIME & HTTP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('DNS, TCP & TLS Termination', 'How requests reach your server via reverse proxies (Nginx/Caddy).', 'left', 'RUNTIME & HTTP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('12-Factor Config & Env Vars', 'PORT, DATABASE_URL, and separating config from code.', 'left', 'RUNTIME & HTTP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Processes, Ports & SIGTERM Drain', 'Graceful shutdown so in-flight requests and DB pools close cleanly.', 'left', 'RUNTIME & HTTP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Minimal HTTP Server with Graceful Shutdown', 'Drain active requests on SIGINT/SIGTERM.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Inspect Live API Calls with curl -v', 'Verify status codes, content types, and X-Forwarded-* headers.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('2. Service Architecture & Error Handling', 'Layered architecture (routes/controllers -> services -> repositories), DI, input validation, and error envelopes.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'ARCHITECTURE', [
          st('Routes, Services & Repositories', 'Keeping HTTP concerns out of business logic and SQL out of controllers.', 'left', 'ARCHITECTURE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Dependency Injection & Testability', 'Injecting DB/email/clock interfaces for fast unit tests.', 'left', 'ARCHITECTURE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Boundary Input Validation', 'Validating body, query, and path params with Zod/Pydantic/DTOs.', 'left', 'ARCHITECTURE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Consistent Error Envelopes (ProblemDetails)', 'Returning structured { error, code, requestId } without leaking stack traces.', 'left', 'ARCHITECTURE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Scaffold a Clean 3-Layer Service Template', 'Add centralized error-handling middleware.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Write Unit Tests for Service Layer with In-Memory Fake', 'Verify business rules without hitting Postgres.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('3. REST API Design & Pagination', 'Resource naming, filtering/sorting, cursor vs offset pagination, idempotency keys, and OpenAPI docs.', { difficulty: 'beginner', hours: 3, badge: 'recommended' }, 'REST APIS', [
          st('Resource Modeling & Versioning', 'Clean plural nouns, /v1/ versioning, and backward compatibility.', 'left', 'REST APIS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Cursor (Keyset) vs Offset Pagination', 'Why cursor pagination scales without drift on live feeds.', 'left', 'REST APIS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Filtering, Sorting & Field Allowlists', 'Preventing arbitrary column injection in dynamic sort queries.', 'left', 'REST APIS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Idempotency Keys & OpenAPI Docs', 'Making payment/order POST retries safe and documenting contracts.', 'left', 'REST APIS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Paginated CRUD API with OpenAPI Spec', 'Support cursor pagination, filtering, and idempotent POST.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Test Duplicate POST with Same Idempotency-Key', 'Verify single resource creation and cached 201 response.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('4. Relational Databases, Migrations & Connection Pooling', 'Normalized schemas (PostgreSQL), foreign keys, forward/backward-compatible migrations, and pool sizing.', { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' }, 'SQL & MIGRATIONS', [
          st('Schema Design & Normalization', 'Primary/foreign keys, constraints, TIMESTAMPTZ, and soft-delete tradeoffs.', 'left', 'SQL & MIGRATIONS', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
          st('Versioned Schema Migrations', 'Up/down SQL migrations (Flyway, Prisma, Drizzle, Alembic, golang-migrate).', 'left', 'SQL & MIGRATIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Connection Pooling & Pool Sizing', 'Avoiding connection exhaustion with PgBouncer and bounded pool sizes.', 'left', 'SQL & MIGRATIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Statement & Lock Timeouts', 'Preventing runaway queries from starving the entire API.', 'left', 'SQL & MIGRATIONS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Write Idempotent SQL Migrations + Seed Script', 'Configure pool max connections and statement timeout.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Test Pool Exhaustion Under Concurrent Requests', 'Verify timeouts fail fast with 503 instead of hanging forever.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('5. Indexing, Transactions & Query Optimization', 'B-Tree/composite indexes, EXPLAIN ANALYZE, N+1 elimination, ACID transactions, and locking.', { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' }, 'DB PERFORMANCE', [
          st('Composite Indexes & EXPLAIN ANALYZE', 'Indexing WHERE/JOIN/ORDER BY columns and spotting sequential scans.', 'left', 'DB PERFORMANCE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Eliminating N+1 Queries', 'Replacing per-item loop queries with JOIN or WHERE id = ANY($1).', 'left', 'DB PERFORMANCE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('ACID Transactions & Isolation Levels', 'Grouping multi-table writes atomically with rollback on failure.', 'left', 'DB PERFORMANCE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Optimistic vs Pessimistic Locking', 'version column checks vs SELECT ... FOR UPDATE.', 'left', 'DB PERFORMANCE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Fix an N+1 Endpoint & Tune with EXPLAIN ANALYZE', 'Measure latency and query count before/after.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Implement Atomic Balance Transfer Transaction', 'Verify concurrent transfers never go negative.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('6. Authentication & Authorization (Sessions, JWT, OAuth2, RBAC)', 'Argon2/bcrypt password hashing, HttpOnly sessions vs short-lived JWT + refresh rotation, OAuth2/OIDC, and RBAC.', { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' }, 'AUTH & AUTHZ', [
          st('Password Hashing (Argon2id / bcrypt)', 'Salted slow hashing and timing-safe token comparisons.', 'left', 'AUTH & AUTHZ', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Stateful Sessions vs JWT + Refresh Rotation', 'Revocation tradeoffs, short expiry, and HttpOnly; Secure; SameSite.', 'left', 'AUTH & AUTHZ', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('OAuth 2.0 / OIDC Login Flows', 'Authorization Code + PKCE flow for third-party identity.', 'left', 'AUTH & AUTHZ', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('AuthN vs AuthZ (RBAC & Ownership Checks)', 'Preventing IDOR by checking resource.ownerId === user.id.', 'left', 'AUTH & AUTHZ', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Implement Signup, Login & Refresh Token Rotation', 'Enforce role and resource-ownership middleware.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Write IDOR Authorization Tests', 'Verify User A cannot read or mutate User B resources.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('7. Backend Security & OWASP Top 10 Defenses', 'SQLi, SSRF, IDOR, rate limiting, CORS, CSRF, body-size limits, and secret management.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'SECURITY', [
          st('SQLi, Command Injection & SSRF Prevention', 'Parameterized queries and URL/IP allowlists for server-side fetchers.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Rate Limiting & Brute-Force Protection', 'Token-bucket throttling per IP/user with 429 Retry-After.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('CORS, CSRF & Security Headers', 'Strict Access-Control-Allow-Origin, Helmet headers, and body size caps.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Secret Management & Audit Logs', 'Rotating keys, never logging credentials, and tracking sensitive actions.', 'left', 'SECURITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Add Rate Limiting & Security Headers Middleware', 'Verify 429 responses and CORS preflight behavior.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Run OWASP Checklist Against Your Endpoints', 'Test oversized payloads, bad origins, and SSRF URLs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
      ]),
      mod('Tier 2 · Should Master', 'Scale & reliability core: Redis caching, background queues, NoSQL/search, automated testing, observability, and Docker.', [
        tp('8. Caching with Redis & HTTP Cache Headers', 'Cache-aside, write-through, TTL jitter, cache stampede prevention, and HTTP ETag / Cache-Control.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'CACHING', [
          st('Cache-Aside Pattern & Invalidation', 'Read-miss -> DB -> populate Redis; explicit invalidation on writes.', 'left', 'CACHING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Stampede, Thundering Herd & TTL Jitter', 'Single-flight coalescing and randomized TTLs to protect DBs.', 'left', 'CACHING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Redis Data Structures Beyond Strings', 'Hashes, Sorted Sets (leaderboards/rate limiters), and Streams.', 'left', 'CACHING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('HTTP Cache-Control & ETags', 'Conditional 304 responses and CDN edge caching.', 'left', 'CACHING', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Cache a Hot Read Endpoint in Redis', 'Benchmark p95 latency and DB load before/after.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Implement Sliding-Window Rate Limiter in Redis', 'Use atomic ZSET / Lua script.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('9. Background Jobs, Queues & Event-Driven Workers', 'Task queues (BullMQ/Celery/Asynq), retries with exponential backoff, Dead-Letter Queues (DLQ), and Outbox pattern.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'QUEUES & WORKERS', [
          st('Decoupling Slow Work from HTTP Requests', 'Offloading emails, PDFs, webhooks, and AI calls to workers.', 'left', 'QUEUES & WORKERS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Retries, Exponential Backoff & DLQs', 'Idempotent job handlers and inspecting failed dead-letter jobs.', 'left', 'QUEUES & WORKERS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Transactional Outbox Pattern', 'Publishing events atomically alongside DB writes to avoid dual-write bugs.', 'left', 'QUEUES & WORKERS', { difficulty: 'advanced', hours: 0.5 }),
          st('Worker Concurrency & Graceful Drain', 'Finishing active jobs before scaling down worker pods.', 'left', 'QUEUES & WORKERS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Build an Idempotent Webhook Delivery Worker', 'Implement exponential backoff + DLQ.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Test Worker Crash & Retry Recovery', 'Verify no duplicate side effects when job replays.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('10. NoSQL & Full-Text Search Engines', 'Document (MongoDB), key-value/sorted-set (Redis), time-series, and search engines (Meilisearch/Elasticsearch/pg_trgm).', { difficulty: 'intermediate', hours: 2.5, badge: null }, 'NOSQL & SEARCH', [
          st('When NoSQL Fits Over Relational', 'Flexible schemas, high-velocity logs, leaderboards, and caching.', 'left', 'NOSQL & SEARCH', { difficulty: 'beginner', hours: 0.5 }),
          st('Document Modeling (Embedding vs Referencing)', 'Designing for query access patterns in MongoDB/DynamoDB.', 'left', 'NOSQL & SEARCH', { difficulty: 'intermediate', hours: 0.5 }),
          st('Inverted Indexes & Full-Text Search', 'Tokenization, stemming, typo tolerance, and faceted filtering.', 'left', 'NOSQL & SEARCH', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Add Typo-Tolerant Search Endpoint', 'Index items in Postgres FTS or Meilisearch.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Sync DB Updates to Search Index Asynchronously', 'Handle out-of-order updates via timestamps/versions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('11. Automated Testing (Unit, Integration & Load)', 'Testing business logic in isolation, real DB integration tests (Testcontainers), and load testing with k6.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'TESTING', [
          st('Unit Tests with Clean Fakes', 'Testing domain invariants fast without network or disk.', 'left', 'TESTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Integration Tests with Testcontainers', 'Testing real Postgres/Redis/migrations in isolated disposable containers.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Contract & API Schema Tests', 'Verifying responses match OpenAPI / Zod contracts.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5 }),
          st('Load & Stress Testing (k6)', 'Measuring throughput, p99 latency, and connection pool saturation.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Write an API Integration Suite + k6 Load Script', 'Verify 0% errors at 200+ RPS locally.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Run Integration Tests Against Ephemeral Test DB', 'Isolate tests cleanly so they can run in parallel.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('12. Observability (Structured Logs, Metrics & OTel)', 'JSON logs with correlation IDs, Prometheus RED metrics, OpenTelemetry tracing, and health/readiness probes.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'OBSERVABILITY', [
          st('Structured JSON Logging & Redaction', 'Logging requestId, userId, latency, and stripping passwords/tokens.', 'left', 'OBSERVABILITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('RED Metrics (Rate, Errors, Duration)', 'Prometheus counters and latency histograms (p50/p95/p99).', 'left', 'OBSERVABILITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Distributed Tracing (OpenTelemetry)', 'Propagating traceparent across HTTP -> DB -> Queue worker.', 'left', 'OBSERVABILITY', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Health (/healthz) vs Readiness (/readyz)', 'Distinguishing process liveness from DB/dependency readiness.', 'left', 'OBSERVABILITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Add /healthz, /readyz & OTel Request Tracing', 'Verify readiness fails when DB is unreachable.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Verify PII Redaction in Error Logs', 'Confirm Authorization headers and passwords never appear in logs.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('13. Docker, CI/CD & Production Deployment', 'Multi-stage Dockerfiles, non-root users, Docker Compose local stacks, and CI build/test/migrate pipelines.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'CONTAINERS & CI', [
          st('Multi-Stage Non-Root Dockerfiles', 'Small, secure images with layer caching for fast CI builds.', 'left', 'CONTAINERS & CI', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Docker Compose Local Parity', 'Running API + Worker + Postgres + Redis with healthchecks.', 'left', 'CONTAINERS & CI', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Zero-Downtime Migrations & Rollouts', 'Running backward-compatible migrations before shifting traffic.', 'left', 'CONTAINERS & CI', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('CI Quality Gates', 'Automated lint, typecheck, unit/integration tests, and image scan.', 'left', 'CONTAINERS & CI', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Dockerize API + Worker + Postgres + Redis', 'Wire healthchecks and depends_on in compose.yaml.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Add GitHub Actions CI for Tests + Docker Build', 'Run full integration suite on every PR.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Distributed & specialized backend: GraphQL/gRPC, WebSockets/SSE, resilience patterns, multi-tenancy, and capstone.', [
        tp('14. GraphQL & gRPC APIs', 'Schema-first GraphQL, DataLoader for N+1 prevention, gRPC Protobuf contracts, and streaming.', { difficulty: 'intermediate', hours: 2.5, badge: 'optional' }, 'GRAPHQL & GRPC', [
          st('GraphQL Schema & DataLoader Batching', 'Solving nested N+1 queries and query-depth limiting.', 'left', 'GRAPHQL & GRPC', { difficulty: 'intermediate', hours: 0.5 }),
          st('gRPC & Protobuf Contracts', 'Strongly-typed .proto services over HTTP/2.', 'left', 'GRAPHQL & GRPC', { difficulty: 'intermediate', hours: 0.5 }),
          st('Unary vs Streaming RPCs & Deadlines', 'Propagating timeouts across internal service calls.', 'left', 'GRAPHQL & GRPC', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Build a Small gRPC or GraphQL Endpoint', 'Compare payload size and type safety against REST.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Batch Nested Lookups with DataLoader', 'Verify SQL queries drop from N+1 to 2.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('15. Real-Time Backends (WebSockets, SSE & Pub/Sub)', 'Server-Sent Events for unidirectional feeds, WebSockets with Redis Pub/Sub for multi-instance fanout.', { difficulty: 'intermediate', hours: 2.5, badge: 'optional' }, 'REAL-TIME', [
          st('SSE (Server-Sent Events)', 'Lightweight HTTP streaming with automatic reconnect and Last-Event-ID.', 'left', 'REAL-TIME', { difficulty: 'beginner', hours: 0.5 }),
          st('WebSockets & Heartbeats', 'Full-duplex frames, ping/pong keepalives, and backpressure.', 'left', 'REAL-TIME', { difficulty: 'intermediate', hours: 0.5 }),
          st('Horizontal Fanout with Redis Pub/Sub', 'Broadcasting messages across multiple backend replicas.', 'left', 'REAL-TIME', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Build an SSE Live Notifications Endpoint', 'Stream job progress events to clients cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Fan Out WebSocket Messages Across 2 Instances', 'Use Redis Pub/Sub to bridge replicas.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('16. Resilience (Timeouts, Retries, Circuit Breakers, Bulkheads)', 'Preventing cascading failures when downstream APIs slow down or fail.', { difficulty: 'advanced', hours: 2.5, badge: 'optional' }, 'RESILIENCE', [
          st('Timeouts Everywhere', 'Connect, read, and total request budgets so slow downstreams never hang workers.', 'left', 'RESILIENCE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Jittered Exponential Backoff', 'Preventing synchronized retry storms on recovering services.', 'left', 'RESILIENCE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Circuit Breakers (Closed -> Open -> Half-Open)', 'Failing fast when downstream error rate spikes.', 'left', 'RESILIENCE', { difficulty: 'advanced', hours: 0.5 }),
          st('Bulkhead Isolation', 'Dedicated connection/thread pools per downstream dependency.', 'left', 'RESILIENCE', { difficulty: 'advanced', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Wrap a Downstream HTTP Call in a Circuit Breaker', 'Verify fallback behavior when dependency times out.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Test Retry Budget Under Simulated 50% Failure', 'Ensure retries do not amplify load > 2x.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
        ]),
        tp('17. File Uploads (S3 Presigned URLs) & Webhooks', 'Direct-to-object-storage uploads without proxying through API servers, and HMAC-signed webhooks.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'STORAGE & WEBHOOKS', [
          st('S3/R2 Presigned URLs', 'Offloading heavy binary uploads/downloads directly to object storage.', 'left', 'STORAGE & WEBHOOKS', { difficulty: 'intermediate', hours: 0.5 }),
          st('MIME, Size & Malware Validation', 'Enforcing content-length limits and post-upload verification.', 'left', 'STORAGE & WEBHOOKS', { difficulty: 'intermediate', hours: 0.5 }),
          st('HMAC Webhook Signing & Replay Checks', 'Verifying X-Signature with constant-time compare + timestamp window.', 'left', 'STORAGE & WEBHOOKS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Implement Presigned Upload + HMAC Webhook Endpoint', 'Verify signatures with constant-time comparison.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Reject Replayed Webhooks Older Than 5 Minutes', 'Test timestamp tolerance and idempotency key.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('18. Multi-Tenancy & Data Isolation', 'Shared-schema tenant_id + Postgres Row-Level Security (RLS) vs schema-per-tenant vs DB-per-tenant.', { difficulty: 'advanced', hours: 2.5, badge: 'optional' }, 'MULTI-TENANCY', [
          st('Isolation Models (Shared vs Schema vs DB)', 'Cost, noisy-neighbor, and compliance tradeoffs.', 'left', 'MULTI-TENANCY', { difficulty: 'intermediate', hours: 0.5 }),
          st('Postgres Row-Level Security (RLS)', 'Defense-in-depth policies enforcing tenant_id at the DB engine level.', 'left', 'MULTI-TENANCY', { difficulty: 'advanced', hours: 1 }),
          st('Per-Tenant Rate Limits & Quotas', 'Preventing one noisy tenant from starving others.', 'left', 'MULTI-TENANCY', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Enforce Tenant Isolation with Postgres RLS', 'Verify queries cannot read another tenant rows.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          st('Add Per-Tenant API Quota Middleware', 'Track usage in Redis per org_id.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('19. Read Replicas, Sharding & Capacity Planning', 'Read replicas, replication lag handling, sharding tradeoffs, and autoscaling triggers.', { difficulty: 'advanced', hours: 2, badge: 'optional' }, 'SCALE', [
          st('Read Replicas & Replication Lag', 'Routing read-your-own-writes to primary while offloading analytics.', 'left', 'SCALE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Partitioning & Horizontal Sharding', 'When vertical scaling + read replicas hit limits.', 'left', 'SCALE', { difficulty: 'advanced', hours: 0.5 }),
          st('Capacity Planning (Little Law & IOPS)', 'Estimating DB connections, Redis RAM, and worker concurrency.', 'left', 'SCALE', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Design a Capacity Plan for 10M Daily Requests', 'Estimate DB IOPS, Redis RAM, and worker concurrency.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Route Analytics Reads to Replica Safely', 'Keep auth/checkout reads on primary.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('20. Production Backend Capstone', 'Ship a containerized, tested, observable REST API with Postgres, Redis caching, background worker, auth, and CI.', { difficulty: 'intermediate', hours: 5, badge: 'recommended' }, 'CAPSTONE', [
          st('3-Layer Architecture, Auth & Security', 'Clean service/repo layers, migrations, JWT/session + RBAC, rate limits.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
          st('Redis Cache + Background Queue Worker', 'Cache-aside reads, idempotent worker with retries + DLQ.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Observability, Tests & Docker CI', 'Structured logs, /readyz, Testcontainers suite, and k6 load test.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build & Deploy a Multi-Tenant SaaS API + Worker', 'Pass integration tests, security checks, and 500-RPS k6 benchmark.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Write OpenAPI Docs & Operational Runbook', 'Document env vars, migrations, and rollback steps.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
      ]),
    ],
  }),
  tpl({
    id: 'fullstack',
    category: 'Development',
    title: 'Full-Stack Development',
    shortTitle: 'Full Stack',
    description: 'Complete Full-Stack Development roadmap divided into 3 priority tiers covering UI/TypeScript, shared contracts, REST/SSR, databases, auth, caching/jobs, testing, and CI/CD.',
    difficulty: 'intermediate',
    tags: ['web', 'frontend', 'backend', 'typescript', 'database', 'auth', 'deployment'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority full-stack core: semantic HTML/CSS, strict TypeScript, React/Next.js UI, REST/JSON APIs, relational DBs & migrations, shared validation, and auth.', [
        tp('1. Web Markup, Responsive CSS & Accessibility', 'Semantic HTML, Flexbox/Grid, responsive breakpoints, design tokens, and keyboard accessibility.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'UI CORE', [
          st('Semantic HTML & Native Controls', 'Landmarks (main, nav, header), accessible labels, and native forms.', 'left', 'UI CORE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Flexbox & CSS Grid Layouts', 'Responsive app shells, auto-fit card grids, and mobile-first breakpoints.', 'left', 'UI CORE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Design Tokens & Dark Mode', 'CSS custom properties (--bg, --text) and Tailwind theme scales.', 'left', 'UI CORE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Keyboard Nav & WCAG Contrast', ':focus-visible rings, modal focus traps, and 4.5:1 text contrast.', 'left', 'UI CORE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Responsive App Shell + Nav', 'Adapt cleanly from mobile drawer to desktop sidebar.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Audit Forms & Modals for Keyboard/a11y', 'Verify Tab order, Escape close, and aria-describedby errors.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('2. Strict TypeScript Across Client & Server', 'Shared DTO types, discriminated unions, generics, tsconfig strict mode, and ESLint/Prettier.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'TYPESCRIPT', [
          st('Shared Types & Monorepo Workspaces', 'Sharing request/response DTOs between UI and API without drift.', 'left', 'TYPESCRIPT', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Discriminated Unions & Narrowing', 'Modeling async UI states and API error envelopes safely.', 'left', 'TYPESCRIPT', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Async/Await & AbortController', 'Parallel Promise.all fetches, timeouts, and unknown error narrowing.', 'left', 'TYPESCRIPT', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Strict tsconfig & Linting', 'strictNullChecks, noUncheckedIndexedAccess, and ESLint/Prettier.', 'left', 'TYPESCRIPT', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Set Up a Shared types/ Workspace Package', 'Import API contracts cleanly in both frontend and backend.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Eliminate all any Types in API Client', 'Narrow unknown errors and validate response shapes.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('3. Component UI & Server State (React + Query)', 'Composable components, routing, forms, TanStack Query caching, and optimistic UI updates.', { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' }, 'FRONTEND', [
          st('Composable Components & Custom Hooks', 'Derived state during render, clean props, and reusable hooks.', 'left', 'FRONTEND', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Routing & URL Search Params', 'Layout routes, protected guards, and syncing filters to ?q=....', 'left', 'FRONTEND', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Server Cache (TanStack Query / SWR)', 'Automatic caching, stale-while-revalidate, and query invalidation.', 'left', 'FRONTEND', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Optimistic Updates & Rollback', 'Updating UI immediately and reverting cleanly on API failure.', 'left', 'FRONTEND', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a CRUD Dashboard with Optimistic Toggles', 'Sync filters to URL and invalidate cache on mutation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Add Loading Skeletons & Error Boundaries', 'Handle empty, loading, and retry states cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('4. Shared Schema Validation (Zod / Valibot)', 'Single source of truth for form validation, API request parsing, and env config.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'VALIDATION', [
          st('Single-Schema Client + Server Validation', 'Sharing Zod schemas between React Hook Form and API middleware.', 'left', 'VALIDATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Type Inference (z.infer<typeof Schema>)', 'Zero duplicate TypeScript interfaces for forms and payloads.', 'left', 'VALIDATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Structured Field Error Mapping', 'Returning field-level errors mapped directly to form inputs.', 'left', 'VALIDATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Startup Env Validation', 'Failing fast when DATABASE_URL or auth secrets are missing.', 'left', 'VALIDATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Share Zod Form + API Schemas', 'Return structured field errors mapped directly to form inputs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Validate process.env on Server Boot', 'Reject invalid port or missing secret at startup.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('5. Backend HTTP APIs & Layered Services', 'REST endpoints, middleware, pagination, idempotency, and clean controller/service/repo boundaries.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'BACKEND APIS', [
          st('Routes, Services & Repositories', 'Keeping business rules testable and independent of HTTP/DB.', 'left', 'BACKEND APIS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('REST Conventions & Status Codes', '200/201/204/400/401/403/404/409/422/429 semantics.', 'left', 'BACKEND APIS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Cursor Pagination & Filtering', 'Keyset cursors for live feeds and allowlisted sort fields.', 'left', 'BACKEND APIS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Error Envelopes & Idempotency Keys', 'Consistent { error, code, requestId } and safe POST retries.', 'left', 'BACKEND APIS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Typed REST API with OpenAPI', 'Implement CRUD, validation, and cursor pagination.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Add Centralized Error & Request-ID Middleware', 'Log structured errors without leaking stack traces.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('6. Relational Databases, ORMs & Migrations', 'PostgreSQL schema design, Drizzle/Prisma/SQL migrations, foreign keys, indexes, and N+1 prevention.', { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' }, 'DATABASES', [
          st('Normalized Schema & Constraints', 'Primary/foreign keys, unique indexes, TIMESTAMPTZ, and CHECKs.', 'left', 'DATABASES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Versioned Migrations (Drizzle / Prisma / SQL)', 'Safe repeatable schema evolution across local, staging, and prod.', 'left', 'DATABASES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('N+1 Elimination & Composite Indexes', 'Using JOINs/batching and EXPLAIN ANALYZE on slow endpoints.', 'left', 'DATABASES', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Atomic Transactions & Pooling', 'Multi-table ACID writes and bounded connection pools.', 'left', 'DATABASES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Model Users, Orgs & Items with Migrations', 'Run transactional writes and inspect generated SQL.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Fix an N+1 Query Path with EXPLAIN ANALYZE', 'Add composite index and verify query count drops.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('7. End-to-End Authentication & Authorization', 'Sessions (HttpOnly cookies) vs JWTs, OAuth2/social login, RBAC, and server-side ownership guards.', { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' }, 'AUTH', [
          st('Argon2/bcrypt Password Hashing', 'Salted hashing and timing-safe token comparisons.', 'left', 'AUTH', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('HttpOnly Session Cookies vs JWTs', 'CSRF SameSite protection, refresh rotation, and logout revocation.', 'left', 'AUTH', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('OAuth2 / OIDC Social Login', 'Authorization Code + PKCE callback handling on the server.', 'left', 'AUTH', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('RBAC & Ownership Guards (Anti-IDOR)', 'Verifying resource.ownerId === user.id on every API handler.', 'left', 'AUTH', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Implement Full Auth + Protected Routes', 'Wire signup, login, logout, and role-based admin guard.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Write Cross-User Authorization Tests', 'Verify User A gets 403/404 when accessing User B items.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
      ]),
      mod('Tier 2 · Should Master', 'Production full-stack capabilities: SSR/metaframeworks, Redis caching, queues, file uploads, real-time, and E2E testing.', [
        tp('8. Full-Stack Metaframeworks (Next.js / Remix / SvelteKit)', 'Server rendering (SSR), Server Actions / loaders, streaming, and BFF patterns.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'METAFRAMEWORKS', [
          st('CSR vs SSR vs SSG vs ISR', 'Choosing rendering modes per route based on SEO and data freshness.', 'left', 'METAFRAMEWORKS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('React Server Components & Server Actions', 'Fetching DB data securely on the server with zero client secret leakage.', 'left', 'METAFRAMEWORKS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Streaming & Suspense Fallbacks', 'Showing instant shells while slower data blocks stream in.', 'left', 'METAFRAMEWORKS', { difficulty: 'intermediate', hours: 0.5 }),
          st('Dynamic SEO, Sitemaps & OpenGraph', 'Generating metadata and canonical tags per dynamic route.', 'left', 'METAFRAMEWORKS', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Build an SSR Detail Page + Server Mutation', 'Revalidate cached data cleanly after form submit.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Add Dynamic OpenGraph Metadata & Sitemap', 'Verify social preview cards and robots.txt.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('9. Caching & Performance Across the Stack', 'HTTP Cache-Control/ETag, CDN caching, Redis query caching, and Core Web Vitals.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'PERFORMANCE', [
          st('Multi-Layer Caching (Browser -> CDN -> Redis)', 'Knowing what is safe to cache publicly vs per-user.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Redis Cache-Aside & Invalidation', 'TTL jitter, stampede prevention, and write-time invalidation.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Bundle Splitting & Lazy Loading', 'Dynamic import() for heavy charts/editors to keep initial JS slim.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Core Web Vitals (LCP, CLS, INP)', 'Optimizing hero images, font loading, and main-thread responsiveness.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Add Redis Caching + HTTP ETag to Hot Endpoint', 'Verify cache hit ratio and p95 latency improvement.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Run Lighthouse & Bundle Analyzer Pass', 'Cut initial JS bundle and eliminate layout shifts.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('10. Background Jobs, Webhooks & Emails', 'Async queues for emails/PDFs, idempotent webhook receivers (Stripe), and scheduled cron jobs.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'JOBS & WEBHOOKS', [
          st('Async Job Queues (BullMQ / Trigger.dev)', 'Keeping HTTP responses fast by offloading emails, PDFs, and exports.', 'left', 'JOBS & WEBHOOKS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Retries, Exponential Backoff & DLQs', 'Handling transient third-party failures without losing jobs.', 'left', 'JOBS & WEBHOOKS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Signed Webhooks & Replay Protection', 'Verifying HMAC signatures with constant-time compare + timestamps.', 'left', 'JOBS & WEBHOOKS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Idempotent Event Processing', 'Storing processed webhook event_id to prevent duplicate side effects.', 'left', 'JOBS & WEBHOOKS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build an Idempotent Stripe/Webhook Handler', 'Verify signature, store event ID, and enqueue receipt email.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Test Duplicate Webhook Delivery', 'Confirm second delivery returns 200 without re-charging or re-emailing.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('11. Object Storage & Direct File Uploads', 'S3 / Cloudflare R2 presigned URLs, MIME/size validation, and CDN-backed asset delivery.', { difficulty: 'intermediate', hours: 2.5, badge: null }, 'FILE UPLOADS', [
          st('Presigned Upload Flow', 'Client -> API signs URL -> Client PUTs directly to S3/R2 -> API saves key.', 'left', 'FILE UPLOADS', { difficulty: 'intermediate', hours: 0.5 }),
          st('MIME, Extension & Size Restrictions', 'Enforcing content-length-range and allowlisted types in presigned policies.', 'left', 'FILE UPLOADS', { difficulty: 'intermediate', hours: 0.5 }),
          st('Private vs Public Asset Access', 'Serving private docs via short-lived presigned GET URLs.', 'left', 'FILE UPLOADS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Implement Avatar / Document Upload Flow', 'Validate file type/size and show upload progress bar.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Serve Private PDFs via Short-Lived Presigned GET', 'Verify expired URLs return 403.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('12. Real-Time Updates (SSE & WebSockets)', 'Server-Sent Events for live feeds/AI streaming, WebSockets for collaborative/chat features.', { difficulty: 'intermediate', hours: 2.5, badge: null }, 'REAL-TIME', [
          st('SSE vs WebSockets Tradeoffs', 'Lightweight HTTP SSE for server-to-client streams vs bidirectional WS.', 'left', 'REAL-TIME', { difficulty: 'intermediate', hours: 0.5 }),
          st('Reconnects & Last-Event-ID', 'Handling flaky mobile networks gracefully without missing events.', 'left', 'REAL-TIME', { difficulty: 'intermediate', hours: 0.5 }),
          st('Multi-Instance Fanout (Redis Pub/Sub)', 'Delivering live events when API runs across multiple containers.', 'left', 'REAL-TIME', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Stream Live Job Status or Chat with SSE', 'Handle reconnects and auth cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Broadcast Room Updates via WebSockets + Redis', 'Verify messages sync across two browser tabs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('13. Automated Testing (Vitest + Integration + Playwright)', 'Unit tests for domain logic, API integration tests, and Playwright E2E user journeys.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'TESTING', [
          st('Unit Tests (Vitest / Testing Library)', 'Fast isolated tests for business rules, hooks, and UI components.', 'left', 'TESTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('API Integration Tests (Real DB)', 'Testing routes, auth, and SQL migrations against ephemeral Postgres.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Playwright E2E User Journeys', 'Testing signup, login, CRUD, and error recovery in a real browser.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Write Playwright E2E for Auth + CRUD Flow', 'Run against a seeded test database in CI.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Add API Integration Tests in CI', 'Verify migrations + endpoints pass on every PR.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('14. CI/CD, Preview Environments & Telemetry', 'GitHub Actions, preview deploys, Sentry error tracking, structured logs, and uptime alerts.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'SHIP & OPERATE', [
          st('CI Quality Gates (Lint, Typecheck, Tests, Build)', 'Blocking broken PRs before merge.', 'left', 'SHIP & OPERATE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('PR Preview Environments', 'Testing full-stack changes on isolated per-PR URLs.', 'left', 'SHIP & OPERATE', { difficulty: 'intermediate', hours: 0.5 }),
          st('End-to-End Observability (Sentry + Request IDs)', 'Correlating frontend crashes with backend structured error logs.', 'left', 'SHIP & OPERATE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Set Up Full CI/CD Pipeline + Error Tracking', 'Deploy frontend + API + DB with automated checks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Verify Source Maps & Request-ID Correlation', 'Trigger a test error and trace from UI to API log.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Scale & SaaS polish: type-safe RPC (tRPC), multi-tenancy, edge/serverless tradeoffs, security/backups, and capstone.', [
        tp('15. End-to-End Type-Safe RPC (tRPC / GraphQL Codegen)', 'Zero-codegen client-server inference with tRPC or typed GraphQL/OpenAPI clients.', { difficulty: 'intermediate', hours: 2.5, badge: 'optional' }, 'TYPED RPC', [
          st('tRPC Router & React Query Integration', 'Instant end-to-end autocomplete from DB query to React hook.', 'left', 'TYPED RPC', { difficulty: 'intermediate', hours: 0.5 }),
          st('OpenAPI Codegen for Public/Mobile APIs', 'When language-agnostic OpenAPI beats TypeScript-only tRPC.', 'left', 'TYPED RPC', { difficulty: 'intermediate', hours: 0.5 }),
          st('Input/Output Schema Boundaries', 'Validating inputs and stripping sensitive DB fields in outputs.', 'left', 'TYPED RPC', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Wire a tRPC Router + React Query Client', 'Experience instant autocomplete from DB to UI.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Verify Output DTO Stripping', 'Confirm passwordHash is never returned to client types.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('16. Multi-Tenancy, Teams & Invitations', 'Organization workspaces, invite tokens, role permissions, and Postgres Row-Level Security.', { difficulty: 'advanced', hours: 2.5, badge: 'optional' }, 'MULTI-TENANCY', [
          st('Workspace & Membership Modeling', 'Users, Organizations, Memberships, and per-org Roles.', 'left', 'MULTI-TENANCY', { difficulty: 'intermediate', hours: 0.5 }),
          st('Signed Invite Tokens & Expiry', 'Email invite links with role assignment and one-time redemption.', 'left', 'MULTI-TENANCY', { difficulty: 'intermediate', hours: 0.5 }),
          st('Postgres Row-Level Security (RLS)', 'Enforcing org_id isolation at the database layer.', 'left', 'MULTI-TENANCY', { difficulty: 'advanced', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Add Team Workspaces + Invite Link Flow', 'Enforce tenant scoping in queries and RLS.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
          st('Test Cross-Workspace Isolation', 'Verify Org A member cannot query Org B resources.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('17. Edge, Serverless & Container Tradeoffs', 'Cold starts, connection pooling limits in serverless, Edge middleware, and long-lived containers.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'HOSTING', [
          st('Serverless vs Long-Running Containers', 'Choosing based on WebSockets, background jobs, and steady traffic.', 'left', 'HOSTING', { difficulty: 'intermediate', hours: 0.5 }),
          st('Serverless DB Pooling (PgBouncer / HTTP Drivers)', 'Preventing connection exhaustion across 500 lambda invocations.', 'left', 'HOSTING', { difficulty: 'intermediate', hours: 0.5 }),
          st('Edge Middleware Use Cases', 'Fast auth redirects, geo-routing, and A/B cookies at the edge.', 'left', 'HOSTING', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Benchmark Cold Start & DB Pool Behavior', 'Configure HTTP/serverless-friendly DB pooling.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('18. Full-Stack Security Audit & Backups', 'CSP, CSRF, secret rotation, automated DB backups + restore drills, and dependency scanning.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'SECURITY & BACKUPS', [
          st('Production Security Checklist', 'CSP, HSTS, rate limits, secret rotation, and Dependabot.', 'left', 'SECURITY & BACKUPS', { difficulty: 'intermediate', hours: 0.5 }),
          st('Automated DB Snapshots & Point-in-Time Recovery', 'Why untested backups are not backups.', 'left', 'SECURITY & BACKUPS', { difficulty: 'intermediate', hours: 0.5 }),
          st('Incident Runbook & Rollback Plan', 'Fast revert steps for bad deploys or bad migrations.', 'left', 'SECURITY & BACKUPS', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Test a Full DB Backup & Restore Drill', 'Verify recovery time and data integrity.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('19. Feature Flags, Analytics & A/B Experiments', 'Gradual rollouts, funnel analytics, and privacy-respecting product telemetry.', { difficulty: 'beginner', hours: 2, badge: 'optional' }, 'PRODUCT GROWTH', [
          st('Feature Flags (Server + Client)', 'Decoupling code deploys from customer feature launches.', 'left', 'PRODUCT GROWTH', { difficulty: 'beginner', hours: 0.5 }),
          st('Privacy-Safe Product Analytics', 'Tracking activation funnels without leaking PII.', 'left', 'PRODUCT GROWTH', { difficulty: 'beginner', hours: 0.5 }),
          st('Kill Switches for Expensive Features', 'Disabling non-critical AI/heavy features under traffic spikes.', 'left', 'PRODUCT GROWTH', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Gate a New Feature Behind Server+Client Flag', 'Roll out to 10% of workspaces.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('20. Full-Stack SaaS Capstone', 'Launch a complete, deployed SaaS MVP with auth, Postgres + migrations, background jobs, file upload, E2E tests, and CI.', { difficulty: 'advanced', hours: 5, badge: 'recommended' }, 'CAPSTONE', [
          st('Shared TS/Zod Contracts & Accessible UI', 'Responsive React/Next.js app, optimistic UX, and a11y.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
          st('Secure API, Postgres & Async Jobs', 'Auth + RBAC, migrations, Redis cache, and webhook/email worker.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
          st('Vitest + Playwright E2E + Live Deploy', 'Automated CI pipeline, telemetry, and live production URL.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Ship a Multi-User SaaS App (Issue Tracker / Booking)', 'Include auth, CRUD, background email/job, and live URL.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
          st('Write Architecture README & Runbook', 'Document local setup, env vars, and CI checks.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
      ]),
    ],
  }),
  tpl({
    id: 'android',
    category: 'Development',
    title: 'Android Development',
    shortTitle: 'Android',
    description: 'Complete Android Development roadmap divided into 3 priority tiers covering Kotlin, Jetpack Compose, Material 3, MVVM, Room, Retrofit/Ktor, Hilt DI, and Play Store release.',
    difficulty: 'intermediate',
    tags: ['mobile', 'android', 'kotlin', 'compose', 'jetpack', 'room', 'hilt'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority Android core: Android Studio & Gradle, Kotlin essentials, Activity & lifecycle, Jetpack Compose, Material 3, state & ViewModel, and Navigation.', [
        tp('1. Android Studio, Gradle & Project Structure', 'APK vs AAB, AndroidManifest.xml, Gradle Version Catalogs (libs.versions.toml), Logcat, and Emulator.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'SETUP', [
          st('AndroidManifest.xml & Permissions', 'Declaring app entrypoints, SDK levels, and runtime permissions.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Gradle Version Catalogs (libs.versions.toml)', 'Centralizing library versions and plugins cleanly.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('APK vs Android App Bundle (AAB)', 'Why Play Store requires AAB for per-device split delivery.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Logcat & Layout Inspector', 'Filtering logs by tag/PID and inspecting Compose bounds.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Create a Compose App with Version Catalogs', 'Run on emulator and inspect logs in Logcat.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Use adb CLI for Install & Log Filtering', 'Run adb logcat and adb shell commands.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('2. Activity, Process Death & App Lifecycle', 'onCreate-onDestroy, configuration changes (rotation), process death, and SavedStateHandle.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'LIFECYCLE', [
          st('Activity & Lifecycle Callbacks', 'onCreate, onStart, onResume, onPause, onStop, onDestroy.', 'left', 'LIFECYCLE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Configuration Changes & ViewModel Survival', 'Why rotation recreates Activity while ViewModel survives.', 'left', 'LIFECYCLE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('rememberSaveable vs remember', 'Preserving scroll/input across rotation and process death.', 'left', 'LIFECYCLE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Process Death & SavedStateHandle', 'Surviving OS background kills without losing user input.', 'left', 'LIFECYCLE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Test Configuration Change & Process Death', 'Use "Don’t keep activities" / adb shell am kill to verify state survival.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Persist Search Query in SavedStateHandle', 'Verify query survives background process kill.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('3. Jetpack Compose Core & Layouts', '@Composable, Column/Row/Box, Modifier order, LazyColumn/LazyRow, and previews.', { difficulty: 'beginner', hours: 3.5, badge: 'recommended' }, 'COMPOSE UI', [
          st('Declarative @Composable Thinking', 'UI as a function of state and slot-based APIs.', 'left', 'COMPOSE UI', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Column, Row, Box & Constraint Basics', 'Arrangement, alignment, weight(1f), and Arrangement.spacedBy.', 'left', 'COMPOSE UI', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Modifier Order & Chaining', 'How padding before vs after background/clickable changes hitboxes.', 'left', 'COMPOSE UI', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('LazyColumn & LazyVerticalGrid', 'Keyed items (key = { it.id }) and contentType for smooth 60fps scrolling.', 'left', 'COMPOSE UI', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Feed Screen with LazyColumn & @Preview', 'Support light/dark previews and contentType.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Fix a Modifier Order Click-Target Bug', 'Ensure clickable covers full padded card cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('4. Material 3, Theming & Accessibility', 'Material 3 ColorScheme, dynamic color, Scaffold, TopAppBar, NavigationBar, and TalkBack/touch targets.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'MATERIAL 3 & A11Y', [
          st('Material 3 ColorScheme & Dynamic Color', 'Typography, shapes, dark mode, and Material You wallpaper palettes.', 'left', 'MATERIAL 3 & A11Y', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Edge-to-Edge & WindowInsets', 'Drawing behind system bars cleanly with enableEdgeToEdge() and imePadding.', 'left', 'MATERIAL 3 & A11Y', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Scaffold, TopAppBar & NavigationBar', 'Standard Material 3 app chrome and SnackbarHost.', 'left', 'MATERIAL 3 & A11Y', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('TalkBack & 48dp Touch Targets', 'contentDescription, semantics(mergeDescendants), and font scaling.', 'left', 'MATERIAL 3 & A11Y', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Enable Edge-to-Edge + Dynamic Dark Theme', 'Verify WindowInsets and TalkBack labels.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Audit Screen with Accessibility Scanner', 'Fix small touch targets and missing icon descriptions.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('5. State Management, ViewModel & UDF', 'Unidirectional Data Flow (UDF), state hoisting, remember vs ViewModel, StateFlow, and collectAsStateWithLifecycle.', { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' }, 'STATE & MVVM', [
          st('State Hoisting & Stateless Composables', 'Keeping UI components pure and previewable by hoisting state.', 'left', 'STATE & MVVM', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Unidirectional Data Flow (UDF)', 'Events flow up to ViewModel; immutable UiState flows down.', 'left', 'STATE & MVVM', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('ViewModel + StateFlow', 'Modeling Loading | Content | Error sealed UI state cleanly.', 'left', 'STATE & MVVM', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('collectAsStateWithLifecycle()', 'Stopping upstream flows automatically when app goes to background.', 'left', 'STATE & MVVM', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Search + Filter ViewModel with StateFlow', 'Model Loading | Content | Error sealed UI state.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Create Stateless Previewable Card & Form Composables', 'Preview every sealed UiState variant in Android Studio.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('6. Type-Safe Navigation Compose', 'NavHost, NavController, type-safe @Serializable routes, back-stack handling, and deep links.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'NAVIGATION', [
          st('Type-Safe @Serializable Routes', 'Passing typed arguments safely without brittle string URLs.', 'left', 'NAVIGATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Back Stack, popUpTo & singleTop', 'Preventing duplicate screens and clearing auth screens after login.', 'left', 'NAVIGATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Bottom Bar + Nested Navigation Graphs', 'Preserving tab scroll state with saveState/restoreState.', 'left', 'NAVIGATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Deep Links & Intent Filters', 'Opening specific screens directly from notifications or URLs.', 'left', 'NAVIGATION', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Wire a 3-Tab App with Detail Screen & Deep Link', 'Test back-stack popping and deep-link intents.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('7. Coroutines & Side Effects in Compose', 'viewModelScope, LaunchedEffect, rememberCoroutineScope, and DisposableEffect.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'COROUTINES & EFFECTS', [
          st('viewModelScope & Structured Concurrency', 'Auto-canceling network/DB jobs when ViewModel clears.', 'left', 'COROUTINES & EFFECTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('LaunchedEffect & Key Restarts', 'Triggering suspend side effects cleanly on key changes.', 'left', 'COROUTINES & EFFECTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('rememberCoroutineScope & DisposableEffect', 'User-triggered animations/scrolls and cleaning up listeners.', 'left', 'COROUTINES & EFFECTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('One-Shot UI Events (Snackbars / Navigation)', 'Avoiding Channel event drops or replay bugs on rotation.', 'left', 'COROUTINES & EFFECTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Show Snackbar & Navigate on One-Shot Event', 'Consume UI events cleanly without replay on rotation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Register & Clean Up a System Listener with DisposableEffect', 'Verify onDispose unregisters cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
      ]),
      mod('Tier 2 · Should Master', 'Data & production Android: Networking (Retrofit/Ktor), Room local DB, Offline-First, Hilt DI, WorkManager, and Testing.', [
        tp('8. Networking (Retrofit / Ktor & OkHttp)', 'REST calls with suspend functions, kotlinx.serialization, OkHttp interceptors, and Coil image loading.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'NETWORKING', [
          st('Retrofit / Ktor + kotlinx.serialization', 'Typed suspend API interfaces and compile-time JSON parsing.', 'left', 'NETWORKING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('OkHttp Interceptors & Auth Refresh', 'Attaching Bearer tokens, timeouts, and logging in debug only.', 'left', 'NETWORKING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Mapping Network Errors to Domain Results', 'Separating IOException, 4xx/5xx HttpException, and parse errors.', 'left', 'NETWORKING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Async Images with Coil', 'Memory/disk caching, placeholders, and crossfade in Compose.', 'left', 'NETWORKING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Paginated API Client + Coil Grid', 'Map network errors into user-friendly retry states.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Add an OkHttp Auth Interceptor', 'Inject token from DataStore/Encrypted prefs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('9. Local Persistence (Room DB & DataStore)', '@Entity, @Dao returning Flow<List<T>>, schema migrations, and Preferences/Proto DataStore.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'PERSISTENCE', [
          st('Room Entities, DAOs & Reactive Flow', 'Single source of truth that auto-updates UI on DB writes.', 'left', 'PERSISTENCE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Room Migrations & TypeConverters', 'Safe schema upgrades without fallbackToDestructiveMigration().', 'left', 'PERSISTENCE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Offline-First Repository Pattern', 'UI observes Room Flow; network syncs into Room in background.', 'left', 'PERSISTENCE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Preferences DataStore vs SharedPreferences', 'Async, type-safe storage without main-thread ANRs.', 'left', 'PERSISTENCE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build an Offline-Capable Bookmark Cache with Room', 'Sync API responses into Room and observe via Flow.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Write a Room Migration Test (v1 -> v2)', 'Verify existing rows survive schema upgrade.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('10. Dependency Injection with Hilt', '@HiltAndroidApp, @AndroidEntryPoint, @HiltViewModel, @Module/@Provides/@Binds, and scopes.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'HILT DI', [
          st('Hilt Setup (@HiltAndroidApp / @HiltViewModel)', 'Automatic ViewModel factory generation and Activity injection.', 'left', 'HILT DI', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('@Provides vs @Binds Modules', 'Providing third-party Retrofit/Room vs binding interfaces cleanly.', 'left', 'HILT DI', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Component Scopes (@Singleton, @ViewModelScoped)', 'Matching object lifetimes to avoid memory bloat.', 'left', 'HILT DI', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Testing with @TestInstallIn', 'Swapping real network modules for fakes in instrumented tests.', 'left', 'HILT DI', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Wire Network, Room & Repository with Hilt', 'Swap real API for a @TestInstallIn fake in tests.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('11. Background Work (WorkManager) & Notifications', 'Deferrable guaranteed background sync with constraints (network/charging), periodic work, and notification channels.', { difficulty: 'intermediate', hours: 2.5, badge: null }, 'WORKMANAGER', [
          st('CoroutineWorker & WorkConstraints', 'Surviving app restarts and Doze mode with NetworkType.CONNECTED.', 'left', 'WORKMANAGER', { difficulty: 'intermediate', hours: 0.5 }),
          st('OneTime vs PeriodicWork & Backoff', 'Unique work policies (KEEP/REPLACE) and exponential retry.', 'left', 'WORKMANAGER', { difficulty: 'intermediate', hours: 0.5 }),
          st('Notification Channels & Importance', 'Creating channels and deep-linking PendingIntents.', 'left', 'WORKMANAGER', { difficulty: 'beginner', hours: 0.5 }),
          st('Runtime Permissions (POST_NOTIFICATIONS)', 'In-context rationale and graceful handling when denied.', 'left', 'WORKMANAGER', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Schedule Periodic Offline Sync with WorkManager', 'Enforce NetworkType.CONNECTED constraint.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Request Notification Permission Contextually', 'Show rationale before launching system prompt.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('12. Testing Android (Unit, Compose UI & Screenshot)', 'JUnit + runTest + Turbine for ViewModels, createComposeRule UI tests, and Roborazzi/Paparazzi.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'TESTING', [
          st('Unit Testing ViewModels (runTest + Turbine)', 'Testing StateFlow emissions with MainDispatcherRule.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Room In-Memory DB Tests', 'Testing SQL queries and DAOs fast on JVM/Robolectric or device.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Compose UI Testing (createComposeRule)', 'Asserting onNodeWithText, performClick, and semantics.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Screenshot Regression Testing', 'Catching visual layout regressions in PRs with Roborazzi/Paparazzi.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Write ViewModel + Compose UI Test Suite', 'Verify loading, success, and retry-on-error flows.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('13. Security, ProGuard/R8 & Play Store Release', 'Code shrinking & obfuscation (R8), Keystore/Encrypted storage, app signing, and Play Console tracks.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'RELEASE', [
          st('R8 Shrinking, Obfuscation & Keep Rules', 'Reducing AAB size and keeping @Serializable / reflection classes.', 'left', 'RELEASE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Android Keystore & Secure Token Storage', 'Encrypting sensitive tokens and never hardcoding API keys in APK.', 'left', 'RELEASE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Play App Signing & Release Tracks', 'Internal testing -> Closed -> Production staged rollouts.', 'left', 'RELEASE', { difficulty: 'beginner', hours: 0.5 }),
          st('Play Vitals & Crashlytics', 'Monitoring ANR rate, crash-free users, and slow frames.', 'left', 'RELEASE', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Build a Signed Release AAB with R8 Enabled', 'Verify release build works without missing-class crashes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Inspect Decompiled Release APK', 'Confirm code is obfuscated and no secrets are embedded.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Senior Android craft: Compose performance, multi-module architecture, Paging 3, Baseline Profiles, and capstone.', [
        tp('14. Compose Performance & Stability', 'Skippability, @Stable/@Immutable, strong skipping mode, derivedStateOf, and Layout Inspector recomposition counts.', { difficulty: 'advanced', hours: 2.5, badge: 'optional' }, 'PERFORMANCE', [
          st('3 Phases (Composition -> Layout -> Drawing)', 'Deferring state reads to lambda modifiers (Modifier.offset { ... }).', 'left', 'PERFORMANCE', { difficulty: 'advanced', hours: 0.5 }),
          st('Stability, @Immutable & Strong Skipping', 'Preventing unnecessary recomposition of unchanged list items.', 'left', 'PERFORMANCE', { difficulty: 'advanced', hours: 0.5 }),
          st('derivedStateOf for Thresholds', 'Converting fast scroll-index changes into rare boolean changes.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Profile & Fix Unnecessary Recompositions', 'Use derivedStateOf and Layout Inspector counters.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Compare LazyColumn Scroll Jank in Release Build', 'Verify smooth 60/120fps scrolling.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('15. Multi-Module Architecture & Convention Plugins', ':core:* and :feature:* modules, Gradle build speed, and build-logic convention plugins.', { difficulty: 'advanced', hours: 2.5, badge: 'optional' }, 'MODULARIZATION', [
          st('Feature vs Core Module Graph', 'Preventing circular dependencies and enabling parallel Gradle builds.', 'left', 'MODULARIZATION', { difficulty: 'advanced', hours: 0.5 }),
          st('API vs Impl Separation', 'Hiding Room/Retrofit details behind repository interfaces.', 'left', 'MODULARIZATION', { difficulty: 'intermediate', hours: 0.5 }),
          st('build-logic Convention Plugins', 'Sharing Compose/Hilt/Kotlin Gradle config without copy-paste.', 'left', 'MODULARIZATION', { difficulty: 'advanced', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Extract :core:network and :feature:home Modules', 'Share Gradle config with a convention plugin.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
        ]),
        tp('16. Baseline Profiles, App Startup & Memory Profiling', 'Macrobenchmark + Baseline Profiles for AOT-compiled startup, LeakCanary, and StrictMode.', { difficulty: 'advanced', hours: 2, badge: 'optional' }, 'PROFILING', [
          st('Baseline Profiles & AOT Compilation', 'Eliminating cold-start JIT warm-up jank on first launch.', 'left', 'PROFILING', { difficulty: 'advanced', hours: 0.5 }),
          st('LeakCanary & StrictMode', 'Catching Activity/Fragment leaks and accidental main-thread disk I/O.', 'left', 'PROFILING', { difficulty: 'intermediate', hours: 0.5 }),
          st('Macrobenchmark Startup Timing', 'Measuring TTID (Time to Initial Display) and TTFD.', 'left', 'PROFILING', { difficulty: 'advanced', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Run LeakCanary & Android Studio Profiler', 'Verify zero Activity/ViewModel memory leaks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('17. Paging 3 & RemoteMediator', 'Infinite scrolling lists backed by Room + Network RemoteMediator.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'PAGING', [
          st('PagingSource & Pager Config', 'Page size, prefetchDistance, and LazyPagingItems in Compose.', 'left', 'PAGING', { difficulty: 'intermediate', hours: 0.5 }),
          st('RemoteMediator (Network + Room)', 'Caching paged feeds offline seamlessly.', 'left', 'PAGING', { difficulty: 'advanced', hours: 0.5 }),
          st('LoadState Append/Refresh Footers', 'Showing inline loading spinners and retry buttons.', 'left', 'PAGING', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Implement Paged Feed with Pull-to-Refresh', 'Handle append loading spinners and retry footers.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('18. Deep Links, App Links & Widgets (Glance)', 'Verified HTTPS App Links (assetlinks.json) and Compose-style home screen widgets with Glance.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'INTEGRATIONS', [
          st('Verified Android App Links', 'Hosting assetlinks.json so URLs open directly without disambiguation.', 'left', 'INTEGRATIONS', { difficulty: 'intermediate', hours: 0.5 }),
          st('Jetpack Glance App Widgets', 'Building reactive home-screen widgets with Compose-like APIs.', 'left', 'INTEGRATIONS', { difficulty: 'intermediate', hours: 0.5 }),
          st('App Shortcuts & Share Targets', 'Static/dynamic launcher shortcuts and receiving shared text/images.', 'left', 'INTEGRATIONS', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Test Deep Links via adb shell am start', 'Verify back-stack synthesis to detail screen.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('19. Adaptive Layouts (Foldables & Tablets)', 'WindowSizeClass, ListDetailPaneScaffold, and responsive navigation rails.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'ADAPTIVE UI', [
          st('WindowSizeClass (Compact / Medium / Expanded)', 'Adapting layouts to screen width rather than "isTablet" flags.', 'left', 'ADAPTIVE UI', { difficulty: 'intermediate', hours: 0.5 }),
          st('NavigationSuiteScaffold (Bar -> Rail)', 'Automatically switching bottom bar to navigation rail on tablets.', 'left', 'ADAPTIVE UI', { difficulty: 'intermediate', hours: 0.5 }),
          st('ListDetailPaneScaffold', 'Two-pane master-detail on foldables and tablets.', 'left', 'ADAPTIVE UI', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Make a Master-Detail Screen Adaptive', 'Show side-by-side panes on expanded widths.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('20. Production Android Capstone', 'Build an offline-first Jetpack Compose app with Room, Retrofit/Ktor, Hilt, Navigation, WorkManager sync, and UI/unit tests.', { difficulty: 'intermediate', hours: 4.5, badge: 'recommended' }, 'CAPSTONE', [
          st('Clean MVVM + Offline-First Architecture', 'Room single source of truth, Hilt DI, Material 3, and type-safe nav.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
          st('Background Sync & Accessibility', 'WorkManager periodic sync, dark mode, edge-to-edge, TalkBack.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Tests & Release Readiness', 'ViewModel + Compose tests and signed R8 release AAB.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Ship an Offline-First News/Finance/Habit App', 'Include dark mode, TalkBack labels, and full test suite.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Verify R8 Release AAB & Zero Leaks', 'Test signed release build on emulator/device.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
      ]),
    ],
  }),
  tpl({
    id: 'ios',
    category: 'Development',
    title: 'iOS Development',
    shortTitle: 'iOS',
    description: 'Complete iOS Development roadmap divided into 3 priority tiers covering SwiftUI, state & Observation, NavigationStack, Swift Concurrency, SwiftData, networking, and App Store release.',
    difficulty: 'intermediate',
    tags: ['mobile', 'ios', 'swift', 'swiftui', 'xcode', 'swiftdata', 'appstore'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority iOS core: Xcode & Simulators, SwiftUI views & layout, State & Observation, NavigationStack, Lists/Forms, Dynamic Type/VoiceOver, and URLSession.', [
        tp('1. Xcode, Simulators & App Lifecycle', 'Xcode workspace, Info.plist, capabilities, @main App protocol, ScenePhase, and SwiftPM.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'SETUP', [
          st('App, WindowGroup & ScenePhase', 'Handling active, inactive, and background lifecycle transitions.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Info.plist & Signing Capabilities', 'Configuring camera/location usage descriptions and entitlements.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Xcode Previews & SwiftPM', 'Fast #Preview iterations and adding Swift Package dependencies.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('View Hierarchy & Memory Graph Debugger', 'Inspecting 3D view frames and retain cycles visually.', 'left', 'SETUP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Create an iOS App with SwiftPM Dependencies', 'Log ScenePhase transitions and inspect View Hierarchy.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('2. SwiftUI Views, Stacks & Layout System', 'VStack/HStack/ZStack, Grid, ScrollView, LazyVStack, Spacer, frame, and padding order.', { difficulty: 'beginner', hours: 3, badge: 'recommended' }, 'SWIFTUI LAYOUT', [
          st('3-Step SwiftUI Layout Negotiation', 'Parent proposes size -> child chooses size -> parent places child.', 'left', 'SWIFTUI LAYOUT', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('VStack, HStack, ZStack & Grid', 'Spacing, alignment guides, overlay/background, and Spacer.', 'left', 'SWIFTUI LAYOUT', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Modifier Order (padding vs background vs frame)', 'Why modifier sequence changes visual borders and tap areas.', 'left', 'SWIFTUI LAYOUT', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Safe Areas & Lazy Grids', 'safeAreaInset, LazyVStack, and adaptive LazyVGrid columns.', 'left', 'SWIFTUI LAYOUT', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Responsive Profile + Card Grid View', 'Adapt cleanly across iPhone SE, Pro Max, and iPad.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('3. State Management (@State, @Binding, @Observable)', 'Source of truth, @State for local value state, @Binding two-way links, @Observable models, and @Environment.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'STATE', [
          st('Single Source of Truth (@State vs @Binding)', 'When a view owns state vs borrows a mutable binding from parent.', 'left', 'STATE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('@Observable Macro (iOS 17+)', 'Fine-grained property tracking on reference models.', 'left', 'STATE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('@Bindable & @Environment', 'Creating bindings to @Observable objects and injecting dependencies.', 'left', 'STATE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Extracting Subviews for Clean Re-Renders', 'Keeping view bodies small so SwiftUI diffs efficiently.', 'left', 'STATE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Multi-Control Filter Sheet with @Observable', 'Pass shared filter state cleanly via @Environment.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('4. Navigation (NavigationStack, TabView, Sheets)', 'Value-based NavigationStack + navigationDestination(for:), NavigationPath, sheets, and alerts.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'NAVIGATION', [
          st('Data-Driven NavigationStack', 'Pushing typed Hashable routes with navigationDestination(for:).', 'left', 'NAVIGATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Programmatic NavigationPath', 'Deep linking, pop-to-root, and restoring navigation state.', 'left', 'NAVIGATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('TabView & Per-Tab NavigationStacks', 'Keeping independent navigation stacks inside each tab.', 'left', 'NAVIGATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Sheets, Popovers & Confirmation Dialogs', 'sheet(item:), presentationDetents, and @Environment(\.dismiss).', 'left', 'NAVIGATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Wire a 3-Tab App with NavigationPath Deep Linking', 'Support programmatic pop-to-root and sheet presentation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('5. Lists, Forms, Search & SF Symbols', 'List with Identifiable, swipe actions, .searchable, Form sections, and SF Symbols rendering modes.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'LISTS & FORMS', [
          st('List, ForEach & Identifiable', 'Stable identity for smooth insert/delete animations and swipeActions.', 'left', 'LISTS & FORMS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('.searchable & Scope Filtering', 'Native iOS search bar integration and suggestions.', 'left', 'LISTS & FORMS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Form Controls & @FocusState', 'Picker, Toggle, DatePicker, TextField, and keyboard dismissal.', 'left', 'LISTS & FORMS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('SF Symbols & Asset Catalogs', 'Hierarchical/palette rendering and Dark/Tinted icon variants.', 'left', 'LISTS & FORMS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Searchable Settings & Tasks List', 'Include swipe-to-delete, edit form, and SF Symbols.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('6. Accessibility (Dynamic Type & VoiceOver)', 'Supporting scaled fonts, accessibilityLabel/Hint/Value, accessibilityElement(children:), and Dark Mode.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'ACCESSIBILITY', [
          st('Dynamic Type & Flexible Layouts', 'Using semantic fonts (.headline, .body) and ViewThatFits at XXL sizes.', 'left', 'ACCESSIBILITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('VoiceOver Labels, Hints & Traits', 'accessibilityLabel, accessibilityHint, and hiding decorative images.', 'left', 'ACCESSIBILITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Grouping Cards (accessibilityElement(children: .combine))', 'Reading card content as one cohesive VoiceOver announcement.', 'left', 'ACCESSIBILITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Dark Mode & Reduce Motion', 'Adaptive asset colors and respecting accessibilityReduceMotion.', 'left', 'ACCESSIBILITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Audit an App with Xcode Accessibility Inspector', 'Fix clipped text at XXL Dynamic Type and missing labels.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('7. Networking (URLSession, Codable, .task)', 'Async URLSession, Codable decoding, AsyncImage, and .task automatic cancellation.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'NETWORKING', [
          st('URLSession + Codable + Error Mapping', 'Typed endpoint builders, HTTP status checks, and retry states.', 'left', 'NETWORKING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('SwiftUI .task & .refreshable', 'Pull-to-refresh and auto-canceling async work on view disappear.', 'left', 'NETWORKING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('AsyncImage & Image Caching', 'Placeholder/failure phases and memory-safe image loading.', 'left', 'NETWORKING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Offline & Timeout Handling', 'URLSessionConfiguration timeouts and friendly retry UI.', 'left', 'NETWORKING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Pull-to-Refresh API Feed', 'Handle loading, empty, and retry-error states cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
      ]),
      mod('Tier 2 · Should Master', 'Production iOS: SwiftData/Core Data, Keychain & UserDefaults, Swift Concurrency, UIKit interop, Testing, and App Store shipping.', [
        tp('8. Local Persistence (SwiftData, Core Data & FileManager)', '@Model, ModelContainer, @Query, FileManager Documents/Caches directories, and UserDefaults/@AppStorage.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'PERSISTENCE', [
          st('SwiftData (@Model, ModelContainer, @Query)', 'Declarative persistence, relationships, and cascade delete rules.', 'left', 'PERSISTENCE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('#Predicate & Dynamic Sorting', 'Filtering and sorting @Query cleanly in SwiftUI.', 'left', 'PERSISTENCE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('FileManager (Documents vs Caches)', 'Storing media/JSON files on disk and excluding caches from iCloud backup.', 'left', 'PERSISTENCE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('UserDefaults & @AppStorage Limits', 'Reserving UserDefaults for small preferences only.', 'left', 'PERSISTENCE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build an Offline-Capable Notes Store with SwiftData', 'Support filtering with #Predicate and sorting.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('9. Keychain, Privacy & Security', 'Storing auth tokens in Keychain (never UserDefaults), App Transport Security, FaceID (LocalAuthentication), and Privacy Manifests.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'SECURITY', [
          st('Keychain Services (SecItemAdd / Update / Delete)', 'Hardware-encrypted storage for OAuth tokens and secrets.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Biometric Auth (LocalAuthentication / FaceID)', 'Protecting sensitive screens with LAContext.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('App Transport Security (ATS)', 'Enforcing HTTPS/TLS and avoiding insecure arbitrary loads.', 'left', 'SECURITY', { difficulty: 'beginner', hours: 0.5 }),
          st('Privacy Manifests (PrivacyInfo.xcprivacy)', 'Declaring required-reason APIs and tracking usage for App Review.', 'left', 'SECURITY', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Implement a Keychain Token Store + Biometric Lock', 'Protect sensitive screen access with FaceID/TouchID.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('10. Swift Concurrency & @MainActor in iOS', 'Isolating UI state on @MainActor, background actors for DB/network, and avoiding data races.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'CONCURRENCY', [
          st('@MainActor for UI State & ViewModels', 'Guaranteeing UI updates happen on the main thread at compile time.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Background Actors & @ModelActor', 'Running SwiftData/parsing work off the main thread safely.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Sendable Crossing & Task Cancellation', 'Checking Task.isCancelled and passing value types across actors.', 'left', 'CONCURRENCY', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build an Actor-Based Offline Sync Coordinator', 'Prevent concurrent duplicate syncs cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Enable Swift 6 Strict Concurrency Checking', 'Fix cross-actor Sendable warnings cleanly.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
        ]),
        tp('11. UIKit Interoperability (UIViewRepresentable)', 'Bridging UIKit views/controllers (MKMapView, PHPickerViewController, WKWebView) into SwiftUI.', { difficulty: 'intermediate', hours: 2.5, badge: null }, 'UIKIT INTEROP', [
          st('UIViewRepresentable (makeUIView / updateUIView)', 'Wrapping UIKit views cleanly inside SwiftUI hierarchies.', 'left', 'UIKIT INTEROP', { difficulty: 'intermediate', hours: 0.5 }),
          st('UIViewControllerRepresentable', 'Presenting UIKit controllers like document/camera pickers.', 'left', 'UIKIT INTEROP', { difficulty: 'intermediate', hours: 0.5 }),
          st('Coordinator Pattern for Delegates', 'Bridging UIKit target-action and delegate callbacks back to SwiftUI bindings.', 'left', 'UIKIT INTEROP', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Wrap a WKWebView or UIActivityViewController', 'Expose bindings and delegate callbacks to SwiftUI.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('12. Testing iOS (Swift Testing, XCTest & XCUITest)', 'Unit-testing view models/repos, URLProtocol network mocks, UI tests (XCUIApplication), and snapshot testing.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'TESTING', [
          st('Unit Testing @Observable Models (Swift Testing)', 'Testing state transitions fast without launching the simulator UI.', 'left', 'TESTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('URLProtocol Network Mocks', 'Returning deterministic fixture JSON and HTTP errors offline.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('XCUITest (XCUIApplication)', 'Testing critical onboarding, auth, and purchase tap flows.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Snapshot Testing', 'Catching Dynamic Type and Dark Mode layout regressions.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Write Unit + XCUITest Suite for Auth & List Flow', 'Run tests headless via xcodebuild test.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('13. Provisioning, TestFlight & App Store Release', 'Certificates, provisioning profiles, Xcode Cloud / Fastlane, TestFlight beta, and App Review guidelines.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'APP STORE', [
          st('Certificates, App IDs & Provisioning Profiles', 'Automatic vs manual signing for CI/CD builds.', 'left', 'APP STORE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Archiving & TestFlight Beta Distribution', 'Internal vs external beta groups and crash symbolication.', 'left', 'APP STORE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Xcode Cloud / Fastlane Automation', 'Automating tests, version bumps, and TestFlight uploads.', 'left', 'APP STORE', { difficulty: 'intermediate', hours: 0.5 }),
          st('App Store Review & Privacy Labels', 'Screenshots, demo credentials, and avoiding common rejections.', 'left', 'APP STORE', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Automate Build & TestFlight Upload Workflow', 'Configure Fastlane or Xcode Cloud archive pipeline.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Apple platform polish: Instruments profiling, Animations & Metal, Push Notifications, WidgetKit/App Intents, StoreKit 2, and capstone.', [
        tp('14. Instruments Profiling (Time Profiler, Leaks, SwiftUI)', 'Diagnosing main-thread hitches, memory leaks, and excessive SwiftUI view body evaluations.', { difficulty: 'advanced', hours: 2.5, badge: 'optional' }, 'PROFILING', [
          st('Time Profiler & Hitches Instrument', 'Finding synchronous main-thread work causing dropped frames.', 'left', 'PROFILING', { difficulty: 'advanced', hours: 0.5 }),
          st('SwiftUI View Body Instrument', 'Spotting views re-evaluating too often on state changes.', 'left', 'PROFILING', { difficulty: 'advanced', hours: 0.5 }),
          st('Allocations & Leaks Instruments', 'Tracking memory growth and uncollected reference cycles.', 'left', 'PROFILING', { difficulty: 'advanced', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Profile Scroll Performance with Instruments', 'Eliminate frame drops below 60/120fps.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('15. SwiftUI Animations, Gestures & Transitions', 'Implicit/explicit withAnimation, matchedGeometryEffect, PhaseAnimator, and DragGesture.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'ANIMATIONS', [
          st('Spring Physics & withAnimation', 'Interruptible, natural-feeling iOS spring curves.', 'left', 'ANIMATIONS', { difficulty: 'intermediate', hours: 0.5 }),
          st('matchedGeometryEffect & Hero Transitions', 'Smoothly morphing cards into detail headers.', 'left', 'ANIMATIONS', { difficulty: 'intermediate', hours: 0.5 }),
          st('PhaseAnimator, KeyframeAnimator & Gestures', 'Multi-step animations and @GestureState drag interactions.', 'left', 'ANIMATIONS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Build a Swipeable Card or Hero Card Transition', 'Use matchedGeometryEffect and spring physics.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('16. Push Notifications (APNs) & Background Tasks', 'UNUserNotificationCenter, silent pushes, BGAppRefreshTask, and rich notification extensions.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'NOTIFICATIONS', [
          st('APNs Device Tokens & Permissions', 'Requesting authorization contextually and handling provisional pushes.', 'left', 'NOTIFICATIONS', { difficulty: 'intermediate', hours: 0.5 }),
          st('Deep-Linking Notification Taps', 'Routing UNNotificationResponse to specific NavigationStack paths.', 'left', 'NOTIFICATIONS', { difficulty: 'intermediate', hours: 0.5 }),
          st('BGTaskScheduler (BGAppRefreshTask)', 'Scheduling background data refreshes within OS power budgets.', 'left', 'NOTIFICATIONS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Test Local + Simulated Push Notifications in Simulator', 'Route .apns payload taps to a detail view.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('17. WidgetKit, Live Activities & App Intents', 'Home/Lock Screen widgets (TimelineProvider), Dynamic Island Live Activities, and Siri/Shortcuts.', { difficulty: 'intermediate', hours: 2.5, badge: 'optional' }, 'WIDGETS & INTENTS', [
          st('WidgetKit TimelineProvider', 'Generating timeline entries cleanly within memory limits.', 'left', 'WIDGETS & INTENTS', { difficulty: 'intermediate', hours: 0.5 }),
          st('App Groups Data Sharing', 'Sharing SwiftData/UserDefaults between main app and widget extension.', 'left', 'WIDGETS & INTENTS', { difficulty: 'intermediate', hours: 0.5 }),
          st('Live Activities & App Intents', 'Dynamic Island updates and interactive Shortcuts/Siri actions.', 'left', 'WIDGETS & INTENTS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Add a Home Screen Widget Sharing App Data', 'Configure App Group container and timeline refresh.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('18. StoreKit 2 (In-App Purchases & Subscriptions)', 'Async Product.products(for:), Transaction.currentEntitlements, SubscriptionStoreView, and StoreKit Testing.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'MONETIZATION', [
          st('StoreKit 2 Async APIs & JWS Verification', 'On-device cryptographic transaction verification without custom receipt servers.', 'left', 'MONETIZATION', { difficulty: 'intermediate', hours: 0.5 }),
          st('Transaction.updates Listener & Restore', 'Handling renewals, family sharing, and ask-to-buy at launch.', 'left', 'MONETIZATION', { difficulty: 'intermediate', hours: 0.5 }),
          st('SubscriptionStoreView & Local .storekit Files', 'Testing full purchase flows offline in Xcode Simulator.', 'left', 'MONETIZATION', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Build a Paywall Using Local .storekit Config', 'Test purchase, restore, and subscription renewal.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('19. Localization & Multi-Platform (iPadOS / macOS)', 'String Catalogs (.xcstrings), RTL support, and adapting SwiftUI for iPad/Mac.', { difficulty: 'beginner', hours: 2, badge: 'optional' }, 'LOCALIZATION', [
          st('String Catalogs (.xcstrings) & Plurals', 'Managing translations and device-specific variants in Xcode.', 'left', 'LOCALIZATION', { difficulty: 'beginner', hours: 0.5 }),
          st('NavigationSplitView for iPadOS / macOS', 'Multi-column sidebar layouts on larger screens.', 'left', 'LOCALIZATION', { difficulty: 'intermediate', hours: 0.5 }),
          st('Pseudo-Localization & RTL Testing', 'Catching hardcoded strings and clipping early.', 'left', 'LOCALIZATION', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Localize an App into 2 Languages with .xcstrings', 'Preview pseudo-localization and RTL in Xcode.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('20. Production iOS Capstone', 'Build an offline-first SwiftUI app with SwiftData, URLSession + Codable, @Observable, Keychain, Dynamic Type, and tests.', { difficulty: 'intermediate', hours: 4.5, badge: 'recommended' }, 'CAPSTONE', [
          st('SwiftUI + SwiftData + Concurrency', 'Clean @Observable architecture, @MainActor, and offline sync.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
          st('Keychain, Dynamic Type & VoiceOver', 'Secure token storage and full Accessibility Inspector pass.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Swift Testing + XCUITest Suite', 'Offline URLProtocol tests and automated UI flow checks.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Ship an Offline-First Tracker/Reader iOS App', 'Pass Accessibility Inspector and full unit/UI tests.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
        ]),
      ]),
    ],
  }),
  tpl({
    id: 'cross-platform',
    category: 'Development',
    title: 'Cross-Platform Mobile',
    shortTitle: 'Cross-Platform',
    description: 'Complete Cross-Platform Mobile roadmap divided into 3 priority tiers covering React Native & Flutter architecture, navigation, state, native modules, performance, and store release.',
    difficulty: 'intermediate',
    tags: ['mobile', 'react-native', 'flutter', 'expo', 'dart', 'ios', 'android'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority cross-platform core: choosing RN/Expo vs Flutter, declarative UI & layouts, virtualized lists, navigation, state & data fetching, and platform adaptations.', [
        tp('1. Framework Architecture (React Native / Expo vs Flutter)', 'RN New Architecture (JSI/Fabric/TurboModules) vs Flutter Impeller engine, and Expo managed workflow.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'ARCHITECTURE', [
          st('React Native New Arch (JSI & Fabric)', 'Synchronous C++ JSI calls replacing the old async JSON bridge.', 'left', 'ARCHITECTURE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Flutter Rendering Engine (Impeller)', 'Custom 2D/3D canvas rendering vs native platform widgets.', 'left', 'ARCHITECTURE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Expo SDK & Continuous Native Gen (CNG)', 'Fast Dev Builds with app.json plugins without manual Xcode/Gradle edits.', 'left', 'ARCHITECTURE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Choosing RN/Expo vs Flutter', 'Team JS/TS skills vs pixel-uniform custom UI and Dart.', 'left', 'ARCHITECTURE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Bootstrap an Expo (TS) or Flutter App', 'Run on both iOS Simulator and Android Emulator with Hot Reload.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('2. Declarative UI, Layouts & Safe Areas', 'Flexbox in RN / Row/Column/Stack in Flutter, SafeAreaView, keyboard avoidance, and responsive sizing.', { difficulty: 'beginner', hours: 3, badge: 'recommended' }, 'UI & LAYOUT', [
          st('Flexbox (RN) / Flex & Constraints (Flutter)', 'Building responsive rows, columns, and overlays cleanly.', 'left', 'UI & LAYOUT', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Safe Areas & Notch/Dynamic Island Insets', 'Using react-native-safe-area-context / SafeArea properly.', 'left', 'UI & LAYOUT', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Keyboard Avoidance & Scroll Forms', 'KeyboardAvoidingView / KeyboardAwareScrollView on both OSes.', 'left', 'UI & LAYOUT', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Theming, Dark Mode & Design Tokens', 'useColorScheme / ThemeData with consistent spacing scales.', 'left', 'UI & LAYOUT', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Responsive Profile + Settings Screen', 'Test notch, landscape, keyboard open, and tablet breakpoints.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
        ]),
        tp('3. High-Performance Virtualized Lists', 'FlashList / FlatList in RN vs ListView.builder in Flutter, item recycling, keyExtractor, and image caching.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'LISTS', [
          st('List Virtualization & Cell Recycling', 'Why ScrollView + .map() OOMs on large feeds vs FlashList/ListView.builder.', 'left', 'LISTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Stable Keys & Memoized Row Items', 'Preventing full-list re-renders when one item updates.', 'left', 'LISTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Image Caching (expo-image / cached_network_image)', 'Disk/memory caching, blurhash placeholders, and decoding off-main.', 'left', 'LISTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Pull-to-Refresh & Infinite Scroll', 'onEndReached thresholds and loading footer states.', 'left', 'LISTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a 1,000-Item Image Feed at 60fps', 'Include pull-to-refresh and infinite scroll pagination.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('4. Navigation & Deep Linking', 'Expo Router / React Navigation vs GoRouter, stack/tabs/modals, auth redirects, and universal links.', { difficulty: 'beginner', hours: 3, badge: 'recommended' }, 'NAVIGATION', [
          st('File-Based (Expo Router) vs GoRouter', 'Typed stack, bottom tabs, and modal sheet routes.', 'left', 'NAVIGATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Protected Auth Routes & Redirects', 'Preventing login-screen flash when restoring session at launch.', 'left', 'NAVIGATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Custom URL Schemes & Universal/App Links', 'Handling myapp://item/42 and https://app.com/item/42.', 'left', 'NAVIGATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Android Hardware Back Button', 'Handling back presses cleanly in modals and multi-step flows.', 'left', 'NAVIGATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Implement Auth Flow + 3-Tab App + Deep Link', 'Test deep-link opening via npx uri-scheme / adb.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('5. State Management & Server Cache', 'TanStack Query / Riverpod / Bloc, optimistic updates, and separating ephemeral UI state from server cache.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'STATE', [
          st('Server State (TanStack Query / Riverpod)', 'Caching, deduplication, and refetching on AppState focus.', 'left', 'STATE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Optimistic Mutations & Rollback', 'Instant like/toggle UX with automatic revert on network error.', 'left', 'STATE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Global Client State (Zustand / Bloc)', 'Keeping auth/cart/UI state decoupled from widget trees.', 'left', 'STATE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Wire API Fetching with Focus Refetch & Optimistic Likes', 'Rollback cleanly on network error.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('6. Platform-Specific UI & Accessibility', 'Platform.OS / Theme.of(context).platform, Cupertino vs Material patterns, haptic feedback, and screen readers.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'PLATFORM UX', [
          st('Platform-Specific Files & Adaptations', '.ios.tsx / .android.tsx, Cupertino vs Material dialogs and pickers.', 'left', 'PLATFORM UX', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Haptics & Native Feedback', 'Subtle tactile feedback on actions via expo-haptics / HapticFeedback.', 'left', 'PLATFORM UX', { difficulty: 'beginner', hours: 0.5 }),
          st('VoiceOver & TalkBack Semantics', 'accessibilityRole, accessibilityLabel, and Semantics widgets.', 'left', 'PLATFORM UX', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Touch Targets & Font Scaling', '44-48pt hitSlop and avoiding fixed heights on text containers.', 'left', 'PLATFORM UX', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Add Platform-Adaptive Dialogs & Haptics', 'Test VoiceOver and TalkBack navigation order.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
      ]),
      mod('Tier 2 · Should Master', 'Production mobile: offline storage, secure auth, device APIs/permissions, native modules, animations, and testing.', [
        tp('7. Offline Storage & Sync (SQLite / MMKV / Drift)', 'Fast key-value storage (MMKV), local SQLite (expo-sqlite/drift), and offline-first sync queues.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'OFFLINE STORAGE', [
          st('MMKV / SharedPreferences for Fast KV', 'Synchronous, encrypted key-value storage for settings and small caches.', 'left', 'OFFLINE STORAGE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Local SQLite (expo-sqlite / Drift)', 'Relational queries, migrations, and reactive local lists.', 'left', 'OFFLINE STORAGE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('NetInfo & Offline Mutation Queue', 'Persisting pending writes and replaying when online returns.', 'left', 'OFFLINE STORAGE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build an Offline-Capable Todo/Notes Sync', 'Queue edits offline and flush on reconnect.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('8. Secure Storage, Auth & Biometrics', 'expo-secure-store / flutter_secure_storage (Keychain/Keystore), OAuth PKCE, and FaceID/Fingerprint.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'SECURITY', [
          st('Never Store Tokens in AsyncStorage', 'Using hardware-backed Keychain (iOS) and EncryptedSharedPrefs (Android).', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('OAuth 2.0 PKCE via System Browser', 'expo-auth-session / ASWebAuthenticationSession without embedded webviews.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Biometric App Lock (FaceID / BiometricPrompt)', 'Prompting local biometrics with PIN fallback.', 'left', 'SECURITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Implement OAuth PKCE + Secure Token Refresh', 'Add optional biometric app lock.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('9. Device APIs, Permissions & Push Notifications', 'Camera, location, file picker, runtime permission UX, and FCM/APNs push notifications.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'DEVICE APIS', [
          st('Graceful Runtime Permission Flows', 'Pre-permission rationale, denied-forever settings deep link.', 'left', 'DEVICE APIS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Camera, Image Picker & Compression', 'Resizing and stripping EXIF before uploading.', 'left', 'DEVICE APIS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Push Notifications (FCM + APNs)', 'Handling foreground, background, and notification-tap deep links.', 'left', 'DEVICE APIS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Camera/Image Picker + Upload Screen', 'Handle permission denial and compression cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('10. 60/120fps Animations (Reanimated / Flutter Animations)', 'Running animations on the UI thread (Reanimated worklets / Flutter AnimationController) without JS-bridge jank.', { difficulty: 'intermediate', hours: 2.5, badge: null }, 'ANIMATIONS', [
          st('UI-Thread Worklets vs JS Thread', 'Why Reanimated / native drivers stay 60fps during heavy JS work.', 'left', 'ANIMATIONS', { difficulty: 'intermediate', hours: 0.5 }),
          st('Shared Values, Springs & Timing', 'withSpring, withTiming, and interpolateColor.', 'left', 'ANIMATIONS', { difficulty: 'intermediate', hours: 0.5 }),
          st('Gesture Handler Integration', 'Composing Pan/Pinch gestures smoothly with scroll views.', 'left', 'ANIMATIONS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Build a Gesture-Driven Bottom Sheet or Swipe Card', 'Combine pan gesture with spring snap-back.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
        ]),
        tp('11. Native Modules & Platform Channels', 'Calling Swift/Kotlin APIs from JS/Dart (Expo Modules API / TurboModules / Flutter MethodChannel).', { difficulty: 'advanced', hours: 2.5, badge: null }, 'NATIVE BRIDGES', [
          st('Expo Modules API & TurboModules', 'Writing typed Swift + Kotlin bindings cleanly.', 'left', 'NATIVE BRIDGES', { difficulty: 'advanced', hours: 0.5 }),
          st('Flutter MethodChannel & Pigeon', 'Type-safe platform channel codegen between Dart and Swift/Kotlin.', 'left', 'NATIVE BRIDGES', { difficulty: 'advanced', hours: 0.5 }),
          st('Event Emitters & Native Threading', 'Dispatching native callbacks safely back to JS/Dart.', 'left', 'NATIVE BRIDGES', { difficulty: 'advanced', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Write a Small Native Battery/Device-Info Module', 'Expose one Swift + Kotlin method to your cross-platform app.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1 }),
        ]),
        tp('12. Testing Cross-Platform Apps (Unit, Component & E2E)', 'Jest/RNTL or flutter_test, and Maestro / Detox / Patrol E2E flows on simulators.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'TESTING', [
          st('Unit & Component/Widget Tests', 'Testing stores, hooks, and UI interactions with RNTL / flutter_test.', 'left', 'TESTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Mocking Native Modules Cleanly', 'Stubbing camera, secure store, and NetInfo in Jest.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Maestro / Detox E2E Flows', 'YAML-driven tap, input, and assertion flows on real simulators.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Write a Maestro E2E Flow for Login + Create Item', 'Run on iOS/Android emulator.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('13. Store Builds, OTA Updates & CI/CD', 'EAS Build / Fastlane, iOS/Android code signing, App Store + Play Store submission, and safe OTA updates.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'RELEASE', [
          st('EAS Build / Fastlane Signing Pipelines', 'Managing provisioning profiles and Android keystores in CI.', 'left', 'RELEASE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Preview / Staging / Production Profiles', 'Separate bundle IDs and API endpoints per environment.', 'left', 'RELEASE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('OTA JS Updates (EAS Update / Shorebird)', 'Shipping JS/asset hotfixes safely without breaking native versions.', 'left', 'RELEASE', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Configure Preview & Production Build Profiles', 'Generate signed .aab and .ipa artifacts in CI.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Scale & optimization: profiling & startup time, monorepo code sharing, Crashlytics/Sentry, payments, and capstone.', [
        tp('14. Profiling, Startup Time & Bundle Size', 'Hermes bytecode / Flutter DevTools, reducing TTI, tree-shaking, and memory leak hunting.', { difficulty: 'advanced', hours: 2, badge: 'optional' }, 'PROFILING', [
          st('Hermes Engine & Flutter DevTools', 'Inspecting JS/Dart frame times, heap snapshots, and raster jank.', 'left', 'PROFILING', { difficulty: 'advanced', hours: 0.5 }),
          st('Cold-Start Optimization', 'Lazy-requiring heavy screens and deferring analytics SDK init.', 'left', 'PROFILING', { difficulty: 'intermediate', hours: 0.5 }),
          st('App Binary Size Reduction', 'WebP assets, ABI splits, and R8/Hermes stripping.', 'left', 'PROFILING', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Profile & Cut Cold-Start Time', 'Defer non-critical SDK init and optimize image sizes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('15. Sharing Code Between Web & Mobile (Monorepos)', 'Sharing TypeScript types, Zod schemas, hooks, or Flutter Web/Desktop targets cleanly.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'MONOREPO', [
          st('Shared packages/core Architecture', 'Sharing API clients, Zod schemas, and business rules in Turborepo/pnpm.', 'left', 'MONOREPO', { difficulty: 'intermediate', hours: 0.5 }),
          st('Metro Symlink & Workspace Config', 'Configuring Metro/Expo to resolve monorepo packages cleanly.', 'left', 'MONOREPO', { difficulty: 'intermediate', hours: 0.5 }),
          st('Keeping Platform UI Native-Feeling', 'Sharing logic while keeping navigation and gestures platform-idiomatic.', 'left', 'MONOREPO', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Share Validation + API Client Between Next.js & Expo', 'Wire workspace packages with zero duplicate DTOs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('16. Crash Reporting & Mobile Observability (Sentry)', 'Uploading iOS dSYMs + Android ProGuard/source maps for symbolicated crash stack traces.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'OBSERVABILITY', [
          st('Symbolicated Native + JS/Dart Crashes', 'Uploading dSYMs, R8 mapping.txt, and Hermes source maps in CI.', 'left', 'OBSERVABILITY', { difficulty: 'intermediate', hours: 0.5 }),
          st('Breadcrumbs & Release Health', 'Tracking crash-free sessions per app version.', 'left', 'OBSERVABILITY', { difficulty: 'beginner', hours: 0.5 }),
          st('Network & Startup Performance Spans', 'Measuring real-user screen load times.', 'left', 'OBSERVABILITY', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Integrate Sentry + Source Map Upload', 'Trigger a test error and verify readable stack trace.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('17. In-App Purchases & Subscriptions (RevenueCat)', 'Cross-platform StoreKit 2 + Google Play Billing entitlements, restore purchases, and webhooks.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'MONETIZATION', [
          st('StoreKit 2 + Google Play Billing Differences', 'Handling differing trial, grace-period, and promo-offer APIs.', 'left', 'MONETIZATION', { difficulty: 'intermediate', hours: 0.5 }),
          st('Unified Entitlements & Server Webhooks', 'Syncing active subscription status to your backend DB.', 'left', 'MONETIZATION', { difficulty: 'intermediate', hours: 0.5 }),
          st('Restore Purchases & Paywall UX', 'Required App Review restore button and clear pricing terms.', 'left', 'MONETIZATION', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Design a Paywall + Restore Purchases Flow', 'Test sandbox purchases on emulator/simulator.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('18. Offline Maps, Audio & Background Location', 'Handling OS battery restrictions, foreground services (Android), and background modes (iOS).', { difficulty: 'advanced', hours: 2, badge: 'optional' }, 'BACKGROUND MODES', [
          st('iOS Background Modes vs Android Foreground Services', 'Showing required persistent notification on Android for active tracking.', 'left', 'BACKGROUND MODES', { difficulty: 'advanced', hours: 0.5 }),
          st('Battery-Friendly Geofencing & Batching', 'Avoiding continuous high-accuracy GPS drain.', 'left', 'BACKGROUND MODES', { difficulty: 'intermediate', hours: 0.5 }),
          st('Background Audio Playback & Lock-Screen Controls', 'Configuring audio session categories cleanly.', 'left', 'BACKGROUND MODES', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Implement Background Audio or Location Tracking', 'Configure required Info.plist and Manifest permissions.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
        ]),
        tp('19. Localization & Dynamic App Icons / Shortcuts', 'i18n RTL layouts, quick actions, and home screen widgets.', { difficulty: 'beginner', hours: 1.5, badge: 'optional' }, 'POLISH', [
          st('i18n & RTL Support (I18nManager / Directionality)', 'Testing Arabic/Hebrew mirroring and long German strings.', 'left', 'POLISH', { difficulty: 'beginner', hours: 0.5 }),
          st('Adaptive Icons & Splash Screens', 'Configuring expo-splash-screen and Android 12+ adaptive icons.', 'left', 'POLISH', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Add 2 Locales + App Icon & Splash Screen', 'Generate adaptive Android icons and iOS launch screens.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('20. Cross-Platform Production Capstone', 'Ship a polished iOS + Android app (React Native/Expo or Flutter) with offline cache, secure auth, 60fps lists, and Maestro/unit tests.', { difficulty: 'intermediate', hours: 4.5, badge: 'recommended' }, 'CAPSTONE', [
          st('Shared Architecture & Native Polish', 'Platform-adaptive navigation, offline SQLite/cache, and secure storage.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
          st('60fps Lists, Animations & Accessibility', 'FlashList/ListView.builder, VoiceOver/TalkBack, and dark mode.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Testing & Release Pipeline', 'Unit + Maestro E2E tests and signed preview builds.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build an Offline-First Habit / Expense App', 'Demo running smoothly on both iOS and Android.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
        ]),
      ]),
    ],
  }),
  tpl({
    id: 'game-development',
    category: 'Development',
    title: 'Game Development',
    shortTitle: 'Game Dev',
    description: 'Complete Game Development roadmap divided into 3 priority tiers covering game loops, linear algebra & physics, engines (Godot/Unity/Unreal), AI, shaders, audio, and shipping.',
    difficulty: 'intermediate',
    tags: ['games', 'unity', 'godot', 'unreal', 'physics', 'shaders', 'multiplayer'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority game dev core: game loop & delta time, 2D/3D game math, input & camera, collision & physics, state machines, scene architecture, and UI/HUD.', [
        tp('1. The Game Loop, Frames & Fixed Timesteps', 'Input -> Update -> FixedUpdate (physics) -> Render, frame-rate independence (deltaTime), and determinism.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'GAME LOOP', [
          st('Input -> Update -> Render Loop', 'How real-time simulation differs from event-driven web/UI apps.', 'left', 'GAME LOOP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Variable deltaTime Frame Independence', 'Scaling movement by dt so 30fps and 144fps move at identical speed.', 'left', 'GAME LOOP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Fixed Physics Timestep (FixedUpdate)', 'Why physics engines require constant step sizes for stability.', 'left', 'GAME LOOP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Accumulator & Render Interpolation', 'Preventing physics jitter when display refresh != physics tick.', 'left', 'GAME LOOP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Implement a Frame-Rate Independent Mover', 'Verify identical jump height at 30fps and 144fps.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('2. Game Math (Vectors, Dot/Cross Product, Matrices, Quaternions)', 'Position/velocity vectors, normalization, dot product (FOV/facing), cross product, and gimbal-free rotations.', { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' }, 'GAME MATH', [
          st('Vectors, Magnitude & Normalization', 'Preventing faster diagonal movement (sqrt(2)) by normalizing input.', 'left', 'GAME MATH', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Linear Interpolation (lerp / slerp)', 'Smoothly blending positions, colors, and frame-rate-independent damping.', 'left', 'GAME MATH', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Dot Product & Cross Product', 'Checking enemy FOV cones (dot > 0), projections, and 3D normals.', 'left', 'GAME MATH', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Transforms, Matrices & Quaternions', 'Local vs world space and avoiding 3D Euler gimbal lock.', 'left', 'GAME MATH', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build an Enemy Field-of-View Cone Check', 'Use vector subtraction + normalization + dot product.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Implement Smooth Damped Camera Follow', 'Use exponential decay damping (1 - exp(-k * dt)).', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('3. Engines & Scene Architecture (Godot / Unity / Unreal)', 'Node/Scene trees (Godot) vs GameObject/Component (Unity) vs Actor/Component (Unreal), prefabs, and signals/events.', { difficulty: 'beginner', hours: 3, badge: 'recommended' }, 'ENGINES', [
          st('Scene Graphs & Component Composition', 'Building modular entities from Transform, Sprite/Mesh, Collider, and Script.', 'left', 'ENGINES', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
          st('Prefabs / PackedScenes', 'Instantiating reusable enemies, bullets, and pickups cleanly.', 'left', 'ENGINES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Signals, Events & ScriptableObjects / Resources', 'Decoupling gameplay systems from HUD/audio without singleton spaghetti.', 'left', 'ENGINES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Asset Folder Structure', 'Separating scenes, scripts, art, audio, and data configs.', 'left', 'ENGINES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Reusable Collectible & Hazard Prefab', 'Emit signals/events to update score and health HUD.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('4. Input Handling, Player Feel & Camera Systems', 'Action-mapped input, coyote time, jump buffering, screen shake, and smooth follow cameras.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'GAME FEEL', [
          st('Action-Mapped Input & Gamepad Deadzones', 'Abstracting Move/Jump/Attack actions across keyboard and controllers.', 'left', 'GAME FEEL', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Coyote Time & Jump Buffering', 'Forgiving platformer timings that make controls feel responsive.', 'left', 'GAME FEEL', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Camera Framing, Lookahead & Trauma Shake', 'Cinemachine / Camera2D smoothing and decaying trauma shake.', 'left', 'GAME FEEL', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Tune a 2D/3D Character Controller', 'Add coyote time, variable jump height, and damped camera follow.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('5. Collision Detection & Rigid-Body Physics', 'AABB, circle/sphere, raycasting, collision layers/masks, triggers vs solid colliders, and continuous collision.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'PHYSICS', [
          st('AABB, Circle & Capsule Colliders', 'Broadphase spatial partitioning vs narrowphase intersection math.', 'left', 'PHYSICS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Raycasting & Shapecasting', 'Line-of-sight checks, ground detection, and hitscan weapons.', 'left', 'PHYSICS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Collision Layers, Masks & Triggers', 'Filtering Player/Enemy/Projectile/Trigger interactions cleanly.', 'left', 'PHYSICS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Preventing Fast-Projectile Tunneling', 'Continuous Collision Detection (CCD) and raycast sweeps.', 'left', 'PHYSICS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Implement Hitboxes, Hurtboxes & Raycast Grounding', 'Use collision layers so projectiles ignore friendly triggers.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('6. Finite State Machines (FSM) for Entities', 'Idle, Run, Jump, Attack, Hurt states; clean enter/update/exit transitions without boolean-flag spaghetti.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'STATE MACHINES', [
          st('Eliminating Boolean Flag Spaghetti', 'Replacing isJumping && !isAttacking with explicit State objects.', 'left', 'STATE MACHINES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('State Lifecycle (enter, update, physicsUpdate, exit)', 'Clean setup/teardown and animation triggers on state change.', 'left', 'STATE MACHINES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Hierarchical & Pushdown States', 'Handling Pause/Cutscene/Stunned overrides cleanly.', 'left', 'STATE MACHINES', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Refactor Player & Enemy Logic into an FSM', 'Model Idle, Chase, Attack, and Stunned states cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('7. Game UI, HUD, Menus & Pause Flow', 'Canvas scaling, health bars, inventory grids, pause menu (Time.timeScale / SceneTree.paused), and controller UI nav.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'UI & HUD', [
          st('Resolution-Independent Anchors & Safe Zones', 'Scaling UI cleanly across 16:9, ultrawide, and Steam Deck.', 'left', 'UI & HUD', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Decoupled HUD via Events/Observables', 'Updating HP/score without gameplay scripts referencing UI nodes.', 'left', 'UI & HUD', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Pause Flow & Focus Navigation', 'Pausing simulation while keeping pause-menu UI + gamepad focus active.', 'left', 'UI & HUD', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build Main Menu, Pause Overlay & Settings Screen', 'Include volume sliders and full keyboard/gamepad focus nav.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
        ]),
      ]),
      mod('Tier 2 · Should Master', 'Mid-tier craft & optimization: animation trees, game AI & pathfinding, audio/juice, save systems, object pooling, and profiling.', [
        tp('8. 2D/3D Animation Systems & Blend Trees', 'Sprite sheets/bones, skeletal rigging, animation state machines, blend spaces, and animation events.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'ANIMATION', [
          st('Sprite Frames & Skeletal Rigging', '2D frame animation vs 3D bone hierarchies and retargeting.', 'left', 'ANIMATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Animation State Machines & Blend Trees', 'Smoothly blending Idle/Walk/Run based on speed parameter.', 'left', 'ANIMATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Animation Events & Root Motion', 'Triggering hitboxes, footstep SFX, and particles at exact frames.', 'left', 'ANIMATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Sync Attack Hitbox & Footstep SFX to Anim Events', 'Trigger frame-accurate gameplay events from animation timelines.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('9. Game AI & Pathfinding (A*, NavMesh, Behavior Trees)', 'Grid A* pathfinding, NavMeshes, steering behaviors, and Behavior Trees / Utility AI.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'GAME AI', [
          st('Grid A* & Navigation Meshes (NavMesh)', 'Baking walkable geometry and computing obstacle-free paths.', 'left', 'GAME AI', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Steering Behaviors (Seek, Flee, Separation)', 'Smooth flocking and avoiding clumping enemies.', 'left', 'GAME AI', { difficulty: 'intermediate', hours: 0.5 }),
          st('Behavior Trees vs FSMs', 'Composing Sequence, Selector, and Patrol/Chase/Attack nodes.', 'left', 'GAME AI', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build an Enemy Patrol + Line-of-Sight Chase AI', 'Navigate around obstacles using NavMesh or grid A*.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('10. Audio Design, SFX & "Game Juice"', 'Audio buses (Master/Music/SFX), pitch randomization, spatial 3D audio, particles, and camera shake.', { difficulty: 'beginner', hours: 2, badge: 'recommended' }, 'AUDIO & JUICE', [
          st('Audio Mixing Buses & Ducking', 'Separating Master/Music/SFX/Voice sliders cleanly.', 'left', 'AUDIO & JUICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Pitch Randomization & Polyphony Limits', 'Preventing repetitive SFX fatigue and ear-piercing stacking.', 'left', 'AUDIO & JUICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Hitstop, Hit-Flash & Particle Bursts', 'Communicating impact weight and feedback clearly to players.', 'left', 'AUDIO & JUICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Add Impact Juice to Combat/Collection', 'Combine hit-flash shader, particle burst, hitstop, and pitched SFX.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('11. Save Systems, Serialization & Settings', 'JSON/binary save files, versioning save schemas, user:// / persistentDataPath, and settings persistence.', { difficulty: 'intermediate', hours: 2, badge: 'recommended' }, 'SAVE SYSTEMS', [
          st('OS Save Directories & Formats', 'Using user:// / persistentDataPath with JSON or binary serialization.', 'left', 'SAVE SYSTEMS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Atomic Saves & Schema Versioning', 'Writing temp file + rename and migrating v1 -> v2 saves safely.', 'left', 'SAVE SYSTEMS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Separating Settings from World Saves', 'Keeping audio/graphics/keybinds independent of save slots.', 'left', 'SAVE SYSTEMS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Implement Save/Load Slots + Settings Persistence', 'Save player position, inventory, and audio volume safely.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('12. Object Pooling, Memory & Frame-Budget Profiling', 'Eliminating GC spikes from bullets/particles with object pools, draw-call batching, and engine profilers.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'OPTIMIZATION', [
          st('Object Pooling & GC Avoidance', 'Reusing bullets, enemies, and VFX instead of Instantiate/Destroy.', 'left', 'OPTIMIZATION', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Draw Calls, Texture Atlases & Batching', 'Reducing GPU state switches on mobile and WebGL.', 'left', 'OPTIMIZATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('CPU vs GPU Frame Profiling', 'Reading engine profiler flame graphs to stay under 16.6ms (60fps).', 'left', 'OPTIMIZATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Pool 500 Projectiles & Verify Zero GC Spikes', 'Profile frame times before and after pooling.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('13. Level Design, Playtesting & Build Export', 'Whiteboxing/greyboxing, onboarding players without walls of text, playtest telemetry, and exporting WebGL/Desktop builds.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'PRODUCTION', [
          st('Greyboxing & Pacing Loops', 'Testing jump distances and combat flow with primitive blocks first.', 'left', 'PRODUCTION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Silent Onboarding & Signposting', 'Teaching mechanics through safe level layout rather than text popups.', 'left', 'PRODUCTION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Exporting Desktop & WebGL Builds', 'Packaging assets cleanly and testing outside the editor.', 'left', 'PRODUCTION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Export & Playtest a WebGL/itch.io Demo Build', 'Gather feedback from 3 playtesters and fix top friction points.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
        ]),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Specialized game engineering: shaders & graphics pipeline, ECS, procedural generation, multiplayer netcode, and capstone.', [
        tp('14. Shaders & Graphics Pipeline Basics', 'Vertex & fragment shaders, UV coordinates, uniforms, dissolve/outline/water effects, and PBR materials.', { difficulty: 'advanced', hours: 3, badge: 'optional' }, 'SHADERS', [
          st('Vertex vs Fragment Shaders & UVs', 'Transforming vertices and computing per-pixel colors on the GPU.', 'left', 'SHADERS', { difficulty: 'intermediate', hours: 1 }),
          st('Shader Uniforms, Noise & Dissolve Effects', 'Driving time-based outlines, water ripples, and hit-flash.', 'left', 'SHADERS', { difficulty: 'intermediate', hours: 0.5 }),
          st('PBR Materials & Post-Processing', 'Albedo, normal, roughness, metallic maps, and bloom.', 'left', 'SHADERS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Write a 2D Hit-Flash & Dissolve Shader', 'Animate dissolve threshold via shader uniform.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
        ]),
        tp('15. Entity Component System (ECS) & Data-Oriented Design', 'Entities as IDs, cache-contiguous component arrays, and Systems iterating flat slices for 10,000+ units.', { difficulty: 'advanced', hours: 2.5, badge: 'optional' }, 'ECS', [
          st('OOP GameObjects vs ECS Memory Layout', 'Contiguous SoA component arrays vs scattered heap pointers.', 'left', 'ECS', { difficulty: 'advanced', hours: 1 }),
          st('Queries, Archetypes & Parallel Jobs', 'Updating thousands of bullets/boids across CPU worker threads.', 'left', 'ECS', { difficulty: 'advanced', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Simulate 10,000 Boids/Bullets in ECS or SoA', 'Measure frame time compared to OOP nodes.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1 }),
        ]),
        tp('16. Procedural Generation (Noise, BSP & Wave Function Collapse)', 'Perlin/Simplex noise terrain, random-walk / BSP dungeon rooms, and seeded PRNG reproducibility.', { difficulty: 'intermediate', hours: 2.5, badge: 'optional' }, 'PROC GEN', [
          st('Seeded PRNG & Value/Simplex Noise', 'Generating reproducible worlds from a single seed.', 'left', 'PROC GEN', { difficulty: 'intermediate', hours: 0.5 }),
          st('BSP & Random-Walk Dungeon Layouts', 'Generating non-overlapping rooms and guaranteed corridors.', 'left', 'PROC GEN', { difficulty: 'intermediate', hours: 0.5 }),
          st('Auto-Tiling & Connectivity Validation', 'Verifying start-to-exit path exists via BFS before spawning.', 'left', 'PROC GEN', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Generate a Seeded 2D Tilemap Dungeon', 'Connect rooms with corridors and verify player reachability.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
        ]),
        tp('17. Multiplayer Networking & Netcode', 'Client-server authority, UDP vs TCP, state snapshots, client-side prediction, reconciliation, and lag compensation.', { difficulty: 'advanced', hours: 3, badge: 'optional' }, 'MULTIPLAYER', [
          st('Server Authority & Anti-Cheat', 'Why the server must validate movement, hits, and inventory.', 'left', 'MULTIPLAYER', { difficulty: 'intermediate', hours: 0.5 }),
          st('Client-Side Prediction & Reconciliation', 'Keeping local controls instant while correcting server mismatches.', 'left', 'MULTIPLAYER', { difficulty: 'advanced', hours: 1 }),
          st('Snapshot Interpolation & Bandwidth', 'Smoothing remote players and delta-compressing state.', 'left', 'MULTIPLAYER', { difficulty: 'advanced', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Build a 2-Player Co-Op / Lobby Sync Prototype', 'Sync positions and actions with interpolation.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1 }),
        ]),
        tp('18. Engine Tooling, Level Editors & Automated Tests', 'Custom inspector tools, soak/playmode tests, and automated nightly builds.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'TOOLING', [
          st('Editor Gizmos & Custom Inspectors', 'Speeding up designer iteration inside the engine.', 'left', 'TOOLING', { difficulty: 'intermediate', hours: 0.5 }),
          st('Playmode & Headless Smoke Tests', 'Catching broken scenes and null refs automatically in CI.', 'left', 'TOOLING', { difficulty: 'intermediate', hours: 0.5 }),
          st('Automated Itch/Steam Nightly Exports', 'Exporting Win/Mac/Linux/WebGL via CLI.', 'left', 'TOOLING', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Draw Debug Gizmos for AI Vision & Patrol Paths', 'Visualize gameplay math live in the editor.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('19. Accessibility, Localization & Controller Support', 'Rebindable controls, colorblind/high-contrast modes, subtitles, and CSV/PO localization tables.', { difficulty: 'beginner', hours: 2, badge: 'optional' }, 'ACCESSIBILITY', [
          st('Input Remapping & Controller Glyphs', 'Saving custom bindings and swapping Xbox/PlayStation/KB icons.', 'left', 'ACCESSIBILITY', { difficulty: 'intermediate', hours: 0.5 }),
          st('Visual & Audio Accessibility', 'Subtitles, screen-shake toggle, and shape+color cues.', 'left', 'ACCESSIBILITY', { difficulty: 'beginner', hours: 0.5 }),
          st('Localization Tables (CSV / PO)', 'Translating UI and dialogue without hardcoded strings.', 'left', 'ACCESSIBILITY', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Add Key Rebinding & Localization Table', 'Save custom bindings in settings.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('20. Shipped Mini-Game Capstone', 'Complete and ship a polished vertical-slice 2D/3D game with title screen, 2-3 levels, audio/juice, save system, and playable build.', { difficulty: 'intermediate', hours: 5, badge: 'recommended' }, 'CAPSTONE', [
          st('Complete Core Loop & Polish', 'Tight controls, FSM enemies, HUD, audio/VFX juice, and zero soft-locks.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 2, badge: 'recommended' }),
          st('Save System, Pooling & Settings', 'Persistent settings/saves and profiler-verified 60fps.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Playtesting & Public Release', 'Export desktop/WebGL build and iterate on playtester feedback.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Publish a Playable Vertical Slice on itch.io / GitHub', 'Include controls guide, trailer/GIFs, and source repo.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
        ]),
      ]),
    ],
  }),
  tpl({
    id: 'desktop-development',
    category: 'Development',
    title: 'Desktop Development',
    shortTitle: 'Desktop Dev',
    description: 'Complete Desktop Development roadmap divided into 3 priority tiers covering Electron, Tauri, process isolation, secure IPC, OS integrations, local storage, packaging, and auto-updates.',
    difficulty: 'intermediate',
    tags: ['desktop', 'tauri', 'electron', 'ipc', 'security', 'installers', 'native'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority desktop core: Electron vs Tauri vs Native, multi-process architecture, secure IPC & preload, file system access, menus/tray/shortcuts, and local storage.', [
        tp('1. Desktop Architectures (Electron vs Tauri vs Native)', 'Comparing Chromium+Node (Electron), WebView+Rust (Tauri), and native/Qt/Flutter Desktop tradeoffs.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'ARCHITECTURE', [
          st('Electron (Chromium + Node.js)', 'Consistent cross-OS rendering vs ~100MB+ installer and higher RAM.', 'left', 'ARCHITECTURE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Tauri (OS WebView + Rust)', 'Tiny ~5–10MB binaries and low memory vs WebKit/EdgeWebView2 quirks.', 'left', 'ARCHITECTURE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Main / Core Process vs Renderer UI', 'Separating privileged OS/file APIs from untrusted UI rendering.', 'left', 'ARCHITECTURE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('DevTools & Hot Reload Setup', 'Configuring Vite + TypeScript frontend with live main-process restarts.', 'left', 'ARCHITECTURE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Bootstrap a Tauri or Electron + TypeScript App', 'Open a window with hot-reload dev tools.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Measure Idle RAM & Installer Size', 'Compare baseline footprint on your OS.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('2. Process Isolation & Secure IPC', 'contextIsolation, preload scripts (contextBridge), Tauri invoke commands, and zero nodeIntegration.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'SECURITY & IPC', [
          st('Disabling nodeIntegration & Enabling contextIsolation', 'Preventing XSS in a webview from executing arbitrary shell commands.', 'left', 'SECURITY & IPC', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Preload Scripts & contextBridge', 'Exposing minimal, explicit functions instead of raw ipcRenderer.', 'left', 'SECURITY & IPC', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Typed Request/Response IPC & Tauri Commands', 'Validating every IPC payload on the privileged Rust/Main side.', 'left', 'SECURITY & IPC', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Main-to-Renderer Event Channels', 'Streaming progress/file-watch events safely with unsubscribe cleanup.', 'left', 'SECURITY & IPC', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Expose a Typed contextBridge / Tauri Command API', 'Allow renderer to invoke safe whitelisted actions only.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Validate IPC Payloads with Zod / Serde', 'Reject malformed renderer arguments cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('3. File System Access, Dialogs & Drag-and-Drop', 'Native open/save dialogs, path traversal validation, watching files, and OS drag-and-drop.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'FILE SYSTEM', [
          st('Native Open/Save File Dialogs', 'Using OS dialogs instead of trusting arbitrary renderer string paths.', 'left', 'FILE SYSTEM', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Path Traversal & Sandboxed Scopes', 'Canonicalizing paths and restricting reads/writes to approved folders.', 'left', 'FILE SYSTEM', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Atomic File Writes', 'Writing to temp file + rename so crashes never corrupt user documents.', 'left', 'FILE SYSTEM', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('File Watchers & Drag-and-Drop', 'Debouncing external edits with chokidar/notify and OS drop events.', 'left', 'FILE SYSTEM', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Local Markdown/Text File Editor', 'Support Open, Save, Save As, and unsaved-changes prompt.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Handle External File Edits with Watcher', 'Prompt reload when the open file changes on disk.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('4. Menus, System Tray, Shortcuts & Window State', 'Native application menus, context menus, system tray icons, global hotkeys, and remembering window bounds.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'OS INTEGRATION', [
          st('Application & Context Menus', 'Standard macOS AppMenu vs Windows/Linux menu bars and right-click menus.', 'left', 'OS INTEGRATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('System Tray & Background Mode', 'Tray icon, status menu, and minimize-to-tray behavior.', 'left', 'OS INTEGRATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Global Hotkeys & OS Notifications', 'Registering global shortcuts cleanly and native toast notifications.', 'left', 'OS INTEGRATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Window Bounds & Multi-Monitor DPI', 'Persisting size/position across restarts and clamping to active displays.', 'left', 'OS INTEGRATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Add System Tray + Global Shortcut + Window Restore', 'Toggle window visibility from tray and hotkey.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Persist Window Size & Position Across Restarts', 'Handle disconnected secondary monitor bounds gracefully.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('5. Local Persistence (SQLite & AppData Paths)', 'OS-standard appData / userData directories, embedded SQLite (better-sqlite3 / sqlx), and migrations.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'STORAGE', [
          st('OS AppData / Config / Cache Directories', 'Never writing user data inside the read-only app bundle.', 'left', 'STORAGE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Embedded SQLite with WAL Mode', 'Fast local-first relational queries and concurrent reads.', 'left', 'STORAGE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Automatic Startup Schema Migrations', 'Running versioned SQL migrations cleanly when app updates.', 'left', 'STORAGE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('JSON Settings Store', 'Typed user preferences with safe defaults and atomic writes.', 'left', 'STORAGE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Store App Notes & Settings in Local SQLite', 'Run automatic migrations on startup.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Test DB Migration from v1 to v2', 'Verify existing user rows survive upgrade.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('6. Keyboard-First UX & Desktop Accessibility', 'Command palettes (Cmd/Ctrl+K), standard macOS/Windows/Linux shortcuts, and focus management.', { difficulty: 'beginner', hours: 2, badge: 'recommended' }, 'DESKTOP UX', [
          st('Cross-Platform Modifier Keys (CmdOrCtrl)', 'Adapting Cmd on macOS vs Ctrl on Windows/Linux and menu conventions.', 'left', 'DESKTOP UX', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Command Palettes (Cmd/Ctrl+K)', 'Fuzzy action search, recent files, and keyboard navigation.', 'left', 'DESKTOP UX', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Native Look, Fonts & Titlebars', 'System fonts, dark/light vibrancy, and respecting OS close/quit conventions.', 'left', 'DESKTOP UX', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Cmd/Ctrl+K Command Palette', 'Navigate actions and files purely via keyboard.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Support Full Keyboard Tabbing & Shortcuts', 'Verify every core workflow works without a mouse.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
      ]),
      mod('Tier 2 · Should Master', 'Production desktop engineering: deep linking, OS keychain secrets, background workers, testing, packaging, code signing, and auto-updates.', [
        tp('7. OS Keychain & Credential Storage', 'Storing API keys/tokens in macOS Keychain, Windows Credential Manager, and Linux Secret Service.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'SECRETS', [
          st('Why Plaintext JSON Configs Leak Tokens', 'Using OS-backed encrypted credential stores instead.', 'left', 'SECRETS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Electron safeStorage vs Keyring Crates', 'Encrypting sensitive tokens using OS user login credentials.', 'left', 'SECRETS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Linux Secret Service Fallbacks', 'Handling headless/non-keyring Linux desktops gracefully.', 'left', 'SECRETS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Store & Retrieve User Auth Token in OS Keyring', 'Verify token is encrypted on disk.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Clear Keyring Entries on Logout', 'Verify tokens are removed cleanly on sign-out.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('8. Deep Links (myapp://) & OAuth Login Flows', 'Custom URL scheme registration, single-instance lock, and loopback/PKCE OAuth in desktop apps.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'OAUTH & DEEP LINKS', [
          st('System Browser OAuth + PKCE', 'Opening system browser instead of insecure embedded webviews.', 'left', 'OAUTH & DEEP LINKS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Custom URL Schemes (myapp://callback)', 'Registering protocol handlers on macOS, Windows, and Linux.', 'left', 'OAUTH & DEEP LINKS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Single-Instance Lock', 'Forwarding second-instance launch args/URLs to the existing window.', 'left', 'OAUTH & DEEP LINKS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Wire Single-Instance Lock + myapp:// Handler', 'Focus existing window and receive OAuth callback.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Implement Loopback HTTP Server OAuth Fallback', 'Listen on 127.0.0.1:ephemeralPort when deep links are unavailable.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('9. Heavy Workloads (Workers, Child Processes & Streams)', 'Offloading CPU/FFmpeg/indexing work to worker threads or Rust/Node sidecars without freezing the UI.', { difficulty: 'intermediate', hours: 2.5, badge: null }, 'CONCURRENCY', [
          st('Utility Processes / Rust Async Tasks', 'Keeping both UI renderer and main event loop responsive.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 0.5 }),
          st('Bundled Sidecar Binaries (FFmpeg / Python)', 'Spawning sidecars safely with stdio pipes and cleanup on quit.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 0.5 }),
          st('Streaming Progress & Cancellation', 'Throttling IPC progress updates and aborting long jobs.', 'left', 'CONCURRENCY', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Build a Background Folder Indexer with Progress Bar', 'Stream progress and support cancellation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Ensure Child Sidecars Terminate on App Quit', 'Prevent orphan background processes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('10. Desktop Security Hardening (CSP, Navigation Guards)', 'Blocking external navigation (will-navigate), strict CSP, disallowing eval, and Tauri capability permissions.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'HARDENING', [
          st('Strict Content Security Policy (CSP)', 'Disallowing unsafe-eval and remote untrusted scripts.', 'left', 'HARDENING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Navigation & New-Window Guards', 'Opening external links in OS browser instead of privileged app window.', 'left', 'HARDENING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Tauri Capabilities & Scoped Permissions', 'Granting fs/shell permissions per window and exact path scope.', 'left', 'HARDENING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Audit Desktop App Against Electron/Tauri Checklist', 'Lock down CSP, will-navigate, and capability scopes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Test External Link Handling', 'Verify clicking https:// links opens the OS default browser.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('11. Testing Desktop Apps (Unit + Playwright / WebDriver)', 'Testing core IPC/storage logic in isolation and running automated window E2E tests.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'TESTING', [
          st('Unit Testing Core & SQLite Layers', 'Testing business rules and migrations fast without launching GUI.', 'left', 'TESTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Testing IPC Handlers', 'Verifying validation, auth checks, and error shapes.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Window E2E (Playwright Electron / tauri-driver)', 'Automating file creation, shortcuts, and restart persistence.', 'left', 'TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Write E2E Test Opening App, Creating & Saving File', 'Verify persistence across simulated app restart.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Run Desktop Tests Headlessly in CI', 'Use xvfb-run on Linux GitHub Actions runners.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('12. Packaging, Code Signing & Notarization', 'Building .dmg/.app (macOS), .msi/.exe (Windows), .AppImage/.deb (Linux), and Apple/Windows signing.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'PACKAGING', [
          st('Cross-OS Installers (.dmg, .msi/.nsis, .deb/.AppImage)', 'Configuring icons, file associations, and installer metadata.', 'left', 'PACKAGING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('macOS Code Signing & Apple Notarization', 'Developer ID certs, hardened runtime, and xcrun notarytool.', 'left', 'PACKAGING', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Windows Authenticode Signing', 'EV/Cloud HSM signing to avoid SmartScreen warnings.', 'left', 'PACKAGING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Configure CI Matrix to Build Win/Mac/Linux Installers', 'Generate packaged artifacts on tag push.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Verify File Associations Open Files in Your App', 'Double-click a .md/.myext file to launch.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('13. Auto-Updates & Release Channels', 'Signed update manifests, delta updates, staged rollouts (stable/beta), and graceful restart prompts.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'AUTO-UPDATE', [
          st('Signed Auto-Updater Security', 'Verifying cryptographic signatures on update bundles before applying.', 'left', 'AUTO-UPDATE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Background Download & Prompted Restart', 'Never force-restarting mid-edit; letting user click "Restart to Update".', 'left', 'AUTO-UPDATE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Release Channels (Stable / Beta) & Rollbacks', 'Serving latest.json / update manifests from GitHub Releases or S3.', 'left', 'AUTO-UPDATE', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Wire Auto-Updater Check + "Restart to Update" Banner', 'Test update manifest serving locally.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Verify Invalid Update Signature Rejection', 'Confirm tampered update zip is rejected.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Polish & scale: offline-first CRDT sync, native FFI/plugins, crash reporting, memory tuning, and capstone.', [
        tp('14. Local-First Sync & Conflict Resolution', 'Syncing local SQLite/IndexedDB with cloud storage using timestamps, LWW, or CRDTs (Yjs/Automerge).', { difficulty: 'advanced', hours: 2.5, badge: 'optional' }, 'LOCAL-FIRST', [
          st('Offline Edits & Sync Engine Basics', 'Dirty-row tracking, sync cursors, and optimistic local writes.', 'left', 'LOCAL-FIRST', { difficulty: 'intermediate', hours: 0.5 }),
          st('Last-Write-Wins vs CRDTs (Yjs / Automerge)', 'Merging concurrent offline text/JSON edits without data loss.', 'left', 'LOCAL-FIRST', { difficulty: 'advanced', hours: 1 }),
          st('Backup Export/Import Snapshots', 'Portable ZIP/JSON archive export for user data ownership.', 'left', 'LOCAL-FIRST', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Add Cloud Sync / Export-Import to Local DB', 'Detect and resolve conflicting edits gracefully.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5 }),
        ]),
        tp('15. Native Addons & OS APIs (Rust / N-API / Swift)', 'Calling Windows Win32, macOS AppKit, or C/Rust libraries for clipboard, screen capture, or audio.', { difficulty: 'advanced', hours: 2.5, badge: 'optional' }, 'NATIVE APIS', [
          st('Tauri Rust Crates vs Node-API (napi-rs)', 'Zero-overhead native bindings without C++ node-gyp pain.', 'left', 'NATIVE APIS', { difficulty: 'advanced', hours: 0.5 }),
          st('Clipboard, Screen Capture & Hardware APIs', 'Handling macOS Screen Recording permissions cleanly.', 'left', 'NATIVE APIS', { difficulty: 'intermediate', hours: 0.5 }),
          st('Cross-Platform Abstractions', 'Wrapping OS-specific branches behind one clean TypeScript API.', 'left', 'NATIVE APIS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Build a Clipboard History or Screenshot Helper', 'Access OS clipboard/display APIs cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('16. Crash Reporting, Logs & Diagnostics Bundle', 'Rotating local log files, Sentry native+renderer crash dumps, and "Export Diagnostics" button.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'DIAGNOSTICS', [
          st('Rotating Local Log Files', 'Capping log size (e.g. 5x5MB) in OS logs directory.', 'left', 'DIAGNOSTICS', { difficulty: 'beginner', hours: 0.5 }),
          st('Native + Renderer Crash Dumps (Sentry)', 'Capturing Rust/Main panics alongside React errors.', 'left', 'DIAGNOSTICS', { difficulty: 'intermediate', hours: 0.5 }),
          st('Sanitized Diagnostics Export', 'Bundling app version, OS, and redacted logs for bug reports.', 'left', 'DIAGNOSTICS', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Add Rotating File Logger + "Open Logs Folder" Menu', 'Redact sensitive paths/tokens.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('17. Memory & Battery Optimization', 'Minimizing idle background timers, releasing hidden WebView memory, and avoiding wake locks.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'PERFORMANCE', [
          st('Idle Power & Timer Discipline', 'Pausing polling/animations when window is minimized or hidden to tray.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Multi-Window Memory Budgets', 'Closing/suspending unused WebViews instead of keeping hidden tabs alive.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 0.5 }),
          st('Fast Startup (Lazy Modules & Splash)', 'Showing window immediately and deferring heavy indexers.', 'left', 'PERFORMANCE', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Profile Idle RAM & CPU in Task Manager / Activity Monitor', 'Eliminate background polling when minimized.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('18. Plugin & Extension Architecture', 'Sandboxed user plugins, custom themes, and safe script APIs.', { difficulty: 'advanced', hours: 2, badge: 'optional' }, 'EXTENSIBILITY', [
          st('Theme & Declarative Manifests', 'Supporting CSS/JSON themes safely without arbitrary code execution.', 'left', 'EXTENSIBILITY', { difficulty: 'beginner', hours: 0.5 }),
          st('Sandboxed Plugin Runtime', 'Restricting plugin permissions to declared hooks/events.', 'left', 'EXTENSIBILITY', { difficulty: 'advanced', hours: 0.5 }),
          st('Plugin Versioning & Compatibility', 'Checking minAppVersion before loading user extensions.', 'left', 'EXTENSIBILITY', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Support Custom User Themes or Command Plugins', 'Load validated JSON/JS extensions from appData/plugins.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('19. Distribution (Homebrew, Winget, Snap, Mac App Store)', 'Publishing installers to package managers and store sandboxes.', { difficulty: 'beginner', hours: 1.5, badge: 'optional' }, 'DISTRIBUTION', [
          st('Homebrew Cask & Winget Manifests', 'Updating SHA256 hashes automatically via release workflows.', 'left', 'DISTRIBUTION', { difficulty: 'beginner', hours: 0.5 }),
          st('Linux Packaging (AppImage, Flatpak, .deb)', 'Desktop entries, MIME types, and sandbox portals.', 'left', 'DISTRIBUTION', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Write a Homebrew Cask / Winget Manifest', 'Automate checksum updates on GitHub Release.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5 }),
        ]),
        tp('20. Production Desktop App Capstone', 'Ship a cross-platform desktop app (Tauri or Electron) with secure IPC, local SQLite, tray/shortcuts, installer builds, and E2E tests.', { difficulty: 'intermediate', hours: 4.5, badge: 'recommended' }, 'CAPSTONE', [
          st('Secure Multi-Process Architecture', 'Isolated renderer, typed IPC, OS keyring, and local SQLite.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
          st('Native Polish & Keyboard UX', 'Menus, tray, Cmd/Ctrl+K palette, file dialogs, and window restore.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('E2E Tests & CI Installers', 'Automated window tests and Win/Mac/Linux build artifacts.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build a Local-First Markdown Notes / API Client App', 'Package installers via GitHub Actions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
        ]),
      ]),
    ],
  }),
  tpl({
    id: 'api-design',
    category: 'Development',
    title: 'API Design',
    shortTitle: 'API Design',
    description: 'Complete API Design roadmap divided into 3 priority tiers covering REST, OpenAPI, pagination, filtering, error contracts, idempotency, versioning, GraphQL, gRPC, and DX.',
    difficulty: 'intermediate',
    tags: ['api', 'rest', 'graphql', 'grpc', 'openapi', 'webhooks', 'dx'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority API design core: API-first thinking, REST resource modeling, HTTP semantics, error contracts, pagination/filtering, OpenAPI, and auth/security.', [
        tp('1. API-First Design & Consumer Empathy', 'Designing around caller workflows, Principle of Least Astonishment, consistency, and avoiding DB-table leakage.', { difficulty: 'beginner', hours: 2, badge: 'recommended' }, 'PRINCIPLES', [
          st('Contract-First vs Code-First', 'Reviewing schemas with frontend/mobile/partner consumers before coding.', 'left', 'PRINCIPLES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Designing Around Caller Workflows', 'Avoiding 1:1 raw database table exposure and chatty N-call flows.', 'left', 'PRINCIPLES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Naming & Data Format Consistency', 'Uniform camelCase/snake_case, ISO-8601 UTC dates, and explicit units (amountCents).', 'left', 'PRINCIPLES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Design an API Resource Map from User Flows', 'Avoid 1:1 raw database table exposure.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('2. REST Resource Modeling & HTTP Semantics', 'Nouns over verbs, nested vs flat resources, GET/POST/PUT/PATCH/DELETE, and accurate status codes.', { difficulty: 'beginner', hours: 2.5, badge: 'recommended' }, 'REST MODELING', [
          st('Resource Hierarchy & Action Endpoints', 'Plural nouns, shallow nesting (/orders/{id}), and explicit /cancel actions.', 'left', 'REST MODELING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('HTTP Methods & Idempotency', 'GET/PUT/DELETE idempotent; POST non-idempotent; PATCH partial updates.', 'left', 'REST MODELING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Accurate Status Codes', 'Distinguishing 401 (auth) vs 403 (forbidden) vs 409 (conflict) vs 422 (validation).', 'left', 'REST MODELING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('200 vs 201 vs 202 vs 204', 'Returning Location on 201 Created and empty body on 204 No Content.', 'left', 'REST MODELING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Refactor RPC-Style Endpoints into Clean REST', 'Fix verbs in URLs and inaccurate 200 OK error responses.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('3. Error Envelopes (RFC 9457 ProblemDetails)', 'Machine-readable error codes, human-readable messages, field-level validation arrays, and requestId.', { difficulty: 'beginner', hours: 2, badge: 'recommended' }, 'ERROR CONTRACTS', [
          st('RFC 9457 Problem Details Structure', 'type, title, status, detail, instance, plus structured errors[].', 'left', 'ERROR CONTRACTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Stable Machine Error Codes', 'Using code: "INSUFFICIENT_FUNDS" so clients never parse English prose.', 'left', 'ERROR CONTRACTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Field-Level Validation & Request IDs', 'Pointing to exact invalid JSON fields and attaching trace/requestId.', 'left', 'ERROR CONTRACTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Design a Unified Error Schema for 400/404/409/429/500', 'Include field pointers and Retry-After header.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('4. Pagination, Filtering, Sorting & Field Selection', 'Cursor (keyset) vs offset pagination, hasMore/nextCursor, consistent sort syntax, and partial responses.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'COLLECTION APIS', [
          st('Cursor vs Offset Pagination', 'Opaque cursors for real-time feeds vs offset for small admin tables.', 'left', 'COLLECTION APIS', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Consistent List Envelope', 'Returning { data, pageInfo: { nextCursor, hasMore } }.', 'left', 'COLLECTION APIS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Filtering & Multi-Field Sorting', 'Clean query syntax (status=active&sort=-createdAt) with allowlisted fields.', 'left', 'COLLECTION APIS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Capping Page Limits & Sparse Fieldsets', 'Enforcing max limit=100 to prevent accidental full-table dumps.', 'left', 'COLLECTION APIS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Spec & Implement a Cursor-Paginated List Endpoint', 'Return { data, pageInfo: { nextCursor, hasMore } }.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('5. OpenAPI 3.1 Specification & Codegen', 'Writing OpenAPI YAML/JSON specs, $ref components, examples, linting (Spectral), and generating SDKs/docs.', { difficulty: 'intermediate', hours: 3, badge: 'recommended' }, 'OPENAPI', [
          st('OpenAPI 3.1 Schemas & Reusable $refs', 'Defining paths, parameters, securitySchemes, and shared error responses.', 'left', 'OPENAPI', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Rich Examples & Descriptions', 'Providing realistic request/response examples for every endpoint.', 'left', 'OPENAPI', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Interactive Docs (Scalar / Redoc / Swagger)', 'Rendering clean searchable API reference pages.', 'left', 'OPENAPI', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('SDK & Type Generation', 'Generating TypeScript/Go/Python clients directly from the spec.', 'left', 'OPENAPI', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Author an OpenAPI 3.1 Spec + Generate TS Client', 'Validate spec with Spectral and generate typed fetch methods.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ]),
        tp('6. API Authentication, Scopes & Rate Limiting', 'API keys vs OAuth2/JWT scopes, Authorization: Bearer, X-RateLimit-* headers, and 429 Retry-After.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'AUTH & LIMITS', [
          st('API Keys vs OAuth2 Scopes', 'Prefixed keys (sk_live_), hashing stored keys, and least-privilege scopes.', 'left', 'AUTH & LIMITS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Authorization: Bearer & Never Keys in URLs', 'Keeping tokens out of query strings (which leak into server/proxy logs).', 'left', 'AUTH & LIMITS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Rate Limit Headers & Quotas', 'Standard RateLimit-Limit, RateLimit-Remaining, and 429 Retry-After.', 'left', 'AUTH & LIMITS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Design Scoped API Keys & 429 Response Contract', 'Document auth errors and rate-limit headers clearly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
      ]),
      mod('Tier 2 · Should Master', 'Reliability & evolution: idempotency, versioning & breaking changes, webhooks, async long-running ops, GraphQL, and gRPC.', [
        tp('7. Idempotency & Safe Retries', 'Idempotency-Key headers, request-fingerprint mismatch (422), concurrent in-flight locks, and TTLs.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'IDEMPOTENCY', [
          st('Idempotency-Key Lifecycle', 'Storing key + payload hash + cached response for 24h.', 'left', 'IDEMPOTENCY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Payload Mismatch & Concurrent Lock Handling', 'Returning 422 if same key used with different body; 409 if in-flight.', 'left', 'IDEMPOTENCY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Safe Client Retry Rules', 'Only retrying idempotent ops or keyed POSTs on 429/5xx with backoff.', 'left', 'IDEMPOTENCY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Build an Idempotency Middleware', 'Return cached 201 on duplicate key and 422 if body changed.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('8. Versioning & Non-Breaking Evolution', 'Additive-only evolution, URI (/v1/) vs header vs date-based versioning, Deprecation & Sunset headers.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'VERSIONING', [
          st('What Counts as a Breaking Change', 'Removing/renaming fields, tightening validation, changing types/status codes.', 'left', 'VERSIONING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Additive Evolution First', 'Adding optional fields/endpoints without bumping major versions.', 'left', 'VERSIONING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('URI vs Header vs Date Versioning', 'Stripe-style date versions vs /v1/ path prefixes.', 'left', 'VERSIONING', { difficulty: 'intermediate', hours: 0.5 }),
          st('Deprecation & Sunset Headers (RFC 8594)', 'Communicating retirement timelines programmatically.', 'left', 'VERSIONING', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Draft an API Breaking-Change & Deprecation Policy', 'Add CI oasdiff check to block accidental breaking changes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('9. Webhooks & Event-Driven APIs', 'Event envelopes, HMAC-SHA256 signatures, timestamp replay protection, retries, and ordering/fetch-on-notify.', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'WEBHOOKS', [
          st('Consistent Event Envelopes', 'id, type, createdAt, apiVersion, and data payload.', 'left', 'WEBHOOKS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('HMAC-SHA256 Signing & Replay Protection', 'Signing timestamp + "." + rawBody and rejecting stale timestamps.', 'left', 'WEBHOOKS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Delivery Retries, Backoff & Auto-Disable', 'Exponential retries, DLQs, and alerting owners on dead endpoints.', 'left', 'WEBHOOKS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Design a Webhook Event Schema + Verification SDK', 'Include event IDs, signature headers, and retry schedule.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
        tp('10. Asynchronous Long-Running Operations (202 Accepted)', 'Returning 202 Accepted + Location: /jobs/{id}, polling with Retry-After, and SSE/webhook completion.', { difficulty: 'intermediate', hours: 2, badge: null }, 'ASYNC APIS', [
          st('202 Accepted + Job Resource Pattern', 'Modeling queued -> running -> succeeded | failed states cleanly.', 'left', 'ASYNC APIS', { difficulty: 'intermediate', hours: 0.5 }),
          st('Polling with Retry-After & Cancellation', 'Preventing aggressive client polling and supporting DELETE /jobs/{id}.', 'left', 'ASYNC APIS', { difficulty: 'intermediate', hours: 0.5 }),
          st('Result Expiration & Streaming Alternative', 'Returning signed download URLs or SSE progress streams.', 'left', 'ASYNC APIS', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Design a Bulk Export Async API (202 + Poll + SSE)', 'Handle job cancellation and result expiration.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('11. GraphQL API Design', 'Schema-first SDL, Relay cursor connections, DataLoader batching, complexity/depth limits, and persisted queries.', { difficulty: 'intermediate', hours: 3, badge: null }, 'GRAPHQL', [
          st('Relay Cursor Connections', 'Connection / Edge / PageInfo for consistent GraphQL pagination.', 'left', 'GRAPHQL', { difficulty: 'intermediate', hours: 0.5 }),
          st('Typed Mutation Payloads & Union Errors', 'Returning domain error unions instead of nullable data + top-level errors.', 'left', 'GRAPHQL', { difficulty: 'intermediate', hours: 0.5 }),
          st('DataLoader Batching & Query Depth Limits', 'Preventing N+1 DB queries and malicious nested queries.', 'left', 'GRAPHQL', { difficulty: 'intermediate', hours: 0.5 }),
          st('Persisted Queries & Caching', 'Enabling GET/CDN caching for GraphQL via query hashes.', 'left', 'GRAPHQL', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Design a GraphQL Schema with Relay Pagination & Errors', 'Model union error results instead of nulling fields.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
        ]),
        tp('12. gRPC & Protocol Buffers', '.proto schema evolution (field numbers, reserved), unary vs streaming RPCs, deadlines, and Buf linting.', { difficulty: 'intermediate', hours: 2.5, badge: null }, 'GRPC', [
          st('Protobuf Compatibility & reserved Tags', 'Never reusing deleted field numbers; using reserved cleanly.', 'left', 'GRPC', { difficulty: 'intermediate', hours: 0.5 }),
          st('Unary vs Server/Client/Bidi Streaming', 'Choosing the right RPC shape over HTTP/2.', 'left', 'GRPC', { difficulty: 'intermediate', hours: 0.5 }),
          st('Deadlines, Status Codes & Buf Linting', 'Propagating timeouts and checking breaking changes with buf.', 'left', 'GRPC', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Write a .proto Service & Lint with buf', 'Verify backward compatibility with buf breaking.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
        ]),
        tp('13. Contract Testing & API Mocking', 'Prism/MSW mock servers from OpenAPI, schema-driven validation tests, and consumer-driven contracts (Pact).', { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' }, 'CONTRACT TESTING', [
          st('Mock Servers from OpenAPI (Prism / MSW)', 'Unblocking frontend & mobile teams before backend implementation finishes.', 'left', 'CONTRACT TESTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          st('Spec-Driven Fuzzing (Schemathesis)', 'Auto-testing API implementations against OpenAPI schemas.', 'left', 'CONTRACT TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          st('Consumer-Driven Contracts (Pact)', 'Verifying providers never break real consumer expectations.', 'left', 'CONTRACT TESTING', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Run Schemathesis / Dredd Against Your API', 'Fuzz-test endpoints against your OpenAPI 3.1 spec.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
      ]),
      mod('Tier 3 · Good to Know / Advanced', 'Developer Experience (DX) & scale: API gateways, HTTP caching/ETags, AsyncAPI, SDK design, governance, and capstone.', [
        tp('14. HTTP Caching, ETags & Conditional Requests', 'Cache-Control, ETag + If-None-Match (304), and If-Match optimistic concurrency control (412).', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'HTTP CACHING', [
          st('Cache-Control & Vary Directives', 'public vs private, max-age, stale-while-revalidate, and Vary.', 'left', 'HTTP CACHING', { difficulty: 'intermediate', hours: 0.5 }),
          st('ETag + If-None-Match (304 Not Modified)', 'Saving bandwidth and compute on unchanged reads.', 'left', 'HTTP CACHING', { difficulty: 'intermediate', hours: 0.5 }),
          st('If-Match Optimistic Locking (412 Precondition Failed)', 'Preventing lost updates when two clients edit the same resource.', 'left', 'HTTP CACHING', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Add ETag / 304 & If-Match / 412 to an Endpoint', 'Test concurrent edit conflict handling.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('15. API Gateways, BFFs & GraphQL Federation', 'Centralized auth/rate-limiting/routing at the gateway vs Backend-for-Frontend (BFF) tailored APIs.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'GATEWAYS & BFF', [
          st('Gateway Responsibilities vs Domain Services', 'Offloading TLS, auth, and throttling without putting business logic in the gateway.', 'left', 'GATEWAYS & BFF', { difficulty: 'intermediate', hours: 0.5 }),
          st('Backend-for-Frontend (BFF) Pattern', 'Tailoring aggregated payloads for web vs mobile clients.', 'left', 'GATEWAYS & BFF', { difficulty: 'intermediate', hours: 0.5 }),
          st('GraphQL Federation / Subgraphs', 'Composing multiple team schemas behind one unified graph.', 'left', 'GATEWAYS & BFF', { difficulty: 'advanced', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Design a BFF Layer Aggregating 3 Microservices', 'Tailor payloads for mobile bandwidth.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('16. AsyncAPI & Event Schema Registries', 'Documenting Kafka/MQTT/WebSocket events with AsyncAPI and enforcing Avro/JSON Schema compatibility.', { difficulty: 'advanced', hours: 2, badge: 'optional' }, 'ASYNCAPI', [
          st('AsyncAPI Specification', 'Documenting pub/sub channels, event payloads, and bindings.', 'left', 'ASYNCAPI', { difficulty: 'intermediate', hours: 0.5 }),
          st('Schema Registry Compatibility Modes', 'Backward, forward, and full schema evolution guarantees.', 'left', 'ASYNCAPI', { difficulty: 'advanced', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Write an AsyncAPI Spec for Order Events', 'Define channels, messages, and payload schemas.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1 }),
        ]),
        tp('17. SDK Design & Developer Experience (DX)', 'Ergonomic official SDKs, auto-pagination iterators, built-in retries, and 5-minute quickstarts.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'API DX', [
          st('What Makes Stripe/Twilio-Grade DX', 'Copy-pasteable curl/SDK examples, sandbox keys, and clear error links.', 'left', 'API DX', { difficulty: 'beginner', hours: 0.5 }),
          st('Auto-Pagination & Built-In Retries', 'Exposing async iterators and jittered 429/5xx retries in SDKs.', 'left', 'API DX', { difficulty: 'intermediate', hours: 0.5 }),
          st('Sandbox Environments & Test Clocks', 'Letting integrators test webhooks and billing cycles safely.', 'left', 'API DX', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Wrap an OpenAPI Client with Auto-Pagination & Retries', 'Expose for await (const item of client.orders.list()).', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('18. Batching, Bulk Endpoints & Streaming (NDJSON/SSE)', 'Designing partial-success batch endpoints (207 / per-item status) and streaming large exports.', { difficulty: 'intermediate', hours: 2, badge: 'optional' }, 'BULK & STREAMING', [
          st('Partial Failures in Bulk APIs', 'Returning per-item success/error results instead of all-or-nothing 400s.', 'left', 'BULK & STREAMING', { difficulty: 'intermediate', hours: 0.5 }),
          st('Batch Size Caps & Idempotency', 'Limiting max items per call (e.g. 100) and supporting item keys.', 'left', 'BULK & STREAMING', { difficulty: 'intermediate', hours: 0.5 }),
          st('Streaming Large Exports (NDJSON / SSE)', 'Avoiding giant JSON array buffering in RAM.', 'left', 'BULK & STREAMING', { difficulty: 'intermediate', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Design a Bulk Import Endpoint + NDJSON Export', 'Handle partial validation errors cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('19. API Governance & Automated Style Guides', 'Spectral/Redocly CI rulesets, oasdiff breaking-change checks, and API review checklists.', { difficulty: 'beginner', hours: 1.5, badge: 'optional' }, 'GOVERNANCE', [
          st('Automated API Linting (Spectral / Redocly)', 'Enforcing naming, pagination, and error envelopes in CI.', 'left', 'GOVERNANCE', { difficulty: 'beginner', hours: 0.5 }),
          st('API Design Review Checklists', 'Fast peer reviews for consistency before code is written.', 'left', 'GOVERNANCE', { difficulty: 'beginner', hours: 0.5 }),
        ], 'PRACTICE', [
          st('Write a Custom Spectral Ruleset', 'Enforce ProblemDetails on all 4xx/5xx responses.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5 }),
        ]),
        tp('20. Contract-First API Capstone', 'Author a complete, production-grade OpenAPI 3.1 + Webhook spec, lint it with Spectral, mock it, and build/test a reference implementation.', { difficulty: 'intermediate', hours: 4, badge: 'recommended' }, 'CAPSTONE', [
          st('Complete Spec (REST + Cursor + Idempotency + Webhooks)', 'Clean resource model, RFC 9457 errors, rate-limit headers, and examples.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
          st('Governance & Contract Tests', 'Spectral lint clean, oasdiff check, and Schemathesis/contract tests.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          st('Docs & Quickstart DX', 'Interactive Scalar/Redoc docs with copy-pasteable curl examples.', 'left', 'CAPSTONE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
        ], 'PRACTICE', [
          st('Publish a Stripe-Grade API Spec + Reference Server', 'Include quickstart guide, OpenAPI bundle, and CI checks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
        ]),
      ]),
    ],
  }),
];
