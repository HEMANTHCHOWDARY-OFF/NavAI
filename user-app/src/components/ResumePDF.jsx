/**
 * ResumePDF.jsx - Calibrated ATS Standard Layout Engine
 *
 * Implements 100% of the ATS Resume Rules & Formatting Guidelines:
 * 1. Single column, ATS-safe hierarchy, zero tables/text boxes/icons.
 * 2. Header: Centered name (20pt Bold), job title (12pt Regular), contact lines (10pt Regular)
 *    with clean phone/location and LinkedIn/GitHub on their own line with muted dark blue links.
 * 3. Section Order: Professional Summary -> Technical Skills -> Experience -> Projects -> Education -> Spoken Languages.
 * 4. Section Headings: 11.5pt Bold, ALL CAPS, thin black rule underneath.
 * 5. Roles/Degrees/Project Names: 11pt Bold with right-aligned dates (10.5pt Regular).
 * 6. Subtitles: Company/Location, Tech Stack, Institution/Score: 10.5pt Italic.
 * 7. Bullets: 10.5pt Regular with hanging indent.
 * 8. Pure black text throughout (#111111), muted dark blue links (#0b4ea2).
 */

import React from 'react';
import { Document, Page, Text, View, StyleSheet, Link } from '@react-pdf/renderer';
import { resolveSectionConfig } from '../utils/resumeSectionConfig';

// Helper to strip protocol and trailing slashes for clean ATS display
const cleanUrl = (url) => {
  if (!url) return '';
  return url.trim().replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
};

// Formatter for certificate links: keeps subtitle clean, single-line and prevents ugly url wrapping
const formatCertLinkText = (raw) => {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (/^https?:\/\//i.test(trimmed) || trimmed.includes('.com') || trimmed.includes('.org') || trimmed.includes('.net') || trimmed.includes('.in') || trimmed.includes('.edu')) {
    const cleaned = cleanUrl(trimmed);
    if (cleaned.length <= 32 && !cleaned.includes('certificate/') && !cleaned.includes('verify/')) {
      return cleaned;
    }
    return 'Certificate Link';
  }
  return trimmed.length > 35 ? `${trimmed.slice(0, 32)}...` : trimmed;
};

// ─── DESIGN TOKENS (EXACT USER SPECIFICATION) ─────────────────────────────────
const T = {
  black:    '#111111',
  dark:     '#222222',
  mid:      '#333333',
  muted:    '#555555',
  link:     '#0b4ea2', // muted dark blue for links
  white:    '#ffffff',
  rule:     '#111111', // thin black rule under headings

  // Font sizes (pt) - Calibrated ATS Typography Scale:
  // Name: 22pt | Section Headings: 12.5pt | Subheadings / Titles: 11pt | Main Body: 10pt
  fName:       22, // Name — Hemanth Chowdary (22 pt)
  fSection:    12.5, // Section headings — PROFESSIONAL SUMMARY, SKILLS, etc. (12.5 pt)
  fTitle:      11, // Subheadings / titles — Backend Developer, NavAI, B.Tech, certs, etc. (11 pt)
  fBody:       10, // Main body text — summary, skills details, dates, descriptions, links, etc. (10 pt)

  // Page margins: ~0.55 in (40 pt)
  marginV:     36,
  marginH:     42,

  // Line height
  lineH:       1.22,
  secGap:      8,
  entGap:      5,
  bulletIndent: 12,
};

