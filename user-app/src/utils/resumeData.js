// Single source of truth for resume data shape, defaults, normalization, local persistence, and export prep.

export const makeId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `id_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

const str = (v) => (typeof v === 'string' ? v : v == null ? '' : String(v));
const arr = (v) => (Array.isArray(v) ? v : []);
const withBlank = (v) => {
  const a = arr(v).map(str);
  return a.length ? a : [''];
};

export const cleanUrl = (url) =>
  str(url).trim().replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');

export const cleanSummary = (text) =>
  str(text)
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s*\n\s*/g, ' ').replace(/\s{2,}/g, ' ').trim())
    .filter(Boolean)
    .join('\n\n');

export const cleanBulletText = (b) =>
  str(b)
    .replace(/\r\n/g, '\n')
    .replace(/\s*\n\s*/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\u2022•\-*]\s*/, '')
    .trim();

const CANON = {
  c: 'C', 'c++': 'C++', 'c#': 'C#',
  'java script': 'JavaScript', javascript: 'JavaScript', js: 'JavaScript',
  'type script': 'TypeScript', typescript: 'TypeScript', ts: 'TypeScript',
  springboot: 'Spring Boot', 'spring boot': 'Spring Boot', 'spring mvc': 'Spring MVC',
  'spring security': 'Spring Security', 'spring data jpa': 'Spring Data JPA',
  mysql: 'MySQL', postgresql: 'PostgreSQL', postgres: 'PostgreSQL', sql: 'SQL', mongodb: 'MongoDB',
  github: 'GitHub', git: 'Git', gitlab: 'GitLab',
  nodejs: 'Node.js', 'node js': 'Node.js', 'node.js': 'Node.js',
  reactjs: 'React', 'react js': 'React', react: 'React',
  'rest api': 'REST API', 'rest apis': 'REST APIs', 'restful api': 'RESTful API', 'restful apis': 'RESTful APIs',
  html: 'HTML', css: 'CSS', jwt: 'JWT', jpa: 'JPA', oop: 'OOP', oops: 'OOP',
  intellij: 'IntelliJ IDEA', 'intellij idea': 'IntelliJ IDEA', 'vs code': 'VS Code', vscode: 'VS Code',
  postman: 'Postman', maven: 'Maven', docker: 'Docker', hibernate: 'Hibernate', python: 'Python', java: 'Java',
};

export const normalizeSkill = (s) => {
  const t = str(s).trim().replace(/\s+/g, ' ').replace(/\s+,/g, ',');
  return CANON[t.toLowerCase()] ?? t;
};

const splitSkills = (items) =>
  arr(items)
    .flatMap((i) => str(i).split(/,(?![^()]*\))/))
    .map(normalizeSkill)
    .filter(Boolean);

export const normalizeDuration = (v) =>
  str(v)
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\s+[-–—]\s+/g, ' – ')
    .replace(/(\d{4})\s*[-–—]\s*(?=[A-Za-z\d])/g, '$1 – ')
    .replace(/\b(present|current|now|ongoing)\b/gi, 'Present');

export const TEMPLATES = {
  skills: () => ({ id: makeId(), category: '', items: [''] }),
  workExperience: () => ({
    id: makeId(), jobTitle: '', company: '',
    location: { city: '', country: '' }, duration: '', bullets: [''],
  }),
  projects: () => ({ id: makeId(), title: '', technologies: '', duration: '', bullets: [''] }),
  education: () => ({ id: makeId(), degree: '', institution: '', duration: '', graduationYear: '', cgpaPercentage: '' }),
  certifications: () => ({ id: makeId(), name: '', authority: '', completionYear: '', validity: '', link: '', url: '' }),
  achievements: () => ({ id: makeId(), title: '', issuer: '', date: '', description: '' }),
  volunteer: () => ({ id: makeId(), role: '', organization: '', duration: '', contributions: [''] }),
  languages: () => ({ id: makeId(), name: '', proficiency: '' }),
  references: () => ({ id: makeId(), name: '', designation: '', company: '', email: '', phone: '' }),
};

export const withDefaults = (raw) => {
  const d = raw && typeof raw === 'object' ? raw : {};
  const pi = d.personalInfo || {};
  const id = (x) => x.id || makeId();

  return {
    ...d,
    title: str(d.title) || 'My Resume',
    personalInfo: {
      ...pi,
      name: str(pi.name),
      jobTitle: str(pi.jobTitle),
      address: str(pi.address),
      includeAddress: pi.includeAddress !== undefined ? !!pi.includeAddress : true,
      email: str(pi.email),
      phone: str(pi.phone),
      linkedin: str(pi.linkedin),
      github: str(pi.github),
      portfolio: str(pi.portfolio),
      location: { city: str(pi.location?.city), country: str(pi.location?.country) },
    },
    professionalSummary: str(d.professionalSummary),

    skills: arr(d.skills).map((s) => ({ ...s, id: id(s), category: str(s.category), items: withBlank(s.items) })),

    workExperience: arr(d.workExperience).map((w) => ({
      ...w, id: id(w),
      jobTitle: str(w.jobTitle), company: str(w.company), duration: str(w.duration),
      location: { city: str(w.location?.city), country: str(w.location?.country) },
      bullets: withBlank(w.bullets),
    })),

    projects: arr(d.projects).map((p) => ({
      ...p, id: id(p),
      title: str(p.title), duration: str(p.duration),
      technologies: Array.isArray(p.technologies) ? p.technologies.filter(Boolean).join(', ') : str(p.technologies),
      bullets: withBlank(p.bullets),
    })),

    education: arr(d.education).map((e) => {
      const duration = str(e.duration) || str(e.graduationYear);
      return {
        ...e, id: id(e),
        degree: str(e.degree), institution: str(e.institution), cgpaPercentage: str(e.cgpaPercentage),
        duration, graduationYear: duration,
      };
    }),

    certifications: arr(d.certifications).map((c) => {
      const link = str(c.link) || str(c.url);
      return {
        ...c, id: id(c),
        name: str(c.name), authority: str(c.authority), validity: str(c.validity),
        completionYear: str(c.completionYear) || str(c.validity),
        link, url: link,
      };
    }),

    achievements: arr(d.achievements).map((a) => ({
      ...a, id: id(a), title: str(a.title), issuer: str(a.issuer), date: str(a.date), description: str(a.description),
    })),

    volunteer: arr(d.volunteer).map((v) => ({
      ...v, id: id(v), role: str(v.role), organization: str(v.organization), duration: str(v.duration),
      contributions: withBlank(v.contributions),
    })),

    languages: arr(d.languages).map((l) => ({ ...l, id: id(l), name: str(l.name || l.language), proficiency: str(l.proficiency) })),

    references: arr(d.references).map((r) => ({
      ...r, id: id(r),
      name: str(r.name), designation: str(r.designation), company: str(r.company), email: str(r.email), phone: str(r.phone),
    })),

    customSections: arr(d.customSections).map((cs) => ({
      ...cs, id: cs.id || makeId(), title: str(cs.title),
      items: (arr(cs.items).length ? cs.items : [{}]).map((it) => ({
        ...it, title: str(it.title), subtitle: str(it.subtitle), date: str(it.date), bullets: withBlank(it.bullets),
      })),
    })),

    sectionConfig: d.sectionConfig && typeof d.sectionConfig === 'object'
      ? { isCustomOrder: !!d.sectionConfig.isCustomOrder, sections: arr(d.sectionConfig.sections) }
      : { isCustomOrder: false, sections: [] },
  };
};

export const prepareForExport = (raw) => {
  const d = withDefaults(raw);
  const bullets = (a) => arr(a).map(cleanBulletText).filter(Boolean);
  return {
    ...d,
    personalInfo: {
      ...d.personalInfo,
      name: d.personalInfo.name.trim(),
      jobTitle: d.personalInfo.jobTitle.trim(),
      address: d.personalInfo.includeAddress ? d.personalInfo.address.trim() : '',
      linkedin: cleanUrl(d.personalInfo.linkedin),
      github: cleanUrl(d.personalInfo.github),
      portfolio: cleanUrl(d.personalInfo.portfolio),
    },
    professionalSummary: cleanSummary(d.professionalSummary),
    skills: d.skills
      .map((s) => ({ ...s, category: s.category.trim().replace(/:\s*$/, ''), items: splitSkills(s.items) }))
      .filter((s) => s.category && s.items.length),
    workExperience: d.workExperience
      .map((w) => ({ ...w, duration: normalizeDuration(w.duration), bullets: bullets(w.bullets) }))
      .filter((w) => w.jobTitle.trim() || w.company.trim()),
    projects: d.projects
      .map((p) => ({ ...p, duration: normalizeDuration(p.duration), technologies: splitSkills([p.technologies]).join(', '), bullets: bullets(p.bullets) }))
      .filter((p) => p.title.trim()),
    education: d.education
      .map((e) => ({ ...e, duration: normalizeDuration(e.duration), graduationYear: normalizeDuration(e.duration) }))
      .filter((e) => e.degree.trim() || e.institution.trim()),
    certifications: d.certifications.filter((c) => c.name.trim()),
    achievements: d.achievements.filter((a) => a.title.trim() || a.description.trim()),
    volunteer: d.volunteer
      .map((v) => ({ ...v, duration: normalizeDuration(v.duration), contributions: bullets(v.contributions) }))
      .filter((v) => v.role.trim()),
    languages: d.languages.filter((l) => l.name.trim()),
    references: d.references.filter((r) => r.name.trim()),
    customSections: d.customSections.map((cs) => ({
      ...cs,
      items: cs.items
        .map((it) => ({ ...it, date: normalizeDuration(it.date), bullets: bullets(it.bullets) }))
        .filter((it) => it.title.trim() || it.subtitle.trim() || it.bullets.length),
    })),
  };
};

export const getAtsIssues = (raw) => {
  const d = prepareForExport(raw);
  const issues = [];
  if (!d.personalInfo.name) issues.push('Full name is missing');
  if (!d.personalInfo.email) issues.push('Email is missing');
  if (!d.personalInfo.phone) issues.push('Phone is missing');
  if (!d.professionalSummary) issues.push('Professional summary is missing');
  if (!d.skills.length) issues.push('Add at least one skill category');
  if (!d.workExperience.length) issues.push('Add work experience or an internship');
  if (!d.projects.length) issues.push('Add at least one project');
  if (!d.education.length) issues.push('Add education');
  return issues;
};

const GLOBAL_KEY = 'navai_resume_previous_data';
const keyFor = (user) => (user?.id ? `${GLOBAL_KEY}_${user.id}` : GLOBAL_KEY);

export const hasMeaningfulData = (data) => {
  if (!data || typeof data !== 'object') return false;
  const t = (v) => typeof v === 'string' && v.trim().length > 0;
  const any = (list, fn) => Array.isArray(list) && list.some(fn);
  const anyStr = (list) => Array.isArray(list) && list.some(t);
  const pi = data.personalInfo || {};

  return (
    ['name', 'jobTitle', 'email', 'phone', 'address', 'linkedin', 'github', 'portfolio'].some((k) => t(pi[k])) ||
    t(pi.location?.city) || t(pi.location?.country) ||
    t(data.professionalSummary) ||
    any(data.skills, (s) => t(s.category) || anyStr(s.items)) ||
    any(data.workExperience, (w) => t(w.jobTitle) || t(w.company) || t(w.duration) || anyStr(w.bullets)) ||
    any(data.projects, (p) => t(p.title) || t(p.technologies) || t(p.duration) || anyStr(p.bullets)) ||
    any(data.education, (e) => t(e.degree) || t(e.institution) || t(e.duration) || t(e.graduationYear) || t(e.cgpaPercentage)) ||
    any(data.certifications, (c) => t(c.name) || t(c.authority) || t(c.link) || t(c.url)) ||
    any(data.achievements, (a) => t(a.title) || t(a.issuer)) ||
    any(data.volunteer, (v) => t(v.role) || t(v.organization) || anyStr(v.contributions)) ||
    any(data.languages, (l) => t(l.name) || t(l.proficiency)) ||
    any(data.references, (r) => t(r.name) || t(r.designation) || t(r.company) || t(r.email) || t(r.phone)) ||
    any(data.customSections, (cs) => t(cs.title) || any(cs.items, (it) => t(it.title) || t(it.subtitle) || anyStr(it.bullets)))
  );
};

export const getStoredResumeData = (user) => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(keyFor(user));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return hasMeaningfulData(parsed) ? withDefaults(parsed) : null;
  } catch {
    return null;
  }
};

export const saveResumeDataLocally = (data, user) => {
  if (typeof window === 'undefined' || !hasMeaningfulData(data)) return;
  try {
    window.localStorage.setItem(keyFor(user), JSON.stringify(data));
  } catch (err) {
    console.warn('Could not save resume data locally:', err);
  }
};

export const purgeLegacyGlobalData = (user) => {
  if (typeof window === 'undefined' || !user?.id) return;
  try {
    window.localStorage.removeItem(GLOBAL_KEY);
  } catch { /* ignore */ }
};
