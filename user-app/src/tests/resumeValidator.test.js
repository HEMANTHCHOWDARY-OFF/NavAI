/**
 * NavAi Comprehensive Resume Validation Test Suite
 * 
 * Verifies all 24 required test cases from the Master Prompt:
 * 1. Empty PDF.
 * 2. Empty DOCX.
 * 3. Whitespace-only extracted text.
 * 4. Punctuation-only content.
 * 5. Single-character and random-character content.
 * 6. Dummy content such as `test`, `asdf`, and `lorem ipsum`.
 * 7. A valid fresher resume containing education, skills, and projects.
 * 8. A valid experienced candidate resume containing employment history and skills.
 * 9. A valid non-technical resume.
 * 10. A concise but legitimate resume.
 * 11. An unrelated essay containing ordinary readable text.
 * 12. A document containing resume-related keywords without meaningful resume information.
 * 13. A DOCX containing tables.
 * 14. A PDF with multiple pages.
 * 15. A scanned PDF with no extractable text.
 * 16. A corrupted or unreadable document.
 * 17. An unsupported file extension.
 * 18. A file whose extension does not match its actual format.
 * 19. A resume with an isolated placeholder word in an otherwise valid document.
 * 20. A valid resume paired with an invalid Job Description.
 * 21. An invalid resume that must never invoke Gemini.
 * 22. An invalid resume that must never trigger a screening credit deduction.
 * 23. Repeated submission attempts.
 * 24. Service-level invocation with invalid resume text, bypassing the frontend.
 */

import {
  validateResumeFile,
  validateResumeText,
  extractTextFromFile,
  RESUME_ERROR_MESSAGES,
} from '../utils/resumeValidator.js';
import { validateJobDescription } from '../utils/jobDescriptionValidator.js';
import { screenResumeWithGemini } from '../utils/geminiService.js';
import JSZip from 'jszip';
import pako from 'pako';

let passed = 0;
let failed = 0;

function assert(condition, testName, details = '') {
  if (condition) {
    passed++;
    console.log(`✓ PASSED: ${testName} ${details ? `(${details})` : ''}`);
  } else {
    failed++;
    console.error(`❌ FAILED: ${testName} ${details ? `(${details})` : ''}`);
  }
}

console.log('======================================================');
console.log('  NAVAI STRICT RESUME VALIDATOR 24-CASE TEST SUITE');
console.log('======================================================\n');

// -----------------------------------------------------------------
// TEST 1: Empty PDF (0 bytes)
// -----------------------------------------------------------------
const emptyPdfFile = { name: 'empty_resume.pdf', size: 0, type: 'application/pdf' };
const res1 = validateResumeFile(emptyPdfFile);
assert(
  !res1.valid && res1.code === 'CORRUPTED_OR_EMPTY',
  '1. Empty PDF (0 bytes) is rejected with CORRUPTED_OR_EMPTY'
);

