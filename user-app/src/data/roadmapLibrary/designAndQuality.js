import { tpl, mod, tp, st } from './helpers.js';

export const DESIGN_AND_QUALITY_TEMPLATES = [
  tpl({
    id: 'ui-ux',
    category: 'Design & Quality',
    title: 'UI/UX Design',
    shortTitle: 'UI/UX',
    description: 'Complete UI/UX Design roadmap divided into 3 priority tiers covering user research, information architecture, wireframing, visual hierarchy, Figma design systems, accessibility (WCAG), usability testing, and dev handoff.',
    difficulty: 'beginner',
    tags: ['ui', 'ux', 'figma', 'design-systems', 'accessibility', 'usability', 'prototyping'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority UI/UX core: human-centered discovery, user flows & IA, wireframing & prototyping, visual hierarchy & typography, color/spacing grids, Figma components/tokens, and WCAG accessibility.', [
        tp(
          '1. Human-Centered Design & UX Research Basics',
          'Jobs-to-be-Done, user interviews, empathy/journey maps, problem framing, and avoiding leading questions.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'UX RESEARCH',
          [
            st('Discovery Interviews & Non-Leading Questions', 'Asking about past real behavior ("walk me through the last time...") over hypotheticals.', 'left', 'UX RESEARCH', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Jobs-to-be-Done (JTBD) & Journey Maps', 'Mapping user emotions, friction points, and drop-offs across end-to-end tasks.', 'left', 'UX RESEARCH', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Synthesizing Insights into Problem Statements', 'Turning messy interview notes into clear "How Might We" opportunities.', 'left', 'UX RESEARCH', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Conduct 3 Structured 20-Min User Interviews', 'Synthesize findings into a 1-page journey map with top 3 pain points.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Rewrite 5 Biased Survey/Interview Questions', 'Turn leading feature pitches into neutral behavioral prompts.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Information Architecture & User Flows',
          'Card sorting, sitemaps, navigation patterns, happy paths vs edge/error states, and progressive disclosure.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'IA & FLOWS',
          [
            st('Mental Models & Card Sorting', 'Organizing navigation around how users think, not internal org charts.', 'left', 'IA & FLOWS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Task Flows Including Empty, Loading & Error States', 'Designing the 4 states of every screen: empty, loading, error, and populated.', 'left', 'IA & FLOWS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Progressive Disclosure & Hick’s Law', 'Showing essential choices first and tucking advanced controls cleanly.', 'left', 'IA & FLOWS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Map a Complete Checkout / Onboarding User Flow', 'Include validation errors, empty states, and recovery paths.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Run an Open Card Sort with 5 People', 'Restructure a cluttered 20-item navigation menu cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Wireframing & Interactive Prototyping',
          'Low-fidelity sketching, rapid iteration, Figma interactive flows, smart animate, and testing early.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'PROTOTYPING',
          [
            st('Low-Fidelity First (Resist Pixel Polish Early)', 'Exploring 5 layout concepts in 30 minutes before touching colors/fonts.', 'left', 'PROTOTYPING', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Clickable Figma Prototypes', 'Connecting frames, overlays, drawers, and scroll containers realistically.', 'left', 'PROTOTYPING', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Choosing Fidelity to Match the Question', 'Paper/wireframes for flow validation vs high-fi for micro-interactions.', 'left', 'PROTOTYPING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Sketch 3 Layout Alternatives for One Screen', 'Pick the clearest hierarchy and build a clickable lo-fi Figma prototype.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Prototype a Multi-Step Modal / Wizard Flow', 'Wire interactive back/next, validation, and confirmation states.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Visual Hierarchy, Layout Grids & Spacing',
          '8px spacing systems, 12-column responsive grids, proximity/Gestalt grouping, and whitespace.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'LAYOUT & GRIDS',
          [
            st('Visual Hierarchy (Size, Weight, Contrast, Space)', 'Guiding the eye effortlessly to primary action, secondary info, and metadata.', 'left', 'LAYOUT & GRIDS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('8pt Spacing Scale & Auto Layout', 'Consistent 4/8/12/16/24/32/48 rhythms and responsive Figma Auto Layout.', 'left', 'LAYOUT & GRIDS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Responsive Breakpoints (Mobile -> Tablet -> Desktop)', 'Reflowing multi-column dashboards cleanly onto 375px viewports.', 'left', 'LAYOUT & GRIDS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Redesign a Cluttered Card with 8pt Hierarchy', 'Fix alignment, grouping, and CTA emphasis using Figma Auto Layout.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Design Mobile + Desktop Responsive Frames', 'Use constraints and Auto Layout wrap so frames resize cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Typography & Color Systems',
          'Modular type scales, line-height/measure (45-75ch), semantic color tokens, and dark/light surface elevation.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'TYPE & COLOR',
          [
            st('Readable Type Scales & Measure', '16px+ body, 1.4-1.6 line-height, tabular numerals for data, and 60ch line length.', 'left', 'TYPE & COLOR', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Semantic Color Tokens (Not Raw Hex)', 'surface, text-primary, border-subtle, accent, success/warning/danger.', 'left', 'TYPE & COLOR', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('60-30-10 Balance & Neutral Surfaces', 'Using restrained neutral palettes so brand accents and status colors pop.', 'left', 'TYPE & COLOR', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Light + Dark Semantic Color Palette', 'Define surface, text, border, and status tokens in Figma Variables.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Create a Responsive Type Scale (H1-Caption)', 'Test readability across dashboard tables, cards, and long-form text.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Figma Design Systems & Component Architecture',
          'Components, variants, component properties, variables/tokens, slot patterns, and naming discipline.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'DESIGN SYSTEMS',
          [
            st('Atomic Components & Variants', 'Buttons, inputs, badges, modals with clean Size/State/Tone variant matrices.', 'left', 'DESIGN SYSTEMS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Component Properties & Instance Swapping', 'Boolean/text/instance-swap props avoiding bloated 200-variant explosions.', 'left', 'DESIGN SYSTEMS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Design Tokens & Documentation', 'Spacing, radius, shadow, and color variables syncing cleanly to CSS/Tailwind.', 'left', 'DESIGN SYSTEMS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Reusable 12-Component UI Kit in Figma', 'Include Button, Input, Select, Badge, Card, Modal, and Toast with variants.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Refactor Hardcoded Styles into Figma Variables', 'Toggle light/dark or brand theme in 1 click via Variable modes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Accessibility (WCAG 2.2) & Inclusive Design',
          '4.5:1 / 3:1 contrast, visible focus rings, 44x44px touch targets, color-independent cues, and screen-reader semantics.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'ACCESSIBILITY',
          [
            st('Contrast Ratios & Non-Color Indicators', '4.5:1 text / 3:1 UI & large text; pairing icons/labels with red/green states.', 'left', 'ACCESSIBILITY', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Keyboard Navigation & Focus States', 'Logical tab order, visible focus outlines, skip links, and Esc-to-close modals.', 'left', 'ACCESSIBILITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Touch Targets, Motion & Screen Readers', 'Minimum 24-44px tap areas, prefers-reduced-motion, and clean heading hierarchy.', 'left', 'ACCESSIBILITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Audit & Fix Contrast + Focus on 5 Screens', 'Pass WCAG AA contrast checks and annotate keyboard tab order.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Navigate a Live Product Using Keyboard Only', 'Unplug mouse for 15 minutes and log every trapped focus or invisible state.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important UI/UX breadth: Usability testing, UX writing, complex forms & tables, micro-interactions, and Developer handoff.', [
        tp(
          '8. Usability Testing & Heuristic Evaluation',
          'Nielsen’s 10 heuristics, 5-user moderated tests, task completion/SUS metrics, and prioritizing severity.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'USABILITY',
          [
            st('Nielsen’s 10 Usability Heuristics', 'System status visibility, error prevention, consistency, and recognition over recall.', 'left', 'USABILITY', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Moderated 5-User Think-Aloud Tests', 'Writing neutral task scenarios ("Find and cancel...") without hinting.', 'left', 'USABILITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Rainbow Spreadsheets & Severity Ranking', 'Synthesizing observed blockers, time-on-task, and fix priority.', 'left', 'USABILITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run a 5-User Usability Test on Your Prototype', 'Record task success rates, time-on-task, and top 5 UX fixes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Perform a Heuristic Audit on a Live App', 'Score 10 heuristics with annotated screenshots and quick-win fixes.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. UX Writing, Microcopy & Error Prevention',
          'Action-oriented button labels, helpful inline errors, empty states, confirmation dialogs, and tone.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'UX WRITING',
          [
            st('Clear CTAs & Destructive Confirmations', 'Writing "Delete project" / "Keep editing" instead of ambiguous "OK / Cancel".', 'left', 'UX WRITING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Constructive Error Messages', 'Explaining what happened, why, and exact next step in plain language.', 'left', 'UX WRITING', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Empty States That Teach & Invite Action', 'Turning blank tables into helpful onboarding moments.', 'left', 'UX WRITING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Rewrite 8 Confusing Error & Modal Dialogs', 'Replace technical/vague copy with clear, human action guidance.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Design 3 Empty-State Illustrations + Copy', 'Handle zero-data, zero-search-results, and permission-denied cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Complex Data UI: Forms, Tables & Dashboards',
          'Multi-step forms, inline validation, dense tables (pinning, filters, bulk actions), and data viz clarity.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'COMPLEX UI',
          [
            st('Frictionless Form Design', 'Single-column layouts, smart defaults, inline validation on blur, and mask hints.', 'left', 'COMPLEX UI', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Enterprise Tables & Bulk Workflows', 'Sticky headers, column sorting, faceted filters, selection bars, and pagination.', 'left', 'COMPLEX UI', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Honest, Scannable Data Visualization', 'Zero-baseline bar charts, direct labels over legends, and high-ink-ratio clarity.', 'left', 'COMPLEX UI', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design an Enterprise Filterable Data Table', 'Include search, multi-filter chips, bulk select bar, and row drawer.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Simplify a 20-Field Legacy Form', 'Group logically into 3 clear steps with smart defaults and summary.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Interaction Design & Purposeful Motion',
          'Easing curves, duration budgets (150-300ms), spatial continuity, skeleton loaders, and reduced motion.',
          { difficulty: 'intermediate', hours: 2, badge: 'learn_anytime' },
          'MOTION',
          [
            st('Functional Motion (Not Decoration)', 'Using transitions to show spatial origin, state change, and system responsiveness.', 'left', 'MOTION', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Timing & Easing Curves', 'Fast ease-out entrances (150-250ms), snappy exits, and never blocking clicks.', 'left', 'MOTION', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Optimistic UI & Skeleton States', 'Immediate feedback over jarring spinners for sub-second interactions.', 'left', 'MOTION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Prototype Smooth Drawer & Modal Transitions', 'Use Figma Smart Animate with natural ease-out timing.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Design Skeleton Loading States for a Feed', 'Match exact card layout dimensions to eliminate layout shift (CLS).', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '12. Developer Handoff & Design-Eng Collaboration',
          'Figma Dev Mode, redlining edge cases, CSS/Tailwind token mapping, QA design reviews, and Storybook.',
          { difficulty: 'intermediate', hours: 2, badge: 'recommended' },
          'HANDOFF',
          [
            st('Handoff Beyond Happy-Path Screens', 'Specifying min/max text truncation, hover/focus/disabled states, and responsive rules.', 'left', 'HANDOFF', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Speaking CSS / Flexbox / Grid / Tokens', 'Naming layers and variables to match engineering component props.', 'left', 'HANDOFF', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Design QA & Visual Bug Triage', 'Reviewing staging builds side-by-side with Figma before release.', 'left', 'HANDOFF', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Prepare a Complete Dev-Ready Figma Spec Page', 'Annotate tokens, states, truncation, keyboard flow, and breakpoints.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Conduct a Design QA Pass on a Live Build', 'File 5 crisp, reproducible visual/spacing bug tickets.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced UI/UX: Designing AI interfaces, DesignOps & governance, Product analytics/A-B testing, Portfolio case studies, and Capstone.', [
        tp(
          '13. Designing AI & Agentic User Experiences',
          'Promptless/contextual AI, streaming/citations, confidence & human-in-the-loop review, and graceful failure.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'AI UX',
          [
            st('Beyond Blank Chatboxes', 'Inline actions, structured chips, side-by-side diffs, and contextual triggers.', 'left', 'AI UX', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Trust, Citations & Verifiability', 'Highlighting source grounding, showing uncertainty, and 1-click undo/edit.', 'left', 'AI UX', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Designing Long-Running & Agentic Feedback', 'Progress steps, pause/cancel controls, and approval gates before side effects.', 'left', 'AI UX', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design an AI Diff-Review / Citation Interface', 'Let users inspect sources, accept/reject chunks, and refine inline.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Replace a Generic Chatbot With Contextual AI UI', 'Redesign a workflow using inline suggestions and smart defaults.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '14. Product Metrics, Funnels & Experimentation',
          'Task success, drop-off funnels, session replays, A/B testing tradeoffs, and ethical non-dark-pattern UX.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'UX METRICS',
          [
            st('Connecting UX to Product Outcomes', 'Activation, retention, time-to-value, and support ticket deflection.', 'left', 'UX METRICS', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Quant + Qual Triangulation', 'Using funnels/heatmaps to spot *where* users drop and interviews to learn *why*.', 'left', 'UX METRICS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Rejecting Dark Patterns', 'Transparent pricing, easy cancellation, and building long-term user trust.', 'left', 'UX METRICS', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Diagnose a Drop-Off Funnel with Qualitative Plan', 'Pair funnel drop data with targeted session-replay & interview questions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Audit an App for Deceptive Patterns', 'Redesign confusing opt-in/cancel flows into honest, clear choices.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. DesignOps & Multi-Brand System Governance',
          'Contribution models, versioning, deprecation paths, accessibility linting, and Figma-to-Code CI sync.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'DESIGNOPS',
          [
            st('Design System Contribution & Review', 'Balancing central quality with fast product-team component proposals.', 'left', 'DESIGNOPS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Token Pipelines (Style Dictionary / Tokens Studio)', 'Syncing Figma Variables automatically into PRs for Web, iOS, and Android.', 'left', 'DESIGNOPS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Adoption Metrics & Deprecation', 'Tracking component coverage vs detached overrides in production.', 'left', 'DESIGNOPS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Export Figma Variables to CSS/Tailwind Tokens', 'Automate token JSON -> CSS custom properties cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Write a Component Contribution Spec', 'Define anatomy, props, a11y rules, and do/don’t examples.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. Cross-Platform Guidelines (iOS HIG & Material 3)',
          'Platform conventions, navigation bars vs drawers, native sheets/pickers, and adaptive layouts.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'PLATFORMS',
          [
            st('Apple HIG vs Material Design 3', 'Respecting native back gestures, tab bars, sheets, and system typography.', 'left', 'PLATFORMS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('When to Share Brand vs Adapt Native', 'Keeping brand color/type consistent while using native date/share sheets.', 'left', 'PLATFORMS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Safe Areas, Notches & Dynamic Type', 'Handling iOS Dynamic Island, Android gesture bars, and 200% font scaling.', 'left', 'PLATFORMS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Adapt One Flow to Both iOS HIG & Material 3', 'Use native navigation, sheets, and action placement for each OS.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Test Layouts at 200% OS Font Scale', 'Fix clipped buttons and overlapping labels under large text.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '17. Internationalization (i18n) & RTL Design',
          'Text expansion (+40% German), RTL mirroring (Arabic/Hebrew), date/currency formats, and avoiding text-in-images.',
          { difficulty: 'intermediate', hours: 1.5, badge: 'alternative' },
          'GLOBAL UX',
          [
            st('Designing for Text Expansion & Truncation', 'Preventing fixed-width buttons/tabs from breaking in German/Finnish.', 'left', 'GLOBAL UX', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Right-to-Left (RTL) Layout Mirroring', 'Flipping directional icons (back/next) while keeping media/clocks LTR.', 'left', 'GLOBAL UX', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Cultural Color & Name/Address Flexibility', 'Supporting single-word names, non-US postal codes, and local currencies.', 'left', 'GLOBAL UX', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Stress-Test a Dashboard with Pseudo-Localization', 'Expand strings by 40% and flip frame to RTL in Figma.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Fix 5 Global Form Assumptions', 'Remove rigid First/Last/Zip assumptions for international users.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. Visual Craft, Iconography & Micro-Polish',
          'Optical alignment vs mathematical centering, consistent icon stroke grids, subtle borders/shadows.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'VISUAL CRAFT',
          [
            st('Optical Alignment Tricks', 'Centering play triangles and rounded badges visually, not just by bounding box.', 'left', 'VISUAL CRAFT', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Icon Grid & Stroke Consistency', 'Matching 24px grid, 1.5px/2px stroke weight, and corner radius across sets.', 'left', 'VISUAL CRAFT', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Subtle Borders, Hairlines & Elevation', 'Combining 1px translucent borders with soft layered shadows.', 'left', 'VISUAL CRAFT', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Audit & Unify a Mixed Icon Set', 'Align bounding boxes, stroke weights, and optical padding.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Polish a Screen’s Surface Elevation & Borders', 'Refine card separation in both light and dark modes.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '19. UX Portfolios & Storytelling Case Studies',
          'Problem -> Constraints -> Process/Tradeoffs -> Solution -> Measurable Impact; presenting work crisply.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'PORTFOLIO',
          [
            st('Case Studies Are About Decisions, Not Templates', 'Highlighting *why* you rejected Option A for Option B based on research/constraints.', 'left', 'PORTFOLIO', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Scannable Storytelling Structure', '30-second TL;DR outcome upfront, then clean visuals, iterations, and learnings.', 'left', 'PORTFOLIO', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Live Walkthrough & Critique Readiness', 'Handling design critique gracefully and tying choices to user + business goals.', 'left', 'PORTFOLIO', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a Crisp 5-Minute Case Study Narrative', 'Structure problem, research, rejected alternatives, final UI, and metrics.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Get Async Critique & Cut 40% Fluff', 'Replace generic persona posters with real artifact insights.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '20. End-to-End Product Design Capstone',
          'Take a real product problem from user interviews & IA -> wireframes -> Figma design system & Variables -> interactive prototype -> 5-user usability test -> dev handoff.',
          { difficulty: 'intermediate', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Research, Flows & Lo-Fi Validation', 'User interviews, journey map, IA, and clickable wireframe flow.', 'left', 'CAPSTONE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('Design System, High-Fi UI & WCAG AA', 'Figma Variables (light/dark), Auto Layout, components, and all edge states.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.5, badge: 'recommended' }),
            st('Usability Test & Dev Handoff Spec', '5-user test synthesis, iteration fixes, and dev-ready annotations.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Publish Interactive Figma Prototype + Spec', 'Demonstrate responsive mobile/desktop, dark mode, and full edge states.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Deliver Complete Portfolio Case Study', 'Present research insights, before/after usability metrics, and final UI.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'manual-testing',
    category: 'Design & Quality',
    title: 'Manual Testing & QA',
    shortTitle: 'Manual QA',
    description: 'Complete Manual Testing & QA roadmap divided into 3 priority tiers covering SDLC/STLC, test design techniques, bug reporting, exploratory testing, web/mobile/API testing (DevTools & Postman), SQL verification, and release readiness.',
    difficulty: 'beginner',
    tags: ['qa', 'manual-testing', 'exploratory', 'postman', 'bug-reporting', 'test-cases', 'sql'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority QA core: QA mindset & testing pyramid, test planning & test design techniques (BVA/ECP/state tables), crisp bug reports, exploratory testing, Browser DevTools, and API testing with Postman.', [
        tp(
          '1. QA Mindset, SDLC/STLC & Testing Levels',
          'Quality engineering vs gatekeeping, shift-left testing, verification vs validation, and unit/integration/E2E/UAT.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'QA FOUNDATIONS',
          [
            st('Prevention Over Late Detection', 'Reviewing requirements and PRs early to catch ambiguity before code is written.', 'left', 'QA FOUNDATIONS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Testing Levels & Types', 'Unit, integration, system, regression, smoke/sanity, and User Acceptance Testing.', 'left', 'QA FOUNDATIONS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Risk-Based Prioritization', 'Focusing deep testing on revenue-critical, high-change, and high-risk flows.', 'left', 'QA FOUNDATIONS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Review a Feature Spec for Ambiguities', 'List 8 edge-case questions before engineering starts coding.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Build a Risk Matrix for an E-Commerce Release', 'Rank checkout, auth, search, and profile by likelihood × impact.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Black-Box Test Design Techniques',
          'Equivalence partitioning, boundary value analysis, decision tables, state transitions, and pairwise testing.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'TEST DESIGN',
          [
            st('Equivalence Partitioning & Boundary Value Analysis', 'Testing min-1, min, min+1, max-1, max, max+1 instead of random redundant inputs.', 'left', 'TEST DESIGN', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Decision Tables for Complex Business Rules', 'Covering multi-condition discount/eligibility matrices with zero missed combos.', 'left', 'TEST DESIGN', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('State Transition & Pairwise Testing', 'Testing order/subscription lifecycles and shrinking 1000 config combos to ~15.', 'left', 'TEST DESIGN', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design BVA + Decision Table Cases for Pricing', 'Cover age/tier/coupon rules cleanly with minimal redundant tests.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Map an Order State Transition Test Matrix', 'Test valid transitions and verify invalid skips/double-cancels fail cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Writing Maintainable Test Plans & Checklists',
          'Concise test plans, scenario-based test cases vs bloated scripts, traceability, and regression suites.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'TEST PLANNING',
          [
            st('Lean Test Plans & Scope Boundaries', 'Objective, in/out scope, test data/envs, entry/exit criteria, and risks.', 'left', 'TEST PLANNING', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('High-Signal Test Cases vs Brittle Click-Scripts', 'Focusing on preconditions, intent, and expected observable outcomes.', 'left', 'TEST PLANNING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Smoke vs Full Regression Suites', 'Curating a 15-minute smoke suite for every deploy + targeted regression.', 'left', 'TEST PLANNING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a 1-Page Test Plan for a New Feature', 'Include scope, test environment, data setup, and exit criteria.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Refactor 10 Brittle Step-by-Step Cases', 'Condense into clear, maintainable behavior-driven scenarios.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. High-Signal Bug Reporting & Triage',
          'Minimal repro steps, expected vs actual, logs/HAR/screenshots, severity vs priority, and root-cause isolation.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'BUG REPORTING',
          [
            st('Anatomy of an Unignorable Bug Report', 'Clear title, env/commit, minimal repro steps, actual vs expected, and media/logs.', 'left', 'BUG REPORTING', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Severity vs Priority', 'Distinguishing system crash impact (Severity) from business urgency (Priority).', 'left', 'BUG REPORTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Isolating Client vs Network vs Backend Bugs', 'Checking Console/Network/Payload before blaming UI or backend blindly.', 'left', 'BUG REPORTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write 3 Developer-Ready Bug Reports', 'Attach cropped video, Network HAR/response status, and minimal repro steps.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Triage & Deduplicate 10 Sample Bug Tickets', 'Assign severity/priority and request missing repro details cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Exploratory Testing & Session-Based Testing (SBTM)',
          'Charters, time-boxed 60-min sessions, heuristics (SFDPOT/CRUD), chaos inputs, and session notes.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'EXPLORATORY',
          [
            st('Scripted vs Exploratory Testing', 'Why unscripted curiosity finds the weird race, layout, and UX bugs scripts miss.', 'left', 'EXPLORATORY', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Session-Based Test Management (Charters)', 'Explore [area] with [resources] to discover [risks] in a focused 45-60m box.', 'left', 'EXPLORATORY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Bug-Hunting Heuristics', 'Double-clicks, browser back/refresh mid-submit, Unicode/emojis, offline drops, zero/negatives.', 'left', 'EXPLORATORY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run Two 45-Min Exploratory Sessions', 'Use charters on a live web app and log bugs + UX observations.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Test Input & Navigation Torture Checklist', 'Check double-submit, back-button, long strings, and slow 3G throttling.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Browser DevTools for QA Engineers',
          'Console errors, Network tab (status/headers/timing/HAR), throttling, Application storage, and responsive emulation.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'DEVTOOLS',
          [
            st('Network Tab Triage & HAR Exports', 'Inspecting 4xx/5xx payloads, CORS errors, slow endpoints, and exporting HARs.', 'left', 'DEVTOOLS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Simulating Slow Networks, Offline & Timezones', 'Testing 3G throttling, offline retry UI, and non-UTC timezone date bugs.', 'left', 'DEVTOOLS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Storage, Cookies & Console Diagnostics', 'Inspecting localStorage/cookies, clearing cache, and catching uncaught exceptions.', 'left', 'DEVTOOLS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Diagnose 4 Planted Web Bugs Using DevTools', 'Spot a 422 validation mismatch, CORS block, console TypeError, and layout overflow.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Test App Behavior Across Timezones & Slow 3G', 'Verify loading states, timeouts, and local-vs-UTC date rendering.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. API Testing with Postman / Insomnia / curl',
          'HTTP methods & status codes, auth headers/JWTs, negative/schema testing, environments, and Newman.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'API QA',
          [
            st('REST Contracts, Status Codes & Idempotency', 'Verifying 200/201/204/400/401/403/404/409/422/500 semantics accurately.', 'left', 'API QA', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Positive, Negative & Boundary API Cases', 'Missing fields, wrong types, expired tokens, and cross-user IDOR checks.', 'left', 'API QA', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Postman Collections, Variables & Assertions', 'Chaining login token -> create -> get -> delete with pm.test assertions.', 'left', 'API QA', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a 15-Request Postman CRUD + Negative Suite', 'Assert status codes, JSON schema, and response times automatically.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Test AuthZ / Cross-Tenant Isolation via API', 'Verify User A token cannot read or mutate User B resources directly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important QA breadth: SQL data verification, Mobile app QA, Accessibility QA, Cross-browser/responsive testing, and Release sign-off.', [
        tp(
          '8. SQL & Database Verification for QA',
          'Validating UI/API mutations directly in Postgres/MySQL, joins, aggregates, orphan rows, and test data seeding.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'DB VERIFICATION',
          [
            st('Checking Ground Truth in the Database', 'Verifying soft-deletes, timestamps, foreign keys, and decimal rounding in SQL.', 'left', 'DB VERIFICATION', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Joins & Aggregation Checks for Reports', 'Cross-checking dashboard totals directly against SUM/COUNT/GROUP BY queries.', 'left', 'DB VERIFICATION', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Detecting Side Effects & Orphan Records', 'Confirming cancellations/deletes clean up or update related child tables.', 'left', 'DB VERIFICATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write 5 SQL Verification Queries for Checkout', 'Verify order total, inventory decrement, payment status, and audit log.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Catch a Floating-Point / Rounding Discrepancy', 'Compare UI displayed tax/discount against exact DB numeric columns.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Mobile App Testing (iOS & Android)',
          'Real devices vs emulators, interrupts (calls/background/rotation), permissions, offline/flaky LTE, and logs.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'MOBILE QA',
          [
            st('Mobile-Specific Interrupt & Lifecycle Edge Cases', 'App backgrounding, kill/resume, screen rotation, low battery, and incoming calls.', 'left', 'MOBILE QA', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Permissions, Push Notifications & Deep Links', 'Denying camera/location/notification permissions and testing cold-start deep links.', 'left', 'MOBILE QA', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Inspecting ADB Logcat & Proxying Traffic', 'Capturing Android crash traces via adb logcat and HTTP via Charles/Proxyman.', 'left', 'MOBILE QA', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Execute a Mobile Interrupt & Permission Matrix', 'Test deny->settings->allow permission recovery and cold-start deep links.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Capture Crash Stack Trace with adb logcat', 'Filter fatal exceptions and attach clean log snippet to bug ticket.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Accessibility QA Testing (Keyboard, Screen Reader, Axe)',
          'Keyboard-only walkthroughs, VoiceOver/NVDA basics, Axe DevTools/Lighthouse, zoom 200%, and focus traps.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'A11Y QA',
          [
            st('Automated (Axe) vs Manual Accessibility Checks', 'Why automated tools catch only ~30% and manual keyboard/SR checks matter.', 'left', 'A11Y QA', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Keyboard & Focus Trap Verification', 'Tab/Shift+Tab/Enter/Space/Esc across modals, dropdowns, and custom widgets.', 'left', 'A11Y QA', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Screen Reader Basics (NVDA / VoiceOver)', 'Checking button/link announcements, form error association, and alt text.', 'left', 'A11Y QA', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run Axe + Manual Keyboard Audit on 3 Flows', 'Log missing labels, invisible focus rings, and modal focus-escape bugs.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Verify Form Errors with Screen Reader', 'Confirm validation messages are announced automatically on submit.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Cross-Browser, Responsive & Localization QA',
          'Chromium/Firefox/WebKit quirks, Safari date/flex bugs, viewport matrix, and i18n/RTL/currency checks.',
          { difficulty: 'beginner', hours: 2, badge: 'learn_anytime' },
          'COMPATIBILITY',
          [
            st('Smart Cross-Browser Matrix (Risk-Based)', 'Testing Chrome, Safari (iOS/macOS), Firefox across key breakpoints.', 'left', 'COMPATIBILITY', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Common Safari / WebKit & Mobile Viewport Traps', '100vh mobile address bar overlap, date input formatting, and sticky headers.', 'left', 'COMPATIBILITY', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Localization & Date/Currency QA', 'Testing long German strings, RTL layouts, and locale-specific decimal/date formats.', 'left', 'COMPATIBILITY', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Test Key Flows on WebKit/Safari + Mobile 375px', 'Catch overflow, fixed-header overlap, and input zoom quirks.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Run a Pseudo-Localized String Overflow Check', 'Verify buttons and table headers wrap or truncate gracefully.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '12. Git, CI Awareness & Release Sign-Off',
          'Reading PR diffs to target testing, staging environments, feature flags, and go/no-go release reports.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'RELEASE QA',
          [
            st('Reading Code Diffs to Target Testing', 'Inspecting PR file changes and migration scripts to spot hidden blast radius.', 'left', 'RELEASE QA', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Testing Behind Feature Flags & Migrations', 'Testing flag ON, flag OFF, and backward-compatible schema states.', 'left', 'RELEASE QA', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Crisp Go / No-Go Release Readiness Reports', 'Summarizing tested scope, known low-risk bugs, blockers, and confidence.', 'left', 'RELEASE QA', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Review 3 Sample PRs & Draft Targeted Test Charters', 'Map changed files to affected user flows and regression checks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Write a Clear Go/No-Go Release Summary', 'Recommend conditional Go with documented known minor issues.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Expanding QA horizons: Security/Privacy testing basics, Performance intuition, Transitioning to Automation, AI testing, and Capstone.', [
        tp(
          '13. Security & Privacy Testing Basics for QA',
          'IDOR checks, role escalation, XSS input probes, sensitive data in logs/URLs, and rate limits.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'SECURITY QA',
          [
            st('AuthN & AuthZ Sanity Checks', 'Testing expired sessions, direct URL access as unauthenticated/viewer user.', 'left', 'SECURITY QA', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Input & Sensitive Data Hygiene', 'Checking tokens aren’t in URL query params, console logs, or error stacktraces.', 'left', 'SECURITY QA', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Basic XSS & File Upload Abuse Checks', 'Testing benign <script>/SVG payloads and oversized/wrong-extension uploads.', 'left', 'SECURITY QA', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Run a 10-Point Security Sanity Checklist', 'Test IDOR, role downgrade, token-in-URL, and upload limits on a staging app.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Inspect Network Responses for Over-Exposed PII', 'Verify API doesn’t return password hashes, internal flags, or other users’ emails.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '14. Performance & Load Awareness for QA',
          'Lighthouse/Core Web Vitals (LCP/INP/CLS), N+1 slow network waterfalls, and basic k6/JMeter smoke checks.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'PERF QA',
          [
            st('Frontend Core Web Vitals (LCP, INP, CLS)', 'Spotting unoptimized 5MB images, layout shifts, and sluggish button responses.', 'left', 'PERF QA', { difficulty: 'beginner', hours: 0.75, badge: 'alternative' }),
            st('Spotting Backend Waterfall & N+1 Problems', 'Seeing 100 sequential API calls in DevTools Network tab.', 'left', 'PERF QA', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Running Smoke Load Checks', 'Testing how key endpoints behave under 50 concurrent users.', 'left', 'PERF QA', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Run Lighthouse Audit & Diagnose Top 3 Issues', 'Identify render-blocking assets, oversized images, and CLS culprits.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Spot an N+1 API Waterfall in DevTools', 'Document request count and total load time in a performance bug ticket.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. Transitioning From Manual QA to Automation',
          'Identifying high-ROI automation candidates, DOM selectors (getByRole/testId), and basic Playwright scripting.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'AUTO BRIDGE',
          [
            st('What to Automate vs Keep Exploratory', 'Automate stable critical smoke/API regressions; keep visual/UX/new flows exploratory.', 'left', 'AUTO BRIDGE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Resilient Locators (Role/Label/TestId)', 'Why brittle XPath/CSS chains flake and semantic locators last.', 'left', 'AUTO BRIDGE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Your First Playwright / Newman Script', 'Converting a repetitive 10-minute smoke checklist into a 20-second script.', 'left', 'AUTO BRIDGE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Automate 3 Smoke Flows in Playwright Codegen + Refactor', 'Replace brittle selectors with getByRole/getByLabel and assertions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Run Your Postman Suite via Newman CLI', 'Execute API assertions cleanly in a single terminal command.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '16. Testing AI & LLM-Powered Features',
          'Non-deterministic outputs, rubric/golden-set testing, hallucination/citation checks, and latency/fallback testing.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'AI QA',
          [
            st('Testing Non-Deterministic Outputs', 'Replacing exact-string equality with semantic criteria, schema checks, and golden sets.', 'left', 'AI QA', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Hallucination, Refusal & Edge-Prompt Checks', 'Testing empty inputs, adversarial prompts, off-topic queries, and citation accuracy.', 'left', 'AI QA', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Streaming, Timeout & Provider-Error UX', 'Verifying graceful UI when AI stream drops mid-sentence or hits rate limit.', 'left', 'AI QA', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build a 20-Case Adversarial & Golden QA Sheet', 'Test an AI feature for hallucinations, prompt injection, and format breaks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Test Stream Abort & Retry UX', 'Throttle/block AI endpoint mid-response and verify clean UI recovery.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. Test Data Management & Synthetic Edge Fixtures',
          'Realistic edge-case personas (long names, RTL, Unicode, leap years, zero-balance), seeding, and cleanup.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'TEST DATA',
          [
            st('Curating Reusable Edge-Case Fixtures', 'O’Connor, emojis, 255-char titles, $0.01 rounding, and expired cards.', 'left', 'TEST DATA', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Isolated Test Accounts & State Reset', 'Preventing shared-account collisions across concurrent testers.', 'left', 'TEST DATA', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Never Using Real Production PII in Staging', 'Using synthetic/masked fixtures to stay privacy-compliant.', 'left', 'TEST DATA', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Create a Shared "Naughty Strings & Edge Persona" Pack', 'Cover Unicode, RTL, special chars, and boundary numbers.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Document Clean Test-Account Seeding Steps', 'Provide repeatable API/SQL setup for testers.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '18. Metrics That Help (and Metrics That Hurt)',
          'Escaped defects, flake rate, cycle time vs toxic "bugs-filed quotas" and raw test-case counts.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'QA METRICS',
          [
            st('Healthy Quality Signals', 'Escaped defect rate, regression cycle time, and test reliability.', 'left', 'QA METRICS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Goodhart’s Law in QA', 'Why rewarding bug-count or test-case-count creates spam tickets and bloated suites.', 'left', 'QA METRICS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Root-Cause Escape Analysis', 'Asking "why did this slip to prod and which layer should catch it next time?"', 'left', 'QA METRICS', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Analyze 5 Escaped Production Bugs', 'Propose 1 process/automation improvement per escaped defect.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Prune Stale/Redundant Regression Cases', 'Cut obsolete cases by 25% while keeping risk coverage intact.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '19. Agile QA Collaboration & Bug Bashes',
          'Three Amigos (PM + Dev + QA), pairing with devs, organizing team bug bashes, and quality advocacy.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'COLLABORATION',
          [
            st('Three Amigos Kickoffs', 'Aligning PM, Dev, and QA on acceptance criteria and edge cases before coding.', 'left', 'COLLABORATION', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Running High-Energy Team Bug Bashes', 'Charters, shared sheets, environment prep, and fast triage before major launches.', 'left', 'COLLABORATION', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Pairing With Developers on Repro & Fixes', 'Debugging together locally instead of tossing tickets back and forth.', 'left', 'COLLABORATION', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Facilitate a 30-Min Pre-Launch Bug Bash', 'Assign focused charters across 4 teammates and triage findings.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Run a Three-Amigos Acceptance Criteria Session', 'Convert vague story into concrete Given/When/Then scenarios.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '20. End-to-End Manual QA Capstone',
          'Execute a full QA cycle on a web app: test plan, BVA/decision-table design, 2 exploratory charters, 15-request Postman suite, SQL checks, a11y audit, bug reports, and release sign-off.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Test Plan, Design & Exploratory Charters', 'Risk-based plan, BVA/state-transition cases, and 2 timed exploratory sessions.', 'left', 'CAPSTONE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('API, DB & Accessibility Verification', 'Postman + Newman suite, SQL verification queries, and Axe + keyboard audit.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.25, badge: 'recommended' }),
            st('Bug Reports & Go/No-Go Sign-Off', 'Developer-ready bug tickets with HAR/videos and executive release report.', 'left', 'CAPSTONE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Deliver Complete QA Portfolio Audit Pack', 'Submit test plan, Postman collection, 5 crisp bug reports, and sign-off doc.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Present Top 3 Risk Findings & Fixes', 'Walk through repro steps, root cause isolation, and regression prevention.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'automation-testing',
    category: 'Design & Quality',
    title: 'Automation Testing & SDET',
    shortTitle: 'Automation QA',
    description: 'Complete Automation Testing & SDET roadmap divided into 3 priority tiers covering test pyramid strategy, Playwright/Cypress E2E, Page Object/fixtures, API & contract testing, mocking, flaky-test elimination, CI sharding, and k6 load testing.',
    difficulty: 'intermediate',
    tags: ['automation', 'playwright', 'sdet', 'api-testing', 'ci-cd', 'k6', 'contract-testing'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority SDET core: test pyramid & ROI, Playwright/WebDriver architecture, resilient locators & auto-wait, fixtures & Page Objects, API automation, zero-flake discipline, and CI parallel execution.', [
        tp(
          '1. Test Strategy, Pyramid & Testing Trophy',
          'Unit vs integration vs contract vs E2E costs, avoiding the inverted ice-cream cone, and test ROI.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'STRATEGY',
          [
            st('Unit, Integration, Contract & E2E Tradeoffs', 'Speed, determinism, and blast-radius feedback at each layer.', 'left', 'STRATEGY', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Avoiding the E2E Ice-Cream Cone', 'Testing business permutations in unit/API tests and reserving E2E for critical journeys.', 'left', 'STRATEGY', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('What Makes an Automated Test Valuable', 'Deterministic, fast, isolated, readable, and catching real regressions.', 'left', 'STRATEGY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Refactor an E2E-Heavy Suite Strategy', 'Push 15 permutation checks down to API/unit tests, keeping 4 crisp E2Es.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Define Critical User Journeys (CUJs)', 'Select top 5 revenue/auth flows deserving full-browser CI coverage.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Modern Browser Automation (Playwright Core)',
          'BrowserContexts, isolation, auto-waiting assertions, network interception, and Trace Viewer.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'PLAYWRIGHT',
          [
            st('Browser -> Context -> Page Isolation', 'Zero-cost incognito contexts per test preventing shared cookie/storage leaks.', 'left', 'PLAYWRIGHT', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Web-First Auto-Retrying Assertions', 'Using expect(locator).toBeVisible() instead of racy isVisible() or sleep().', 'left', 'PLAYWRIGHT', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Trace Viewer, Video & Time-Travel Debugging', 'Inspecting DOM snapshots, network, and console on CI failures in 10 seconds.', 'left', 'PLAYWRIGHT', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Multi-Context Auth + Checkout Suite', 'Test two users interacting concurrently in isolated BrowserContexts.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Diagnose a CI Failure Using Playwright Trace Viewer', 'Pinpoint timing/API error from trace zip without local repro.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Resilient Locators & Eliminating Sleep()',
          'User-facing locators (getByRole, getByLabel, getByTestId), chaining/filtering, and banning hardcoded waits.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'LOCATORS',
          [
            st('Semantic Locators (Role -> Label -> Text -> TestId)', 'Testing accessibility and UI behavior together while surviving CSS refactors.', 'left', 'LOCATORS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Why waitForTimeout(3000) Destroys Suites', 'Slowing passes unnecessarily while still flaking under CI CPU spikes.', 'left', 'LOCATORS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Waiting on Deterministic Events', 'Awaiting network responses, URL transitions, and stable element states cleanly.', 'left', 'LOCATORS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Refactor 10 Brittle XPath/CSS Selectors', 'Convert to getByRole/getByLabel/getByTestId and verify a11y roles.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Remove All Hardcoded Sleeps from a Test File', 'Replace waitForTimeout with web-first assertions and waitForResponse.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Clean Test Architecture: Fixtures & Page Objects',
          'Playwright/Pytest custom fixtures, lean Page Object Models, storageState auth reuse, and test data builders.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'ARCHITECTURE',
          [
            st('Composition Over Deep Inheritance (Fixtures)', 'Injecting authenticated pages, seeded users, and cleanup hooks cleanly.', 'left', 'ARCHITECTURE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Lean Page Objects (Actions, Not Assertions)', 'Keeping assertions in test files and hiding selector/flow mechanics in POMs.', 'left', 'ARCHITECTURE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Fast Auth Setup via storageState / API Login', 'Logging in once via API/setup project instead of repeating UI login 100 times.', 'left', 'ARCHITECTURE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement API-Seeded Auth storageState Fixture', 'Cut 50-test suite runtime by >60% by skipping repetitive UI logins.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Build Typed Test Data Builders', 'Generate unique per-test users/orders via API with automatic teardown.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. API & Schema Automation Testing',
          'Playwright APIRequestContext / pytest+httpx / Supertest, Zod/JSON-Schema validation, and authz matrices.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'API AUTOMATION',
          [
            st('Fast Pure-API Test Suites', 'Running 200 API contract, auth, and edge-case tests in under 10 seconds.', 'left', 'API AUTOMATION', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Schema & Contract Assertions', 'Validating response structure/types automatically with Zod/JSON Schema.', 'left', 'API AUTOMATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Data-Driven AuthZ & Boundary Matrices', 'Testing Admin/Member/Viewer/Anon permissions cleanly in parameterized loops.', 'left', 'API AUTOMATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Parameterized API + Zod Schema Suite', 'Verify CRUD, error codes, and RBAC matrix against a live backend.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Seed & Verify Complex E2E Preconditions via API', 'Create test state in 50ms API call before opening browser to assert UI.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Network Mocking, Fault Injection & Determinism',
          'page.route() / MSW mocking, testing 500/timeout/offline states, freezing clocks, and avoiding over-mocking.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'MOCKING',
          [
            st('When to Mock vs Use Real Integration Env', 'Mock third-party Stripe/OAuth/AI APIs; keep your own API/DB real in E2E.', 'left', 'MOCKING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Simulating 500s, Slow Networks & Empty States', 'Using page.route() / MSW to test error banners and retry buttons reliably.', 'left', 'MOCKING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Clock Freezing & Deterministic Time', 'Testing expirations, countdowns, and timezones without real-time waits.', 'left', 'MOCKING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Test Payment Timeout & Retry UX with page.route()', 'Force 503 on first submit, 200 on retry, and assert clean UI recovery.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Freeze Browser Clock to Test Token Expiry', 'Advance virtual clock 60 minutes and verify graceful re-auth prompt.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Eliminating Flaky Tests & CI Parallelization',
          'Root causes of flakiness (shared state, animations, races), parallel workers, CI sharding, and quarantine.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'RELIABILITY & CI',
          [
            st('Top 5 Causes of Flaky E2E Tests', 'Shared DB rows, missing isolation, animation races, port collisions, and external APIs.', 'left', 'RELIABILITY & CI', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Parallel Workers & GitHub Actions Sharding', 'Running --shard=1/4..4/4 with merge-reports for <5-minute PR feedback.', 'left', 'RELIABILITY & CI', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Flake Tracking & Quarantine Discipline', 'Fixing or quarantining flaky tests within 48h—never normalizing "just rerun CI".', 'left', 'RELIABILITY & CI', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Configure 4-Way Sharded Playwright in GitHub Actions', 'Merge blob reports and upload traces only on failure.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Stress-Test a Suite with --repeat-each=20', 'Hunt down and eliminate a hidden shared-state race condition.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important SDET breadth: Testcontainers integration testing, Contract testing (Pact), Visual regression, Accessibility automation, and Mobile automation.', [
        tp(
          '8. Integration Testing with Testcontainers',
          'Spinning up real ephemeral Postgres/Redis/Kafka in CI, isolated schemas/transactions, and zero mock-DB drift.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'INTEGRATION',
          [
            st('Why In-Memory/Mocked DBs Miss Real Bugs', 'Catching Postgres constraint, migration, and SQL syntax bugs against real engines.', 'left', 'INTEGRATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Fast Per-Test Isolation', 'Truncating/rolling back transactions or per-worker schemas for parallel speed.', 'left', 'INTEGRATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Testing Async Queues & Webhooks End-to-End', 'Asserting side effects across Redis/Kafka containers deterministically.', 'left', 'INTEGRATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Wire Testcontainers Postgres Into Backend Suite', 'Run migrations and verify complex query/constraint behavior in CI.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Parallelize DB Tests Safely with Per-Worker Schemas', 'Run 4 workers concurrently with zero cross-test row interference.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Consumer-Driven Contract Testing (Pact / OpenAPI)',
          'Preventing microservice breaking changes without slow multi-service staging E2E environments.',
          { difficulty: 'advanced', hours: 2.5, badge: 'recommended' },
          'CONTRACTS',
          [
            st('The Fragile Shared-Staging E2E Trap', 'Replacing slow cross-team staging deploys with fast independent contract checks.', 'left', 'CONTRACTS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Consumer-Driven Pact Flow', 'Consumer generates contract -> Pact Broker -> Provider verifies in its own CI.', 'left', 'CONTRACTS', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('OpenAPI Schema Diff Breaking-Change Gates', 'Detecting removed fields, renamed keys, and narrowed enums in PRs.', 'left', 'CONTRACTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a Consumer + Provider Pact Test Pair', 'Verify provider CI blocks a breaking field rename automatically.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Add OpenAPI Breaking-Change Check to CI', 'Fail PR if response schema removes a required property.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Visual Regression & Component Testing',
          'Playwright toHaveScreenshot(), Storybook/Chromatic, masking dynamic timestamps, and Component testing.',
          { difficulty: 'intermediate', hours: 2, badge: 'recommended' },
          'VISUAL & COMP',
          [
            st('Pixel Diffs Without Constant False Positives', 'Dockerized consistent font rendering, disabling animations, and masking dates.', 'left', 'VISUAL & COMP', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Fast Component Testing (Vitest / Playwright CT)', 'Testing complex datepickers/tables mounted in isolation in milliseconds.', 'left', 'VISUAL & COMP', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Threshold Tuning & Review Workflows', 'Balancing maxDiffPixelRatio with clean baseline update PRs.', 'left', 'VISUAL & COMP', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Add Visual Snapshot Checks for Core Components', 'Mask dynamic timestamps and run inside consistent Linux container.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Write Unit/Component Tests for a Complex Form', 'Verify validation, keyboard nav, and submit state without full backend.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Automated Accessibility Gates (@axe-core/playwright)',
          'Scanning live rendered states (modals, errors, dark mode) in CI and tracking zero-regression baselines.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'A11Y AUTO',
          [
            st('Scanning Dynamic UI States With Axe', 'Running axe checks after opening modals, dropdowns, and validation errors.', 'left', 'A11Y AUTO', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Keyboard-Focus & Tab-Order Assertions', 'Asserting page.keyboard.press("Tab") lands on expected interactive controls.', 'left', 'A11Y AUTO', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Excluding Known Legacy Debt Cleanly', 'Enforcing zero new violations on every PR while burning down legacy exclusions.', 'left', 'A11Y AUTO', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Add @axe-core/playwright Fixture to E2E Suite', 'Fail build on any serious/critical WCAG violation across key states.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Write an Automated Modal Focus-Trap Test', 'Assert Tab stays inside modal and Esc returns focus to trigger button.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '12. Mobile Test Automation (Appium / Maestro / Detox)',
          'YAML-first Maestro flows, Appium 2.0/XCUITest/Espresso, cloud device farms, and managing emulator flakiness.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'learn_anytime' },
          'MOBILE AUTO',
          [
            st('Native Gray-Box vs Black-Box (Maestro/Appium)', 'Choosing fast readable Maestro/Detox/XCUITest over slow brittle scripts.', 'left', 'MOBILE AUTO', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Stable Mobile Accessibility IDs', 'Adding testID / contentDescription so iOS and Android share clean selectors.', 'left', 'MOBILE AUTO', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Handling Permissions, Keyboards & CI Emulators', 'Auto-granting runtime permissions and caching AVD/simulator snapshots.', 'left', 'MOBILE AUTO', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Write a 3-Flow Mobile Suite in Maestro / Appium', 'Cover onboarding, login, and core action on Android/iOS simulator.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Wire Mobile Smoke Suite in CI', 'Run on cached emulator with video/screenshot artifacts on failure.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced SDET: Performance/load testing (k6), Synthetic prod monitoring, Mutation testing, AI-assisted QA, and Capstone.', [
        tp(
          '13. Performance & Load Testing as Code (k6 / Locust)',
          'Smoke, load, stress, and soak profiles; open vs closed arrival rates; thresholds in CI; and p95/p99 SLAs.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'LOAD TESTING',
          [
            st('Load Profiles: Smoke, Average, Stress, Spike, Soak', 'Catching memory leaks (soak) vs connection pool limits (spike).', 'left', 'LOAD TESTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Thresholds & CI Performance Gates', 'Failing pipeline when http_req_duration p95 > 300ms or error rate > 0.5%.', 'left', 'LOAD TESTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Realistic Think-Time & Parameterized Data', 'Avoiding unrealistic 1-URL cache-hit benchmarks with varied payloads.', 'left', 'LOAD TESTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a k6 Load + Threshold Script for API', 'Ramp 10 -> 100 VUs, enforce p95 < 250ms, and export summary.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Run a 15-Minute Soak Test for Memory Leaks', 'Monitor container RSS and DB connections over sustained load.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '14. Production Synthetics & Canary Verification',
          'Running read-only/synthetic Playwright checks in prod, flagging test tenants, and post-deploy smoke gates.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'SYNTHETICS',
          [
            st('Testing in Production Safely', 'Dedicated synthetic tenant, idempotent cleanup, and skipping payment side effects.', 'left', 'SYNTHETICS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Post-Deploy Smoke Gates in CD', 'Running 2-minute critical checks right after staging/canary deploy.', 'left', 'SYNTHETICS', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Alerting Without Paging on Transient Blips', 'Requiring 2 consecutive synthetic failures before triggering on-call.', 'left', 'SYNTHETICS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Configure a Scheduled Synthetic Probe', 'Run Playwright login + read check every 10 minutes with metrics.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Gate a CD Pipeline on Post-Deploy Smoke', 'Auto-trigger rollback workflow if post-deploy health + login check fails.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. Mutation Testing & Coverage Quality',
          'Why 90% line coverage can still have weak assertions; Stryker/mutmut fault injection to test the tests.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'TEST QUALITY',
          [
            st('Coverage Lies Without Strong Assertions', 'Executing lines without asserting edge-case outputs yields fake confidence.', 'left', 'TEST QUALITY', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Mutation Testing (Stryker / mutmut)', 'Flipping > to >=, + to -, and deleting checks to verify tests actually fail.', 'left', 'TEST QUALITY', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Targeted Mutation on Core Business Logic', 'Running mutation analysis on pricing, auth, and state-machine modules.', 'left', 'TEST QUALITY', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Run Stryker / mutmut on a Core Utility Module', 'Inspect survived mutants and strengthen unit assertions to kill them.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Audit an Existing Suite for Assertion-Free Tests', 'Find tests that only check status 200 without verifying body/state.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. Security Regression Automation in CI',
          'Automating IDOR/authz checks, ZAP/Nuclei baseline scans, and dependency/secret gates alongside QA suites.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'SEC AUTOMATION',
          [
            st('AuthZ Matrix as Automated Security Tests', 'Running cross-tenant 403 assertions on every new endpoint in CI.', 'left', 'SEC AUTOMATION', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Automated Nuclei / ZAP Baseline in Staging', 'Catching exposed headers, debug routes, and misconfigs automatically.', 'left', 'SEC AUTOMATION', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Preventing Security Regressions', 'Turning every past security bug into an automated Playwright/API test.', 'left', 'SEC AUTOMATION', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Add Automated Cross-Tenant IDOR Suite', 'Verify every resource endpoint rejects cross-org access in CI.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Wire Nuclei Baseline Scan After Staging Deploy', 'Fail on high/critical findings and upload SARIF report.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. AI-Assisted Test Generation & Self-Healing Caveats',
          'Using LLMs for edge-case brainstorming and boilerplate, while avoiding unreviewed hallucinated assertions.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'AI IN QA',
          [
            st('High-Leverage AI Uses for SDETs', 'Generating boundary fixtures, Zod schemas, and initial Playwright drafts.', 'left', 'AI IN QA', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Why Blind "Self-Healing" Selectors Are Dangerous', 'Silently clicking a wrong button hides real UX/a11y regressions.', 'left', 'AI IN QA', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Evaluating LLM App Features Automatedly', 'Building golden eval datasets and deterministic schema/tool checks.', 'left', 'AI IN QA', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Use an LLM to Expand Boundary Fixtures, Then Audit', 'Generate 20 edge payloads and prune redundant/invalid cases manually.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Write Automated Evals for an AI Endpoint', 'Assert JSON schema validity, latency, and required groundings.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '18. Test Reporting, Analytics & Flake Dashboards',
          'Allure/HTML/blob reports, tracking pass rate, duration trends, top-flaking tests, and Slack/PR summaries.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'REPORTING',
          [
            st('Actionable PR Test Summaries', 'Showing failed test names, duration delta, and direct trace/artifact links.', 'left', 'REPORTING', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Tracking Suite Health Over Time', 'Monitoring p95 suite runtime, flake rate (<1%), and quarantined test age.', 'left', 'REPORTING', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Fast Triage Ergonomics', 'Attaching server logs alongside browser traces when an E2E fails.', 'left', 'REPORTING', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Publish Merged Playwright HTML + PR Comment', 'Post pass/fail table and trace links directly onto GitHub PRs.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Build a Simple Flake & Duration Tracker', 'Flag tests exceeding 2% retry rate or 30s runtime.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '19. Distributed / Ephemeral Preview Environments',
          'Testing against per-PR Docker Compose / Kubernetes preview stacks with seeded isolated databases.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'PREVIEW ENVS',
          [
            st('Why Shared "Staging" Causes Queue Bottlenecks', 'Eliminating cross-PR collisions by spinning up isolated per-PR Compose/K8s stacks.', 'left', 'PREVIEW ENVS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Seeding Deterministic Preview State', 'Running migrations + fast seed script before Playwright shards start.', 'left', 'PREVIEW ENVS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Cleaning Up Ephemeral Resources', 'Tearing down preview containers and test data automatically on PR close.', 'left', 'PREVIEW ENVS', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Run Playwright Suite Against Docker Compose in CI', 'Boot app + DB, wait for healthcheck, seed, test, and tear down.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Verify Zero Test Interference Across Parallel Runs', 'Run two full CI pipelines concurrently against isolated stacks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '20. Production SDET Automation Framework Capstone',
          'Build a complete multi-layer automation repo: Playwright E2E + POM/fixtures + API Zod suite + Axe a11y + k6 load threshold + 4-way sharded GitHub Actions CI.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Clean Playwright + API + A11y Architecture', 'API-seeded fixtures, storageState auth, semantic locators, and Axe checks.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.25, badge: 'recommended' }),
            st('Mocked Faults, Visual & k6 Load Gates', 'page.route() error recovery, visual snapshot, and k6 p95 threshold.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1.25, badge: 'recommended' }),
            st('Sharded CI + Trace Artifacts + Zero Flake', '4-way sharded GitHub Actions passing 10x repeat runs cleanly.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Ship Full SDET Repo with Green Sharded CI', 'Demonstrate <4min sharded run, merged report, and trace-on-failure.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Run 20x Repeat Flake-Free Proof', 'Verify zero retries needed across 20 consecutive runs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'technical-writing',
    category: 'Design & Quality',
    title: 'Technical Writing & Docs Engineering',
    shortTitle: 'Technical Writing',
    description: 'Complete Technical Writing roadmap divided into 3 priority tiers covering clear engineering prose, Diátaxis framework, Docs-as-Code, API/OpenAPI docs, diagrams, information architecture, doc testing, and developer experience.',
    difficulty: 'beginner',
    tags: ['technical-writing', 'docs-as-code', 'openapi', 'diataxis', 'markdown', 'devex'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority Technical Writing core: audience-first clarity, active voice & editing, Diátaxis 4 quadrants, Docs-as-Code (Git/Markdown/SSGs), API & OpenAPI reference docs, and runnable quickstarts.', [
        tp(
          '1. Clarity, Brevity & Audience-First Writing',
          'Knowing reader personas, inverted pyramid structure, active voice, concrete verbs, and cutting fluff.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'CRAFT & CLARITY',
          [
            st('Active Voice & Direct Imperatives', 'Writing "Run npm test" instead of "The test command should be executed by the user".', 'left', 'CRAFT & CLARITY', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Inverted Pyramid & Front-Loading', 'Putting the answer, prerequisite, or warning in the first sentence—never burying the lede.', 'left', 'CRAFT & CLARITY', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Audience Calibration & Jargon Hygiene', 'Defining acronyms once and matching depth to beginner vs integrator personas.', 'left', 'CRAFT & CLARITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Edit a 500-Word Spec Down by 35%', 'Cut passive voice, nominalizations, and filler while preserving 100% accuracy.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Rewrite 6 Ambiguous Troubleshooting Paragraphs', 'Turn vague prose into scannable cause -> symptom -> exact command fixes.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. The Diátaxis Documentation Framework',
          'Separating Tutorials (learning), How-To Guides (tasks), Reference (facts), and Explanation (understanding).',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'DIÁTAXIS',
          [
            st('Tutorials vs How-To Guides', 'Guided learning paths (safe, repeatable) vs goal-oriented recipes for experienced users.', 'left', 'DIÁTAXIS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Reference vs Explanation', 'Dry, accurate, structured API/CLI specs vs conceptual architecture/why essays.', 'left', 'DIÁTAXIS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Why Mixing Quadrants Ruins Docs', 'Untangling tutorials bloated with edge-case flags and reference pages full of prose.', 'left', 'DIÁTAXIS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Audit & Classify 12 Existing Doc Pages', 'Map each page to Diátaxis quadrants and split mixed-mode pages cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Write Both a How-To and a Reference for One Feature', 'Keep the how-to task-focused and the reference exhaustive and dry.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Docs-as-Code Workflows (Git, Markdown/MDX, SSGs)',
          'Treating docs like source code: Git PR reviews, Markdown/MDX, Docusaurus/Mintlify/VitePress/MkDocs, and CI checks.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'DOCS-AS-CODE',
          [
            st('Git PRs, Branch Previews & Co-Located Docs', 'Updating docs in the same PR as code changes with live preview deployments.', 'left', 'DOCS-AS-CODE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Semantic Markdown, MDX & Admonitions', 'Clean heading hierarchy (H1->H2->H3), fenced code languages, and callout discipline.', 'left', 'DOCS-AS-CODE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Modern Static Doc Engines', 'Evaluating MkDocs Material, Docusaurus, Starlight, VitePress, and Mintlify.', 'left', 'DOCS-AS-CODE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Stand Up a Docs-as-Code Site with CI Previews', 'Configure Docusaurus/Starlight/MkDocs with GitHub Actions build + link check.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Create Reusable MDX Callout & Code-Tab Components', 'Support curl / Python / TypeScript tabs without duplicating prose.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Writing Frictionless Quickstarts & Tutorials',
          'Time-to-First-Hello-World (<5 min), copy-pasteable commands, expected outputs, and clean teardown.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'QUICKSTARTS',
          [
            st('Optimizing Time-to-First-Hello-World', 'Eliminating 10-step setup mazes and clearly stating exact prerequisites upfront.', 'left', 'QUICKSTARTS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Showing Expected Output & Next Steps', 'Including trimmed sample terminal/JSON output so readers know a step succeeded.', 'left', 'QUICKSTARTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Testing Every Step on a Fresh Environment', 'Running your own quickstart in a clean container/incognito session.', 'left', 'QUICKSTARTS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write & Time-Test a 5-Minute Quickstart', 'Have a peer run it from a clean shell and fix every stumble point.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Add Copy-Safe Env Vars & Teardown Steps', 'Replace ambiguous placeholders with clear <YOUR_API_KEY> conventions.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. API, SDK & OpenAPI Documentation',
          'OpenAPI 3.1 specs, auth/pagination/rate-limit guides, error-code catalogs, webhooks, and interactive playgrounds.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'API DOCS',
          [
            st('OpenAPI 3.1 Descriptions, Examples & Schemas', 'Writing crisp field descriptions, realistic request/response payloads, and error schemas.', 'left', 'API DOCS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Cross-Cutting API Guides', 'Documenting authentication, pagination cursors, idempotency, rate limits, and retries.', 'left', 'API DOCS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Error Catalogs & Actionable Remediation', 'Mapping every 4xx/5xx error code to meaning and exact developer fix.', 'left', 'API DOCS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Author a Complete OpenAPI 3.1 Spec + Docs Portal', 'Include auth, pagination, webhook events, and realistic multi-language examples.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Lint OpenAPI Spec with Spectral / Redocly', 'Enforce descriptions, example coverage, and consistent naming in CI.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Visuals, Architecture Diagrams & Annotated Screenshots',
          'Mermaid/D2 diagrams-as-code, sequence diagrams, clean annotated UI crops, and avoiding stale screenshots.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'VISUAL DOCS',
          [
            st('Diagrams-as-Code (Mermaid / D2 / Excalidraw)', 'Version-controlled flowcharts and sequence diagrams that stay diffable in Git.', 'left', 'VISUAL DOCS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('When to Skip Screenshots (Maintenance Trap)', 'Preferring text/tables for fast-changing UI and cropping tightly when screenshots help.', 'left', 'VISUAL DOCS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Accessible Alt-Text & High-Contrast Diagrams', 'Describing diagram relationships in alt text and supporting dark/light themes.', 'left', 'VISUAL DOCS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Diagram an OAuth / Webhook Flow in Mermaid', 'Turn a dense 4-paragraph explanation into a crisp sequence diagram.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Replace 5 Fragile Full-Page Screenshots', 'Use tight annotated crops or structured tables that age gracefully.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important Technical Writing breadth: Information Architecture, Style Guides & Linting (Vale), Doc Testing, Release Notes/Changelogs, and Internal Eng Docs.', [
        tp(
          '7. Information Architecture, Navigation & Search',
          'Sidebar taxonomy, progressive disclosure, internal cross-linking, SEO titles, and fixing zero-result searches.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'DOCS IA',
          [
            st('Designing Shallow, Predictable Sidebars', 'Limiting nesting to 2-3 levels with task-oriented labels users actually search for.', 'left', 'DOCS IA', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Search Optimization & Synonym Mapping', 'Mining search analytics for zero-result queries and fixing headings/keywords.', 'left', 'DOCS IA', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Landing Pages & Learning Paths', 'Guiding new vs returning users cleanly from the docs home page.', 'left', 'DOCS IA', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Restructure a 30-Page Docs Sidebar', 'Flatten deep trees and align labels with top user tasks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Analyze Top 20 Docs Search Queries', 'Add missing redirects, synonyms, and dedicated troubleshooting pages.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. Style Guides & Automated Prose Linting (Vale)',
          'Google/Microsoft style guides, house word lists, Vale rules in CI, and enforcing terminology consistency.',
          { difficulty: 'intermediate', hours: 2, badge: 'recommended' },
          'STYLE & LINT',
          [
            st('Adopting Google / Microsoft Style Guides', 'Second person ("you"), present tense, sentence case headings, and consistent UI verbs.', 'left', 'STYLE & LINT', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Prose Linting with Vale in CI', 'Enforcing spelling, banned jargon, passive-voice warnings, and brand terms automatically.', 'left', 'STYLE & LINT', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Writing Inclusive, Global-Ready English', 'Avoiding idioms, cultural slang, and ableist terminology for worldwide readers.', 'left', 'STYLE & LINT', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Configure Vale With Google Style + Custom Vocab', 'Run Vale in GitHub Actions with PR reviewdog annotations.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Build a 1-Page House Terminology & Style Sheet', 'Standardize product nouns, capitalization, and code formatting rules.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Automated Doc Testing & Link Hygiene',
          'Broken-link checkers (lychee), testing code snippets in CI (doctest/Playwright), and detecting doc drift.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'DOC TESTING',
          [
            st('Zero Broken Links & Orphan Pages', 'Running lychee/linkinator in CI on internal anchors and external URLs.', 'left', 'DOC TESTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Compiling & Executing Doc Code Samples', 'Extracting fenced code blocks or importing tested snippets directly into MDX.', 'left', 'DOC TESTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Detecting Stale Docs (Review Cadence)', 'Adding last_reviewed frontmatter metadata and ownership CODEOWNERS.', 'left', 'DOC TESTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Import Live Tested Snippets Into Docs', 'Include tested Python/TS files in docs so CI fails if code breaks.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Add Lychee Link Checker to CI', 'Catch broken internal anchors and dead external URLs automatically.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Release Notes, Changelogs & Migration Guides',
          'Keep a Changelog, user-impact framing (not raw git commits), deprecation notices, and step-by-step upgrades.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'RELEASES',
          [
            st('Impact-Focused Release Notes', 'Translating "Refactored AuthSvc" into what changed for users and what action to take.', 'left', 'RELEASES', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Breaking Changes & Migration Guides', 'Before/After code diffs, deprecation timelines, and automated codemod notes.', 'left', 'RELEASES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Consistent Changelog Cadence', 'Grouping Added, Changed, Deprecated, Fixed, and Security cleanly.', 'left', 'RELEASES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Turn 15 Raw Git Commits Into Crisp Release Notes', 'Highlight user benefits, breaking changes, and upgrade steps.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Write a v1 -> v2 API Migration Guide', 'Provide side-by-side before/after snippets and deprecation dates.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Internal Engineering Docs (RFCs, ADRs & Runbooks)',
          'Architecture Decision Records (ADRs), design docs/RFCs, onboarding guides, and incident runbooks.',
          { difficulty: 'beginner', hours: 2, badge: 'learn_anytime' },
          'INTERNAL DOCS',
          [
            st('Architecture Decision Records (ADRs)', 'Capturing Context, Decision, Alternatives Considered, and Consequences in 1 page.', 'left', 'INTERNAL DOCS', { difficulty: 'beginner', hours: 0.75, badge: 'learn_anytime' }),
            st('Writing High-Signal Runbooks', 'Copy-pasteable diagnostic commands, decision trees, and safe rollback steps.', 'left', 'INTERNAL DOCS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Self-Healing Onboarding Docs', 'Empowering new hires to fix every outdated setup step in their first week.', 'left', 'INTERNAL DOCS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Write an ADR for a Real Technical Choice', 'Document constraints, rejected options, and tradeoffs concisely.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Refactor a Rambling Wiki Page Into a Crisp Runbook', 'Add symptoms, exact CLI checks, and escalation contacts.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced Docs Engineering: AI-ready docs (llms.txt/RAG), Localization, Doc Metrics/Feedback, DevRel collaboration, and Capstone.', [
        tp(
          '12. AI-Ready Documentation & Docs-for-Agents',
          'llms.txt / clean Markdown endpoints, self-contained chunks, RAG-friendly headings, and eval-testing AI doc bots.',
          { difficulty: 'intermediate', hours: 2, badge: 'recommended' },
          'AI-READY DOCS',
          [
            st('Making Docs Machine- & LLM-Readable', 'Serving clean .md / llms.txt routes without JS-hydration clutter.', 'left', 'AI-READY DOCS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Writing Self-Contained, Context-Rich Sections', 'Including explicit product/version context in headings so RAG chunks stay clear.', 'left', 'AI-READY DOCS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Using AI to Audit Docs (Not Blindly Generate)', 'Having LLMs test-follow your quickstart or flag missing prerequisites.', 'left', 'AI-READY DOCS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Generate llms.txt & Clean Markdown Mirrors', 'Verify an AI coding assistant answers setup questions accurately from your docs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Audit 5 Docs Pages for Ambiguous Pronouns', 'Replace "it/this" across chunk boundaries with explicit nouns.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '13. Measuring Documentation Impact & Feedback Loops',
          'Helpful/Not-Helpful widgets, support ticket deflection, quickstart completion rate, and doc-bug SLAs.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'ANALYTICS',
          [
            st('Beyond Raw Pageviews', 'Tracking copy-code clicks, quickstart funnel completion, and "Was this helpful?" reasons.', 'left', 'ANALYTICS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Support Ticket & Discord/GitHub Mining', 'Turning top 5 recurring support questions into clear docs every month.', 'left', 'ANALYTICS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Measuring Support Deflection', 'Linking clearer error/setup guides to drop in repetitive onboarding tickets.', 'left', 'ANALYTICS', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Mine 20 Support Issues for Docs Gaps', 'Group recurring confusion into 3 concrete doc PRs.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Design a Lightweight Docs Health Scorecard', 'Track broken links, stale pages, helpfulness ratio, and top search misses.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '14. Localization & Translation Workflows',
          'Keeping English source clean for translation, Crowdin/Transifex Git sync, avoiding text in images, and versioning.',
          { difficulty: 'intermediate', hours: 1.5, badge: 'alternative' },
          'LOCALIZATION',
          [
            st('Writing Translation-Friendly Source Prose', 'Short sentences, consistent terminology, no idioms, and externalized code strings.', 'left', 'LOCALIZATION', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Continuous Localization Pipelines', 'Automating i18n file sync via Crowdin/GitHub PRs and handling fallback locales.', 'left', 'LOCALIZATION', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Multi-Version Docs Discipline', 'Branching/snapshotting major v1/v2 docs without maintaining 10 stale copies.', 'left', 'LOCALIZATION', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Prepare a Docs Repo for Localization', 'Configure i18n locale folders and strip text out of static diagrams.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Document a Major-Version Snapshot Policy', 'Define when to freeze v1 docs vs edit current.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. CLI, SDK & Error Message UX Writing',
          '--help output craft, actionable CLI/API error messages, inline JSDoc/docstring standards, and README craft.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'MICRO-DOCS',
          [
            st('Every Error Message Is Micro-Documentation', 'Stating what failed, why, and the exact flag/command to fix it.', 'left', 'MICRO-DOCS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Great READMEs & CLI --help Output', '1-sentence value prop, install, minimal example, and clear flag examples.', 'left', 'MICRO-DOCS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('High-Value Docstrings (Why & Contracts)', 'Documenting invariants, units, and exceptions—not restating parameter names.', 'left', 'MICRO-DOCS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Rewrite 8 Cryptic CLI/API Error Messages', 'Turn "Invalid input" into actionable guidance with doc links.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Overhaul an Open-Source Project README', 'Add crisp problem statement, 30-second example, and badges/links.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '16. Accessibility in Documentation',
          'Semantic headings, descriptive link text (no "click here"), code-block screen-reader labels, and color contrast.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'A11Y DOCS',
          [
            st('Descriptive Links & Heading Hierarchy', 'Using "Read the OAuth guide" instead of "click here" and never skipping H2->H4.', 'left', 'A11Y DOCS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Readable Code Blocks & Tables', 'Short horizontal lines avoiding forced sideways scroll and proper table headers.', 'left', 'A11Y DOCS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Alt Text That Conveys Meaning', 'Summarizing diagram flow or skipping decorative icons with empty alt="".', 'left', 'A11Y DOCS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Audit a Docs Site with Axe & Keyboard Only', 'Fix heading skips, vague links, and focus traps in code tabs.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Add Descriptive Alt Text to 5 Technical Diagrams', 'Ensure blind engineers get the same architectural insight.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '17. Working With Engineering & SMEs',
          'Async interviews, extracting knowledge from busy engineers, doc-first design reviews, and building a writing culture.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'COLLABORATION',
          [
            st('High-Leverage SME Interviews', 'Coming prepared with a draft/questions so a 20-minute sync yields a full doc.', 'left', 'COLLABORATION', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Doc-Driven Development (PRs & Design Docs)', 'Reviewing API/CLI ergonomics while writing docs before code ships.', 'left', 'COLLABORATION', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Enabling Engineers to Write Better Docs', 'Providing crisp templates (How-To, ADR, Runbook) and constructive PR edits.', 'left', 'COLLABORATION', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Run a 20-Min SME Extraction Interview', 'Prepare targeted questions from code/PRs and draft doc within 24h.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Create 3 Copy-Paste Doc Templates for Devs', 'Ship Tutorial, How-To, and ADR Markdown templates in repo.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '18. Video Walkthroughs & Interactive Sandboxes',
          'Short 90-second task GIFs/clips, scripted voiceovers, captions, and StackBlitz/CodeSandbox/Replit embeds.',
          { difficulty: 'beginner', hours: 1.5, badge: 'alternative' },
          'INTERACTIVE',
          [
            st('90-Second Focused Demos Over 20-Min Rambles', 'Scripting exact clicks, zooming terminal fonts (18pt+), and adding captions.', 'left', 'INTERACTIVE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Browser-Based Interactive Playgrounds', 'Letting developers edit and run API/SDK samples with zero local install.', 'left', 'INTERACTIVE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Pairing Text With Video', 'Always providing written steps alongside video so users can skim and copy.', 'left', 'INTERACTIVE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Record a Crisp 90-Second Feature Walkthrough', 'Use clean terminal/browser zoom, zero filler, and full captions.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Embed an Interactive Code Sandbox in Docs', 'Let readers tweak an SDK call live in browser.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. Technical Writing Portfolios & Career Tracks',
          'Building writing samples (API guide, quickstart, open-source doc PRs), Docs Engineer vs Content Strategist.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'PORTFOLIO',
          [
            st('High-Signal Portfolio Samples', 'Showing a before/after doc rewrite, an OpenAPI portal, and a tested quickstart.', 'left', 'PORTFOLIO', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Contributing High-Impact Docs PRs to OSS', 'Fixing real quickstarts, missing examples, and IA in popular GitHub repos.', 'left', 'PORTFOLIO', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Career Paths (Docs Eng, DevRel, Content Design)', 'Comparing tooling-heavy Docs Engineering vs UX Writing vs DevRel.', 'left', 'PORTFOLIO', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Land 2 Real Documentation PRs on Open Source', 'Improve a quickstart or API example and link merged PRs in portfolio.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'learn_anytime' }),
            st('Publish a Clean Portfolio Site with 3 Samples', 'Include Diátaxis tutorial, API reference, and before/after edit breakdown.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '20. Production Docs-as-Code Portal Capstone',
          'Ship a complete Diátaxis docs site for an API/CLI tool with OpenAPI 3.1 reference, tested quickstart, Mermaid diagrams, Vale prose lint, and lychee link CI.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Diátaxis Structure & Quickstart', 'Tutorial, 2 How-Tos, Explanation + Mermaid diagram, and tested quickstart.', 'left', 'CAPSTONE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('OpenAPI 3.1 Reference & Error Catalog', 'Spectral-linted OpenAPI spec with multi-language examples and error guide.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.25, badge: 'recommended' }),
            st('Automated CI Quality Gates', 'Vale style lint, lychee link checker, live snippet test, and llms.txt.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Deploy Complete Docs Portal with Green CI', 'Verify zero Vale errors, zero broken links, and passing code snippet tests.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Run a 2-User Quickstart Observation Test', 'Watch peers follow quickstart cold and ship polish fixes.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'product-management',
    category: 'Design & Quality',
    title: 'Product Management',
    shortTitle: 'Product Mgmt',
    description: 'Complete Product Management roadmap divided into 3 priority tiers covering discovery & JTBD, problem framing & PRDs, prioritization, metrics & North Star, experimentation, execution with eng/design, GTM, and AI product strategy.',
    difficulty: 'beginner',
    tags: ['product-management', 'discovery', 'prd', 'metrics', 'experimentation', 'strategy', 'ai-pm'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority PM core: customer discovery & JTBD, opportunity trees, crisp PRDs/specs, prioritization frameworks, product metrics & funnels, working with engineering & design, and shipping iteratively.', [
        tp(
          '1. Product Mindset, Outcomes vs Output & Strategy',
          'Solving customer + business problems (not shipping feature factories), product vision, and strategy tradeoffs.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'PRODUCT CORE',
          [
            st('Outcomes Over Output', 'Measuring behavior change and business value—not story points or features shipped.', 'left', 'PRODUCT CORE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('The Four Big Product Risks (Cagan)', 'Value (will they want it?), Usability, Feasibility, and Business Viability.', 'left', 'PRODUCT CORE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Strategy Means Saying No', 'Focusing scarce engineering cycles on 1-2 leverage points instead of peanut-buttering.', 'left', 'PRODUCT CORE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Rewrite 5 Output Roadmap Items as Outcomes', 'Convert "Build dashboard" into measurable user/business outcome targets.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Assess a Feature Pitch Across the 4 Risks', 'Identify the riskiest assumption and design a cheap pre-build test.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Continuous Discovery, User Interviews & JTBD',
          'The Mom Test, Jobs-to-be-Done, Opportunity Solution Trees (OST), and separating pain from feature requests.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'DISCOVERY',
          [
            st('The Mom Test & Behavioral Interviewing', 'Asking about past workflows, workarounds, and money/time spent—never "would you use X?".', 'left', 'DISCOVERY', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Jobs-to-be-Done (Functional, Social, Emotional)', 'Understanding what users "hire" your product to accomplish.', 'left', 'DISCOVERY', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Opportunity Solution Trees (Teresa Torres)', 'Linking Desired Outcome -> Customer Opportunities -> Solutions -> Assumption Tests.', 'left', 'DISCOVERY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Conduct 4 Discovery Interviews & Build an OST', 'Map root opportunities and compare 3 candidate solutions for the top pain.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Decode 10 Customer Feature Requests', 'Extract the underlying root problem behind each specific UI request.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Problem Framing, PRDs & Acceptance Criteria',
          'Lean 1-page PRDs, non-goals, user stories, edge cases, success metrics, and rollback/instrumentation plans.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'SPECS & PRDS',
          [
            st('Anatomy of a High-Signal 1-Page PRD', 'Problem, evidence, target user, success metrics, scope/non-goals, and risks.', 'left', 'SPECS & PRDS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Explicit Non-Goals & Scope Guardrails', 'Preventing mid-sprint scope creep by naming what v1 intentionally omits.', 'left', 'SPECS & PRDS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Edge Cases, Empty States & Instrumentation', 'Specifying tracking events, permissions, failure states, and rollout plan upfront.', 'left', 'SPECS & PRDS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a Crisp 1-Page PRD for a Real Feature', 'Include evidence, non-goals, key flows, telemetry events, and launch plan.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Review & Tighten a Bloated Spec', 'Cut solution-prescriptive UI dictation and clarify success criteria.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Prioritization & Outcome-Based Roadmaps',
          'RICE/ICE sanity checks, Cost of Delay, Now/Next/Later roadmaps, and balancing tech debt vs features.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'PRIORITIZATION',
          [
            st('RICE, Cost of Delay & Kano Model', 'Using frameworks to structure debate—never blindly trusting made-up spreadsheet scores.', 'left', 'PRIORITIZATION', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Now / Next / Later Over Brittle Gantt Charts', 'Communicating confidence horizons without locking into fake 12-month dates.', 'left', 'PRIORITIZATION', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Allocating Capacity (Features, Tech Debt, Bugs)', 'Protecting ~20% ongoing investment in reliability, DX, and platform health.', 'left', 'PRIORITIZATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Prioritize a 10-Item Backlog With Explicit Tradeoffs', 'Explain why #4 beat #5 and what was intentionally deferred.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Convert a Date-Driven Roadmap to Now/Next/Later', 'Tie each theme to clear problem statements and target metrics.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Product Analytics, North Star & Cohort Retention',
          'North Star Metric + input trees, AARRR/activation funnels, D1/D7/D30 retention cohorts, and vanity traps.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'ANALYTICS',
          [
            st('North Star Metric & Input Driver Trees', 'Choosing a metric capturing delivered customer value (not raw signups/pageviews).', 'left', 'ANALYTICS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Activation, Time-to-Value & Cohort Retention', 'Reading cohort retention curves to spot whether product-market fit is flattening.', 'left', 'ANALYTICS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Event Taxonomy & Guardrail Metrics', 'Pairing growth goals with quality/latency/churn guardrails so teams don’t game KPIs.', 'left', 'ANALYTICS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a North Star Driver Tree + Event Spec', 'Define 8 clean tracking events and 2 guardrail metrics for an app.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Diagnose a Retention Cohort Table', 'Identify Day-1 onboarding drop-off vs Day-30 habit decay.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Cross-Functional Execution (Eng, Design, QA)',
          'Empowered trios (PM + Design + Tech Lead), vertical slicing, unblocking without micromanaging, and tradeoffs.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'EXECUTION',
          [
            st('Product Trio Collaboration (PM + Design + Eng)', 'Bringing engineers into discovery early rather than tossing specs over a wall.', 'left', 'EXECUTION', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Vertical Slicing for Fast Learning', 'Shipping thin end-to-end slices in days rather than 3-month horizontal layers.', 'left', 'EXECUTION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Technical Literacy for PMs', 'Understanding APIs, schemas, migrations, latency, and tech-debt compounding.', 'left', 'EXECUTION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Slice a 6-Week Epic Into 3 Vertical Releases', 'Ensure Slice 1 delivers real testable user value in week 1.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Practice an Eng-Tradeoff Scoping Negotiation', 'Cut 50% build time by simplifying edge-case config without hurting core UX.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important PM breadth: Experimentation & A/B testing, Pricing & Monetization, Go-to-Market & Launches, Stakeholder alignment, and B2B vs B2C.', [
        tp(
          '7. Experimentation, A/B Testing & Fake-Door Validation',
          'Hypothesis framing, MDE/sample size, peeking traps, pre-build painted-door/concierge MVPs, and shipping decisions.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'EXPERIMENTS',
          [
            st('Pre-Build Validation (Concierge, Wizard of Oz, Prototype)', 'Testing demand and usability in 48 hours before writing production backend code.', 'left', 'EXPERIMENTS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('A/B Test Discipline & Peeking Traps', 'Defining primary + guardrail metrics, MDE, and fixed duration before launch.', 'left', 'EXPERIMENTS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('When NOT to A/B Test', 'Low-traffic B2B flows, obvious bug fixes, and major UX overhauls better tested qualitatively.', 'left', 'EXPERIMENTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design a Pre-Build Smoke Test for a Risky Idea', 'Define exact pass/fail threshold before committing engineering sprints.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Write a Complete A/B Experiment Spec', 'Specify hypothesis, randomization unit, sample size, duration, and guardrails.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '8. Pricing, Packaging & Monetization',
          'Value metrics, freemium vs free trial, Good-Better-Best tiers, seat vs usage-based pricing, and willingness-to-pay.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'MONETIZATION',
          [
            st('Choosing the Right Value Metric', 'Aligning price scaling with customer value (seats, API calls, GB, outcomes).', 'left', 'MONETIZATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Packaging Tiers & Paywall Placement', 'Good-Better-Best fences, self-serve PLG vs enterprise security/SSO gates.', 'left', 'MONETIZATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Unit Economics (CAC, LTV, Gross Margin, NRR)', 'Understanding payback period, net revenue retention, and AI inference margins.', 'left', 'MONETIZATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design a 3-Tier SaaS Pricing & Packaging Matrix', 'Pick value metric, free/trial boundary, and enterprise expansion levers.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Model Unit Economics for an AI Feature', 'Calculate gross margin across light, median, and power users.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Go-to-Market (GTM), Launches & Adoption',
          'Launch tiers (T1-T3), beta programs, onboarding/in-app education, sales/support enablement, and post-launch review.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'GTM & LAUNCH',
          [
            st('Right-Sized Launch Tiers (T1 Major vs T3 Silent)', 'Matching marketing, docs, and enablement effort to customer impact.', 'left', 'GTM & LAUNCH', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Beta Rollouts & Design Partners', 'Gradual feature-flag exposure to 5-10 engaged customers before GA.', 'left', 'GTM & LAUNCH', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Post-Launch 30-Day Retro', 'Checking actual adoption, retention, and support tickets—not celebrating launch day.', 'left', 'GTM & LAUNCH', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build a Cross-Functional GTM Launch Checklist', 'Coordinate docs, support macros, changelog, feature flags, and metrics.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Design an In-App Feature Discovery & Onboarding Flow', 'Guide relevant users without annoying banner fatigue.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Stakeholder Management & Executive Communication',
          'Managing up without surprises, narrative memos (Amazon 6-pager/1-pager), saying no gracefully, and alignment.',
          { difficulty: 'intermediate', hours: 2, badge: 'recommended' },
          'COMMUNICATION',
          [
            st('Crisp Pyramid-Principle Exec Memos', 'Lead with decision/recommendation, then evidence, risks, and asks.', 'left', 'COMMUNICATION', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Saying No With Data & Empathy', 'Showing opportunity cost ("doing X delays Y by 4 weeks") instead of flat rejection.', 'left', 'COMMUNICATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Transparent Risk & Delay Escalation', 'Surfacing schedule/scope risks early with concrete options to solve them.', 'left', 'COMMUNICATION', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a 1-Page Exec Proposal Memo', 'Pitch a strategic bet with clear ROI, risks, and tradeoffs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Draft a Tactful Stakeholder "Not Now" Response', 'Acknowledge customer context, share roadmap priority, and log feedback.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Growth, Onboarding & Product-Led Growth (PLG)',
          'Growth loops vs funnels, reducing signup friction, aha moments, viral/content loops, and activation.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'learn_anytime' },
          'GROWTH & PLG',
          [
            st('Compounding Growth Loops vs Linear Funnels', 'How inviting teammates, sharing artifacts, or SEO templates fuels organic growth.', 'left', 'GROWTH & PLG', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Engineering the "Aha Moment" Fast', 'Removing empty-state friction via templates, sample data, and social SSO.', 'left', 'GROWTH & PLG', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Self-Serve Expansion & PQLs', 'Surfacing high-intent Product Qualified Leads to sales cleanly.', 'left', 'GROWTH & PLG', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Audit & Redesign a 5-Step Onboarding Flow', 'Cut time-to-aha in half using templates and deferred setup.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Map a Product’s Primary Growth Loop', 'Identify the biggest friction slowing loop velocity.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Specialized PM tracks: AI Product Management, Platform/API PM, Competitive/Market Strategy, PM Interviews, and Capstone.', [
        tp(
          '12. AI & LLM Product Management',
          'Probabilistic UX, eval flywheels, latency/cost budgets, trust & human-in-the-loop, and defensible moats.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'AI PM',
          [
            st('Managing Probabilistic & Imperfect Outputs', 'Designing undo, citations, confidence thresholds, and graceful fallbacks.', 'left', 'AI PM', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Evals as the Core AI PM Artifact', 'Co-authoring 50-100 golden eval cases with eng—replacing vague prompt vibes.', 'left', 'AI PM', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('AI Moats & Economics', 'Workflow lock-in, proprietary feedback data, and token cost per task.', 'left', 'AI PM', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write an AI Feature PRD + 30-Case Eval Rubric', 'Define failure modes, acceptable latency, fallback UX, and cost ceiling.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Design a User-Feedback-to-Eval Flywheel', 'Turn thumbs-down and user edits into weekly golden test additions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '13. B2B Enterprise vs B2C & Platform/API PM',
          'Buyer vs end-user split in B2B, RBAC/SSO/audit logs, internal platform/DX PM, and API backward compatibility.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'SPECIALIZED PM',
          [
            st('B2B Buyer vs End-User Tension', 'Winning security/procurement (SSO, SOC2, billing) while delighting daily users.', 'left', 'SPECIALIZED PM', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Platform & Internal Developer PM', 'Treating internal engineers as customers with adoption, lead-time, and NPS metrics.', 'left', 'SPECIALIZED PM', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('API Versioning & Deprecation Empathy', 'Long sunset windows, usage telemetry before breaking changes, and clear docs.', 'left', 'SPECIALIZED PM', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Build an Enterprise-Readiness Gap Assessment', 'Prioritize SSO, RBAC, audit logs, and billing controls for upmarket deals.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Write a Developer-Platform Adoption Plan', 'Measure golden-path migration without top-down mandates.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '14. Market Sizing, Competitive & Build/Buy/Partner',
          'Bottom-up TAM/SAM/SOM, honest competitive differentiation, and build vs buy vs partner decisions.',
          { difficulty: 'beginner', hours: 2, badge: 'alternative' },
          'STRATEGY',
          [
            st('Bottom-Up Market Sizing', 'Calculating realistic addressable revenue from customer count × ACV—not top-down percentages.', 'left', 'STRATEGY', { difficulty: 'beginner', hours: 0.75, badge: 'alternative' }),
            st('Build vs Buy vs Partner Matrix', 'Building core differentiators in-house and buying commodity infra/auth/billing.', 'left', 'STRATEGY', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Competitive Positioning Without Obsessing', 'Focusing on underserved customer segments rather than copying competitor checklists.', 'left', 'STRATEGY', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Create a Bottom-Up TAM Model & Build/Buy Memo', 'Justify buying/integrating a capability vs 3-month internal build.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Map Positioning Gaps Across 4 Competitors', 'Identify an underserved wedge with clear differentiation.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. Customer Feedback Ops & Voice of Customer (VoC)',
          'Tagging support/sales/reviews cleanly, closing the loop with customers, and avoiding loud-minority bias.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'VOC OPS',
          [
            st('Synthesizing Multi-Channel Feedback', 'Combining support tickets, Gong sales calls, NPS verbatims, and churn reasons.', 'left', 'VOC OPS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Avoiding Loud-Customer Distortion', 'Weighting feedback by segment strategy and churn/expansion impact.', 'left', 'VOC OPS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Closing the Loop', 'Notifying requesting customers personally when their pain point ships.', 'left', 'VOC OPS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Tag & Synthesize 30 Sample Support Tickets', 'Produce a crisp top-5 pain summary ranked by user segment and severity.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Draft a Churn-Exit Survey (3 Questions Max)', 'Capture actionable root causes without survey fatigue.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '16. Product Legal, Privacy & Accessibility Responsibility',
          'GDPR/consent defaults, dark-pattern avoidance, WCAG accessibility as P0 scope, and AI/copyright basics.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'TRUST & ETHICS',
          [
            st('Privacy & Accessibility Built Into Definition of Done', 'Never shipping features that fail keyboard/contrast or leak user PII.', 'left', 'TRUST & ETHICS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Transparent Consent & Billing Ethics', 'Clear trial-end reminders and 1-click cancellation building brand trust.', 'left', 'TRUST & ETHICS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Partnering Early With Legal & Security', 'Bringing compliance/Infosec in at PRD draft instead of launch-week gate.', 'left', 'TRUST & ETHICS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Add Privacy & A11y Acceptance Criteria to a PRD', 'Cover data retention, deletion, consent, and WCAG keyboard support.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Audit a Subscription Flow for Trust & Clarity', 'Ensure transparent renewal, upgrade, and cancellation UX.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '17. SQL & Self-Serve Data Analysis for PMs',
          'Writing cohort, funnel, and retention SQL queries directly so you never block on data analysts for basic questions.',
          { difficulty: 'intermediate', hours: 2, badge: 'recommended' },
          'PM SQL',
          [
            st('Funnel & Conversion SQL Patterns', 'Conditional aggregation (COUNT FILTER / CASE WHEN) across user steps.', 'left', 'PM SQL', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Cohort Retention Queries', 'Grouping users by signup week and joining activity weeks cleanly.', 'left', 'PM SQL', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Validating Metric Definitions With Data Teams', 'Avoiding subtle timezone, bot-traffic, and duplicate-event traps.', 'left', 'PM SQL', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a 4-Step Activation Funnel Query in SQL', 'Compute step-to-step drop-off segmented by acquisition channel.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Write a Weekly Cohort Retention Query', 'Output a clean Week 0..Week 8 retention triangle.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '18. PM Operating Cadence & Rituals',
          'Weekly metric reviews (WBR), sprint planning/triage, quarterly OKRs, and killing zombie features.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'CADENCE',
          [
            st('Weekly Business / Metric Reviews (WBR)', 'Tracking input metrics, anomaly investigations, and experiment readouts in 30m.', 'left', 'CADENCE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Outcome-Focused OKRs (Not Task Checklists)', 'Writing measurable Key Results and grading honestly at quarter end.', 'left', 'CADENCE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Sunsetting Unused Features Gracefully', 'Checking <1% usage, migrating remaining users, and cutting maintenance drag.', 'left', 'CADENCE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Draft Quarterly Team OKRs From Strategy', 'Write 2 Objectives with 3 outcome-based Key Results each.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Write a Feature Sunset & Migration Plan', 'Decommission a low-usage legacy tab cleanly with zero surprises.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '19. Product Sense, Execution & Strategy Interviews',
          'Structured product design, metric debugging, root-cause diagnosis, and portfolio storytelling without robotic templates.',
          { difficulty: 'intermediate', hours: 2, badge: 'learn_anytime' },
          'INTERVIEWS',
          [
            st('Product Sense Without Robotic Frameworks', 'Grounding solutions in a sharp user segment, real pain, and bold tradeoffs.', 'left', 'INTERVIEWS', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Metric Diagnosis & Root-Cause Drills', 'Isolating logging bugs -> external events -> platform/geo -> funnel step systematically.', 'left', 'INTERVIEWS', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Behavioral Impact Stories (STAR + Learnings)', 'Highlighting tough conflicts, failed bets, and customer-driven pivots.', 'left', 'INTERVIEWS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Practice 2 Timed Product Sense & 2 Metric Drills', 'Diagnose a "D7 retention dropped 12%" case step-by-step.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Refine 3 Leadership & Tradeoff Stories', 'Quantify before/after outcomes and personal lessons learned.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '20. End-to-End Product Strategy & Launch Capstone',
          'Deliver a complete PM product pack: discovery synthesis + OST -> 1-page PRD -> North Star + SQL metrics -> experiment plan -> GTM + pricing.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Discovery, OST & Problem Framing', '4-interview synthesis, Opportunity Solution Tree, and target segment.', 'left', 'CAPSTONE', { difficulty: 'beginner', hours: 1, badge: 'recommended' }),
            st('1-Page PRD, Slices & Telemetry Spec', 'Scope, non-goals, vertical slices, edge cases, and event/metric tree.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.25, badge: 'recommended' }),
            st('Experiment, Pricing & GTM Launch Plan', 'Pre-build validation, A/B spec, tier packaging, and 30-day retro criteria.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Deliver Complete PM Product Case Pack', 'Present 10-minute executive pitch defending strategy, metrics, and cuts.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Run Peer Critique Across the 4 Product Risks', 'Stress-test value, usability, feasibility, and viability assumptions.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
];