// ─── STYLES ───────────────────────────────────────────────────────────────────
const S = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: T.white,
    paddingTop:    T.marginV,
    paddingBottom: T.marginV,
    paddingLeft:   T.marginH,
    paddingRight:  T.marginH,
    fontFamily:    'Helvetica',
    fontSize:      T.fBody,
    color:         T.black,
  },

  // ── Header (Centered, clean, no colored border box) ───────────────────────────
  header: {
    alignItems: 'center',
    marginBottom: 10,
  },
  name: {
    fontSize:      T.fName,
    fontFamily:    'Helvetica-Bold',
    color:         T.black,
    letterSpacing: 0.2,
    textAlign:     'center',
    marginBottom:  2,
  },
  headerRole: {
    fontSize:      T.fTitle,
    fontFamily:    'Helvetica-Bold',
    color:         T.dark,
    textAlign:     'center',
    marginBottom:  3,
  },
  contactLine1: {
    fontSize:      T.fBody,
    fontFamily:    'Helvetica',
    color:         T.mid,
    textAlign:     'center',
    lineHeight:    1.3,
    marginBottom:  2,
  },
  contactLine2: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems:    'center',
    flexWrap:      'wrap',
    fontSize:      T.fBody,
    textAlign:     'center',
    lineHeight:    1.3,
  },
  contactLink: {
    fontSize:      T.fBody,
    color:         T.link,
    textDecoration: 'none',
  },
  contactSep: {
    fontSize:      T.fBody,
    color:         T.mid,
    marginHorizontal: 4,
  },

  // ── Section wrapper ──────────────────────────────────────────────────────────
  sectionOuter: {
    marginBottom: T.secGap,
    width:        '100%',
  },
  sectionHeading: {
    fontSize:          T.fSection,
    fontFamily:        'Helvetica-Bold',
    color:             T.black,
    textTransform:     'uppercase',
    letterSpacing:     0.6,
    paddingBottom:     2,
    marginBottom:      4,
    borderBottomWidth: 0.75,
    borderBottomColor: T.rule,
    width:             '100%',
  },

  // ── Summary ──────────────────────────────────────────────────────────────────
  summaryText: {
    fontSize:   T.fBody,
    color:      T.dark,
    lineHeight: T.lineH,
    textAlign:  'justify',
    width:      '100%',
  },

  // ── Entry Header Row (Spread: Left Title, Right Date) ─────────────────────────
  entry: {
    marginBottom: T.entGap,
    width:        '100%',
  },
  rowSpread: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'baseline',
    width:          '100%',
  },
  entryTitle: {
    fontSize:   T.fTitle,
    fontFamily: 'Helvetica-Bold',
    color:      T.black,
    flexShrink: 1,
    marginRight: 6,
  },
  entryDate: {
    fontSize:   T.fBody,
    fontFamily: 'Helvetica',
    color:      T.mid,
    flexShrink: 0,
    textAlign:  'right',
  },
  entrySub: {
    fontSize:     T.fBody,
    fontFamily:   'Helvetica-Oblique',
    color:        T.mid,
    marginTop:    0.5,
    marginBottom: 1,
    width:        '100%',
  },
  certSubRow: {
    flexDirection: 'row',
    alignItems:    'baseline',
    flexWrap:      'wrap',
    marginTop:     0.5,
    marginBottom:  1,
    width:         '100%',
  },
  certSubText: {
    fontSize:         T.fBody,
    fontFamily:       'Helvetica-Oblique',
    color:            T.mid,
  },
  certSep: {
    fontSize:         T.fBody,
    fontFamily:       'Helvetica',
    color:            T.mid,
    marginHorizontal: 3,
  },
  certLink: {
    fontSize:         T.fBody,
    fontFamily:       'Helvetica',
    color:            T.link,
    textDecoration:   'none',
  },

  // ── Bullets ──────────────────────────────────────────────────────────────────
  bulletList: {
    marginTop:  1.5,
    marginLeft: T.bulletIndent,
    width:      '100%',
  },
  bulletRow: {
    flexDirection: 'row',
    marginBottom:  1.8,
    width:         '100%',
    alignItems:    'flex-start',
  },
  bulletDot: {
    width:      10,
    fontSize:   T.fBody,
    color:      T.dark,
    flexShrink: 0,
  },
  bulletText: {
    fontSize:   T.fBody,
    color:      T.dark,
    lineHeight: T.lineH,
    flex:       1,
    textAlign:  'justify',
  },

  // ── Skills (inline bold category, colon, items) ──────────────────────────────
  skillLine: {
    fontSize:     T.fBody,
    lineHeight:   1.32,
    marginBottom: 2,
    width:        '100%',
  },
  skillCat: {
    fontFamily: 'Helvetica-Bold',
    color:      T.black,
  },
  skillItems: {
    fontFamily: 'Helvetica',
    color:      T.dark,
  },

  // ── Languages (single-line with middots) ──────────────────────────────────────
  languageLine: {
    fontSize:   T.fBody,
    color:      T.dark,
    lineHeight: T.lineH,
    width:      '100%',
  },

  achievementDesc: {
    fontSize:   T.fBody,
    color:      T.dark,
    lineHeight: T.lineH,
    marginTop:  1,
    textAlign:  'justify',
    width:      '100%',
  },
});

// ─── HELPERS ──────────────────────────────────────────────────────────────────

// Helper to clean hard newlines from soft-wrapped pasted text while preserving real paragraph breaks
const cleanSummary = (text) => {
  if (!text) return '';
  return text
    .split(/\n\s*\n/)
    .map(p => p.replace(/\r\n/g, '\n').replace(/\s*\n\s*/g, ' ').replace(/\s{2,}/g, ' ').trim())
    .filter(Boolean)
    .join('\n\n');
};

