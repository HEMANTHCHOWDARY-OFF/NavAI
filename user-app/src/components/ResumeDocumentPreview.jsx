import React, { useState } from 'react';
import { PDFViewer } from '@react-pdf/renderer';
import ResumePDF from './ResumePDF';

const cleanUrl = (url) => {
  if (!url) return '';
  return url.trim().replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
};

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

/**
 * ResumeDocumentPreview - Presentation Layer (Browser Paper + PDF Canvas)
 * Calibrated strictly to the ATS Resume Guidelines.
 */
const ResumeDocumentPreview = ({ formData }) => {
  const [previewMode, setPreviewMode] = useState('paper');
  const containerRef = React.useRef(null);
  const paperRef = React.useRef(null);
  const [scale, setScale] = React.useState(1);
  const [paperHeight, setPaperHeight] = React.useState(1020);

  React.useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const cw = containerRef.current.clientWidth;
        if (cw < 820 && cw > 0) {
          const s = Math.max(0.32, Math.min(1, (cw - 16) / 780));
          setScale(s);
        } else {
          setScale(1);
        }
      }
      if (paperRef.current) {
        setPaperHeight(paperRef.current.offsetHeight || 1020);
      }
    };
    handleResize();
    const timer = setTimeout(handleResize, 150);
    window.addEventListener('resize', handleResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [formData, previewMode]);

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
  } = formData || {};

  const locationStr = personalInfo.location
    ? [personalInfo.location.city, personalInfo.location.country].filter(Boolean).join(', ')
    : '';

  const cleanCommas = (str) => (str ? str.replace(/\s+,/g, ',').trim() : '');

  // Header Contact Line 1: Location | Email | Phone
  const contactLine1 = [
    cleanCommas(personalInfo.address),
    cleanCommas(locationStr),
    personalInfo.email,
    personalInfo.phone,
  ].filter(p => p && p.trim());

  // Header Contact Line 2: Links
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

  const hasAnyData =
    personalInfo.name ||
    professionalSummary ||
    skills.some(s => s.items?.some(i => i && i.trim())) ||
    workExperience.some(e => e.jobTitle || e.company) ||
    projects.some(p => p.title) ||
    education.some(ed => ed.degree || ed.institution);

  // ── Section heading component ───────────────
  const SectionHeading = ({ children }) => (
    <div
      style={{
        fontSize: '12.5pt',
        fontWeight: '700',
        color: '#111111',
        textTransform: 'uppercase',
        letterSpacing: '0.04em',
        borderBottom: '0.75px solid #111111',
        paddingBottom: '2px',
        marginBottom: '4px',
        marginTop: '10px',
        fontFamily: 'Arial, sans-serif',
      }}
    >
      {children}
    </div>
  );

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

  // ── Bullet list component ───────────────────
  const BulletList = ({ bullets }) => {
    const valid = (bullets || [])
      .map(cleanBulletText)
      .filter(b => b && b.trim());
    if (!valid.length) return null;
    return (
      <ul style={{ marginLeft: '16px', marginTop: '2px', marginBottom: '4px', padding: 0 }}>
        {valid.map((b, i) => (
          <li key={i} style={{ listStyleType: 'disc', fontSize: '10pt', color: '#222222', marginBottom: '2px', lineHeight: '1.25', textAlign: 'justify' }}>
            {b}
          </li>
        ))}
      </ul>
    );
  };

  // ── Visibility guards ────────────────────────
  const hasEdu   = education.some(e => e.degree || e.institution);
  const hasSkill = skills.some(s => s.items?.some(i => i && i.trim()));
  const hasExp   = workExperience.some(e => e.jobTitle || e.company);
  const hasProj  = projects.some(p => p.title);
  const hasCert  = certifications.some(c => c.name);
  const hasAch   = achievements.some(a => a.title || a.description);
  const hasVol   = volunteer.some(v => v.role);
  const hasLang  = languages.some(l => l.name || l.language);
  const hasRef   = references.some(r => r.name);

  const paperStyle = {
    width: '100%',
    maxWidth: '780px',
    minHeight: '1020px',
    backgroundColor: '#fff',
    padding: '44px 50px',
    boxShadow: '0 6px 32px rgba(0,0,0,0.08)',
    border: '1px solid #e5e7e5',
    borderRadius: '4px',
    fontFamily: 'Arial, sans-serif',
    color: '#111111',
    boxSizing: 'border-box',
  };

  return (
    <div className="mt-8 mb-8 bg-[#FFFFFF] rounded-3xl p-6 sm:p-8 border border-[#DDE3DD] shadow-[0_4px_24px_rgba(23,34,27,0.03)]">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-[#DDE3DD] gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#17221B] tracking-tight">Resume Live Preview</h2>
          <p className="text-xs text-[#667168]">Single-column, zero-table ATS layout aligned to ATS guidelines.</p>
        </div>
        {/* Toggle */}
        <div className="flex items-center bg-[#F7F8F3] p-1 rounded-xl border border-[#DDE3DD] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setPreviewMode('paper')}
            data-cursor="SWITCH"
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              previewMode === 'paper' ? 'bg-[#2F6B4F] text-white shadow-sm' : 'text-[#667168] hover:text-[#17221B]'
            }`}
          >
            Document View
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode('pdf')}
            data-cursor="SWITCH"
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              previewMode === 'pdf' ? 'bg-[#2F6B4F] text-white shadow-sm' : 'text-[#667168] hover:text-[#17221B]'
            }`}
          >
            PDF Canvas
          </button>
        </div>
      </div>

      {/* Content */}
      {previewMode === 'pdf' ? (
        <div className="w-full rounded-2xl overflow-hidden border border-[#DDE3DD] shadow-inner bg-[#F7F8F3] p-1 sm:p-2">
          <div className="sm:hidden p-2 text-xs text-[#667168] bg-white rounded-lg mb-2 text-center border border-[#DDE3DD]">
            Document View is recommended on mobile. You can also download the full PDF below.
          </div>
          <PDFViewer width="100%" height={scale < 1 ? 480 : 700} className="w-full rounded-xl">
            <ResumePDF data={formData} />
          </PDFViewer>
        </div>
      ) : (
        <div ref={containerRef} className="bg-[#F0F1EC] p-2 sm:p-6 md:p-8 rounded-2xl border border-[#DDE3DD] flex justify-center overflow-x-hidden">
          <div
            style={
              scale < 1
                ? {
                    width: `${Math.round(780 * scale)}px`,
                    height: `${Math.round(paperHeight * scale)}px`,
                    overflow: 'hidden',
                    position: 'relative',
                  }
                : { width: '100%', maxWidth: '780px', display: 'flex', justifyContent: 'center' }
            }
          >
            <div
              ref={paperRef}
              className="resume-paper"
              id="resume-preview-document"
              style={{
                ...paperStyle,
                width: '780px',
                transform: scale < 1 ? `scale(${scale})` : undefined,
                transformOrigin: 'top left',
              }}
            >

            {!hasAnyData ? (
              <div style={{ padding: '60px 0', textAlign: 'center', color: '#9ca3af' }}>
                <p style={{ fontSize: '13px', fontWeight: '600', marginBottom: '4px' }}>Your ATS-calibrated resume will appear here.</p>
                <p style={{ fontSize: '11px' }}>Fill in your details or load the ATS Benchmark template to preview.</p>
              </div>
            ) : (
              <>
                {/* ── 1. HEADER (Centered, ATS standard) ────────────────── */}
                <div style={{ textAlign: 'center', marginBottom: '8px' }}>
                  {personalInfo.name && (
                    <div style={{ fontSize: '22pt', fontWeight: '700', color: '#111111', lineHeight: 1.15, marginBottom: '2px' }}>
                      {personalInfo.name}
                    </div>
                  )}
                  {jobTitle && (
                    <div style={{ fontSize: '11pt', fontWeight: '700', color: '#222222', marginBottom: '3px' }}>
                      {jobTitle}
                    </div>
                  )}
                  {contactLine1.length > 0 && (
                    <div style={{ fontSize: '10pt', color: '#333333', lineHeight: 1.35, marginBottom: '2px' }}>
                      {contactLine1.join(' | ')}
                    </div>
                  )}
                  {linkItems.length > 0 && (
                    <div style={{ fontSize: '10pt', color: '#0b4ea2', lineHeight: 1.35 }}>
                      {linkItems.map((item, idx) => (
                        <React.Fragment key={idx}>
                          {idx > 0 && <span style={{ color: '#333333', margin: '0 5px' }}>|</span>}
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{ color: '#0b4ea2', textDecoration: 'none' }}
                          >
                            {item.label}
                          </a>
                        </React.Fragment>
                      ))}
                    </div>
                  )}
                </div>

                {/* ── 2. PROFESSIONAL SUMMARY ──────────────────────────── */}
                {professionalSummary && professionalSummary.trim() && (
                  <>
                    <SectionHeading>Professional Summary</SectionHeading>
                    {cleanSummary(professionalSummary).split('\n\n').map((para, idx) => (
                      <p key={idx} style={{ fontSize: '10pt', color: '#222222', lineHeight: '1.25', margin: idx > 0 ? '4px 0 4px 0' : '0 0 4px 0', textAlign: 'justify', width: '100%' }}>
                        {para}
                      </p>
                    ))}
                  </>
                )}

                {/* ── 3. TECHNICAL SKILLS ──────────────────────────────── */}
                {hasSkill && (
                  <>
                    <SectionHeading>Technical Skills</SectionHeading>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', marginBottom: '4px' }}>
                      {skills.map((skill, i) => {
                        const validItems = (skill.items || []).filter(it => it && it.trim());
                        const cat = (skill.category || '').trim().replace(/:\s*$/, '');
                        return cat && validItems.length > 0 ? (
                          <div key={i} style={{ fontSize: '10pt', lineHeight: '1.25', color: '#222222' }}>
                            <span style={{ fontWeight: '700', color: '#111111' }}>
                              {cat}:{' '}
                            </span>
                            <span>{validItems.join(', ')}</span>
                          </div>
                        ) : null;
                      })}
                    </div>
                  </>
                )}

                {/* ── 4. EXPERIENCE ────────────────────────────────────── */}
                {hasExp && (
                  <>
                    <SectionHeading>Experience</SectionHeading>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      {workExperience.map((exp, i) =>
                        (exp.jobTitle || exp.company) ? (
                          <div key={i}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                              <span style={{ fontSize: '11pt', fontWeight: '700', color: '#111111' }}>{exp.jobTitle || ''}</span>
                              {exp.duration && (
                                <span style={{ fontSize: '10pt', color: '#333333' }}>{exp.duration}</span>
                              )}
                            </div>
                            <div style={{ fontSize: '10pt', fontStyle: 'italic', color: '#333333', marginTop: '0.5px' }}>
                              {[
                                exp.company,
                                exp.location?.city,
                                exp.location?.country,
                              ].filter(Boolean).join(', ')}
                            </div>
                            <BulletList bullets={exp.bullets} />
                          </div>
                        ) : null
                      )}
                    </div>
                  </>
                )}

                {/* ── 5. PROJECTS ──────────────────────────────────────── */}
                {hasProj && (
                  <>
                    <SectionHeading>Projects</SectionHeading>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      {projects.map((proj, i) =>
                        proj.title ? (
                          <div key={i}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                              <span style={{ fontSize: '11pt', fontWeight: '700', color: '#111111' }}>{proj.title}</span>
                              {proj.duration && (
                                <span style={{ fontSize: '10pt', color: '#333333' }}>{proj.duration}</span>
                              )}
                            </div>
                            {proj.technologies && (
                              <div style={{ fontSize: '10pt', fontStyle: 'italic', color: '#333333', marginTop: '0.5px' }}>
                                {typeof proj.technologies === 'string' && proj.technologies.toLowerCase().startsWith('tech stack:')
                                  ? proj.technologies
                                  : `Tech Stack: ${
                                      typeof proj.technologies === 'string'
                                        ? proj.technologies
                                        : (proj.technologies || []).filter(Boolean).join(', ')
                                    }`}
                              </div>
                            )}
                            <BulletList bullets={proj.bullets} />
                          </div>
                        ) : null
                      )}
                    </div>
                  </>
                )}

                {/* ── 6. EDUCATION ─────────────────────────────────────── */}
                {hasEdu && (
                  <>
                    <SectionHeading>Education</SectionHeading>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {education.map((edu, i) =>
                        (edu.degree || edu.institution) ? (
                          <div key={i}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                              <span style={{ fontSize: '11pt', fontWeight: '700', color: '#111111' }}>{edu.degree || ''}</span>
                              {(edu.duration || edu.graduationYear) && (
                                <span style={{ fontSize: '10pt', color: '#333333' }}>{edu.duration || edu.graduationYear}</span>
                              )}
                            </div>
                            <div style={{ fontSize: '10pt', fontStyle: 'italic', color: '#333333', marginTop: '0.5px' }}>
                              {[edu.institution, edu.cgpaPercentage].filter(Boolean).join(' | ')}
                            </div>
                          </div>
                        ) : null
                      )}
                    </div>
                  </>
                )}

                {/* ── 7. SPOKEN LANGUAGES (One line with middots) ──────── */}
                {hasLang && (
                  <>
                    <SectionHeading>Spoken Languages</SectionHeading>
                    <div style={{ fontSize: '10pt', color: '#222222', lineHeight: '1.25' }}>
                      {languages
                        .filter(l => l.name || l.language)
                        .map(l => `${l.name || l.language}${l.proficiency ? ` (${l.proficiency})` : ''}`)
                        .join(' · ')}
                    </div>
                  </>
                )}

                {/* ── OPTIONAL: CERTIFICATIONS ─────────────────────────── */}
                {hasCert && (
                  <>
                    <SectionHeading>Certifications</SectionHeading>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      {certifications.map((cert, i) => {
                        if (!cert.name) return null;
                        const certLink = (cert.link || cert.url || cert.credentialUrl || cert.certificateLink || '').trim();
                        const certHref = certLink ? (certLink.startsWith('http') ? certLink : `https://${certLink}`) : null;
                        const certText = certLink ? formatCertLinkText(certLink) : '';

                        return (
                          <div key={i}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                              {certHref ? (
                                <a
                                  href={certHref}
                                  target="_blank"
                                  rel="noreferrer"
                                  style={{ fontSize: '11pt', fontWeight: '700', color: '#111111', textDecoration: 'none' }}
                                >
                                  {cert.name}
                                </a>
                              ) : (
                                <span style={{ fontSize: '11pt', fontWeight: '700', color: '#111111' }}>{cert.name}</span>
                              )}
                              {(cert.completionYear || cert.validity) && (
                                <span style={{ fontSize: '10pt', color: '#333333' }}>{cert.completionYear || cert.validity}</span>
                              )}
                            </div>
                            {(cert.authority || certLink) && (
                              <div style={{ fontSize: '10pt', color: '#333333', marginTop: '0.5px' }}>
                                {cert.authority && (
                                  <span style={{ fontStyle: 'italic' }}>{cert.authority}</span>
                                )}
                                {cert.authority && certLink ? (
                                  <span style={{ color: '#333333', margin: '0 4px' }}>|</span>
                                ) : null}
                                {certLink && (
                                  <a
                                    href={certHref}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{ color: '#0b4ea2', textDecoration: 'none' }}
                                  >
                                    {certText}
                                  </a>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* ── OPTIONAL: ACHIEVEMENTS ───────────────────────────── */}
                {hasAch && (
                  <>
                    <SectionHeading>Achievements</SectionHeading>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      {achievements.map((ach, i) =>
                        (ach.title || ach.description) ? (
                          <div key={i}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              {ach.title && <span style={{ fontSize: '11pt', fontWeight: '700', color: '#111111' }}>{ach.title}</span>}
                              {ach.date && <span style={{ fontSize: '10pt', color: '#333333' }}>{ach.date}</span>}
                            </div>
                            {ach.issuer && <div style={{ fontSize: '10pt', fontStyle: 'italic', color: '#333333' }}>{ach.issuer}</div>}
                            {ach.description && (
                              <div style={{ fontSize: '10pt', color: '#222222', lineHeight: '1.25', marginTop: '1px', textAlign: 'justify' }}>{cleanBulletText(ach.description)}</div>
                            )}
                          </div>
                        ) : null
                      )}
                    </div>
                  </>
                )}

                {/* ── OPTIONAL: VOLUNTEER ──────────────────────────────── */}
                {hasVol && (
                  <>
                    <SectionHeading>Volunteer Experience</SectionHeading>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {volunteer.map((vol, i) =>
                        vol.role ? (
                          <div key={i}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <span style={{ fontSize: '11pt', fontWeight: '700', color: '#111111' }}>{vol.role}</span>
                              {vol.duration && <span style={{ fontSize: '10pt', color: '#333333' }}>{vol.duration}</span>}
                            </div>
                            {vol.organization && (
                              <div style={{ fontSize: '10pt', fontStyle: 'italic', color: '#333333' }}>{vol.organization}</div>
                            )}
                            <BulletList bullets={vol.contributions} />
                          </div>
                        ) : null
                      )}
                    </div>
                  </>
                )}

                {/* ── OPTIONAL: REFERENCES ─────────────────────────────────────── */}
                {hasRef && (
                  <>
                    <SectionHeading>References</SectionHeading>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      {references.map((ref, i) =>
                        ref.name ? (
                          <div key={i}>
                            <div style={{ fontSize: '11pt', fontWeight: '700', color: '#111111' }}>{ref.name}</div>
                            {(ref.designation || ref.company) && (
                              <div style={{ fontSize: '10pt', fontStyle: 'italic', color: '#333333' }}>
                                {[ref.designation, ref.company].filter(Boolean).join(', ')}
                              </div>
                            )}
                            {(ref.email || ref.phone) && (
                              <div style={{ fontSize: '10pt', color: '#333333' }}>
                                {[ref.email, ref.phone].filter(Boolean).join(' | ')}
                              </div>
                            )}
                          </div>
                        ) : null
                      )}
                    </div>
                  </>
                )}
              </>
            )}

          </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeDocumentPreview;
