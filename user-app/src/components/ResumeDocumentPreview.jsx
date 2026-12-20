import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { PDFViewer } from '@react-pdf/renderer';
import { ChevronUp, ChevronDown, EyeOff, Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import ResumePDF from './ResumePDF';
import { resolveSectionConfig } from '../utils/resumeSectionConfig';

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
const ResumeDocumentPreview = ({
  formData,
  user = null,
  onSwapSections = null,
  onToggleVisibility = null,
}) => {
  const [previewMode, setPreviewMode] = useState('paper');
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [fullScreenZoom, setFullScreenZoom] = useState(null);
  const [viewportWidth, setViewportWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 390
  );
  const containerRef = React.useRef(null);
  const paperRef = React.useRef(null);
  const fullScreenPaperRef = React.useRef(null);
  const [scale, setScale] = React.useState(1);
  const [paperHeight, setPaperHeight] = React.useState(1020);
  const [fullScreenPaperHeight, setFullScreenPaperHeight] = React.useState(1020);

  React.useEffect(() => {
    const handleResize = () => {
      setViewportWidth(window.innerWidth);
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
      if (fullScreenPaperRef.current) {
        setFullScreenPaperHeight(fullScreenPaperRef.current.offsetHeight || 1020);
      }
    };
    handleResize();
    const timer = setTimeout(handleResize, 150);
    window.addEventListener('resize', handleResize);

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => handleResize())
        : null;
    if (ro && containerRef.current) ro.observe(containerRef.current);
    if (ro && paperRef.current) ro.observe(paperRef.current);

    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
      if (ro) ro.disconnect();
    };
  }, [formData, previewMode, isFullScreen]);

  React.useEffect(() => {
    if (!isFullScreen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsFullScreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullScreen]);

  const fitFullScreenScale = Math.max(0.32, Math.min(1, (viewportWidth - 24) / 780));
  const effectiveFullScreenScale = fullScreenZoom ?? fitFullScreenScale;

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
  } = formData || {};

  const orderedSections = resolveSectionConfig(formData, user).sections.filter(s => s.visible);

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

  const hasCustom = customSections.some(cs =>
    cs.items?.some(it => it.title || it.subtitle || it.bullets?.some(b => b && b.trim()))
  );

  const hasAnyData =
    personalInfo.name ||
    professionalSummary ||
    skills.some(s => s.items?.some(i => i && i.trim())) ||
    workExperience.some(e => e.jobTitle || e.company) ||
    projects.some(p => p.title) ||
    education.some(ed => ed.degree || ed.institution) ||
    hasCustom;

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

  const paperInnerContent = (
    <>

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

                {/* ── DYNAMIC SECTIONS IN CUSTOMIZED / SMART ORDER ──────── */}
                {(() => {
                  const renderedEntries = orderedSections
                    .map((sec) => {
                      let content = null;
                      switch (sec.id) {
                        case 'summary':
                          if (professionalSummary && professionalSummary.trim()) {
                            content = (
                              <>
                                {cleanSummary(professionalSummary).split('\n\n').map((para, idx) => (
                                  <p key={idx} style={{ fontSize: '10pt', color: '#222222', lineHeight: '1.25', margin: idx > 0 ? '4px 0 4px 0' : '0 0 4px 0', textAlign: 'justify', width: '100%' }}>
                                    {para}
                                  </p>
                                ))}
                              </>
                            );
                          }
                          break;

                        case 'skills':
                          if (hasSkill) {
                            content = (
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
                            );
                          }
                          break;

                        case 'experience':
                          if (hasExp) {
                            content = (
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
                            );
                          }
                          break;

                        case 'projects':
                          if (hasProj) {
                            content = (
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
                            );
                          }
                          break;

                        case 'education':
                          if (hasEdu) {
                            content = (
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
                            );
                          }
                          break;

                        case 'languages':
                          if (hasLang) {
                            content = (
                              <div style={{ fontSize: '10pt', color: '#222222', lineHeight: '1.25' }}>
                                {languages
                                  .filter(l => l.name || l.language)
                                  .map(l => `${l.name || l.language}${l.proficiency ? ` (${l.proficiency})` : ''}`)
                                  .join(' · ')}
                              </div>
                            );
                          }
                          break;

                        case 'certifications':
                          if (hasCert) {
                            content = (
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
                            );
                          }
                          break;

                        case 'achievements':
                          if (hasAch) {
                            content = (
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
                            );
                          }
                          break;

                        case 'volunteer':
                          if (hasVol) {
                            content = (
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
                            );
                          }
                          break;

                        case 'references':
                          if (hasRef) {
                            content = (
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
                            );
                          }
                          break;

                        default: {
                          const customSec = customSections.find(cs => cs.id === sec.id);
                          if (customSec) {
                            const validItems = (customSec.items || []).filter(
                              it => it.title?.trim() || it.subtitle?.trim() || it.bullets?.some(b => b && b.trim())
                            );
                            if (validItems.length > 0) {
                              content = (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                  {validItems.map((item, i) => (
                                    <div key={i}>
                                      {(item.title || item.date) && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                                          <span style={{ fontSize: '11pt', fontWeight: '700', color: '#111111' }}>{item.title || ''}</span>
                                          {item.date && <span style={{ fontSize: '10pt', color: '#333333' }}>{item.date}</span>}
                                        </div>
                                      )}
                                      {item.subtitle && (
                                        <div style={{ fontSize: '10pt', fontStyle: 'italic', color: '#333333', marginTop: '0.5px' }}>
                                          {item.subtitle}
                                        </div>
                                      )}
                                      <BulletList bullets={item.bullets} />
                                    </div>
                                  ))}
                                </div>
                              );
                            }
                          }
                          break;
                        }
                      }
                      return content ? { sec, content } : null;
                    })
                    .filter(Boolean);

                  return renderedEntries.map(({ sec, content }, idx) => (
                    <div
                      key={sec.id}
                      className="group relative rounded-md transition-colors hover:bg-[#F7F8F3]/75 -mx-2 px-2 py-0.5"
                    >
                      {(onSwapSections || onToggleVisibility) && (
                        <div className="absolute right-2 top-1.5 z-10 flex items-center gap-0.5 bg-white/95 border border-[#DDE3DD] shadow-sm rounded-lg px-1 py-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                          {onSwapSections && (
                            <>
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => onSwapSections(sec.id, renderedEntries[idx - 1].sec.id)}
                                title={`Move ${sec.heading} up`}
                                aria-label={`Move ${sec.heading} up`}
                                className="p-1 rounded text-[#667168] hover:text-[#2F6B4F] hover:bg-[#D8E8DC]/40 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                              >
                                <ChevronUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === renderedEntries.length - 1}
                                onClick={() => onSwapSections(sec.id, renderedEntries[idx + 1].sec.id)}
                                title={`Move ${sec.heading} down`}
                                aria-label={`Move ${sec.heading} down`}
                                className="p-1 rounded text-[#667168] hover:text-[#2F6B4F] hover:bg-[#D8E8DC]/40 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                              >
                                <ChevronDown className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                          {onToggleVisibility && (
                            <button
                              type="button"
                              onClick={() => onToggleVisibility(sec.id)}
                              title={`Hide ${sec.heading}`}
                              aria-label={`Hide ${sec.heading}`}
                              className="p-1 rounded text-[#667168] hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                            >
                              <EyeOff className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                      <SectionHeading>{sec.heading}</SectionHeading>
                      {content}
                    </div>
                  ));
                })()}
              </>
            )}
    </>
  );

  const fullScreenModal =
    typeof document !== 'undefined' && isFullScreen
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Full screen resume preview"
            className="fixed inset-0 z-[100] bg-[#EAEDE8] dark:bg-[#0D110E] flex flex-col"
            style={{
              paddingTop: 'env(safe-area-inset-top, 0px)',
              paddingBottom: 'env(safe-area-inset-bottom, 0px)',
            }}
          >
            {/* Full-screen top bar */}
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 bg-[#FFFFFF] dark:bg-[#141916] border-b border-[#DDE3DD] dark:border-white/10 text-[#17221B] dark:text-white shrink-0 shadow-sm">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-sm font-bold tracking-tight truncate">Resume Preview</span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {(previewMode === 'paper' || viewportWidth < 640) && (
                  <div className="flex items-center bg-[#F3F5F0] dark:bg-white/10 rounded-lg p-0.5 border border-[#DDE3DD] dark:border-white/10">
                    <button
                      type="button"
                      onClick={() =>
                        setFullScreenZoom(
                          Math.max(0.35, Number((effectiveFullScreenScale - 0.15).toFixed(2)))
                        )
                      }
                      aria-label="Zoom out"
                      className="p-1.5 rounded-md text-[#4A554E] dark:text-white/80 hover:text-[#17221B] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setFullScreenZoom(null)}
                      title="Reset to fit screen"
                      className="px-2 py-1 text-xs font-semibold text-[#17221B] dark:text-white/90 tabular-nums cursor-pointer"
                    >
                      {Math.round(effectiveFullScreenScale * 100)}%
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFullScreenZoom(
                          Math.min(1.5, Number((effectiveFullScreenScale + 0.15).toFixed(2)))
                        )
                      }
                      aria-label="Zoom in"
                      className="p-1.5 rounded-md text-[#4A554E] dark:text-white/80 hover:text-[#17221B] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setIsFullScreen(false)}
                  aria-label="Close full screen"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold transition-colors shadow-sm cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>Close</span>
                </button>
              </div>
            </div>

            {/* Full-screen content */}
            {previewMode === 'pdf' && viewportWidth >= 640 ? (
              <div className="flex-1 w-full overflow-hidden p-2">
                <PDFViewer width="100%" height="100%" className="w-full h-full rounded-lg">
                  <ResumePDF data={formData} user={user} />
                </PDFViewer>
              </div>
            ) : (
              <div className="flex-1 overflow-auto p-3 sm:p-6">
                <div
                  className="mx-auto rounded-[4px]"
                  style={{
                    width: `${Math.round(780 * effectiveFullScreenScale)}px`,
                    height: `${Math.round(fullScreenPaperHeight * effectiveFullScreenScale)}px`,
                    overflow: 'hidden',
                    position: 'relative',
                    backgroundColor: '#ffffff',
                    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.12)',
                    border: '1px solid #D5DBD5',
                  }}
                >
                  <div
                    ref={fullScreenPaperRef}
                    className="resume-paper"
                    style={{
                      ...paperStyle,
                      backgroundColor: '#ffffff',
                      boxShadow: 'none',
                      border: 'none',
                      width: '780px',
                      transform: `scale(${effectiveFullScreenScale})`,
                      transformOrigin: 'top left',
                    }}
                  >
                    {paperInnerContent}
                  </div>
                </div>
              </div>
            )}
          </div>,
          document.body
        )
      : null;

  return (
    <div className="mt-4 sm:mt-8 mb-6 sm:mb-8 bg-[#FFFFFF] dark:bg-[#111111] rounded-2xl sm:rounded-3xl p-3.5 sm:p-8 border border-[#DDE3DD] dark:border-white/10 shadow-[0_4px_24px_rgba(23,34,27,0.03)]">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 sm:pb-6 mb-4 sm:mb-6 border-b border-[#DDE3DD] dark:border-white/10 gap-3 sm:gap-4">
        <div>
          <h2 className="text-lg sm:text-2xl font-bold text-[#17221B] dark:text-[#F5F3F0] tracking-tight">
            Resume Live Preview
          </h2>
          <p className="text-xs text-[#667168] dark:text-[#A0A8A2]">
            Single-column, zero-table ATS layout aligned to ATS guidelines.
            {onSwapSections ? ' Hover any section below to move it up or down.' : ''}
          </p>
        </div>
        {/* Toggle & mobile full-screen */}
        <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto flex-nowrap">
          <div className="flex items-center bg-[#F7F8F3] dark:bg-white/5 p-1 rounded-xl border border-[#DDE3DD] dark:border-white/10 shrink-0">
            <button
              type="button"
              onClick={() => setPreviewMode('paper')}
              data-cursor="SWITCH"
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                previewMode === 'paper'
                  ? 'bg-[#2F6B4F] text-white shadow-sm'
                  : 'text-[#667168] dark:text-[#A0A8A2] hover:text-[#17221B] dark:hover:text-white'
              }`}
            >
              Document View
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode('pdf')}
              data-cursor="SWITCH"
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                previewMode === 'pdf'
                  ? 'bg-[#2F6B4F] text-white shadow-sm'
                  : 'text-[#667168] dark:text-[#A0A8A2] hover:text-[#17221B] dark:hover:text-white'
              }`}
            >
              PDF Canvas
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setPreviewMode('paper');
              setFullScreenZoom(null);
              setIsFullScreen(true);
            }}
            aria-label="Open resume in full screen"
            className="md:hidden inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-semibold whitespace-nowrap bg-[#2F6B4F] text-white shadow-sm hover:bg-[#25563e] active:scale-[0.98] transition-all cursor-pointer shrink-0"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Full Screen</span>
          </button>
        </div>
      </div>

      {/* Content */}
      {previewMode === 'pdf' ? (
        <div className="w-full rounded-2xl overflow-hidden border border-[#DDE3DD] dark:border-white/10 shadow-inner bg-[#F7F8F3] dark:bg-[#161616] p-2">
          {/* Mobile: native PDF iframe renders poorly in small viewports, so show a clean prompt + action */}
          <div className="sm:hidden p-5 rounded-xl bg-white dark:bg-[#111111] border border-[#DDE3DD] dark:border-white/10 text-center space-y-3">
            <p className="text-xs font-medium text-[#17221B] dark:text-[#F5F3F0]">
              PDF Canvas is optimized for desktop screens.
            </p>
            <p className="text-[11px] text-[#667168] dark:text-[#A0A8A2]">
              Use Document View for a crisp mobile preview, or download the full PDF below.
            </p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPreviewMode('paper')}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#2F6B4F] text-white hover:bg-[#25563e] transition-colors cursor-pointer"
              >
                Open Document View
              </button>
              <button
                type="button"
                onClick={() => {
                  setPreviewMode('paper');
                  setFullScreenZoom(null);
                  setIsFullScreen(true);
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#F7F8F3] dark:bg-white/10 text-[#17221B] dark:text-white border border-[#DDE3DD] dark:border-white/10 transition-colors cursor-pointer"
              >
                Full Screen
              </button>
            </div>
          </div>
          <div className="hidden sm:block">
            <PDFViewer width="100%" height={700} className="w-full rounded-xl">
              <ResumePDF data={formData} user={user} />
            </PDFViewer>
          </div>
        </div>
      ) : (
        <div
          ref={containerRef}
          className="bg-[#F0F1EC] dark:bg-[#181818] p-1.5 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl border border-[#DDE3DD] dark:border-white/10 flex justify-center overflow-x-hidden"
        >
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
              {paperInnerContent}
            </div>
          </div>
        </div>
      )}
      {fullScreenModal}
    </div>
  );
};

export default ResumeDocumentPreview;