const cleanBulletText = (b) => {
  if (!b) return '';
  return b
    .replace(/\r\n/g, '\n')
    .replace(/\s*\n\s*/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
};

const BulletList = ({ bullets }) => {
  const valid = (bullets || [])
    .map(cleanBulletText)
    .filter(b => b && b.trim());
  if (!valid.length) return null;
  return (
    <View style={S.bulletList}>
      {valid.map((b, i) => (
        <View key={i} style={S.bulletRow}>
          <Text style={S.bulletDot}>{'\u2022'}</Text>
          <Text style={S.bulletText}>{b}</Text>
        </View>
      ))}
    </View>
  );
};

const Section = ({ title, children }) => {
  const childArray = React.Children.toArray(children);
  const [first, ...rest] = childArray;
  return (
    <View style={S.sectionOuter}>
      <View wrap={false} style={{ width: '100%' }}>
        <Text style={S.sectionHeading}>{title}</Text>
        {first || null}
      </View>
      {rest}
    </View>
  );
};

// ─── MAIN COMPONENT ───────────────────────────────────────────────────────────
const ResumePDF = ({ data, user = null }) => {
  const {
    personalInfo        = {},
    professionalSummary = '',
    skills              = [],
    workExperience      = [],
    projects            = [],
    education           = [],
    certifications      = [],
    achievements        = [],
    volunteer           = [],
    languages           = [],
    references          = [],
    customSections      = [],
  } = data || {};

  const orderedSections = resolveSectionConfig(data, user).sections.filter(s => s.visible);

  // Location string (City, Country/State)
  const locStr = personalInfo.location
    ? [personalInfo.location.city, personalInfo.location.country].filter(Boolean).join(', ')
    : '';

  const cleanCommas = (str) => (str ? str.replace(/\s+,/g, ',').trim() : '');

  // Header Contact Line 1: Location | Email | Phone
  const contactLine1Parts = [
    cleanCommas(personalInfo.address),
    cleanCommas(locStr),
    personalInfo.email,
    personalInfo.phone,
  ].filter(p => p && p.trim());

  // Header Contact Line 2: Links (LinkedIn, GitHub, Portfolio)
  const linkItems = [];
  if (personalInfo.linkedin) {
    linkItems.push({
      label: cleanUrl(personalInfo.linkedin),
      url: personalInfo.linkedin.startsWith('http') ? personalInfo.linkedin : `https://${personalInfo.linkedin}`,
    });
  }
  if (personalInfo.github) {
    linkItems.push({
      label: cleanUrl(personalInfo.github),
      url: personalInfo.github.startsWith('http') ? personalInfo.github : `https://${personalInfo.github}`,
    });
  }
  if (personalInfo.portfolio) {
    linkItems.push({
      label: cleanUrl(personalInfo.portfolio),
      url: personalInfo.portfolio.startsWith('http') ? personalInfo.portfolio : `https://${personalInfo.portfolio}`,
    });
  }

  const jobTitle = personalInfo.jobTitle || workExperience?.[0]?.jobTitle || '';

  const hasSummary = professionalSummary && professionalSummary.trim();
  const hasSkill   = skills.some(s => s.items?.some(i => i && i.trim()));
  const hasExp     = workExperience.some(e => e.jobTitle || e.company);
  const hasProj    = projects.some(p => p.title);
  const hasEdu     = education.some(e => e.degree || e.institution);
  const hasCert    = certifications.some(c => c.name);
  const hasAch     = achievements.some(a => a.title || a.description);
  const hasVol     = volunteer.some(v => v.role);
  const hasLang    = languages.some(l => l.name || l.language);
  const hasRef     = references.some(r => r.name);

  return (
    <Document>
      <Page size="A4" style={S.page}>

        {/* ── 1. HEADER (Centered, ATS standard) ────────────────────────── */}
        <View style={S.header}>
          {personalInfo.name ? (
            <Text style={S.name}>{personalInfo.name}</Text>
          ) : null}

          {jobTitle ? (
            <Text style={S.headerRole}>{jobTitle}</Text>
          ) : null}

          {contactLine1Parts.length > 0 ? (
            <Text style={S.contactLine1}>{contactLine1Parts.join(' | ')}</Text>
          ) : null}

          {linkItems.length > 0 ? (
            <View style={S.contactLine2}>
              {linkItems.map((item, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && <Text style={S.contactSep}> | </Text>}
                  <Link src={item.url} style={S.contactLink}>
                    {item.label}
                  </Link>
                </React.Fragment>
              ))}
            </View>
          ) : null}
        </View>

        {/* ── DYNAMIC SECTIONS IN CUSTOMIZED / SMART ORDER ───────────── */}
        {orderedSections.map((sec) => {
          switch (sec.id) {
            case 'summary':
              return hasSummary ? (
                <Section key={sec.id} title={sec.heading}>
                  {cleanSummary(professionalSummary).split('\n\n').map((para, idx) => (
                    <Text key={idx} style={[S.summaryText, idx > 0 ? { marginTop: 4 } : {}]}>
                      {para}
                    </Text>
                  ))}
                </Section>
              ) : null;

            case 'skills':
              return hasSkill ? (
                <Section key={sec.id} title={sec.heading}>
                  {skills.map((skill, i) => {
                    const valid = (skill.items || []).filter(it => it && it.trim());
                    const cat = (skill.category || '').trim().replace(/:\s*$/, '');
                    return cat && valid.length > 0 ? (
                      <Text key={i} style={S.skillLine}>
                        <Text style={S.skillCat}>{cat}: </Text>
                        <Text style={S.skillItems}>{valid.join(', ')}</Text>
                      </Text>
                    ) : null;
                  })}
                </Section>
              ) : null;

            case 'experience':
              return hasExp ? (
                <Section key={sec.id} title={sec.heading}>
                  {workExperience.map((exp, i) =>
                    (exp.jobTitle || exp.company) ? (
                      <View key={i} style={S.entry} wrap={false}>
                        <View style={S.rowSpread}>
                          <Text style={S.entryTitle}>{exp.jobTitle || ''}</Text>
                          {exp.duration ? (
                            <Text style={S.entryDate}>{exp.duration}</Text>
                          ) : null}
                        </View>
                        <Text style={S.entrySub}>
                          {[
                            exp.company,
                            exp.location?.city,
                            exp.location?.country,
                          ].filter(Boolean).join(', ')}
                        </Text>
                        <BulletList bullets={exp.bullets} />
                      </View>
                    ) : null
                  )}
                </Section>
              ) : null;

            case 'projects':
              return hasProj ? (
                <Section key={sec.id} title={sec.heading}>
                  {projects.map((proj, i) =>
                    proj.title ? (
                      <View key={i} style={S.entry} wrap={false}>
                        <View style={S.rowSpread}>
                          <Text style={S.entryTitle}>{proj.title}</Text>
                          {proj.duration ? (
                            <Text style={S.entryDate}>{proj.duration}</Text>
                          ) : null}
                        </View>
                        {proj.technologies ? (
                          <Text style={S.entrySub}>
                            {typeof proj.technologies === 'string' && proj.technologies.toLowerCase().startsWith('tech stack:')
                              ? proj.technologies
                              : `Tech Stack: ${
                                  typeof proj.technologies === 'string'
                                    ? proj.technologies
                                    : (proj.technologies || []).filter(Boolean).join(', ')
                                }`}
                          </Text>
                        ) : null}
                        <BulletList bullets={proj.bullets} />
                      </View>
                    ) : null
                  )}
                </Section>
              ) : null;

            case 'education':
              return hasEdu ? (
                <Section key={sec.id} title={sec.heading}>
                  {education.map((edu, i) =>
                    (edu.degree || edu.institution) ? (
                      <View key={i} style={S.entry} wrap={false}>
                        <View style={S.rowSpread}>
                          <Text style={S.entryTitle}>{edu.degree || ''}</Text>
                          {(edu.duration || edu.graduationYear) ? (
                            <Text style={S.entryDate}>{edu.duration || edu.graduationYear}</Text>
                          ) : null}
                        </View>
                        <Text style={S.entrySub}>
                          {[
                            edu.institution,
                            edu.cgpaPercentage,
                          ].filter(Boolean).join(' | ')}
                        </Text>
                      </View>
                    ) : null
                  )}
                </Section>
              ) : null;

            case 'languages':
              return hasLang ? (
                <Section key={sec.id} title={sec.heading}>
                  <Text style={S.languageLine}>
                    {languages
                      .filter(l => l.name || l.language)
                      .map(l => `${l.name || l.language}${l.proficiency ? ` (${l.proficiency})` : ''}`)
                      .join(' · ')}
                  </Text>
                </Section>
              ) : null;

            case 'certifications':
              return hasCert ? (
                <Section key={sec.id} title={sec.heading}>
                  {certifications.map((cert, i) => {
                    if (!cert.name) return null;
                    const certLink = (cert.link || cert.url || cert.credentialUrl || cert.certificateLink || '').trim();
                    const certHref = certLink ? (certLink.startsWith('http') ? certLink : `https://${certLink}`) : null;
                    const certText = certLink ? formatCertLinkText(certLink) : '';

                    return (
                      <View key={i} style={S.entry} wrap={false}>
                        <View style={S.rowSpread}>
                          {certHref ? (
                            <Link src={certHref} style={S.entryTitle}>
                              {cert.name}
                            </Link>
                          ) : (
                            <Text style={S.entryTitle}>{cert.name}</Text>
                          )}
                          {(cert.completionYear || cert.validity) ? (
                            <Text style={S.entryDate}>{cert.completionYear || cert.validity}</Text>
                          ) : null}
                        </View>
                        {(cert.authority || certLink) ? (
                          <View style={S.certSubRow}>
                            {cert.authority ? (
                              <Text style={S.certSubText}>{cert.authority}</Text>
                            ) : null}
                            {cert.authority && certLink ? (
                              <Text style={S.certSep}> | </Text>
                            ) : null}
                            {certLink ? (
                              <Link src={certHref} style={S.certLink}>
                                {certText}
                              </Link>
                            ) : null}
                          </View>
                        ) : null}
                      </View>
                    );
                  })}
                </Section>
              ) : null;

            case 'achievements':
              return hasAch ? (
                <Section key={sec.id} title={sec.heading}>
                  {achievements.map((ach, i) =>
                    (ach.title || ach.description) ? (
                      <View key={i} style={S.entry} wrap={false}>
                        <View style={S.rowSpread}>
                          {ach.title ? <Text style={S.entryTitle}>{ach.title}</Text> : null}
                          {ach.date ? <Text style={S.entryDate}>{ach.date}</Text> : null}
                        </View>
                        {ach.issuer ? <Text style={S.entrySub}>{ach.issuer}</Text> : null}
                        {ach.description ? (
                          <Text style={S.achievementDesc}>
                            {cleanBulletText(ach.description)}
                          </Text>
                        ) : null}
                      </View>
                    ) : null
                  )}
                </Section>
              ) : null;

            case 'volunteer':
              return hasVol ? (
                <Section key={sec.id} title={sec.heading}>
                  {volunteer.map((vol, i) =>
                    vol.role ? (
                      <View key={i} style={S.entry} wrap={false}>
                        <View style={S.rowSpread}>
                          <Text style={S.entryTitle}>{vol.role}</Text>
                          {vol.duration ? <Text style={S.entryDate}>{vol.duration}</Text> : null}
                        </View>
                        {vol.organization ? <Text style={S.entrySub}>{vol.organization}</Text> : null}
                        <BulletList bullets={vol.contributions} />
                      </View>
                    ) : null
                  )}
                </Section>
              ) : null;

            case 'references':
              return hasRef ? (
                <Section key={sec.id} title={sec.heading}>
                  {references.map((ref, i) =>
                    ref.name ? (
                      <View key={i} style={S.entry} wrap={false}>
                        <Text style={S.entryTitle}>{ref.name}</Text>
                        {(ref.designation || ref.company) ? (
                          <Text style={S.entrySub}>
                            {[ref.designation, ref.company].filter(Boolean).join(', ')}
                          </Text>
                        ) : null}
                        {(ref.email || ref.phone) ? (
                          <Text style={{ fontSize: T.fBody, color: T.mid, marginTop: 0.5 }}>
                            {[ref.email, ref.phone].filter(Boolean).join(' | ')}
                          </Text>
                        ) : null}
                      </View>
                    ) : null
                  )}
                </Section>
              ) : null;

            default: {
              const customSec = customSections.find(cs => cs.id === sec.id);
              if (!customSec) return null;
              const validItems = (customSec.items || []).filter(
                it => it.title?.trim() || it.subtitle?.trim() || it.bullets?.some(b => b && b.trim())
              );
              if (!validItems.length) return null;
              return (
                <Section key={sec.id} title={sec.heading}>
                  {validItems.map((item, i) => (
                    <View key={i} style={S.entry} wrap={false}>
                      {(item.title || item.date) ? (
                        <View style={S.rowSpread}>
                          <Text style={S.entryTitle}>{item.title || ''}</Text>
                          {item.date ? <Text style={S.entryDate}>{item.date}</Text> : null}
                        </View>
                      ) : null}
                      {item.subtitle ? <Text style={S.entrySub}>{item.subtitle}</Text> : null}
                      <BulletList bullets={item.bullets} />
                    </View>
                  ))}
                </Section>
              );
            }
          }
        })}

      </Page>
    </Document>
  );
};

export default ResumePDF;
