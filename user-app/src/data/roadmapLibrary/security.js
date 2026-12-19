import { tpl, mod, tp, st } from './helpers.js';

export const SECURITY_TEMPLATES = [
  tpl({
    id: 'cybersecurity-basics',
    category: 'Security',
    title: 'Cybersecurity Basics',
    shortTitle: 'Cybersecurity',
    description: 'Complete Cybersecurity Basics roadmap divided into 3 priority tiers covering CIA triad, threat modeling, identity & MFA, cryptography fundamentals, network & endpoint defense, web risks, and incident response.',
    difficulty: 'beginner',
    tags: ['security', 'cia', 'threat-modeling', 'cryptography', 'iam', 'soc', 'incident-response'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority security fundamentals: CIA/AAA, threat modeling (STRIDE), authentication & MFA, cryptography essentials, least privilege, network defense, and patching.', [
        tp(
          '1. Security Principles: CIA Triad, AAA & Defense in Depth',
          'Confidentiality, Integrity, Availability, Authentication/Authorization/Accounting, and layered controls.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'PRINCIPLES',
          [
            st('CIA Triad & Risk = Likelihood × Impact', 'Classifying assets and matching control strength to business impact.', 'left', 'PRINCIPLES', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Least Privilege & Need-to-Know', 'Granting minimum permissions for minimum time rather than admin-by-default.', 'left', 'PRINCIPLES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Defense in Depth & Fail-Closed Design', 'Ensuring a single bypassed control never exposes the crown jewels.', 'left', 'PRINCIPLES', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Classify Assets for a Sample SaaS App', 'Rate Confidentiality, Integrity, and Availability tiers for user data.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Spot Single-Point Control Failures', 'Review an architecture diagram and add 3 defense-in-depth layers.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Threat Modeling (STRIDE & Attack Trees)',
          'Data flow diagrams, trust boundaries, STRIDE categories, attack trees, and prioritizing mitigations.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'THREAT MODELING',
          [
            st('Data Flow Diagrams & Trust Boundaries', 'Mapping where untrusted user input crosses into privileged systems.', 'left', 'THREAT MODELING', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('STRIDE Framework', 'Spoofing, Tampering, Repudiation, Info Disclosure, DoS, Elevation of Privilege.', 'left', 'THREAT MODELING', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Pragmatic Mitigation Prioritization', 'Eliminating, transferring, mitigating, or accepting residual risk.', 'left', 'THREAT MODELING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Threat-Model a Login & File-Upload Feature', 'Draw trust boundaries and list 6 STRIDE threats + mitigations.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Build an Attack Tree for Account Takeover', 'Map phishing, credential stuffing, session hijack, and recovery abuse.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Identity, Passwords, MFA & Passkeys',
          'Password managers, credential stuffing, phishing-resistant FIDO2/WebAuthn passkeys, and OAuth/SSO basics.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'IDENTITY',
          [
            st('Why Password Reuse & SMS OTP Fail', 'Credential stuffing, SIM swapping, and real-time AiTM phishing proxies.', 'left', 'IDENTITY', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Phishing-Resistant MFA (Passkeys / Hardware Keys)', 'Origin-bound FIDO2/WebAuthn defeating lookalike phishing domains.', 'left', 'IDENTITY', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Session Security & Account Recovery Risks', 'Why weak password-reset/support flows bypass strong MFA.', 'left', 'IDENTITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Harden Personal & Org Accounts with Passkeys/TOTP', 'Eliminate password reuse and audit recovery email/phone backups.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Audit an Auth Flow for Recovery Weaknesses', 'Check rate limiting, token expiry, and MFA reset protections.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Practical Cryptography Fundamentals',
          'Hashing (SHA-256) vs password KDFs (Argon2id), symmetric (AES-GCM) vs asymmetric (ECDSA/RSA), TLS, and PKI.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'CRYPTOGRAPHY',
          [
            st('Hashing vs Encryption vs Encoding vs Signing', 'Never confusing Base64 with encryption or SHA-256 with password hashing.', 'left', 'CRYPTOGRAPHY', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Password Hashing (Argon2id / bcrypt)', 'Salts, memory-hardness, and work factors stopping GPU cracking.', 'left', 'CRYPTOGRAPHY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Authenticated Encryption (AES-GCM / ChaCha20)', 'Why confidentiality without integrity/AEAD fails against tampering.', 'left', 'CRYPTOGRAPHY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Public Key Crypto, Signatures & TLS', 'Key exchange, digital signatures, and certificate authority trust chains.', 'left', 'CRYPTOGRAPHY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Verify File Integrity & GPG/Cosign Signatures', 'Check SHA-256 digests and cryptographic signatures on downloads.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Implement Argon2id Password Hashing', 'Hash and verify passwords safely in Python/Node without rolling crypto.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Network Security & Segmentation Basics',
          'Firewalls, DMZs, VPNs, DNS filtering, port exposure auditing, and wireless security (WPA3).',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'NETWORK DEF',
          [
            st('Attack Surface & Exposed Ports', 'Why binding databases/Redis/admin panels to 0.0.0.0 gets them owned in minutes.', 'left', 'NETWORK DEF', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Firewalls, Subnets & Zero-Trust Access', 'Allowlisting only needed ports and isolating admin interfaces behind VPN/IAP.', 'left', 'NETWORK DEF', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Transport Security & DNS Hygiene', 'HTTPS everywhere, HSTS, DNS-over-HTTPS, and blocking malicious domains.', 'left', 'NETWORK DEF', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Scan Your Own Host/VM Exposure with nmap', 'Identify open listening ports and close unnecessary services.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Audit TLS Configuration on a Public Domain', 'Check protocol versions, ciphers, and HSTS with testssl.sh / SSL Labs.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Endpoint Security, Patching & Vulnerability Management',
          'CVEs & CVSS vs EPSS/KEV, OS/browser patching, EDR basics, full-disk encryption, and USB/macro hygiene.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'ENDPOINTS',
          [
            st('Understanding CVEs, CVSS & CISA KEV', 'Prioritizing actively exploited vulnerabilities over theoretical scores.', 'left', 'ENDPOINTS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Automated Patching & Software Inventory', 'Keeping OS, browsers, and dependencies patched within SLA windows.', 'left', 'ENDPOINTS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Full-Disk Encryption & Endpoint Hardening', 'FileVault/BitLocker/LUKS, non-admin daily accounts, and EDR telemetry.', 'left', 'ENDPOINTS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run a Dependency & OS Vulnerability Scan', 'Use Trivy/npm audit/pip-audit and triage fixable high-risk CVEs.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Complete a Workstation Hardening Checklist', 'Verify disk encryption, firewall, auto-updates, and screen-lock policies.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Secrets & Data Hygiene',
          'Never committing API keys, .env safety, git history scrubbing, data minimization, and encryption at rest.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'DATA HYGIENE',
          [
            st('Secret Sprawl & Git History Leaks', 'Why deleting a committed key in a later commit doesn’t remove it from Git.', 'left', 'DATA HYGIENE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Pre-Commit & CI Secret Scanning', 'Using Gitleaks/TruffleHog to catch tokens before push.', 'left', 'DATA HYGIENE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Data Minimization & Retention', 'Not collecting or keeping PII/logs you don’t strictly need.', 'left', 'DATA HYGIENE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run Gitleaks Across a Repository History', 'Detect simulated leaked tokens and practice immediate key rotation.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Set Up Pre-Commit Secret Hooks', 'Block accidental .env or private key commits locally.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important security breadth: common web & API risks, social engineering defense, security logging/SIEM, incident response basics, and backups.', [
        tp(
          '8. Common Web & API Vulnerabilities (OWASP Intuition)',
          'Injection (SQLi/Cmd), XSS, Broken Access Control (IDOR), SSRF, and CSRF at a conceptual & defensive level.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'WEB SECURITY',
          [
            st('Broken Access Control (IDOR) & Authz', 'Checking object ownership on every API call—not just authentication.', 'left', 'WEB SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Injection (SQLi, Command) & XSS', 'Parameterized queries vs string concatenation and context-aware output encoding.', 'left', 'WEB SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('CSRF & SSRF Fundamentals', 'SameSite cookies/tokens for CSRF and blocking metadata IPs for SSRF.', 'left', 'WEB SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Spot & Fix 4 Vulnerable Code Snippets', 'Patch SQLi, reflected XSS, missing IDOR ownership check, and SSRF.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Inspect Security Headers on a Web App', 'Verify CSP, X-Content-Type-Options, and HttpOnly/Secure cookie flags.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Phishing, Social Engineering & Human Defense',
          'Pretexting, BEC (Business Email Compromise), lookalike domains, SPF/DKIM/DMARC, and verification protocols.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'SOCIAL ENG',
          [
            st('Phishing, Smishing, Vishing & Deepfakes', 'Recognizing urgency, authority pressure, and out-of-band verification rules.', 'left', 'SOCIAL ENG', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Email Authentication (SPF, DKIM, DMARC)', 'Stopping domain spoofing with p=reject DMARC policies.', 'left', 'SOCIAL ENG', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('BEC & Financial Approval Controls', 'Dual-control out-of-band callbacks for wire/payroll/bank changes.', 'left', 'SOCIAL ENG', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Analyze Phishing Email Headers', 'Inspect Received hops, SPF/DKIM/DMARC results, and mismatched Reply-To.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Audit a Domain’s SPF & DMARC Records', 'Check DNS TXT records and identify permissive ~all or missing DMARC.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Security Logging, Detection & SIEM Basics',
          'What events to log, centralizing immutable logs, Windows/Linux auth events, and basic detection rules.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'DETECTION',
          [
            st('High-Value Security Telemetry', 'Auth successes/failures, privilege changes, process launches, and DNS queries.', 'left', 'DETECTION', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Centralized Append-Only Log Storage', 'Preventing attackers from wiping /var/log/auth.log after compromise.', 'left', 'DETECTION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Writing Simple Detection Rules (Sigma)', 'Alerting on impossible travel, mass MFA resets, or suspicious curl|bash.', 'left', 'DETECTION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Hunt Brute-Force & Sudo Abuse in Linux Logs', 'Parse /var/log/auth.log / journald for failed SSH and sudo anomalies.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Write 3 Basic Sigma / SIEM Detection Rules', 'Detect privilege escalation, secret access spikes, and new admin users.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Incident Response Lifecycle (PICERL)',
          'Preparation, Identification, Containment, Eradication, Recovery, and Lessons Learned.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'INCIDENT RESP',
          [
            st('The 6 PICERL Phases', 'Structured response preventing panic-driven evidence destruction.', 'left', 'INCIDENT RESP', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Containment Without Tipping Off Adversaries', 'Isolating hosts/sessions and revoking tokens before wiping machines.', 'left', 'INCIDENT RESP', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Eradication, Recovery & Lessons Learned', 'Closing the initial entry vector before bringing systems back online.', 'left', 'INCIDENT RESP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run a Compromised-Laptop Tabletop Drill', 'Walk through token revocation, EDR isolation, forensics, and reset.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Draft a 1-Page Security Incident Playbook', 'Cover leaked AWS/GitHub key response from detection to audit.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '12. Ransomware Defense & 3-2-1-1-0 Backups',
          'Immutable/air-gapped backups, least-privilege backup consoles, initial access vectors, and restore drills.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'RESILIENCE',
          [
            st('3-2-1-1-0 Backup Rule', '3 copies, 2 media types, 1 offsite, 1 immutable/offline, 0 restore errors.', 'left', 'RESILIENCE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Separating Backup Admin Credentials', 'Why domain-joined backup servers get encrypted first by ransomware.', 'left', 'RESILIENCE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Stopping Common Ransomware Entry Vectors', 'Patching VPN/RDP appliances, MFA everywhere, and macro restrictions.', 'left', 'RESILIENCE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Design a Ransomware-Resilient Backup Plan', 'Include Object Lock immutability and isolated MFA admin access.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Verify Clean Restore from Immutable Snapshot', 'Confirm restored files match checksums with zero dependency on primary.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '13. Cloud & Container Security Essentials',
          'Root MFA, no public S3 buckets, IAM least privilege, non-root containers, and cloud audit trails.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'learn_anytime' },
          'CLOUD SEC',
          [
            st('Top Cloud Misconfigurations', 'Public storage buckets, 0.0.0.0/0 SSH/RDP, and leaked IAM access keys.', 'left', 'CLOUD SEC', { difficulty: 'beginner', hours: 0.75, badge: 'learn_anytime' }),
            st('Cloud Audit Logs (CloudTrail / Activity Log)', 'Tracking API calls and alerting on root/admin policy changes.', 'left', 'CLOUD SEC', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Container Hygiene Basics', 'Non-root USER, minimal base images, and scanning images before deploy.', 'left', 'CLOUD SEC', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Run Prowler / ScoutSuite Cloud Audit', 'Identify and remediate top 5 CIS misconfigurations in a sandbox account.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Harden a Sample Dockerfile', 'Switch to slim base, non-root user, and scan with Trivy.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Exploring security specialties: MITRE ATT&CK, OSINT, supply-chain security, privacy/compliance, and capstone.', [
        tp(
          '14. Threat Frameworks (MITRE ATT&CK & Cyber Kill Chain)',
          'Tactics vs Techniques (TTPs), mapping attacker behavior, and identifying detection coverage gaps.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'FRAMEWORKS',
          [
            st('Cyber Kill Chain vs MITRE ATT&CK', 'Linear intrusion stages vs comprehensive matrix of real-world TTPs.', 'left', 'FRAMEWORKS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Pyramid of Pain', 'Why hunting TTPs hurts attackers far more than blocking static IP/hash IOCs.', 'left', 'FRAMEWORKS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Mapping Controls to ATT&CK', 'Identifying blind spots across Initial Access, Persistence, and Exfiltration.', 'left', 'FRAMEWORKS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Map a Public Breach Report to MITRE ATT&CK', 'Tag 6 observed attacker actions with exact ATT&CK Technique IDs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Identify 3 Detection Gaps', 'Propose log sources needed to detect mapped techniques.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. Software Supply Chain & Dependency Hygiene',
          'Typosquatting, lockfile pinning, CI/CD action pinning, SBOMs, and signed releases.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'SUPPLY CHAIN',
          [
            st('Dependency Confusion & Typosquatting', 'How attackers hijack internal package names or 1-char typos on npm/PyPI.', 'left', 'SUPPLY CHAIN', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Lockfiles, Checksums & Pinned Actions', 'Preventing silent malicious patch updates in CI builds.', 'left', 'SUPPLY CHAIN', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('SBOMs for Rapid Incident Response', 'Answering "where are we running Log4j/xz?" in 10 seconds.', 'left', 'SUPPLY CHAIN', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Generate an SBOM with Syft & Scan with Grype', 'Inspect transitive dependencies in a project container.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Lock & Audit CI Workflow Dependencies', 'Pin GitHub Actions to commit SHAs and enable Dependabot.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. Privacy, Governance & Compliance Basics (GDPR, SOC 2, ISO)',
          'PII/GDPR principles, SOC 2 Trust Services Criteria, security policies, and vendor risk.',
          { difficulty: 'beginner', hours: 2, badge: 'alternative' },
          'GRC',
          [
            st('SOC 2 & ISO 27001 Intuition', 'Proving you actually follow the security controls you claim on paper.', 'left', 'GRC', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('GDPR & Data Privacy Engineering', 'Lawful basis, right to erasure, data subject access, and breach notification.', 'left', 'GRC', { difficulty: 'beginner', hours: 0.75, badge: 'alternative' }),
            st('Third-Party / Vendor Security Reviews', 'Evaluating SaaS vendors’ encryption, SSO, and SOC 2 before sharing data.', 'left', 'GRC', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Map Engineering Controls to SOC 2', 'Link MFA, PR reviews, backups, and logging to audit evidence.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Design a User Data Deletion Workflow', 'Ensure PII deletion propagates to primary DB, backups/tombstones, and logs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. OSINT & Attack Surface Discovery',
          'Certificate Transparency logs, DNS enumeration, Shodan awareness, and defensive footprint audits.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'OSINT',
          [
            st('Seeing Your Org Like an Attacker', 'Forgotten staging subdomains, exposed dev panels, and public GitHub repos.', 'left', 'OSINT', { difficulty: 'beginner', hours: 0.75, badge: 'alternative' }),
            st('Certificate Transparency & Passive DNS', 'Discovering subdomains via crt.sh without touching target servers.', 'left', 'OSINT', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Responsible Disclosure & Legal Boundaries', 'Authorized scope only—never scanning systems without explicit permission.', 'left', 'OSINT', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Audit Your Own Domain’s Public Footprint', 'Check crt.sh subdomains, DNS records, and public metadata hygiene.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Decommission or Protect Stale Staging Subdomains', 'Put dev previews behind VPN/auth instead of open internet.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. AI & LLM Security Risks Overview',
          'Prompt injection, insecure tool permissions, training data leakage, and deepfake fraud.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'AI SECURITY',
          [
            st('Prompt Injection & Confused Deputy', 'Why LLMs cannot reliably distinguish instructions from untrusted retrieved text.', 'left', 'AI SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Least-Privilege AI Tooling', 'Never giving an AI agent unapproved delete/transfer/shell powers.', 'left', 'AI SECURITY', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Shadow AI & Data Leakage', 'Preventing staff from pasting customer PII or secrets into unapproved tools.', 'left', 'AI SECURITY', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Threat-Model an AI Support Chatbot', 'Identify indirect injection, PII leakage, and tool abuse paths.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Draft a Pragmatic Safe-AI Usage Policy', 'Enable productivity with approved enterprise tools and clear data rules.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. Security Career Paths & Practice Labs',
          'Blue Team (SOC/DFIR), Red Team/Pentesting, AppSec, CloudSec, GRC, and TryHackMe/HackTheBox/BlueTeamLabs.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'CAREERS',
          [
            st('Security Domains Map', 'Comparing SOC Analyst, Incident Responder, AppSec, CloudSec, Pentester, and GRC.', 'left', 'CAREERS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Hands-On Practice Platforms', 'TryHackMe, Hack The Box, PortSwigger Web Security Academy, and LetsDefend.', 'left', 'CAREERS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Building a Defender/Builder Portfolio', 'Documenting home-lab detections, threat models, and hardened repos.', 'left', 'CAREERS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Complete 2 Beginner Rooms on TryHackMe / PortSwigger', 'Practice hands-on defensive log triage and web vulnerability fixes.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'learn_anytime' }),
            st('Choose Your Next Security Roadmap Track', 'Pick AppSec, Cloud Security, Ethical Hacking, or Digital Forensics.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.25, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '20. Security Baseline & Threat-Model Capstone',
          'Take a sample web+cloud app from insecure to hardened: STRIDE threat model, MFA/Argon2id, TLS/headers, secret scan, and IR playbook.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Threat Model & Identity Hardening', 'STRIDE DFD, Argon2id, MFA/passkeys, and least-privilege roles.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('App, Network & Supply-Chain Controls', 'Fix OWASP bugs, add security headers, Gitleaks/Trivy CI, and private DB.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Logging, Backup & Incident Playbook', 'Auth/audit logging, 3-2-1-1-0 backup plan, and tested IR runbook.', 'left', 'CAPSTONE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Deliver Complete Hardened App Security Pack', 'Submit threat model, before/after vulnerability fixes, and CI scan pass.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Run a 20-Minute Tabletop Breach Simulation', 'Walk through detection, containment, key rotation, and recovery.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'ethical-hacking',
    category: 'Security',
    title: 'Ethical Hacking & Penetration Testing',
    shortTitle: 'Ethical Hacking',
    description: 'Complete Ethical Hacking roadmap divided into 3 priority tiers covering engagement rules, recon & enumeration, web/API exploitation, privilege escalation, Active Directory, and reporting.',
    difficulty: 'intermediate',
    tags: ['pentesting', 'ethical-hacking', 'nmap', 'burpsuite', 'active-directory', 'oscp'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority pentesting core: scope & legality, passive/active recon, network/service enumeration, Burp Suite web testing, auth/access-control flaws, Linux/Windows privilege escalation, and reporting.', [
        tp(
          '1. Rules of Engagement, Scope & Methodology',
          'PTES/OWASP WSTG, written authorization, out-of-scope boundaries, safe DoS avoidance, and evidence handling.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'METHODOLOGY',
          [
            st('Authorization, Scope & Legal Boundaries', 'Written RoE, IP/domain allowlists, and never testing unauthorized targets.', 'left', 'METHODOLOGY', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('PTES Engagement Lifecycle', 'Pre-engagement -> Recon -> Threat Modeling -> Exploitation -> Post-Exploit -> Reporting.', 'left', 'METHODOLOGY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Safe Testing & Lab Isolation', 'Using isolated VMs, snapshots, and non-destructive proof-of-concept checks.', 'left', 'METHODOLOGY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Draft a Sample Rules of Engagement Document', 'Define in-scope CIDRs, emergency contacts, and destructive-test exclusions.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Set Up an Isolated Pentest Lab Network', 'Configure Kali/Parrot VM + vulnerable target on host-only NAT.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Passive & Active Reconnaissance',
          'WHOIS/ASN, DNS & subdomain enumeration, Certificate Transparency, tech fingerprinting, and OSINT.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'RECON',
          [
            st('Passive Footprinting (crt.sh, ASN, DNS)', 'Mapping target orgs, subdomains, and SPF/MX records without sending packets.', 'left', 'RECON', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Web Content & Endpoint Discovery', 'Directory/parameter fuzzing (ffuf/feroxbuster) with targeted wordlists.', 'left', 'RECON', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Technology & Stack Fingerprinting', 'Identifying frameworks, reverse proxies, WAFs, and exposed version headers.', 'left', 'RECON', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Enumerate Subdomains & Endpoints on Lab Target', 'Combine passive DNS/crt.sh with ffuf vhost and path fuzzing.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Build a Target Attack-Surface Inventory', 'Catalog every discovered host, port, tech stack, and auth boundary.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Network Scanning & Service Enumeration',
          'Nmap SYN/UDP/version/NSE scans, SMB/NFS/SNMP/SSH/HTTP enumeration, and banner analysis.',
          { difficulty: 'beginner', hours: 3, badge: 'recommended' },
          'ENUMERATION',
          [
            st('Nmap Scan Mechanics & Timing', 'TCP SYN (-sS), full-connect (-sT), UDP (-sU), -sV -sC, and firewall evasion.', 'left', 'ENUMERATION', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('SMB, NFS, SNMP & FTP Enumeration', 'Checking null sessions, world-readable shares, and anonymous access.', 'left', 'ENUMERATION', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Correlating Versions to Known Misconfigs', 'Separating real exploitable paths from noisy false-positive banners.', 'left', 'ENUMERATION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run Full Two-Phase Nmap + Service Enum', 'Fast all-port sweep followed by targeted -sV -sC and SMB/NFS checks.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Enumerate & Mount an Exposed NFS/SMB Share', 'Extract sensitive config files safely in a practice lab.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Web Proxy & HTTP Exploitation (Burp Suite)',
          'Intercepting/Repeater/Intruder, parameter tampering, JWT/cookie inspection, and race conditions.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'WEB TESTING',
          [
            st('Proxy, Repeater & Match-and-Replace', 'Replaying modified HTTP requests, headers, and JSON payloads systematically.', 'left', 'WEB TESTING', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Auth, Session & JWT Weaknesses', 'alg=none, weak HMAC secrets, missing expiry, and session fixation.', 'left', 'WEB TESTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Business Logic & Race Conditions', 'Double-spend / coupon reuse via parallel single-packet HTTP/2 attacks.', 'left', 'WEB TESTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Intercept & Tamper Auth Flows in Burp', 'Test JWT signature validation and role-claim tampering in a lab.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Exploit a Coupon Race Condition', 'Send 20 concurrent requests in Burp Repeater group and document fix.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Injection, Access Control & SSRF Testing',
          'SQLi (union/blind/time), SSTI, command injection, IDOR/BOLA, and SSRF cloud metadata probes.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'VULNERABILITIES',
          [
            st('Broken Object Level Authorization (IDOR)', 'Swapping numeric/UUID resource IDs across low-priv and admin tokens.', 'left', 'VULNERABILITIES', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('SQL Injection & SSTI Verification', 'Confirming injection safely via boolean/time or benign math ({{7*7}}).', 'left', 'VULNERABILITIES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('SSRF & Cloud Metadata Abuse', 'Testing URL fetchers against 169.254.169.254 and internal localhost ports.', 'left', 'VULNERABILITIES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Solve 4 PortSwigger Lab Challenges', 'Exploit IDOR, blind SQLi, SSTI, and SSRF in controlled labs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Verify Remediation Patches', 'Re-test parameterized queries and IMDSv2 hop-limit enforcement.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Linux & Windows Privilege Escalation',
          'SUID/sudoers/cron/capabilities on Linux; service permissions, unquoted paths, tokens, andUAC/registry on Windows.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'PRIVESC',
          [
            st('Linux Privesc Vectors', 'sudo -l (GTFOBins), SUID binaries, writable PATH/cron, and capabilities.', 'left', 'PRIVESC', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Windows Privesc Vectors', 'SeImpersonatePrivilege (Potato), weak service ACLs, AlwaysInstallElevated.', 'left', 'PRIVESC', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Credential Hunting in Files & Memory', 'Checking .bash_history, config files, SSH keys, and DPAPI/SAM.', 'left', 'PRIVESC', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Escalate Linux User to Root via LinPEAS Audit', 'Identify and exploit misconfigured sudoers or writable cron script.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Escalate Windows Service Account via WinPEAS', 'Fix weak service binary permissions after demonstrating PoC.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Pentest Reporting & Executive Communication',
          'Reproducible PoCs, CVSS/risk ratings, executive summary vs technical remediation, and retesting.',
          { difficulty: 'beginner', hours: 2, badge: 'recommended' },
          'REPORTING',
          [
            st('Actionable Findings Structure', 'Title, severity, affected asset, step-by-step PoC, business impact, and fix.', 'left', 'REPORTING', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Executive Summary vs Technical Appendix', 'Communicating systemic themes to leadership and exact patches to devs.', 'left', 'REPORTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Retesting & Finding Closure', 'Verifying fixes actually close the root cause, not just the PoC payload.', 'left', 'REPORTING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write a Complete 3-Finding Pentest Report', 'Include redacted screenshots, curl PoCs, and concrete code remediations.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Conduct a Mock Readout Presentation', 'Explain critical risk and remediation priority in 5 minutes.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important pentest breadth: password cracking, tunneling/pivoting, Active Directory attacks, API pentesting, and wireless.', [
        tp(
          '8. Password Cracking & Hash Analysis',
          'Identifying hash formats, Hashcat/John rules, mask attacks, Kerberoasting/AS-REP hashes, and wordlist craft.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'CRACKING',
          [
            st('Hash Identification & Cracking Speeds', 'Why NTLM/MD5 crack at billions/sec while Argon2/bcrypt resist.', 'left', 'CRACKING', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Rule-Based & Mask Attacks (Hashcat)', 'Applying Best64/OneRuleToRuleThemAll and targeted masks over brute force.', 'left', 'CRACKING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Targeted Wordlist Generation (CeWL)', 'Scraping org terminology and seasonal password patterns cleanly.', 'left', 'CRACKING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Crack Sample NTLM & NetNTLMv2 Hashes', 'Use Hashcat with wordlist + rule files on lab hashes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Crack a Weak JWT HS256 Secret', 'Recover secret with hashcat -m 16500 and forge valid admin token.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Tunneling, Pivoting & Lateral Movement',
          'SSH dynamic SOCKS (-D), Chisel/Ligolo-ng, proxychains, and moving across segmented internal subnets.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'PIVOTING',
          [
            st('SSH Local, Remote & Dynamic SOCKS Pivoting', 'Reaching internal-only subnets through a compromised dual-homed host.', 'left', 'PIVOTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Ligolo-ng & Chisel Tun Interfaces', 'Routing full nmap/RDP/SMB tools transparently across pivots.', 'left', 'PIVOTING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Lateral Movement Hygiene', 'WinRM, SSH keys, WMI/SMB exec, and minimizing noisy artifacts.', 'left', 'PIVOTING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Pivot Through a Compromised Bastion with Ligolo/SSH', 'Scan and reach a hidden internal subnet unreachable from Kali.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Forward an Internal Web Admin Panel Locally', 'Access localhost:8080 through a double-hop tunnel.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Active Directory Enumeration & Attacks',
          'BloodHound attack paths, Kerberoasting, AS-REP Roasting, Pass-the-Hash, ACL abuse, and ADCS.',
          { difficulty: 'advanced', hours: 3.5, badge: 'recommended' },
          'ACTIVE DIR',
          [
            st('AD Fundamentals & BloodHound Graphing', 'Users, Groups, GPOs, OUs, and finding shortest attack paths to Domain Admin.', 'left', 'ACTIVE DIR', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Kerberoasting & AS-REP Roasting', 'Requesting TGS tickets for service accounts and cracking offline.', 'left', 'ACTIVE DIR', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Pass-the-Hash, Delegation & ACL Abuse', 'GenericAll/WriteDacl abuse and unconstrained delegation risks.', 'left', 'ACTIVE DIR', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Map an AD Lab with BloodHound', 'Identify a Kerberoastable service account and ACL escalation path.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Recommend AD Hardening Fixes', 'Convert SPNs to gMSA, enforce Tiering, and disable SMBv1/LLMNR.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. API & GraphQL Penetration Testing',
          'OpenAPI/Swagger fuzzing, BOLA/BFLA, mass assignment, GraphQL introspection/batching, and OAuth flaws.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'API PENTEST',
          [
            st('OWASP API Top 10 Testing', 'BOLA, Broken Function Level Authorization, and excessive data exposure.', 'left', 'API PENTEST', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Mass Assignment & Hidden Parameters', 'Injecting role="admin" or isVerified=true into JSON PUT/PATCH bodies.', 'left', 'API PENTEST', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('GraphQL Introspection & Depth/Batch Abuse', 'Discovering undocumented mutations and bypassing rate limits via aliases.', 'left', 'API PENTEST', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Audit a REST + GraphQL Lab API', 'Find BOLA, mass assignment, and unauthenticated admin mutation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Test OAuth Redirect-URI & State Flaws', 'Verify strict exact-match redirect_uri and CSRF state validation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '12. Wireless & Physical Assessment Basics',
          'WPA2-PSK PMKID/4-way handshake capture, Evil Twin concepts, WPA3 SAE improvements, and badge/USB risks.',
          { difficulty: 'intermediate', hours: 2, badge: 'learn_anytime' },
          'WIRELESS',
          [
            st('WPA2 vs WPA3-Enterprise Security', 'Offline PMKID/handshake cracking vs Dragonfly SAE and 802.1X EAP-TLS.', 'left', 'WIRELESS', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Rogue APs & Evil Twin Risks', 'Client probe leakage and why certificate validation stops credential theft.', 'left', 'WIRELESS', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Physical Security & Drop-Box Risks', 'Unlocked workstations, tailgating, and network jack NAC bypasses.', 'left', 'WIRELESS', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Crack a Lab WPA2 Handshake Cap File', 'Demonstrate why 8-char PSK fails vs 20+ char passphrase or WPA3.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Audit Office/Lab Wi-Fi Configuration', 'Verify guest VLAN isolation and EAP-TLS server cert pinning.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced offensive topics: binary/memory exploitation basics, evasion concepts, mobile/cloud pentesting, and capstone.', [
        tp(
          '13. Binary Exploitation & Reverse Engineering Basics',
          'x86-64/ARM assembly, stack frames, buffer overflows, ASLR/NX/Canaries, and Ghidra/radare2.',
          { difficulty: 'advanced', hours: 3, badge: 'alternative' },
          'BINARY',
          [
            st('Stack Frames & Calling Conventions', 'RIP/RSP/RBP registers and how local buffers sit adjacent to return addresses.', 'left', 'BINARY', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Mitigations: NX, ASLR, Stack Canaries & PIE', 'How modern compilers block classic shellcode and why ROP exists.', 'left', 'BINARY', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Static & Dynamic Analysis (Ghidra + GDB)', 'Finding hardcoded secrets, auth bypasses, and unsafe strcpy/gets calls.', 'left', 'BINARY', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Reverse a CrackMe Binary in Ghidra', 'Locate the key validation function and extract valid license logic.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Exploit a Simple Stack Overflow (Lab)', 'Control EIP/RIP in a non-NX lab binary and inspect ASLR mitigation.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
          ]
        ),
        tp(
          '14. Mobile Application Pentesting (Android / iOS)',
          'APK decompilation (jadx), SSL pinning bypass (Frida), insecure local storage, and exported components.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'MOBILE',
          [
            st('Decompiling APKs & Inspecting Manifests', 'Finding exported Activities/Providers, deep links, and hardcoded API keys.', 'left', 'MOBILE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Dynamic Hooking with Frida & Objection', 'Bypassing root/jailbreak detection and TLS pinning to inspect API traffic.', 'left', 'MOBILE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Insecure Local Storage & Keystore', 'Auditing SharedPreferences, SQLite, and Keychain protection classes.', 'left', 'MOBILE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Decompile a Vulnerable APK with jadx', 'Extract hardcoded endpoint/secret and test exported activity abuse.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Intercept Mobile HTTPS via Frida Script', 'Route app traffic through Burp Suite on an emulator.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. Cloud Pentesting & IAM Escalation',
          'SSRF-to-IMDS credential theft, public snapshot/bucket recon, IAM PassRole escalation, and Pacu.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'CLOUD OFFENSE',
          [
            st('Cloud Credential Theft Vectors', 'IMDSv1 SSRF, leaked .env/CI logs, and overly broad AssumeRole trusts.', 'left', 'CLOUD OFFENSE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('IAM Privilege Escalation Paths', 'iam:PassRole + Lambda/EC2, CreatePolicyVersion, and PutUserPolicy.', 'left', 'CLOUD OFFENSE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Defense & Detection Verification', 'Enforcing IMDSv2 and alerting on anomalous CloudTrail STS calls.', 'left', 'CLOUD OFFENSE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Trace an IAM Escalation Path in Lab', 'Identify iam:PassRole escalation and patch with permission boundary.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Verify IMDSv2 Protection Against SSRF', 'Confirm token-required PUT header blocks SSRF metadata leakage.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. Red Teaming vs Pentesting & Purple Teaming',
          'Adversary emulation (MITRE), OPSEC/detection awareness, and collaborative purple-team detection tuning.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'RED / PURPLE',
          [
            st('Pentest (Coverage) vs Red Team (Objective)', 'Finding all bugs in scope vs testing detection/response against stealthy goals.', 'left', 'RED / PURPLE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('OPSEC & Telemetry Footprints', 'Understanding what Sysmon, EDR, and Windows Event 4688/4624 log.', 'left', 'RED / PURPLE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Purple Team Feedback Loops', 'Running atomic tests (Atomic Red Team) and tuning SIEM rules live.', 'left', 'RED / PURPLE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Run 3 Atomic Red Team Tests in Lab', 'Verify which techniques trigger SIEM alerts and close detection gaps.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Write a Purple Team Gap Report', 'Pair each attack technique with exact event ID and Sigma rule.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. Exploit Modification & Custom Tooling (Python)',
          'Writing clean PoC scripts, adapting public CVEs safely, socket/requests automation, and avoiding blind payloads.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'TOOLING',
          [
            st('Reading Before Running Public Exploits', 'Auditing exploit code for backdoors, hardcoded targets, and destructive side effects.', 'left', 'TOOLING', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Writing Reliable Python PoC Scripts', 'Using requests.Session, argparse, and clean verification checks.', 'left', 'TOOLING', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Custom Nuclei Templates', 'Encoding discovered misconfigs into reusable YAML checks for regression testing.', 'left', 'TOOLING', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Write a Custom Nuclei YAML Template', 'Detect an exposed debug endpoint or misconfigured header cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Automate a Multi-Step Auth + IDOR PoC', 'Script reproducible exploitation in Python for report verification.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. Client-Side & Phishing Simulation Concepts',
          'Macro/LNK delivery risks, AiTM proxy concepts, SPF/DMARC bypasses, and user reporting metrics.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'INITIAL ACCESS',
          [
            st('How Modern Initial Access Works', 'HTML smuggling, OAuth consent phishing, and AiTM session hijacking.', 'left', 'INITIAL ACCESS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Why Passkeys & Conditional Access Block AiTM', 'Binding tokens to origin and device compliance.', 'left', 'INITIAL ACCESS', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Ethical Phishing Metrics', 'Measuring report rate and time-to-report instead of shaming clickers.', 'left', 'INITIAL ACCESS', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Audit an OAuth App Consent Flow', 'Flag over-scoped third-party app permissions and restrict user consent.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Design a Constructive Security Awareness Drill', 'Measure reporting latency and SOC phishing triage SLA.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. Bug Bounty & Responsible Disclosure',
          'VDP/bug bounty platforms, triage etiquette, avoiding duplicates, and high-impact business logic hunting.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'BUG BOUNTY',
          [
            st('Choosing Programs & Reading Scope Carefully', 'Asset tiers, out-of-scope exclusions, and automated scanner bans.', 'left', 'BUG BOUNTY', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Impact Over Low-Severity Noise', 'Focusing on auth bypass, IDOR, SSRF, and privilege escalation over missing headers.', 'left', 'BUG BOUNTY', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Writing Triage-Ready Submissions', 'Minimal reproducible steps, impact demonstration, and respectful follow-up.', 'left', 'BUG BOUNTY', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Practice Writing a High-Signal Bounty Report', 'Demonstrate realistic impact without accessing other users’ real PII.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Map a Program’s Scope & Tech Stack', 'Identify unique attack surfaces ignored by automated scanners.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '20. End-to-End Pentest Lab Capstone',
          'Compromise a multi-host lab (recon -> web/API foothold -> privesc -> pivot -> internal/AD target) and deliver a full report.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('External Recon & Initial Foothold', 'Enumerate services, exploit web/API flaw, and gain initial shell.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Privilege Escalation & Internal Pivot', 'Escalate to root/SYSTEM, pivot to internal subnet, and compromise target.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            st('Executive & Technical Pentest Report', 'Document full attack chain, CVSS ratings, PoCs, and prioritized fixes.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Complete Multi-Host Lab Compromise', 'Capture user/root flags cleanly with full command/screenshot logs.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Deliver Final PDF/Markdown Pentest Report', 'Include remediation verification checklist for every finding.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'application-security',
    category: 'Security',
    title: 'Application Security (AppSec)',
    shortTitle: 'AppSec',
    description: 'Complete Application Security roadmap divided into 3 priority tiers covering secure SDLC, threat modeling, OWASP Top 10 defenses, auth/OAuth/JWT, SAST/DAST/SCA in CI, and secure code review.',
    difficulty: 'intermediate',
    tags: ['appsec', 'owasp', 'sast', 'dast', 'oauth', 'secure-coding', 'threat-modeling'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority AppSec core: OWASP Top 10 root causes & fixes, auth/session/OAuth/JWT security, input validation & parameterized queries, XSS/CSRF/SSRF defenses, and CI security gates.', [
        tp(
          '1. Secure SDLC & Threat Modeling for Engineers',
          'Integrating security into design docs, PRs, and CI without slowing engineering velocity.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'SSDLC',
          [
            st('Shift-Left With Paved Roads', 'Providing secure-by-default frameworks/libraries rather than endless PDF checklists.', 'left', 'SSDLC', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Lightweight Design-Doc Threat Modeling', 'Answering 4 questions: What are we building? What can go wrong? Mitigations? Verify?', 'left', 'SSDLC', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Trust Boundaries & Attacker Assumptions', 'Never trusting client-supplied IDs, prices, roles, or headers.', 'left', 'SSDLC', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run a 20-Minute Threat Model on a Payment PR', 'Map trust boundaries and add 4 concrete acceptance tests.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Create an AppSec PR Review Checklist', 'Focus on authz, secrets, injections, SSRF, and sensitive logging.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Broken Access Control & Authorization Architecture',
          'IDOR/BOLA, BFLA, RBAC vs ABAC/ReBAC, deny-by-default middleware, and multi-tenant isolation.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'ACCESS CONTROL',
          [
            st('Authentication vs Authorization (AuthN != AuthZ)', 'Enforcing centralized policy checks at service/data layer—not UI hiding.', 'left', 'ACCESS CONTROL', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Preventing IDOR / BOLA & Mass Assignment', 'Scoping DB queries by req.user.orgId and using explicit DTO allowlists.', 'left', 'ACCESS CONTROL', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('RBAC, ABAC & ReBAC (Zanzibar/OPA)', 'Modeling fine-grained resource-sharing permissions cleanly.', 'left', 'ACCESS CONTROL', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write Cross-Tenant AuthZ Regression Tests', 'Assert User A gets 403/404 on User B’s records across every endpoint.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Eliminate Mass Assignment with Explicit DTOs', 'Reject unexpected role/isAdmin fields using strict schema parsing.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Authentication, Sessions, OAuth 2.1 & JWT',
          'Argon2id passwords, HttpOnly/SameSite cookies, CSRF tokens, OAuth PKCE/state, and JWT pitfalls.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'AUTH & TOKENS',
          [
            st('Session Cookies vs Bearer JWTs', 'Instant server-side revocation, HttpOnly/Secure/SameSite=Lax, and XSS exposure.', 'left', 'AUTH & TOKENS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('OAuth 2.1 & OIDC Security Essentials', 'Authorization Code + PKCE, strict redirect_uri, state/nonce, and token audience.', 'left', 'AUTH & TOKENS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('JWT Pitfalls (alg, aud, iss, key rotation)', 'Pinning allowed algorithms (RS256/EdDSA) and validating iss/aud/exp.', 'left', 'AUTH & TOKENS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Audit & Harden a JWT Middleware', 'Fix missing algorithm whitelist, missing aud check, and weak secret.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Implement OAuth PKCE + State Verification', 'Verify CSRF state mismatch and code replay are cleanly rejected.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Injection Defenses (SQLi, Command, Path Traversal)',
          'Parameterized queries, ORM raw-query traps, execFile vs shell=True, and safe file-path canonicalization.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'INJECTION',
          [
            st('Parameterized Queries & Dynamic Identifiers', 'Using bound parameters for values and strict allowlists for ORDER BY columns.', 'left', 'INJECTION', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('OS Command Injection & Safe Subprocesses', 'Using arg arrays (execFile, subprocess.run(shell=False))—never string concat.', 'left', 'INJECTION', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Path Traversal & Zip Slip', 'Resolving realpath and asserting path.startsWith(baseDir + sep).', 'left', 'INJECTION', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Patch SQLi, Command Injection & Path Traversal', 'Fix 3 vulnerable endpoints and add malicious payload unit tests.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Write a Semgrep Rule Banning Dangerous Sinks', 'Flag template-literal SQL or shell=True automatically in CI.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. XSS, CSRF & Browser Security Headers',
          'Context-aware output encoding, DOM XSS sinks, strict Content-Security-Policy (CSP), CORS, and SameSite.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'BROWSER SEC',
          [
            st('Reflected, Stored & DOM-Based XSS', 'Auto-escaping in React/templates vs dangerous innerHTML/dangerouslySetInnerHTML.', 'left', 'BROWSER SEC', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Content Security Policy (CSP) & Trusted Types', 'Nonce-based script-src, framing control (frame-ancestors), and report-only rollout.', 'left', 'BROWSER SEC', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('CSRF & Misconfigured CORS', 'Why Access-Control-Allow-Origin: * + Credentials fails and Origin reflection bugs.', 'left', 'BROWSER SEC', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Roll Out a Strict Nonce-Based CSP', 'Test in Content-Security-Policy-Report-Only then enforce without breaking UI.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Fix an Unsafe CORS + Sanitizer Bug', 'Replace reflected Origin with explicit allowlist and DOMPurify.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. SSRF, File Uploads & Deserialization',
          'Validating outbound URLs (DNS rebinding), safe image/PDF processing, and banning unsafe pickle/YAML/Java deserialization.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'SERVER-SIDE',
          [
            st('Defending Against SSRF & DNS Rebinding', 'Allowlisting domains, resolving IP before connect, and blocking private/IMDS CIDRs.', 'left', 'SERVER-SIDE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Safe File Upload Pipelines', 'Random UUID filenames, size limits, magic-byte/re-encoding, and separate S3 domain.', 'left', 'SERVER-SIDE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Insecure Deserialization & XXE', 'Avoiding pickle/yaml.load/Java ObjectInputStream and disabling XML external entities.', 'left', 'SERVER-SIDE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build an SSRF-Safe URL Fetcher Wrapper', 'Block RFC1918, loopback, and link-local IPs post-DNS-resolution without redirects.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Harden an Image Upload Endpoint', 'Strip EXIF, re-encode via Pillow/Sharp, and serve from non-cookie origin.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Automated AppSec Gates in CI (SAST, SCA, Secrets)',
          'Semgrep SAST, Trivy/Dependabot SCA, Gitleaks secret scanning, and tuning signal-to-noise.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'CI SECURITY',
          [
            st('SAST (Semgrep / CodeQL)', 'Writing custom repo-specific rules targeting your actual frameworks and sinks.', 'left', 'CI SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('SCA & Reachability Triage', 'Prioritizing vulnerable dependencies that are actually reachable and fixable.', 'left', 'CI SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Developer-Friendly PR Feedback', 'Inline PR annotations with fix guidance—never blocking on noisy false positives.', 'left', 'CI SECURITY', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Add Semgrep + Gitleaks + SCA to GitHub Actions', 'Configure SARIF upload to Security tab and test on a PR with a planted bug.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Write 2 Custom Semgrep Rules for Your Stack', 'Catch missing auth middleware or unescaped HTML helpers automatically.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important AppSec breadth: API security, DAST/fuzzing, secure cryptography usage, security logging, and code review.', [
        tp(
          '8. API & Microservice Security Hardening',
          'Rate limiting, GraphQL depth/cost limits, webhook HMAC verification, mTLS, and schema validation.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'API SEC',
          [
            st('Webhook Signature & Replay Protection', 'Constant-time HMAC comparison + timestamp tolerance window.', 'left', 'API SEC', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Schema Validation & Rate Limiting', 'Strict OpenAPI/Zod body validation and per-user/IP token buckets.', 'left', 'API SEC', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('GraphQL Hardening', 'Disabling prod introspection, capping query depth/complexity, and batch limits.', 'left', 'API SEC', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Implement Replay-Safe Webhook Verifier', 'Verify HMAC-SHA256 with timingSafeEqual and 5-minute timestamp check.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Add Query Depth & Cost Limiter to GraphQL', 'Block deeply nested DoS queries cleanly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. DAST, Fuzzing & Security Regression Testing',
          'OWASP ZAP / Nuclei in staging, property-based & coverage-guided fuzzing, and security unit tests.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'DAST & FUZZ',
          [
            st('Authenticated DAST Scanning (ZAP / Nuclei)', 'Running baseline dynamic scans against staging with seeded test accounts.', 'left', 'DAST & FUZZ', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Fuzzing Parsers & Validators', 'Finding panics, ReDoS, and integer overflows with Atheris/go-fuzz/Hypothesis.', 'left', 'DAST & FUZZ', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Converting Every Bug Into a Regression Test', 'Ensuring fixed CVEs/pentest findings never sneak back in later.', 'left', 'DAST & FUZZ', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run Nuclei / ZAP Against a Staging App', 'Triage findings and convert 1 real bug into a pytest/vitest regression.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Fuzz a Custom Parser with Hypothesis / go test -fuzz', 'Discover and fix an edge-case crash or slow regex.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Applied Cryptography & Key Management for Devs',
          'Envelope encryption, KMS/Vault, AEAD (AES-GCM), CSPRNG (secrets/crypto.randomBytes), and constant-time compare.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'APPLIED CRYPTO',
          [
            st('Don’t Roll Your Own Crypto (Use libsodium/KMS)', 'Choosing high-level AEAD primitives and avoiding ECB mode or reused nonces.', 'left', 'APPLIED CRYPTO', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('CSPRNG & Timing-Safe Comparisons', 'Using crypto.randomBytes/secrets for tokens and timingSafeEqual for HMACs.', 'left', 'APPLIED CRYPTO', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Envelope Encryption & Key Rotation', 'Encrypting data keys with KMS CMKs so rotating master keys doesn’t re-encrypt TBs.', 'left', 'APPLIED CRYPTO', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Fix 3 Subtle Crypto Bugs in Sample Code', 'Replace Math.random(), AES-ECB, and == token check with safe primitives.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Implement Envelope Encryption Helper', 'Encrypt payload with random DEK + KMS-wrapped DEK with key version ID.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Security Logging, Fraud Signals & Tamper Evidence',
          'Logging auth/authz failures without leaking passwords/tokens, log injection prevention, and anomaly alerts.',
          { difficulty: 'beginner', hours: 2, badge: 'learn_anytime' },
          'LOGGING',
          [
            st('What to Log (and What Never to Log)', 'Recording actor, action, resource, IP, outcome—never passwords, JWTs, or PII.', 'left', 'LOGGING', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Preventing Log Injection & Redaction', 'Structured JSON logging + automatic field redaction for Authorization headers.', 'left', 'LOGGING', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Detecting Abuse Signals in App Telemetry', 'Credential stuffing spikes, impossible token reuse, and admin export alerts.', 'left', 'LOGGING', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Add Structured Security Audit Middleware', 'Log authz denials and sensitive mutations with redacted headers.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Verify Zero Secrets Leak in App Logs', 'Run regex scan over test-suite logs to catch accidental token printing.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '12. Secure Code Review Techniques',
          'Source-to-sink tracing, auth-boundary mapping, concurrency/TOCTOU bugs, and triaging dependency PRs.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'CODE REVIEW',
          [
            st('Source-to-Sink Taint Tracing', 'Following untrusted HTTP/queue/file inputs to SQL, HTML, FS, and network sinks.', 'left', 'CODE REVIEW', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Spotting TOCTOU & Race Conditions', 'Check-then-act bugs in balance transfers, invites, and file operations.', 'left', 'CODE REVIEW', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Auditing Third-Party Libraries & Webhooks', 'Reviewing permission scopes and transitive risk before adding new packages.', 'left', 'CODE REVIEW', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Perform a Timed 45-Min Secure Code Review', 'Audit a 500-line Express/FastAPI repo and find 6 planted security flaws.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Fix a TOCTOU Balance Withdrawal Race', 'Enforce atomic DB constraint / SELECT FOR UPDATE transaction.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced AppSec: Memory safety/Rust, Supply Chain SLSA, AI/LLM AppSec, Security Champions, and Capstone.', [
        tp(
          '13. Supply Chain Security (SLSA, SBOM, Sigstore)',
          'SLSA build provenance, reproducible builds, Sigstore Cosign, Renovate/Dependabot automation, and VEX.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'SUPPLY CHAIN',
          [
            st('SLSA Levels & Provenance Attestations', 'Proving artifacts were built from exact Git commit by trusted CI.', 'left', 'SUPPLY CHAIN', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('SBOMs & VEX Vulnerability Exchange', 'Tracking CycloneDX/SPDX components and documenting non-exploitable CVEs.', 'left', 'SUPPLY CHAIN', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Lockfile & Registry Integrity', 'Using npm ci / uv --frozen, private mirror registries, and cooldown windows.', 'left', 'SUPPLY CHAIN', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Generate SLSA Provenance + SBOM in GitHub Actions', 'Sign release container with Cosign keyless OIDC.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Configure Automated Dependency Updates Safely', 'Group minor updates with CI gates and 3-day release cooldown.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '14. Securing AI & LLM Applications',
          'OWASP Top 10 for LLMs, indirect prompt injection, sandboxed tool execution, output encoding, and RAG ACLs.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'AI APPSEC',
          [
            st('Indirect Prompt Injection & Data Exfiltration', 'Preventing untrusted docs/emails from triggering markdown-image or tool leaks.', 'left', 'AI APPSEC', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('RAG Document-Level Access Control', 'Filtering vector DB retrieval by user permissions BEFORE LLM context assembly.', 'left', 'AI APPSEC', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Treating LLM Output as Untrusted Input', 'Escaping LLM HTML/SQL/shell outputs and enforcing strict schemas + approvals.', 'left', 'AI APPSEC', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Harden a RAG App Against Indirect Injection', 'Enforce tenant ACL filters, strip external markdown images, and gate tools.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Sandbox LLM-Generated Code Execution', 'Run generated Python in ephemeral network-less container with timeouts.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '15. Memory Safety, Sandboxing & Native Code Risks',
          'Buffer overflows, UAF, integer overflows, Wasm/seccomp sandboxing, and migrating hot parsers to Rust/Go.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'MEMORY SAFETY',
          [
            st('Memory-Unsafe C/C++ Parser Risks', 'Why image, PDF, and media parsers are prime targets for RCE.', 'left', 'MEMORY SAFETY', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Process & Wasm Sandboxing', 'Isolating untrusted parsers with seccomp-bpf, gVisor, Firecracker, or Wasm.', 'left', 'MEMORY SAFETY', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Sanitizers in CI (ASan, UBSan, MSan)', 'Catching memory corruption bugs automatically during C/C++ tests.', 'left', 'MEMORY SAFETY', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Run AddressSanitizer & UBSan on a C Parser', 'Catch an out-of-bounds read triggered by fuzzing.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Isolate a Subprocess with Seccomp / Non-Root', 'Drop all capabilities and restrict syscalls for an untrusted converter.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. Vulnerability Management & Triage at Scale',
          'SSVC/EPSS prioritization, SLA tracking, deduplicating SAST/SCA/pentest findings, and exception workflows.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'VULN MGMT',
          [
            st('EPSS, KEV & Reachability Over Raw CVSS', 'Fixing the 2% of CVEs that are actually exploitable in your environment.', 'left', 'VULN MGMT', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Realistic Remediation SLAs & Exceptions', 'Time-bounded risk acceptance with compensating controls and expiry dates.', 'left', 'VULN MGMT', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Measuring Program Health', 'Tracking MTTR by severity and recurring bug-class elimination.', 'left', 'VULN MGMT', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Triage 20 Mixed Scanner Findings', 'Rank by reachability + KEV/EPSS rather than raw CVSS score.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Design a Time-Bounded Risk Exception Form', 'Require compensating control, owner, and 90-day auto-expiry.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. Security Champions & Developer Enablement',
          'Embedding champions in product squads, internal secure-coding workshops, and paved-road libraries.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'CULTURE',
          [
            st('Scaling 1 AppSec Engineer to 50 Devs', 'Empowering squad Security Champions for first-pass design reviews.', 'left', 'CULTURE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Secure-by-Default Internal SDKs', 'Shipping pre-configured auth, HTTP client (SSRF-safe), and logger packages.', 'left', 'CULTURE', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Gamified CTF & Bug Bashes', 'Hands-on internal CTFs using your company’s own tech stack.', 'left', 'CULTURE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Build a Secure-by-Default HTTP Client Wrapper', 'Enforce timeouts, TLS verification, and SSRF IP blocking in one shared lib.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
            st('Outline a 60-Min Internal AppSec Workshop', 'Teach IDOR + SQLi + CSP using live code from your stack.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '18. Privacy Engineering & Compliance Automation',
          'PII tagging, encryption/tokenization, audit-ready SDLC evidence, and data retention enforcement.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'PRIVACY ENG',
          [
            st('Data Classification & Tokenization', 'Separating sensitive PII/PCI vaults from analytical and operational DBs.', 'left', 'PRIVACY ENG', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Automated Compliance Evidence', 'Collecting PR approvals, SAST scans, and deploy logs automatically.', 'left', 'PRIVACY ENG', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('TTL & Automated Deletion Pipelines', 'Purging expired tokens, exports, and logs on schedule.', 'left', 'PRIVACY ENG', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Tag & Redact PII Fields in Schema/Logs', 'Add schema annotations preventing accidental PII serialization in APIs.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Automate SOC 2 PR-Check Evidence Export', 'Query GitHub branch protection + scan statuses cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. Hardware Keys, Passkeys & Passwordless Architecture',
          'WebAuthn registration/authentication ceremonies, attestation, device-bound vs synced passkeys, and fallback.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'WEBAUTHN',
          [
            st('WebAuthn Challenge-Response Flow', 'Origin binding, public-key verification, and replay counter checks.', 'left', 'WEBAUTHN', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Synced Passkeys vs Hardware Security Keys', 'UX recovery benefits vs high-assurance hardware-bound admin keys.', 'left', 'WEBAUTHN', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Phishing-Resistant Admin Access', 'Requiring hardware FIDO2 keys for prod cloud, GitHub, and SSO admins.', 'left', 'WEBAUTHN', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Prototype WebAuthn Passkey Login', 'Verify challenge uniqueness, origin check, and signature validation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Design Safe Passkey Recovery Flows', 'Prevent weak SMS fallback from undermining passkey security.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '20. End-to-End AppSec Hardening Capstone',
          'Take a vulnerable fullstack app, run threat model + code review + CI gates, patch all OWASP flaws, and verify with DAST + regression tests.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Threat Model & Secure Code Review', 'STRIDE DFD, source-to-sink audit, and prioritized remediation plan.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('Patch AuthZ, Injection, XSS, SSRF & Crypto', 'Fix all vulnerabilities with clean framework/library primitives.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            st('CI Security Gates & Regression Suite', 'Semgrep + Gitleaks + Trivy + cross-tenant authz tests passing in CI.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Ship Fully Patched App With Green CI Security', 'Demonstrate zero findings in Semgrep, Gitleaks, Trivy, and ZAP.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Deliver AppSec Remediation & Test Report', 'Document before/after PoCs and automated regression coverage.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'cloud-security',
    category: 'Security',
    title: 'Cloud Security',
    shortTitle: 'Cloud Security',
    description: 'Complete Cloud Security roadmap divided into 3 priority tiers covering multi-account guardrails, IAM least privilege, VPC zero-trust, KMS encryption, container/K8s security, CSPM/CNAPP, and cloud IR.',
    difficulty: 'intermediate',
    tags: ['cloud-security', 'iam', 'cspm', 'kms', 'kubernetes-security', 'cloudtrail', 'zero-trust'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority CloudSec core: shared responsibility & org guardrails, IAM & OIDC, network perimeter & VPC isolation, KMS encryption, public exposure prevention, and audit logging.', [
        tp(
          '1. Cloud Organizations, SCPs & Account Isolation',
          'Multi-account blast-radius isolation, root lock-down, Service Control Policies, and org-wide guardrails.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'GOVERNANCE',
          [
            st('Account-Per-Environment Isolation', 'Why prod, staging, sandbox, and security-log-archive belong in separate accounts.', 'left', 'GOVERNANCE', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Preventive Guardrails (SCPs / Org Policies)', 'Blocking public S3, disabling root keys, and restricting allowed regions.', 'left', 'GOVERNANCE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Break-Glass Emergency Access', 'Secured hardware-MFA break-glass role with instant pager alerts on use.', 'left', 'GOVERNANCE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write 5 Preventive Org Guardrail Policies', 'Block unencrypted volumes, IMDSv1, public buckets, and root API usage.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Design a Multi-Account Org Structure', 'Separate Security, Shared-Infra, Prod, and Dev OUs cleanly.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. IAM Deep Dive & Identity-First Security',
          'Policy evaluation, OIDC federation, IAM Access Analyzer, permission boundaries, and eliminating static keys.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'CLOUD IAM',
          [
            st('Policy Evaluation & Explicit Deny', 'How SCPs, resource policies, permission boundaries, and identity policies intersect.', 'left', 'CLOUD IAM', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Short-Lived Credentials (OIDC / STS / IRSA)', 'Replacing long-lived IAM user keys in CI and laptops with SSO + OIDC.', 'left', 'CLOUD IAM', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Privilege Escalation & Confused Deputy', 'Guarding AssumeRole with aws:SourceAccount/ExternalId and restricting PassRole.', 'left', 'CLOUD IAM', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Eliminate Static IAM Keys in CI/CD', 'Configure GitHub Actions OIDC with scoped deploy role and session tags.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Run IAM Access Analyzer & Shrink Permissions', 'Identify external/unused permissions and tighten to least privilege.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Cloud Network Security & Zero-Trust Egress',
          'Private subnets, Security Groups, VPC Endpoints, WAF/DDoS, and replacing bastion SSH with SSM/IAP.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'NETWORK SEC',
          [
            st('Zero Public IPs on Compute & Databases', 'Keeping VMs/containers/RDS in private subnets behind ALB/WAF.', 'left', 'NETWORK SEC', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Bastionless Access (SSM Session Manager / IAP)', 'Eliminating port 22 and SSH keys while logging every shell session.', 'left', 'NETWORK SEC', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Egress Filtering & VPC Endpoints', 'Preventing data exfiltration and C2 callbacks via private endpoints/DNS firewall.', 'left', 'NETWORK SEC', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Remove SSH Port 22 & Enable SSM / IAP Access', 'Verify shell access via IAM + session audit logging to S3.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Lock Down RDS/DB Security Group', 'Allow ingress strictly from app Security Group ID on DB port only.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Data Protection, KMS & Secrets Lifecycle',
          'Encryption at rest/transit, KMS CMK key policies, Secrets Manager rotation, and public bucket blocks.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'DATA & KMS',
          [
            st('Account-Level Block Public Access', 'Preventing accidental public S3/GCS exposure at org and bucket levels.', 'left', 'DATA & KMS', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('KMS Key Policies & Separation of Duties', 'Separating key administrators from key decryptors (apps).', 'left', 'DATA & KMS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Automated Secrets Rotation', 'Rotating RDS/API credentials automatically without app restarts.', 'left', 'DATA & KMS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Author a Least-Privilege KMS Key Policy', 'Allow admin management without decrypt access; grant decrypt only to app role.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Enable Automated DB Secret Rotation', 'Test rotation cycle and verify zero-downtime app reconnect.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Cloud Audit Logging & Centralized Security Lake',
          'CloudTrail/Audit Logs, VPC Flow Logs, DNS query logs, S3 immutable log archive, and alerting.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'LOGGING',
          [
            st('Immutable Cross-Account Log Archive', 'Shipping CloudTrail, Flow Logs, and DNS logs to a write-once security account.', 'left', 'LOGGING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('High-Signal CloudTrail Detections', 'Alerting on DisableLogging, root login, public snapshots, and new IAM keys.', 'left', 'LOGGING', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('VPC Flow & DNS Query Telemetry', 'Detecting port scans, unusual egress spikes, and DGA/C2 domains.', 'left', 'LOGGING', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Write 5 CloudTrail Security Alerts', 'Detect logging tampering, IAM admin grants, and public bucket changes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Query CloudTrail & Flow Logs for Incident Triage', 'Trace an assumed-role IP and all API calls made in a 1-hour window.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Compute & Instance Metadata Hardening',
          'Enforcing IMDSv2, CIS hardened AMIs, patching via SSM/Golden Images, and disabling public snapshots.',
          { difficulty: 'intermediate', hours: 2, badge: 'recommended' },
          'COMPUTE SEC',
          [
            st('IMDSv2 Enforcement Against SSRF', 'Requiring session-token PUT + hop-limit=1 to block SSRF credential theft.', 'left', 'COMPUTE SEC', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Immutable Golden Images Over Live SSH', 'Patching via Packer rebuilds and automated rollout rather than manual SSH.', 'left', 'COMPUTE SEC', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Runtime Vulnerability & Agentless Scanning', 'Discovering unpatched OS/library CVEs across running VMs and snapshots.', 'left', 'COMPUTE SEC', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Enforce IMDSv2 Across Account via SCP/Terraform', 'Verify SSRF curl without token returns 401 Unauthorized.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Scan Running Workload Fleet for Critical CVEs', 'Generate remediation report prioritizing internet-facing instances.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. IaC Security Scanning & Policy Guardrails',
          'Checkov/tfsec/Trivy IaC scanning in PRs, OPA/Conftest on Terraform plans, and preventing drift.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'IAC SECURITY',
          [
            st('Pre-Deploy IaC Scanning (Checkov / Trivy)', 'Catching unencrypted buckets, 0.0.0.0/0 SGs, and wildcard IAM in PRs.', 'left', 'IAC SECURITY', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Plan-Time Policy Checks (OPA / Conftest)', 'Evaluating resolved Terraform JSON plans—catching dynamic variable risks.', 'left', 'IAC SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Detecting ClickOps Security Drift', 'Alerting when manual console edits weaken Terraform-managed SGs or IAM.', 'left', 'IAC SECURITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Add Trivy/Checkov Gate to Terraform CI', 'Fail PR on critical SG/IAM/encryption misconfigurations.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Write an OPA Rego Check on tfplan.json', 'Block any IAM policy with Action: "*" or Resource: "*".', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important CloudSec breadth: Kubernetes & container security, CSPM/CNAPP, WAF/Edge defense, and cloud incident response.', [
        tp(
          '8. Container & Kubernetes Security (EKS/GKE/AKS)',
          'Private control planes, IRSA/Workload Identity, Pod Security Restricted, Kyverno, and runtime eBPF (Falco/Tetragon).',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'K8S SECURITY',
          [
            st('Cluster Control Plane & Node Hardening', 'Private API endpoints, RBAC least privilege, and IMDSv2 hop-limit=1 on nodes.', 'left', 'K8S SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Workload Identity & Pod Security', 'IRSA/Workload Identity per pod, non-root, readOnlyRootFilesystem, and NetPols.', 'left', 'K8S SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Runtime Threat Detection (Falco / Tetragon)', 'Detecting container shell spawns, sensitive file reads, and crypto-miners.', 'left', 'K8S SECURITY', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Audit a K8s Cluster with Kubescape / Trivy', 'Fix top 5 Pod Security, RBAC, and NetworkPolicy exposures.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Write a Falco / Tetragon Runtime Rule', 'Alert when a prod pod spawns /bin/sh or reads /etc/shadow.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. CSPM, CWPP & CNAPP Architecture',
          'Attack-path graphing, toxic combinations (public + CVE + admin IAM), Prowler/Wiz/SecurityHub concepts.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'CSPM / CNAPP',
          [
            st('From Noisy Checklists to Attack-Path Analysis', 'Prioritizing toxic combinations: internet-exposed + critical RCE + admin role.', 'left', 'CSPM / CNAPP', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Open-Source CSPM (Prowler / Steampipe / Cartography)', 'Querying multi-account cloud posture using SQL/graph views.', 'left', 'CSPM / CNAPP', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Automated Remediation vs Ticketing', 'Safely auto-fixing public buckets while routing risky IAM changes to owners.', 'left', 'CSPM / CNAPP', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run Prowler / Steampipe Multi-Check Audit', 'Produce prioritized toxic-combination risk list for a test account.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Build an Auto-Remediation EventBridge Function', 'Automatically notify/revert public S3 ACLs in dev accounts.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Edge Security: WAF, DDoS & Bot Mitigation',
          'Cloudflare/AWS WAF rules, origin cloaking, mTLS/custom origin headers, and rate-limiting rules.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'EDGE SECURITY',
          [
            st('Origin Cloaking (Preventing WAF Bypass)', 'Restricting ALB/origin ingress exclusively to CDN IPs + signed origin secret.', 'left', 'EDGE SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('WAF Rule Tuning & False Positives', 'Managed OWASP rulesets, geo/ASN blocks, and login/API rate limits.', 'left', 'EDGE SECURITY', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('L3/L4 vs L7 DDoS Protection', 'Edge absorption, challenge pages, and auto-scaling cost protection.', 'left', 'EDGE SECURITY', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Verify Origin Cannot Bypass CDN/WAF', 'Test direct origin IP curl returns 403 while CDN domain succeeds.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Configure Rate-Based WAF Rule on /login', 'Block >50 req/5min per IP in count mode then enforce.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Cloud Incident Response & Containment',
          'Compromised IAM key/role playbooks, EC2/pod forensic snapshots, quarantine SGs, and timeline reconstruction.',
          { difficulty: 'advanced', hours: 3, badge: 'recommended' },
          'CLOUD IR',
          [
            st('Compromised IAM Credential Containment', 'Revoking active STS sessions (RevokeOldTokens), deleting keys, and preserving trails.', 'left', 'CLOUD IR', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Quarantine Security Groups & Memory/Disk Snapshots', 'Isolating compromised VMs without terminating (preserving volatile evidence).', 'left', 'CLOUD IR', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Detecting Persistence Mechanisms', 'Checking new IAM users, backdoor AssumeRole trusts, Lambda triggers, and SES.', 'left', 'CLOUD IR', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Execute a Compromised-Key IR Simulation', 'Revoke sessions, find attacker-created persistence in CloudTrail, and clean.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Write an Automated VM Quarantine Script', 'Snapshot EBS volumes, swap SG to empty quarantine SG, and tag forensics.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '12. Serverless & Event-Driven Security',
          'Per-function IAM roles, event injection, dependency/layer hygiene, and avoiding secret leakage in env vars.',
          { difficulty: 'intermediate', hours: 2, badge: 'learn_anytime' },
          'SERVERLESS SEC',
          [
            st('One Role Per Function (No Shared Mega-Role)', 'Scoping Lambda/Cloud Function IAM strictly to its exact table/bucket.', 'left', 'SERVERLESS SEC', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Event Payload Validation & DoS Cost Caps', 'Validating S3/SQS/SNS inputs and setting reserved concurrency limits.', 'left', 'SERVERLESS SEC', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Runtime Secret Fetching vs Plain Env Vars', 'Fetching secrets via IAM/cache rather than leaving them in function config.', 'left', 'SERVERLESS SEC', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Split a Shared Serverless Role into Per-Function Roles', 'Verify each function fails if accessing another function’s Dynamo table.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
            st('Add Concurrency & Recursion Guardrails', 'Prevent infinite S3-trigger Lambda loops and wallet-draining spikes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Advanced CloudSec: Detection-as-Code, Confidential Computing, Multi-Cloud Identity Federation, and Capstone.', [
        tp(
          '13. Cloud Detection-as-Code & Threat Hunting',
          'Panther/Sigma/SQL detections on CloudTrail, behavioral baselines, and automated SOAR enrichment.',
          { difficulty: 'advanced', hours: 2.5, badge: 'alternative' },
          'DETECTION CODE',
          [
            st('Detection-as-Code Workflows', 'Testing Sigma/Python detection rules in CI with replayable sample CloudTrail JSON.', 'left', 'DETECTION CODE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Hunting Stealthy Cloud Attacks', 'GetCallerIdentity probes, unusual User-Agents (Pacu/Boto3 from Tor), and S3 sync.', 'left', 'DETECTION CODE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('SOAR Enrichment Before Paging', 'Auto-attaching resource owner, recent deploys, and IP reputation to alerts.', 'left', 'DETECTION CODE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Write & Unit-Test 3 CloudTrail Python Detections', 'Test true positives and benign CI false positives in pytest.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Hunt Anomalous API Calls with Athena/SQL', 'Query 30 days of sample CloudTrail logs for privilege escalation.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '14. Data Security Posture (DSPM) & Cloud DLP',
          'Discovering shadow PII in S3/warehouses, Macie/DLP classification, and tagging/access audits.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'DSPM',
          [
            st('Shadow Data & Unmanaged Exports', 'Finding forgotten CSV/Parquet PII dumps in dev buckets and snapshots.', 'left', 'DSPM', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Automated PII Discovery & Tagging', 'Scanning object storage samples for keys, SSNs, cards, and emails.', 'left', 'DSPM', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Securing Data Warehouses (Snowflake/BigQuery)', 'Column masking, row access policies, and service-account key hygiene.', 'left', 'DSPM', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Scan Sample Buckets for Secrets & PII', 'Flag unencrypted or over-shared buckets containing sensitive patterns.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Implement Column Masking in Warehouse', 'Mask email/phone columns for analyst role while keeping joins intact.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. AI & GPU Workload Cloud Security',
          'Securing SageMaker/Vertex/Bedrock endpoints, model weight bucket ACLs, private VPCs, and prompt logging.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'CLOUD AI SEC',
          [
            st('Securing Training & Notebook Environments', 'Disabling root/public internet on notebooks and using private VPC endpoints.', 'left', 'CLOUD AI SEC', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Protecting Proprietary Weights & Datasets', 'Bucket policies, KMS encryption, and VPC-only egress for training clusters.', 'left', 'CLOUD AI SEC', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('AI Gateway & Audit Governance', 'Logging enterprise LLM usage safely while blocking unauthorized external models.', 'left', 'CLOUD AI SEC', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Audit a Cloud ML Pipeline for Data Exfil Paths', 'Restrict training VPC egress and enforce KMS encryption on model artifacts.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Configure IAM Boundaries on Bedrock/Vertex', 'Limit approved foundation models and log invocation metadata.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. Confidential Computing & Hardware Attestation',
          'Nitro Enclaves, AMD SEV-SNP / Intel TDX, encryption in-use, and KMS attestation policies.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'CONFIDENTIAL',
          [
            st('Encryption In-Use (TEEs)', 'Protecting sensitive keys/models in RAM from host OS and cloud admins.', 'left', 'CONFIDENTIAL', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Cryptographic Attestation to KMS', 'Allowing KMS decrypt only when enclave PCR/measurement hash matches signed code.', 'left', 'CONFIDENTIAL', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('When Confidential Computing Fits', 'Multi-party analytics, key custody, and strict regulated workloads.', 'left', 'CONFIDENTIAL', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Diagram a KMS-Attested Enclave Architecture', 'Show PCR measurement validation before key release.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
            st('Evaluate Performance & Debugging Tradeoffs', 'Document console-less limitations and attestation verification steps.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. Multi-Cloud Identity Federation & SSO',
          'Okta/Entra ID SAML/OIDC, SCIM provisioning, ephemeral cloud roles, and cross-cloud workload federation.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'FEDERATION',
          [
            st('Centralized IdP + SCIM Lifecycle', 'Instant offboarding across AWS, GCP, Azure, and GitHub when HR disables user.', 'left', 'FEDERATION', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Workload Identity Federation (No Secrets)', 'Letting GCP/AWS workloads authenticate across clouds via signed OIDC JWTs.', 'left', 'FEDERATION', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Just-In-Time (JIT) Privileged Elevation', 'Requiring ticket + approval for temporary 2-hour prod admin access.', 'left', 'FEDERATION', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Design a JIT Cloud Admin Elevation Workflow', 'Replace standing ProdAdmin roles with 2-hour approved SSO sessions.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Configure Cross-Cloud OIDC Federation', 'Allow an AWS/GitHub job to read a GCP artifact without JSON key files.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. Cloud Compliance Frameworks (CIS, SOC 2, PCI-DSS)',
          'Mapping CIS Benchmarks to Terraform, continuous compliance evidence, and scoping CDE networks.',
          { difficulty: 'beginner', hours: 2, badge: 'alternative' },
          'COMPLIANCE',
          [
            st('CIS Foundations Benchmarks as Code', 'Automating CIS checks across IAM, logging, storage, and networking.', 'left', 'COMPLIANCE', { difficulty: 'beginner', hours: 0.75, badge: 'alternative' }),
            st('Network & Account Scoping (PCI/HIPAA)', 'Isolating regulated workloads into dedicated accounts to shrink audit scope.', 'left', 'COMPLIANCE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Continuous Control Monitoring', 'Replacing annual point-in-time screenshots with live posture dashboards.', 'left', 'COMPLIANCE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Map 10 CIS Controls to Terraform Modules', 'Document exact resource attributes enforcing each benchmark check.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Design a Scoped Regulated Account', 'Isolate cardholder/PHI services with strict KMS and logging controls.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. Deception, Canaries & Honeytokens in the Cloud',
          'Canary IAM access keys, fake S3 buckets, and high-fidelity zero-false-positive tripwires.',
          { difficulty: 'intermediate', hours: 1.5, badge: 'alternative' },
          'DECEPTION',
          [
            st('Zero-False-Positive Honeytokens', 'Planting decoy IAM keys or credentials that legitimately nobody ever uses.', 'left', 'DECEPTION', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Instant Alerting on Canary Invocation', 'Triggering high-priority SOC page the second a decoy key calls STS.', 'left', 'DECEPTION', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Safe Canary Placement', 'Placing decoys in dev laptops/CI/docs without breaking real automation.', 'left', 'DECEPTION', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Deploy a Canary IAM Token & Alert', 'Give it zero permissions and alert on any CloudTrail GetCallerIdentity.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Test Canary Tripwire End-to-End', 'Verify alert fires within 2 minutes of decoy key usage.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '20. Cloud Security Architecture Capstone',
          'Build a hardened multi-account Terraform blueprint with SCPs, OIDC CI, private VPC + WAF, KMS, CloudTrail alerts, and IR playbook.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Org Guardrails, IAM & Private Network', 'SCPs, OIDC deploy, bastionless SSM/IAP, VPC endpoints, and KMS CMKs.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
            st('CI Security & K8s/Container Hardening', 'Checkov/OPA + Trivy gates, non-root Restricted pods, and NetPols.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Logging, Detections & Cloud IR', 'Immutable CloudTrail archive, 5 high-signal alerts, and IR containment script.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Pass Full IaC + Posture Audit (Zero Criticals)', 'Run Trivy/Checkov/Prowler on Terraform & cluster with clean report.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1.5, badge: 'recommended' }),
            st('Execute Simulated Key-Leak IR Drill', 'Contain compromised OIDC/IAM session and verify CloudTrail forensics.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
  tpl({
    id: 'digital-forensics',
    category: 'Security',
    title: 'Digital Forensics & Incident Response (DFIR)',
    shortTitle: 'Digital Forensics',
    description: 'Complete Digital Forensics & DFIR roadmap divided into 3 priority tiers covering evidence preservation, disk/filesystem forensics, memory analysis (Volatility), Windows/Linux artifacts, network/log forensics, and timeline reporting.',
    difficulty: 'intermediate',
    tags: ['dfir', 'forensics', 'volatility', 'memory-analysis', 'timeline', 'incident-response', 'wireshark'],
    version: 4,
    modules: [
      mod('Tier 1 · Must Master', 'Highest priority DFIR core: order of volatility, forensic imaging & hashing, chain of custody, memory capture & Volatility 3, Windows/Linux core artifacts, and super-timeline reconstruction.', [
        tp(
          '1. Forensic Principles, Volatility & Chain of Custody',
          'RFC 3227 order of volatility, write-blocking, SHA-256 hashing, and legal chain-of-custody documentation.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'PRINCIPLES',
          [
            st('Order of Volatility (RFC 3227)', 'Capturing RAM, network sockets, and running processes BEFORE powering off.', 'left', 'PRINCIPLES', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Bit-Stream Acquisition & Hashing', 'SHA-256 verification before and after imaging; working strictly on copies.', 'left', 'PRINCIPLES', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Chain of Custody Documentation', 'Recording who collected, transferred, stored, and analyzed each artifact.', 'left', 'PRINCIPLES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Acquire & Hash a Forensically Sound Image', 'Image a USB/virtual disk with dc3dd/dd and verify matching SHA-256.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Fill Out a Complete Chain-of-Custody Log', 'Document timestamps, serials, hashes, and transfer signatures.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '2. Disk, Partition & Filesystem Forensics',
          'GPT/MBR, NTFS ($MFT, $UsnJrnl, ADS), ext4 inodes/deleted recovery, and Sleuth Kit (fls/icat).',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'DISK & FS',
          [
            st('NTFS Internals ($MFT, $LogFile, $UsnJrnl)', 'MACB timestamps (Standard Info vs File Name), resident files, and ADS.', 'left', 'DISK & FS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('ext4 Inodes, Journals & File Carving', 'Unallocated space, deleted file recovery, and magic-byte carving (Scalpel).', 'left', 'DISK & FS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Spotting Timestomping', 'Comparing $STANDARD_INFORMATION vs $FILE_NAME and $UsnJrnl discrepancies.', 'left', 'DISK & FS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Recover Deleted Files with Sleuth Kit (fls/icat)', 'Inspect unallocated entries and extract deleted payloads safely.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Detect a Timestomped Binary in NTFS', 'Parse $MFT with MFTECmd and flag $SI < $FN creation anomaly.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '3. Memory Acquisition & Volatility 3 Analysis',
          'RAM capture (WinPMEM/AVML), pslist vs psscan, netscan, malfind, DLL/handle inspection, and dumping binaries.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'MEMORY DFIR',
          [
            st('Live Memory Acquisition (AVML / WinPMEM)', 'Capturing volatile RAM cleanly without overwriting target processes.', 'left', 'MEMORY DFIR', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Process, Network & Handle Enumeration', 'windows.pstree, psscan (unlinked/hidden), netscan, and cmdline arguments.', 'left', 'MEMORY DFIR', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Hunting Process Injection (malfind)', 'Finding RWX unbacked memory regions and dumping injected PE/shellcode.', 'left', 'MEMORY DFIR', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Analyze a Malware Memory Dump in Volatility 3', 'Identify rogue process, parent PID, C2 IP in netscan, and dump binary.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Capture & Inspect Linux RAM with AVML', 'List active processes, bash history, and sockets from memory.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '4. Windows Forensic Artifacts',
          'Registry hives (SAM/SYSTEM/SOFTWARE/NTUSER), Event Logs (4624/4688/7045), Prefetch, Amcache, and Shimcache.',
          { difficulty: 'intermediate', hours: 3.5, badge: 'recommended' },
          'WINDOWS DFIR',
          [
            st('Evidence of Execution (Prefetch, Amcache, BAM)', 'Proving a deleted binary ran on disk, run counts, and last execution times.', 'left', 'WINDOWS DFIR', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Windows Event Logs (Security, System, PowerShell)', '4624 logon types, 4625 brute force, 7045 new service, 4104 ScriptBlock.', 'left', 'WINDOWS DFIR', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Persistence & Registry Forensics', 'Run keys, Scheduled Tasks, WMI subscriptions, and UserAssist/Shellbags.', 'left', 'WINDOWS DFIR', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Reconstruct Lateral Movement from EVTX Logs', 'Correlate 4624 Type 3/10, 4672, and 7045 across two Windows hosts.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Prove Execution of a Deleted Tool', 'Parse Prefetch + Amcache + Shimcache with Zimmerman tools.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '5. Linux Host Forensics & Triage',
          'journald/auth.log/wtmp/btmp, cron/systemd persistence, /proc deleted binaries, SSH keys, and UAC.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'LINUX DFIR',
          [
            st('Linux Login & Auth Artifacts', '/var/log/auth.log, wtmp (last), btmp (lastb), and ~/.bash_history / .zsh_history.', 'left', 'LINUX DFIR', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Linux Persistence Locations', 'systemd units/timers, /etc/cron*, ~/.ssh/authorized_keys, ld.so.preload.', 'left', 'LINUX DFIR', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Live /proc Forensics', 'Recovering deleted-but-running malware via /proc/<pid>/exe and inspecting maps.', 'left', 'LINUX DFIR', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run a Live Linux Triage Collection (UAC)', 'Gather volatile state, persistence, and logs from a compromised VM.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Recover a Deleted Running Binary from /proc', 'Copy /proc/<pid>/exe, hash it, and trace its parent systemd/cron unit.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '6. Network & Packet Forensics (PCAP / Zeek)',
          'Extracting HTTP/SMB files, C2 beaconing patterns, DNS tunneling, TLS JA3/SNI, and Zeek logs.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'NETWORK DFIR',
          [
            st('Carving Payloads from PCAPs', 'Exporting HTTP objects, SMB transfers, and unencrypted scripts in Wireshark.', 'left', 'NETWORK DFIR', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Detecting Beaconing & DNS Tunneling', 'Regular jittered intervals, high-entropy subdomains, and long TXT responses.', 'left', 'NETWORK DFIR', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Zeek Logs for Scalable PCAP Triage', 'Using conn.log, dns.log, http.log, and ssl.log (SNI/JA3) over raw packets.', 'left', 'NETWORK DFIR', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Carve & Hash a Malware Dropper from PCAP', 'Extract staged payload from HTTP stream and identify C2 domain.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Spot C2 Beaconing in Zeek conn.log', 'Group outbound connections by dst_ip + regular inter-arrival times.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '7. Super-Timeline Construction (Plaso / Timesketch)',
          'Normalizing UTC timestamps across disk, memory, EVTX, browser, and network into one unified timeline.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'TIMELINES',
          [
            st('UTC Normalization & Clock Skew', 'Converting all logs and artifacts to UTC and noting NTP drift.', 'left', 'TIMELINES', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Plaso (log2timeline) & Timesketch', 'Generating and filtering multi-source timelines around pivot timestamps.', 'left', 'TIMELINES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Pivoting Around Initial Access & Lateral Hops', 'Building a concise mini-timeline of attacker actions without 1M noise rows.', 'left', 'TIMELINES', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Build & Filter a Plaso Timeline in Timesketch', 'Isolate the 2-hour intrusion window from initial phish to exfiltration.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Deliver a Structured Forensic Incident Report', 'Summarize root cause, timeline, IOCs, affected hosts, and containment.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 2 · Should Master', 'Important DFIR breadth: malware triage, browser/email forensics, cloud/SaaS forensics, and Velociraptor live response.', [
        tp(
          '8. Malware Triage & YARA Rule Authoring',
          'Static triage (PE/ELF headers, strings, imports, entropy), safe dynamic sandboxing, and YARA signatures.',
          { difficulty: 'intermediate', hours: 3, badge: 'recommended' },
          'MALWARE TRIAGE',
          [
            st('Safe Static Malware Triage', 'Hashes, PE/ELF sections, high entropy (packing), suspicious API imports, and strings.', 'left', 'MALWARE TRIAGE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Deobfuscating Scripts (PowerShell / JS / VBS)', 'Decoding Base64/UTF-16LE, XOR, and IEX download cradles safely.', 'left', 'MALWARE TRIAGE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Writing High-Signal YARA Rules', 'Combining unique strings, hex opcodes, and PE conditions without false positives.', 'left', 'MALWARE TRIAGE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Deobfuscate an Encoded PowerShell Dropper', 'Extract C2 URLs and write a YARA rule matching the family.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Triage a Packed Sample in FlareVM/REMnux', 'Inspect imports, sections, and sandbox network/file indicators.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '9. Browser, Email & Phishing Forensics',
          'Chrome/Edge/Firefox SQLite History/Downloads/Cookies, Zone.Identifier ADS, and BEC mailbox audit logs.',
          { difficulty: 'beginner', hours: 2.5, badge: 'recommended' },
          'USER ARTIFACTS',
          [
            st('Browser SQLite Artifacts & Zone.Identifier', 'Tracing Mark-of-the-Web (HostUrl/ReferrerUrl) on downloaded payloads.', 'left', 'USER ARTIFACTS', { difficulty: 'beginner', hours: 0.75, badge: 'recommended' }),
            st('Email Headers & M365/Workspace Audit Logs', 'Spotting malicious inbox rules (auto-forward/delete), OAuth grants, and AiTM logins.', 'left', 'USER ARTIFACTS', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('LNK, ISO & Archive Staging Artifacts', 'Analyzing shortcut targets and archive extraction paths.', 'left', 'USER ARTIFACTS', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Trace Initial Download via Browser DB + Zone.Identifier', 'Link downloaded zip to exact phishing URL and execution time.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'recommended' }),
            st('Hunt BEC Persistence in SaaS Audit Logs', 'Find rogue forwarding rules and suspicious OAuth token grants.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '10. Cloud, Container & Kubernetes Forensics',
          'CloudTrail/Activity Log correlation, EBS forensic mounting, compromised container diff/logs, and K8s audit logs.',
          { difficulty: 'advanced', hours: 2.5, badge: 'recommended' },
          'CLOUD DFIR',
          [
            st('Cloud Control-Plane Forensics', 'Tracing AssumeRole chains, IAM key creation, and S3 GetObject exfiltration.', 'left', 'CLOUD DFIR', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Container Ephemeral Evidence Preservation', 'Using docker diff/commit/checkpoint and K8s audit logs before pod eviction.', 'left', 'CLOUD DFIR', { difficulty: 'advanced', hours: 0.75, badge: 'recommended' }),
            st('Forensic Snapshot Mounting in Cloud', 'Attaching read-only EBS/PD snapshots to a clean forensic analyst VM.', 'left', 'CLOUD DFIR', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Reconstruct an S3 Exfiltration Incident', 'Trace initial SSRF/key leak through CloudTrail to bulk GetObject calls.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Inspect a Compromised Container Overlay Diff', 'Capture running process state and filesystem diff before termination.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '11. Fleet Live Response (Velociraptor / KAPE)',
          'Artifact-based targeted collection at scale, VQL hunting across 1,000 hosts, and automated triage.',
          { difficulty: 'intermediate', hours: 2.5, badge: 'recommended' },
          'FLEET DFIR',
          [
            st('Targeted Collection vs Full Disk Imaging', 'Why grabbing $MFT, EVTX, Registry, and Prefetch in 2 minutes beats 2TB images.', 'left', 'FLEET DFIR', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Velociraptor VQL Fleet Hunts', 'Sweeping 500 endpoints for a YARA match, scheduled task, or C2 IP.', 'left', 'FLEET DFIR', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Remote Host Quarantine & Triage', 'Isolating compromised endpoints while keeping forensic agent channel open.', 'left', 'FLEET DFIR', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Run a KAPE / Velociraptor Triage Collection', 'Collect core Windows/Linux artifacts in under 3 minutes.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'recommended' }),
            st('Write a VQL Hunt Query', 'Sweep lab endpoints for a specific persistence registry key and hash.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
        tp(
          '12. Ransomware & Extortion Investigation',
          'Identifying patient zero, Cobalt Strike/RMM abuse, shadow copy deletion, and exfiltration vs encryption.',
          { difficulty: 'advanced', hours: 2.5, badge: 'learn_anytime' },
          'RANSOMWARE DFIR',
          [
            st('Tracing Patient Zero & Dwell Time', 'Finding initial VPN/phish entry weeks before encryption day.', 'left', 'RANSOMWARE DFIR', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Living-off-the-Land & RMM Tool Abuse', 'Detecting legitimate AnyDesk/ScreenConnect/PsExec used by attackers.', 'left', 'RANSOMWARE DFIR', { difficulty: 'intermediate', hours: 0.75, badge: 'learn_anytime' }),
            st('Proving Whether Data Was Exfiltrated', 'Checking rclone/Mega/WinSCP artifacts, firewall bytes, and NTFS reads.', 'left', 'RANSOMWARE DFIR', { difficulty: 'advanced', hours: 0.75, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Investigate a Simulated Ransomware Case', 'Determine entry vector, lateral path, and whether exfiltration occurred.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'learn_anytime' }),
            st('Build an IOC & Eradication Checklist', 'Cover RMM removal, AD KRBTGT reset, and clean-room rebuild.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
      ], { badge: 'recommended' }),
      mod('Tier 3 · Good to Know / Advanced', 'Specialized DFIR: mobile forensics, macOS artifacts, anti-forensics detection, and full DFIR capstone.', [
        tp(
          '13. macOS Forensic Artifacts',
          'Unified Logs, FSEvents, Quarantine/Gatekeeper DB, LaunchAgents/Daemons, and TCC permissions.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'MACOS DFIR',
          [
            st('macOS Unified Logs & FSEvents', 'Querying log show predicates and historical file changes in .fseventsd.', 'left', 'MACOS DFIR', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Persistence (LaunchAgents/Daemons) & Gatekeeper', 'Inspecting /Library/Launch* plists and com.apple.quarantine xattrs.', 'left', 'MACOS DFIR', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('TCC.db & Privacy Access Auditing', 'Checking which binaries were granted screen, disk, or camera access.', 'left', 'MACOS DFIR', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Audit macOS Persistence & Quarantine Events', 'Inspect LaunchAgents, login items, and quarantine SQLite DB.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Query Unified Logs for Auth & Exec Events', 'Filter sudo, SSH, and Gatekeeper bypass events.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '14. Mobile Device Forensics Basics',
          'Logical vs physical extraction, Android ADB/backup/SQLite, iOS sysdiagnose/KnowledgeC, and spyware checks.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'MOBILE DFIR',
          [
            st('Extraction Tiers & Encryption Barriers', 'BFU vs AFU states, File-Based Encryption, and legal preservation.', 'left', 'MOBILE DFIR', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Android & iOS Diagnostic Artifacts', 'iOS sysdiagnose, shutdown.log, KnowledgeC, and Android bugreports/logcat.', 'left', 'MOBILE DFIR', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Detecting Mobile Spyware Indicators (MVT)', 'Using Mobile Verification Toolkit against backups/sysdiagnose for Pegasus-style IOCs.', 'left', 'MOBILE DFIR', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Inspect an iOS Sysdiagnose / Android Bugreport', 'Extract network/process/app-usage timelines using MVT or parsers.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Parse Mobile SQLite App Databases', 'Correlate WAL/journal uncommitted records with main DB rows.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '15. Anti-Forensics & Log Tampering Detection',
          'Event log clearing (1102/104), timestomping, in-memory-only execution, and encrypted/wiped artifacts.',
          { difficulty: 'advanced', hours: 2, badge: 'alternative' },
          'ANTI-FORENSICS',
          [
            st('Detecting Log Clearing & Service Tampering', 'Event ID 1102/104, truncated /var/log files, and disabled EDR services.', 'left', 'ANTI-FORENSICS', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Fileless / In-Memory Execution Traces', 'Why fileless malware still leaves Event 4104, Prefetch/Amcache, and RAM traces.', 'left', 'ANTI-FORENSICS', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Secure Wipe & Residual Traces', 'Spotting SDelete/shred execution in MFT/Prefetch and $UsnJrnl gaps.', 'left', 'ANTI-FORENSICS', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Spot 3 Anti-Forensic Tricks in a Lab Image', 'Identify cleared EVTX, timestomped executable, and hidden ADS payload.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.75, badge: 'alternative' }),
            st('Recover Clues From $UsnJrnl After Log Clear', 'Reconstruct deleted staging directory names from USN records.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '16. Database & Application Log Forensics',
          'Web access/error logs, SQL query/audit logs, detecting SQLi/webshells, and forensic log parsing.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'APP & DB DFIR',
          [
            st('Hunting Webshells & Exploit Requests in HTTP Logs', 'Spotting POSTs to unusual .php/.jsp paths, anomalous User-Agents, and 500->200 flips.', 'left', 'APP & DB DFIR', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Database Audit & WAL Forensics', 'Tracing unauthorized SELECT/COPY/xp_cmdshell queries in DB logs.', 'left', 'APP & DB DFIR', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
            st('Time-Zone & Proxy Header Traps', 'Handling X-Forwarded-For spoofing vs true edge CDN client IP headers.', 'left', 'APP & DB DFIR', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Analyze an Apache/Nginx Compromise Log', 'Pinpoint the exact exploit request, webshell upload, and C2 commands.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Distinguish Real Attacker IP Behind CDN', 'Verify CF-Connecting-IP / trusted proxy chain vs spoofed XFF.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '17. Threat Intelligence & IOC Management (STIX/MISP)',
          'IOCs vs TTPs, false-positive vetting, MISP sharing, and enriching alerts with VirusTotal/OTX safely.',
          { difficulty: 'beginner', hours: 1.5, badge: 'alternative' },
          'CTI',
          [
            st('Operationalizing CTI Without Alert Fatigue', 'Expiring stale IP/domain IOCs and focusing on durable YARA/Sigma TTPs.', 'left', 'CTI', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('OPSEC During Malware Lookups', 'Uploading hashes only—never uploading confidential internal files to public sandboxes.', 'left', 'CTI', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('MISP & STIX/TAXII Basics', 'Structured threat sharing across SOC and industry ISACs.', 'left', 'CTI', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Extract & Vet IOCs from an Incident', 'Separate legitimate CDN/cloud IPs from true attacker infrastructure.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Draft a TLP-Tagged Threat Advisory', 'Share actionable YARA/Sigma rules and IOCs using TLP:AMBER.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '18. Automating DFIR Parsing with Python',
          'Scripting evtx/sqlite/json/pcap triage parsers, IOC sweepers, and repeatable artifact extractors.',
          { difficulty: 'intermediate', hours: 2, badge: 'alternative' },
          'DFIR PYTHON',
          [
            st('Parsing EVTX, SQLite & JSONL at Scale', 'Using python-evtx, sqlite3, and DuckDB to query gigabytes of logs fast.', 'left', 'DFIR PYTHON', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Automating IOC Extraction & Enrichment', 'Defanging URLs/IPs ([.]) and deduping hashes cleanly.', 'left', 'DFIR PYTHON', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
            st('Building Repeatable Triage Notebooks', 'Documenting forensic queries in reproducible Jupyter/Markdown scripts.', 'left', 'DFIR PYTHON', { difficulty: 'beginner', hours: 0.5, badge: 'alternative' }),
          ],
          'PRACTICE',
          [
            st('Write a Python EVTX + Log IOC Sweeper', 'Scan 100k events for suspicious logons and PowerShell flags in <5s.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.75, badge: 'alternative' }),
            st('Query Multi-GB Zeek JSON Logs with DuckDB', 'Find anomalous outbound byte transfers in one SQL query.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'alternative' }),
          ]
        ),
        tp(
          '19. Legal, Privacy & Chain-of-Custody Readiness',
          'Preservation holds, attorney-client privilege, GDPR/breach notification clocks, and courtroom clarity.',
          { difficulty: 'beginner', hours: 1.5, badge: 'learn_anytime' },
          'LEGAL & PRIVACY',
          [
            st('Fact vs Inference in Forensic Reports', 'Stating strictly what artifacts prove vs hypotheses clearly labeled.', 'left', 'LEGAL & PRIVACY', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Minimizing Collateral PII Exposure', 'Handling employee/customer PII discovered on imaged workstations carefully.', 'left', 'LEGAL & PRIVACY', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Preservation & Litigation Hold Basics', 'Suspending auto-purge/retention deletion on relevant cloud logs immediately.', 'left', 'LEGAL & PRIVACY', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ],
          'PRACTICE',
          [
            st('Review a Draft DFIR Report for Overclaiming', 'Rewrite unsupported "hacker definitely..." statements into artifact-backed facts.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
            st('Create a Breach Evidence Preservation Checklist', 'Cover cloud logs, IdP, EDR, email, and VM snapshots.', 'right', 'PRACTICE', { difficulty: 'beginner', hours: 0.5, badge: 'learn_anytime' }),
          ]
        ),
        tp(
          '20. Multi-Artifact Intrusion Investigation Capstone',
          'Investigate a realistic breach bundle (disk image/MFT + RAM dump + EVTX + PCAP), build a unified timeline, extract IOCs/YARA, and write the final report.',
          { difficulty: 'advanced', hours: 4, badge: 'recommended' },
          'CAPSTONE',
          [
            st('Disk, Registry & Event Log Correlation', 'Trace initial phish/exploit, execution artifacts, and persistence.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1.25, badge: 'recommended' }),
            st('Memory & PCAP Payload Extraction', 'Analyze Volatility dump, carve C2 traffic, and write YARA detection.', 'left', 'CAPSTONE', { difficulty: 'advanced', hours: 1.25, badge: 'recommended' }),
            st('Super-Timeline & Executive DFIR Report', 'Deliver UTC timeline, IOC table, root cause, and eradication plan.', 'left', 'CAPSTONE', { difficulty: 'intermediate', hours: 1, badge: 'recommended' }),
          ],
          'PRACTICE',
          [
            st('Solve Full Blue-Team Intrusion Challenge', 'Answer 10 forensic questions backed by exact artifact hashes & offsets.', 'right', 'PRACTICE', { difficulty: 'advanced', hours: 1, badge: 'recommended' }),
            st('Deliver Complete DFIR Case Report + YARA', 'Present timeline, attacker TTPs (ATT&CK), and containment recommendations.', 'right', 'PRACTICE', { difficulty: 'intermediate', hours: 0.5, badge: 'recommended' }),
          ]
        ),
      ], { badge: 'alternative' }),
    ],
  }),
];
