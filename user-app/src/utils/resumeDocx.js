// Section-driven DOCX export honoring section order, visibility, renamed headings, and custom sections.

import {
  Document, Packer, Paragraph, TextRun, AlignmentType, BorderStyle,
  TabStopType, HeadingLevel, LevelFormat,
} from 'docx';
import { resolveSectionConfig } from './resumeSectionConfig';
import { prepareForExport } from './resumeData';

const FONT = 'Arial';
const BLACK = '111111';
const MID = '333333';
const LINK = '0b4ea2';

const SZ_NAME = 44;      // 22pt
const SZ_ROLE = 22;      // 11pt
const SZ_SECTION = 25;   // 12.5pt
const SZ_ENTRY = 22;     // 11pt
const SZ_BODY = 20;      // 10pt

const PAGE_W = 11906;    // A4
const PAGE_H = 16838;
const MARGIN_H = 936;
const MARGIN_V = 864;
const RIGHT_TAB = PAGE_W - 2 * MARGIN_H;

const BULLET_REF = 'resume-bullets';

const sp = (after, before = 0) => ({ after, before, line: 276, lineRule: 'auto' });
const run = (text, o = {}) => new TextRun({ text, font: FONT, size: SZ_BODY, color: BLACK, ...o });
const center = (children, spacing, extra = {}) =>
  new Paragraph({ alignment: AlignmentType.CENTER, children, spacing, ...extra });

const sectionHeading = (label) =>
  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    children: [run(label.toUpperCase(), { bold: true, size: SZ_SECTION })],
    spacing: sp(50, 160),
    keepNext: true,
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: BLACK, space: 4 } },
  });

const entryHeader = (title, date) =>
  new Paragraph({
    children: [
      run(title || '', { bold: true, size: SZ_ENTRY }),
      ...(date ? [run('\t'), run(date, { color: MID })] : []),
    ],
    spacing: sp(20),
    keepNext: true,
    tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
  });

const meta = (text, after = 40, keepNext = true) =>
  new Paragraph({ children: [run(text, { color: MID, italics: true })], spacing: sp(after), keepNext });

const bullets = (list, isLastEntry) => {
  const valid = (list || []).filter(Boolean);
  return valid.map((text, i) =>
    new Paragraph({
      children: [run(text)],
      numbering: { reference: BULLET_REF, level: 0 },
      spacing: i === valid.length - 1 ? sp(isLastEntry ? 100 : 60) : sp(30),
    })
  );
};

const spacer = (isLast) => new Paragraph({ children: [], spacing: sp(isLast ? 100 : 60) });

const formatCertLink = (raw) => {
  const t = (raw || '').trim();
  if (!t) return '';
  const looksLikeUrl = /^https?:\/\//i.test(t) || /\.(com|org|net|in|edu|io)\b/i.test(t);
  if (!looksLikeUrl) return t.length > 35 ? `${t.slice(0, 32)}...` : t;
  const cleaned = t.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
  return cleaned.length <= 32 && !/certificate\/|verify\//.test(cleaned) ? cleaned : 'Certificate Link';
};

const renderHeader = (d) => {
  const { personalInfo: pi, workExperience } = d;
  const out = [];
  if (pi.name) out.push(center([run(pi.name, { bold: true, size: SZ_NAME })], sp(20), { keepNext: true }));

  const role = pi.jobTitle || workExperience[0]?.jobTitle || '';
  if (role) out.push(center([run(role, { bold: true, size: SZ_ROLE, color: MID })], sp(30), { keepNext: true }));

  const loc = [pi.location.city, pi.location.country].filter(Boolean).join(', ');
  const line1 = [pi.address, loc, pi.email, pi.phone].filter((p) => p && p.trim());
  if (line1.length) out.push(center([run(line1.join(' | '), { color: MID })], sp(20), { keepNext: true }));

  const links = [pi.linkedin, pi.github, pi.portfolio].filter(Boolean);
  if (links.length) out.push(center([run(links.join(' | '), { color: LINK })], sp(80)));
  return out;
};