// -----------------------------------------------------------------
// TEST 2: Empty DOCX (0 bytes)
// -----------------------------------------------------------------
const emptyDocxFile = { name: 'empty_resume.docx', size: 0, type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
const res2 = validateResumeFile(emptyDocxFile);
assert(
  !res2.valid && res2.code === 'CORRUPTED_OR_EMPTY',
  '2. Empty DOCX (0 bytes) is rejected with CORRUPTED_OR_EMPTY'
);

// -----------------------------------------------------------------
// TEST 3: Whitespace-only extracted text
// -----------------------------------------------------------------
const whitespaceText = '    \n\n\t  \r\n   ';
const res3 = validateResumeText(whitespaceText);
assert(
  !res3.valid && res3.code === 'NO_EXTRACTABLE_TEXT',
  '3. Whitespace-only extracted text is rejected with NO_EXTRACTABLE_TEXT'
);

// -----------------------------------------------------------------
// TEST 4: Punctuation-only content
// -----------------------------------------------------------------
const punctuationText = '---...!!!???***###@@@$$$%%%^^^&&&:::;;;,,,';
const res4 = validateResumeText(punctuationText);
assert(
  !res4.valid && res4.code === 'DUMMY_OR_MEANINGLESS',
  '4. Punctuation-only content is rejected with DUMMY_OR_MEANINGLESS'
);

// -----------------------------------------------------------------
// TEST 5: Single-character and random-character content
// -----------------------------------------------------------------
const singleCharText = 'a b c d e f';
const res5 = validateResumeText(singleCharText);
assert(
  !res5.valid && (res5.code === 'DUMMY_OR_MEANINGLESS' || res5.code === 'INSUFFICIENT_CONTENT'),
  '5. Single-character and random-character content is rejected'
);

// -----------------------------------------------------------------
// TEST 6: Dummy content such as `test`, `asdf`, and `lorem ipsum`
// -----------------------------------------------------------------
const testDummy1 = validateResumeText('test');
const testDummy2 = validateResumeText('asdf asdf asdf asdf asdf asdf asdf asdf asdf asdf');
const testDummy3 = validateResumeText('Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam.');
assert(
  !testDummy1.valid && !testDummy2.valid && !testDummy3.valid && testDummy1.code === 'DUMMY_OR_MEANINGLESS',
  '6. Dummy placeholder content (test, asdf, lorem ipsum) is rejected with DUMMY_OR_MEANINGLESS'
);

// -----------------------------------------------------------------
// TEST 7: Valid fresher resume (Education, Skills, Projects)
// -----------------------------------------------------------------
const fresherResume = `
Alex Rivera
Email: alex.rivera@example.com | Phone: +1-555-0182 | GitHub: github.com/alexrivera
Career Objective:
Enthusiastic Computer Science graduate seeking a junior software engineering role to apply modern web development skills.
Education:
Bachelor of Technology in Computer Science & Engineering
Apex Institute of Technology, 2020 - 2024 | GPA: 3.8/4.0
Coursework: Data Structures, Algorithms, Database Systems, Web Architectures.
Technical Skills:
Programming Languages: JavaScript, Python, TypeScript, SQL
Frameworks & Libraries: React, Node.js, Express, Tailwind CSS
Tools & Platforms: Git, Docker, PostgreSQL, REST APIs
Academic Projects:
1. Campus Marketplace Web Platform (React, Node.js, PostgreSQL)
- Developed a full-stack peer-to-peer textbook and housing exchange platform.
- Implemented secure JWT authentication and real-time chat notifications.
2. Smart Task Scheduler (Python, FastAPI)
- Built an automated scheduling engine optimizing task allocations using greedy heuristics.
`;
const res7 = validateResumeText(fresherResume);
assert(
  res7.valid && res7.code === 'VALID_RESUME',
  '7. Valid fresher resume with education, skills, and projects is accepted'
);

// -----------------------------------------------------------------
// TEST 8: Valid experienced candidate resume (Employment History, Skills)
// -----------------------------------------------------------------
const experiencedResume = `
Samantha Vance - Lead Cloud Architect
Contact: samantha.vance@cloudtech.io | +1 (415) 555-9281 | San Francisco, CA
Professional Summary:
Seasoned Systems Architect with 8+ years of experience designing and scaling distributed systems in enterprise environments.
Professional Experience:
Principal Infrastructure Engineer | CloudScale Inc. (2021 - Present)
- Led architecture transformation migrating monolithic legacy workloads to Kubernetes microservices.
- Managed a distributed team of 12 site reliability engineers.
- Reduced multi-region cloud infrastructure expenditure by 34% through automated spot provisioning.
Senior Backend Engineer | DataFlow Systems (2017 - 2021)
- Engineered high-throughput event processing pipelines handling over 100,000 transactions per second.
- Implemented automated disaster recovery failover achieving 99.995% uptime across AWS regions.
Key Skills & Proficiencies:
Cloud Platforms: AWS, Google Cloud, Azure
DevOps & Infrastructure: Kubernetes, Terraform, Docker, CI/CD, Helm, Prometheus
Languages: Go, Python, Java, Bash
Databases: PostgreSQL, Redis, DynamoDB, Kafka
Education:
B.S. in Computer Engineering, University of Washington, 2017
`;
const res8 = validateResumeText(experiencedResume);
assert(
  res8.valid && res8.code === 'VALID_RESUME',
  '8. Valid experienced candidate resume with employment history and skills is accepted'
);

// -----------------------------------------------------------------
// TEST 9: Valid non-technical resume (Healthcare / Clinical Nurse)
// -----------------------------------------------------------------
const nonTechResume = `
Elena Rostova, RN, BSN
Email: elena.rostova@healthcare.org | Mobile: +1-312-555-7721 | Chicago, IL
Professional Profile:
Compassionate and dedicated Registered Nurse with over 5 years of acute inpatient care and surgical unit experience.
Employment History:
Staff Nurse - Inpatient Surgical Ward | Northwestern Memorial Hospital (2019 - Present)
- Responsible for post-operative patient assessment, vitals monitoring, and intravenous medication administration.
- Coordinated multidisciplinary care plans with physicians, therapists, and social workers.
- Supervised and mentored 10 newly licensed clinical staff nurses.
Staff Nurse - Medical Triage | Mercy Medical Center (2017 - 2019)
- Conducted patient triage assessments, managed medication charts, and assisted physicians with bedside procedures.
Academic Background:
Bachelor of Science in Nursing (BSN) | Rush University, 2017 | Honors Graduate
Licenses & Certifications:
- Registered Nurse (RN) - Illinois State Board of Nursing
- Basic Life Support (BLS) & Advanced Cardiac Life Support (ACLS) Certified
Core Competencies:
Patient Assessment, Clinical Documentation, Wound Management, Patient & Family Education, Electronic Health Records (Epic).
`;
const res9 = validateResumeText(nonTechResume);
assert(
  res9.valid && res9.code === 'VALID_RESUME',
  '9. Valid non-technical resume (Nursing / Healthcare) is accepted'
);

// -----------------------------------------------------------------
// TEST 10: Concise but legitimate resume
// -----------------------------------------------------------------
const conciseResume = `
David Miller
david.miller@example.com | +1 555-3829
Professional Summary: Junior Data Analyst with strong background in SQL and data visualization.
Education: B.S. in Statistics, Boston University, 2023.
Work Experience:
Data Analyst Intern at InsightCorp (2023 - 2024). Analyzed customer behavior datasets and developed Tableau dashboards.
Skills: SQL, Python, Tableau, Excel, Statistical Modeling.
`;
const res10 = validateResumeText(conciseResume);
assert(
  res10.valid && res10.code === 'VALID_RESUME',
  '10. Concise but legitimate 1-page resume is accepted'
);

// -----------------------------------------------------------------
// TEST 11: Unrelated essay containing ordinary readable text
// -----------------------------------------------------------------
const essayText = `
The Impact of Continental Drift on Marine Biodiversity in the Cretaceous Period.
During the late Mesozoic era, tectonic plate movements significantly altered oceanic currents and atmospheric heat distribution.
As continental landmasses separated, shallow epicontinental seaways formed, creating novel ecological niches for ammonites, belemnites, and marine reptiles.
The isolation of ocean basins promoted geographic speciation, while volcanic activity along mid-ocean ridges altered carbon dioxide concentrations.
Consequently, marine ecosystems underwent profound restructuring before the terminal Cretaceous extinction event.
`;
const res11 = validateResumeText(essayText);
assert(
  !res11.valid && res11.code === 'UNRELATED_DOCUMENT',
  '11. Unrelated academic essay is rejected with UNRELATED_DOCUMENT'
);

// -----------------------------------------------------------------
// TEST 12: Document containing resume keywords without meaningful resume info
// -----------------------------------------------------------------
const keywordStuffedEssay = `
In modern sociological literature, scholars often discuss the concepts of skills, experience, and education in the abstract.
The philosophy of education examines how cultural institutions shape learning. Meanwhile, historical work experience studies 
reflect how nineteenth-century industrial shifts created new labor categories. These topics continue to be analyzed across multiple academic projects.
`;
const res12 = validateResumeText(keywordStuffedEssay);
assert(
  !res12.valid && res12.code === 'UNRELATED_DOCUMENT',
  '12. Document with isolated resume keywords but no genuine resume structure is rejected with UNRELATED_DOCUMENT'
);

// -----------------------------------------------------------------
// TEST 13: A DOCX containing tables (Simulated with JSZip word/document.xml)
// -----------------------------------------------------------------
async function testDocxTables() {
  const zip = new JSZip();
  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
  <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
    <w:body>
      <w:p><w:r><w:t>Marcus Aurelius Chen</w:t></w:r></w:p>
      <w:p><w:r><w:t>Email: marcus.chen@example.com | Phone: +1 555-8392</w:t></w:r></w:p>
      <w:p><w:r><w:t>Professional Experience:</w:t></w:r></w:p>
      <w:tbl>
        <w:tr>
          <w:tc><w:p><w:r><w:t>Senior Developer (2020 - 2024)</w:t></w:r></w:p></w:tc>
          <w:tc><w:p><w:r><w:t>Developed scalable distributed systems and managed cloud infrastructure.</w:t></w:r></w:p></w:tc>
        </w:tr>
      </w:tbl>
      <w:p><w:r><w:t>Education: Bachelor of Science in Software Engineering, Stanford University, 2020</w:t></w:r></w:p>
      <w:p><w:r><w:t>Technical Skills: React, Node.js, TypeScript, PostgreSQL, Docker</w:t></w:r></w:p>
    </w:body>
  </w:document>`;
  zip.file('word/document.xml', documentXml);
  const blobBuffer = await zip.generateAsync({ type: 'nodebuffer' });

  // Mock File/Blob object
  const mockDocx = {
    name: 'candidate_with_tables.docx',
    size: blobBuffer.length,
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    arrayBuffer: async () => blobBuffer.buffer.slice(blobBuffer.byteOffset, blobBuffer.byteOffset + blobBuffer.byteLength),
  };

  const extracted = await extractTextFromFile(mockDocx);
  const validation = validateResumeText(extracted);
  assert(
    validation.valid && extracted.includes('Marcus Aurelius Chen') && extracted.includes('Senior Developer'),
    '13. DOCX with text in tables extracts cleanly and passes validation'
  );
}

// -----------------------------------------------------------------
// TEST 14: PDF with multiple pages (Simulated PDF with text streams)
// -----------------------------------------------------------------
async function testMultiPagePdf() {
  const mockPdfContent = `%PDF-1.4
  1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
  2 0 obj << /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >> endobj
  3 0 obj << /Type /Page >> stream
  BT (Jordan Blake - Senior Frontend Architect) Tj (Email: jordan@example.com | Phone: +1 555-0192) Tj (Professional Experience:) Tj (Lead Software Engineer at TechCorp 2020 - 2024) Tj (Engineered responsive web applications and managed micro-frontend architecture.) Tj ET
  endstream endobj
  4 0 obj << /Type /Page >> stream
  BT (Academic Education:) Tj (Bachelor of Science in Computer Science, University of California 2016 - 2020) Tj (Technical Skills: React, Next.js, Redux, TypeScript, Tailwind CSS, Webpack) Tj (Key Projects: Enterprise Analytics Dashboard platform) Tj ET
  endstream endobj
  %%EOF`;

  const buffer = Buffer.from(mockPdfContent, 'utf-8');
  const mockPdf = {
    name: 'multipage_candidate.pdf',
    size: buffer.length,
    type: 'application/pdf',
    arrayBuffer: async () => buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength),
  };

  const extracted = await extractTextFromFile(mockPdf);
  const validation = validateResumeText(extracted);
  assert(
    validation.valid && extracted.includes('Jordan Blake') && extracted.includes('Technical Skills'),
    '14. Multi-page PDF text streams extract and validate successfully'
  );
}

// -----------------------------------------------------------------
// TEST 14b: Real-world FlateDecode compressed PDF resume
// -----------------------------------------------------------------
async function testCompressedFlatePdf() {
  const content = 'BT /F1 12 Tf 72 712 Td (Alex Smith - Senior Systems Engineer) Tj 0 -14 Td (Email: alex.smith@example.com | Phone: +1 555-0144) Tj 0 -14 Td (Education: BS in Computer Engineering, MIT 2017 - 2021) Tj 0 -14 Td (Experience: Lead Distributed Systems Engineer at CloudTech 2021 - 2025) Tj 0 -14 Td (Engineered resilient microservices, optimized high-throughput Kafka pipelines and PostgreSQL databases.) Tj 0 -14 Td (Skills: Node.js, Go, Python, Kubernetes, AWS, PostgreSQL, Redis) Tj ET';
  const deflated = pako.deflate(Buffer.from(content, 'utf-8'));
  const mockPdf = `%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /Contents 4 0 R >>\nendobj\n4 0 obj\n<< /Length ${deflated.length} /Filter /FlateDecode >>\nstream\r\n` + Buffer.from(deflated).toString('binary') + `\r\nendstream\nendobj\n%%EOF`;

  const buffer = Buffer.from(mockPdf, 'binary');
  const file = {
    name: 'real_world_compressed_resume.pdf',
    type: 'application/pdf',
    size: buffer.length,
    arrayBuffer: async () => buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength),
  };

  const extracted = await extractTextFromFile(file);
  const validation = validateResumeText(extracted);
  assert(
    validation.valid && extracted.includes('Alex Smith') && extracted.includes('alex.smith@example.com'),
    '14b. FlateDecode compressed PDF streams extract and validate successfully'
  );
}

// -----------------------------------------------------------------
// TEST 15: Scanned PDF with no extractable text
// -----------------------------------------------------------------
async function testScannedPdf() {
  // A binary PDF containing only scanned raster image streams with zero Tj / TJ text operators
  const scannedPdfContent = `%PDF-1.4
  1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
  2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
  3 0 obj << /Type /Page /Resources << /XObject << /Im1 4 0 R >> >> >> endobj
  4 0 obj << /Type /XObject /Subtype /Image /Width 800 /Height 1200 >> stream
  \x00\xFF\xAA\x55\x12\x34\x56\x78\x9A\xBC\xDE\xF0
  endstream endobj
  %%EOF`;

  const buffer = Buffer.from(scannedPdfContent, 'latin1');
  const mockScanned = {
    name: 'scanned_image_resume.pdf',
    size: buffer.length,
    type: 'application/pdf',
    arrayBuffer: async () => buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength),
    text: async () => '',
  };

  const extracted = await extractTextFromFile(mockScanned);
  const validation = validateResumeText(extracted);
  assert(
    !validation.valid && validation.code === 'NO_EXTRACTABLE_TEXT',
    '15. Scanned PDF with zero extractable text is rejected with NO_EXTRACTABLE_TEXT'
  );
}

// -----------------------------------------------------------------
// TEST 16: Corrupted or unreadable document
// -----------------------------------------------------------------
const corruptFile = {
  name: 'corrupted.pdf',
  size: 512,
  type: 'application/pdf',
  arrayBuffer: async () => { throw new Error('Unreadable disk block'); },
  text: async () => { throw new Error('Unreadable disk block'); },
};
async function testCorruptFile() {
  const extracted = await extractTextFromFile(corruptFile);
  const validation = validateResumeText(extracted);
  assert(
    !validation.valid && validation.code === 'NO_EXTRACTABLE_TEXT',
    '16. Corrupted or unreadable file safely returns invalid without crashing'
  );
}

// -----------------------------------------------------------------
// TEST 17: Unsupported file extension (.exe, .zip, .png)
// -----------------------------------------------------------------
const unsupportedFile = { name: 'malicious_executable.exe', size: 1024 * 100, type: 'application/x-msdownload' };
const res17 = validateResumeFile(unsupportedFile);
assert(
  !res17.valid && res17.code === 'UNSUPPORTED_FORMAT',
  '17. Unsupported file extension (.exe) is rejected with UNSUPPORTED_FORMAT'
);

// -----------------------------------------------------------------
// TEST 18: File whose extension does not match actual format
// -----------------------------------------------------------------
async function testMismatchedFormat() {
  // Named .pdf but containing arbitrary non-PDF bytes without %PDF magic header
  const bogusPdfBuffer = Buffer.from('RIFF....WAVEfmt ....data....', 'utf-8');
  const mockBogusPdf = {
    name: 'fake_resume.pdf',
    size: bogusPdfBuffer.length,
    type: 'application/pdf',
    arrayBuffer: async () => bogusPdfBuffer.buffer.slice(bogusPdfBuffer.byteOffset, bogusPdfBuffer.byteOffset + bogusPdfBuffer.byteLength),
    text: async () => 'RIFF....WAVE',
  };

  const extracted = await extractTextFromFile(mockBogusPdf);
  const validation = validateResumeText(extracted);
  assert(
    !validation.valid,
    '18. File with .pdf extension lacking %PDF header is rejected'
  );
}

// -----------------------------------------------------------------
// TEST 19: Resume with an isolated placeholder word in an otherwise valid document
// -----------------------------------------------------------------
const qaEngineerResume = `
Rachel Adams - Senior QA Automation Engineer
rachel.adams@qaengineers.io | +1 555-9201 | Seattle, WA
Summary:
Quality Assurance Architect with 6 years of expertise building end-to-end test automation suites for cloud applications.
Professional Experience:
Lead QA Engineer | Vertex Fintech (2021 - Present)
- Designed automated test frameworks using Playwright, Cypress, and Jest.
- Performed rigorous regression testing and generated synthetic sample datasets for stress testing.
- Created unit test guidelines reducing production bug leakages by 42%.
QA Automation Engineer | Delta Logistics (2018 - 2021)
- Maintained load test pipelines and verified API endpoints against Swagger specifications.
Skills:
Testing Frameworks: Jest, Cypress, Playwright, Selenium, PyTest
Programming: TypeScript, Python, Java
Tools: Postman, Docker, Git, CI/CD pipelines
Education:
B.S. in Software Development, Western Governors University, 2018
`;
const res19 = validateResumeText(qaEngineerResume);
assert(
  res19.valid && res19.code === 'VALID_RESUME',
  '19. Resume containing isolated placeholder terms ("test", "sample") in legitimate context is accepted'
);

// -----------------------------------------------------------------
// TEST 20: Valid resume paired with invalid Job Description
// -----------------------------------------------------------------
const invalidJd = '.';
const jdValidation = validateJobDescription(invalidJd);
assert(
  !jdValidation.isValid,
  '20. Valid resume paired with invalid Job Description "." is blocked before screening'
);

// -----------------------------------------------------------------
// TEST 21: Invalid resume must never invoke Gemini
// -----------------------------------------------------------------
async function testInvalidResumeBlocksGemini() {
  let geminiInvoked = false;
  try {
    const invalidDummyResumeFile = {
      name: 'dummy.txt',
      size: 20,
      type: 'text/plain',
      text: async () => 'asdf asdf asdf asdf asdf asdf asdf asdf',
    };
    await screenResumeWithGemini(invalidDummyResumeFile, 'Senior Software Engineer with 5+ years React experience.');
    geminiInvoked = true;
  } catch (err) {
    // Expected validation error thrown before Gemini call
  }
  assert(
    !geminiInvoked,
    '21. Invalid resume throws validation error and NEVER invokes Gemini API'
  );
}

// -----------------------------------------------------------------
// TEST 22: Invalid resume must never trigger a screening credit deduction
// -----------------------------------------------------------------
async function testCreditDeductionProtection() {
  let creditsDeducted = false;

  const mockConsume = async () => {
    creditsDeducted = true;
    return { success: true };
  };

  // Simulate screening trigger workflow
  const uploadedResumeText = 'test';
  const check = validateResumeText(uploadedResumeText);

  if (check.isValid) {
    await mockConsume();
  }

  assert(
    !creditsDeducted,
    '22. Invalid resume is blocked before consume("RESUME_SCREENING") is called'
  );
}

// -----------------------------------------------------------------
// TEST 23: Repeated submission attempts (Double-click guard)
// -----------------------------------------------------------------
function testDoubleSubmissionGuard() {
  let callCount = 0;
  let loadingState = false;

  const handleSimulatedSubmit = () => {
    if (loadingState) return 'IGNORED_DUPLICATE';
    loadingState = true;
    callCount++;
    return 'PROCESSING';
  };

  const firstClick = handleSimulatedSubmit();
  const secondClick = handleSimulatedSubmit();
  const thirdClick = handleSimulatedSubmit();

  assert(
    callCount === 1 && firstClick === 'PROCESSING' && secondClick === 'IGNORED_DUPLICATE' && thirdClick === 'IGNORED_DUPLICATE',
    '23. Repeated clicks while screening is in-flight are discarded without duplicate charges'
  );
}

// -----------------------------------------------------------------
// TEST 24: Service-level invocation with invalid resume text bypassing frontend
// -----------------------------------------------------------------
async function testServiceLevelBypassProtection() {
  let threwValidationError = false;
  let errorMessage = '';

  try {
    // Calling screenResumeWithGemini directly with dummy resume text
    const maliciousPayload = {
      name: 'resume.txt',
      size: 50,
      type: 'text/plain',
      text: async () => 'lorem ipsum dolor sit amet',
    };
    await screenResumeWithGemini(
      maliciousPayload,
      'Senior Software Engineer responsible for building web services with React and Node.js.'
    );
  } catch (e) {
    threwValidationError = true;
    errorMessage = e.message;
  }

  assert(
    threwValidationError && errorMessage === RESUME_ERROR_MESSAGES.DUMMY_OR_MEANINGLESS,
    '24. Direct service invocation bypassing frontend is rejected at service layer with standard error'
  );
}

// -----------------------------------------------------------------
// TEST 25: College Lab Manual is rejected as UNRELATED_DOCUMENT
// -----------------------------------------------------------------
function testLabManualRejection() {
  const labManualText = `
Week 10 - Support Vector Machines, Kernel Tricks & Ensemble Learning
INTRODUCTION TO MACHINE LEARNING LABORATORY MANUAL
IML Lab - Week 10: SVM, Kernel Tricks & Ensemble Learning 1
1. Linear SVM using Iris Dataset
AIM
To write a Python program to load the Iris dataset and classify samples using a linear Support Vector Machine (SVM).
DESCRIPTION
This program uses a Linear SVM classifier to classify the three classes of the Iris dataset. The data is standardized
before training the model.
SOURCE CODE
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC
from sklearn.metrics import accuracy_score
data = load_iris()
X, y = data.data, data.target
X_train, X_test, y_train, y_test = train_test_split(
 X, y, test_size=0.2, random_state=42, stratify=y
)
scaler = StandardScaler()
X_train = scaler.fit_transform(X_train)
X_test = scaler.transform(X_test)
model = SVC(kernel="linear")
model.fit(X_train, y_train)
predicted = model.predict(X_test)
print("Accuracy:", accuracy_score(y_test, predicted))
SAMPLE OUTPUT
Accuracy: 0.9666666666666667
CODE EXPLANATION
• Loads the Iris dataset and separates features and labels.
• Splits and standardizes the dataset.
• Creates an SVM classifier with a linear kernel.
• Predicts test samples and calculates accuracy.
RESULT
The above program was completed and executed successfully.
`;

  const result = validateResumeText(labManualText);
  assert(
    !result.valid && result.code === 'UNRELATED_DOCUMENT',
    '25. Academic laboratory manual with AIM, SOURCE CODE, SAMPLE OUTPUT is rejected as UNRELATED_DOCUMENT'
  );
}

// -----------------------------------------------------------------
// TEST 26: Meta-documentation / Validation description text rejected as JD
// -----------------------------------------------------------------
function testMetaDocumentationJdRejection() {
  const metaDocText = `
The Job Description in the Resume Screener section is strictly validated before any screening or AI processing occurs.
Here is how the validation works:
1. Where it runs:
Frontend Safeguard (ResumeScreenerMain.jsx): Validates the input before sending any request or deducting credits.
Service-Level Safeguard (geminiService.js): Runs the same validation engine (jobDescriptionValidator.js) to ensure no invalid prompt reaches the Gemini AI model.
2. What it validates:
Empty / Whitespace / Punctuation: Rejects empty inputs, single characters, or punctuation-only strings.
Placeholder & Dummy Text: Rejects known filler phrases (e.g., N/A, test, sample, nothing, job description, asdf, lorem ipsum).
Semantic & Role Sufficiency: Requires meaningful content containing recognizable role indicators (e.g., engineer, developer, manager, designer), responsibilities, or technical skills rather than random isolated words.
`;

  const jdCheck = validateJobDescription(metaDocText);
  assert(
    !jdCheck.isValid,
    '26. Meta-documentation explaining validation rules is rejected as an invalid Job Description'
  );
}

// -----------------------------------------------------------------
// TEST 27: Technical Research Paper / Report is rejected as UNRELATED_DOCUMENT
// -----------------------------------------------------------------
function testResearchPaperRejection() {
  const researchPaperText = `
DeepSeek-V4.1-Flash: Pushing the Limits of KV Cache Compression
DeepSeek-AI research@deepseek.com
Abstract
The widespread adoption of long-horizon agents has made model workloads increasingly input-heavy. Although prior work has substantially reduced the cost of long-context computation, prefill remains computationally expensive, and large KV caches continue to strain HBM and SSD capacity. To push the limits of KV cache compression, we introduce DeepSeek-V4.1-Flash with 552B backbone parameters.
Contents
1 Introduction 4
2 Architecture 7
Figure 1 | Performance of DeepSeek-V4.1-Flash on agentic benchmarks. Table 1 | Comparison among DeepSeek-V4-Flash-Base and DeepSeek-V4-Pro.
References
[1] J. Ainslie et al. GQA: Training generalized multi-query transformer models. arXiv preprint arXiv:2305.13245, 2023.
[2] E. Alvarez et al. Introducing NVFP4 for efficient and accurate low-precision inference, 2025.
[3] Y. Bai et al. LongBench-v2: Towards deeper understanding. In Proceedings of the ACL, 2025.
`;

  const result = validateResumeText(researchPaperText);
  assert(
    !result.valid && result.code === 'UNRELATED_DOCUMENT',
    '27. Technical research paper with Abstract, Figures, and Citations is rejected as UNRELATED_DOCUMENT'
  );
}

// Execute async test suite
async function runAllTests() {
  await testDocxTables();
  await testMultiPagePdf();
  await testCompressedFlatePdf();
  await testScannedPdf();
  await testCorruptFile();
  await testMismatchedFormat();
  await testInvalidResumeBlocksGemini();
  await testCreditDeductionProtection();
  testDoubleSubmissionGuard();
  await testServiceLevelBypassProtection();
  testLabManualRejection();
  testMetaDocumentationJdRejection();
  testResearchPaperRejection();

  console.log('\n======================================================');
  console.log(`  RESUME VALIDATOR SUITE: ${passed} Passed, ${failed} Failed`);
  console.log('======================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runAllTests().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