const RENDERERS = {
  summary: (d) =>
    d.professionalSummary
      ? d.professionalSummary.split('\n\n').map((p) => new Paragraph({ alignment: AlignmentType.LEFT, children: [run(p)], spacing: sp(100) }))
      : [],

  skills: (d) =>
    d.skills.map((s, i) =>
      new Paragraph({
        children: [run(`${s.category}: `, { bold: true }), run(s.items.join(', '))],
        spacing: sp(i === d.skills.length - 1 ? 100 : 40),
      })
    ),

  experience: (d) =>
    d.workExperience.flatMap((e, i, all) => {
      const isLast = i === all.length - 1;
      const where = [e.location.city, e.location.country].filter(Boolean).join(', ');
      const sub = [e.company, where].filter(Boolean).join(', ');
      const b = bullets(e.bullets, isLast);
      return [entryHeader(e.jobTitle, e.duration), ...(sub ? [meta(sub)] : []), ...(b.length ? b : [spacer(isLast)])];
    }),

  projects: (d) =>
    d.projects.flatMap((p, i, all) => {
      const isLast = i === all.length - 1;
      const tech = p.technologies
        ? (/^tech stack:/i.test(p.technologies) ? p.technologies : `Tech Stack: ${p.technologies}`)
        : '';
      const b = bullets(p.bullets, isLast);
      return [entryHeader(p.title, p.duration), ...(tech ? [meta(tech)] : []), ...(b.length ? b : [spacer(isLast)])];
    }),

  education: (d) =>
    d.education.flatMap((e, i, all) => {
      const isLast = i === all.length - 1;
      const sub = [e.institution, e.cgpaPercentage].filter(Boolean).join(' | ');
      return [entryHeader(e.degree, e.duration), ...(sub ? [meta(sub, isLast ? 100 : 60, false)] : [spacer(isLast)])];
    }),

  languages: (d) =>
    d.languages.length > 0
      ? [
          new Paragraph({
            children: [run(d.languages.map((l) => `${l.name}${l.proficiency ? ` (${l.proficiency})` : ''}`).join(' · '))],
            spacing: sp(100),
          }),
        ]
      : [],

  certifications: (d) =>
    d.certifications.flatMap((c, i, all) => {
      const isLast = i === all.length - 1;
      const runs = [];
      if (c.authority) runs.push(run(c.authority, { color: MID, italics: true }));
      if (c.link) {
        if (c.authority) runs.push(run(' | ', { color: MID }));
        runs.push(run(formatCertLink(c.link), { color: LINK }));
      }
      return [
        entryHeader(c.name, c.completionYear),
        ...(runs.length ? [new Paragraph({ children: runs, spacing: sp(isLast ? 100 : 50) })] : [spacer(isLast)]),
      ];
    }),

  achievements: (d) =>
    d.achievements.flatMap((a, i, all) => {
      const isLast = i === all.length - 1;
      const out = [entryHeader(a.title, a.date)];
      if (a.issuer) out.push(meta(a.issuer, a.description ? 20 : isLast ? 100 : 50, !!a.description));
      if (a.description) out.push(new Paragraph({ children: [run(a.description)], spacing: sp(isLast ? 100 : 50) }));
      if (!a.issuer && !a.description) out.push(spacer(isLast));
      return out;
    }),

  volunteer: (d) =>
    d.volunteer.flatMap((v, i, all) => {
      const isLast = i === all.length - 1;
      const b = bullets(v.contributions, isLast);
      return [entryHeader(v.role, v.duration), ...(v.organization ? [meta(v.organization)] : []), ...(b.length ? b : [spacer(isLast)])];
    }),

  references: (d) =>
    d.references.flatMap((r, i, all) => {
      const isLast = i === all.length - 1;
      const sub = [r.designation, r.company].filter(Boolean).join(', ');
      const contact = [r.email, r.phone].filter(Boolean).join(' | ');
      return [
        new Paragraph({ children: [run(r.name, { bold: true, size: SZ_ENTRY })], spacing: sp(20), keepNext: !!(sub || contact) }),
        ...(sub ? [meta(sub, 20, !!contact)] : []),
        ...(contact ? [new Paragraph({ children: [run(contact, { color: MID })], spacing: sp(isLast ? 100 : 60) })] : []),
      ];
    }),
};

const renderCustom = (cs) =>
  cs.items.flatMap((it, i, all) => {
    const isLast = i === all.length - 1;
    const b = bullets(it.bullets, isLast);
    return [
      ...(it.title || it.date ? [entryHeader(it.title, it.date)] : []),
      ...(it.subtitle ? [meta(it.subtitle)] : []),
      ...(b.length ? b : [spacer(isLast)]),
    ];
  });

const ALIASES = {
  professionalSummary: 'summary',
  workExperience: 'experience',
  technicalSkills: 'skills',
  spokenLanguages: 'languages',
  volunteerExperience: 'volunteer',
};

const DEFAULT_HEADINGS = {
  summary: 'Professional Summary', skills: 'Technical Skills', experience: 'Experience',
  projects: 'Projects', education: 'Education', languages: 'Spoken Languages',
  certifications: 'Certifications', achievements: 'Achievements',
  volunteer: 'Volunteer Experience', references: 'References',
};

export const buildResumeDocxBlob = async (rawData, user) => {
  const data = prepareForExport(rawData);
  const body = [...renderHeader(data)];

  const { sections } = resolveSectionConfig(data, user);
  sections
    .filter((s) => s.visible !== false)
    .forEach((s) => {
      const custom = data.customSections.find((c) => c.id === s.id);
      const key = ALIASES[s.id] || s.id;
      const children = custom ? renderCustom(custom) : RENDERERS[key]?.(data) ?? [];
      if (children.length) {
        body.push(sectionHeading(s.heading || DEFAULT_HEADINGS[key] || key), ...children);
      }
    });

  const doc = new Document({
    creator: data.personalInfo.name || 'Resume',
    title: `${data.personalInfo.name || 'Resume'} - Resume`,
    styles: { default: { document: { run: { font: FONT, size: SZ_BODY } } } },
    numbering: {
      config: [{
        reference: BULLET_REF,
        levels: [{
          level: 0,
          format: LevelFormat.BULLET,
          text: '\u2022',
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: 360, hanging: 260 } } },
        }],
      }],
    },
    sections: [{
      properties: {
        page: {
          size: { width: PAGE_W, height: PAGE_H },
          margin: { top: MARGIN_V, bottom: MARGIN_V, left: MARGIN_H, right: MARGIN_H },
        },
      },
      children: body,
    }],
  });

  return Packer.toBlob(doc);
};

export const resumeFileName = (name, ext) =>
  `${(name || 'Resume').trim().replace(/[^\w\-]+/g, '_') || 'Resume'}_Resume.${ext}`;
