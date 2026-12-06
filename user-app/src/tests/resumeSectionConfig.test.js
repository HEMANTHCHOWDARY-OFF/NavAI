import {
  BUILTIN_SECTION_DEFS,
  getIntelligentSectionOrder,
  resolveSectionConfig,
  sectionHasData,
  createCustomSection,
} from '../utils/resumeSectionConfig.js';

let passed = 0;
let failed = 0;

function assert(condition, name, details = '') {
  if (condition) {
    passed++;
    console.log(`✓ PASSED: ${name}${details ? ` (${details})` : ''}`);
  } else {
    failed++;
    console.error(`❌ FAILED: ${name}${details ? ` (${details})` : ''}`);
  }
}

console.log('======================================================');
console.log('  NAVAI RESUME SECTION CONFIG TEST SUITE');
console.log('======================================================\n');

// 1. Intelligent default ordering for Student (Education before Experience)
const studentOrder = getIntelligentSectionOrder(
  {
    personalInfo: { name: 'Aarav Patel' },
    education: [{ degree: 'B.Tech CS', institution: 'NIT', graduationYear: '2027' }],
    workExperience: [{ jobTitle: '', company: '', duration: '' }],
    projects: [{ title: 'Campus App' }],
  },
  { career_stage: 'Student', experience_level: 'No experience' }
);
assert(studentOrder.profileId === 'student', 'Detects student profile');
assert(
  studentOrder.order.indexOf('education') < studentOrder.order.indexOf('experience'),
  'Student default places education before experience'
);

// 2. Intelligent default ordering for Experienced Professional (Experience before Education)
const profOrder = getIntelligentSectionOrder(
  {
    personalInfo: { name: 'Riya Sharma' },
    education: [{ degree: 'B.E.', institution: 'VTU', graduationYear: '2018' }],
    workExperience: [
      { jobTitle: 'Senior Software Engineer', company: 'CloudCorp', duration: 'Jan 2020 - Present' },
    ],
  },
  null
);
assert(profOrder.profileId === 'experienced', 'Detects experienced profile');
assert(
  profOrder.order.indexOf('experience') < profOrder.order.indexOf('education'),
  'Experienced default places experience before education'
);

// 3. Custom heading & visibility preserved even before manual reorder
const customSec = createCustomSection('Publications');
customSec.items[0].title = 'Efficient Transformers';
const resolvedAutoWithEdits = resolveSectionConfig(
  {
    personalInfo: { name: 'Riya Sharma' },
    workExperience: [
      { jobTitle: 'Senior Software Engineer', company: 'CloudCorp', duration: 'Jan 2020 - Present' },
    ],
    customSections: [customSec],
    sectionConfig: {
      isCustomOrder: false,
      sections: [
        { id: 'experience', heading: 'Work History', visible: true },
        { id: 'references', heading: 'References', visible: false },
      ],
    },
  },
  null
);
const expEntry = resolvedAutoWithEdits.sections.find(s => s.id === 'experience');
const refEntry = resolvedAutoWithEdits.sections.find(s => s.id === 'references');
const pubEntry = resolvedAutoWithEdits.sections.find(s => s.id === customSec.id);
assert(expEntry?.heading === 'Work History', 'Preserves custom section heading');
assert(refEntry?.visible === false, 'Preserves hidden state for optional section');
assert(pubEntry?.heading === 'Publications' && pubEntry?.isCustom === true, 'Includes custom section');

// 4. Custom order is preserved when isCustomOrder is true
const resolvedCustomOrder = resolveSectionConfig(
  {
    customSections: [customSec],
    sectionConfig: {
      isCustomOrder: true,
      sections: [
        { id: customSec.id, heading: 'Research Publications', visible: true },
        { id: 'projects', heading: 'Key Projects', visible: true },
        { id: 'summary', heading: 'Profile', visible: true },
      ],
    },
  },
  null
);
assert(resolvedCustomOrder.sections[0].id === customSec.id, 'Preserves custom section first');
assert(resolvedCustomOrder.sections[1].id === 'projects', 'Preserves projects second');
assert(resolvedCustomOrder.sections[2].id === 'summary', 'Preserves summary third');
assert(
  resolvedCustomOrder.sections.length === Object.keys(BUILTIN_SECTION_DEFS).length + 1,
  'Merges all remaining built-in sections without dropping any'
);

// 5. sectionHasData checks custom sections accurately
assert(sectionHasData(customSec.id, { customSections: [customSec] }) === true, 'Detects populated custom section');
const emptyCustom = createCustomSection('Patents');
assert(sectionHasData(emptyCustom.id, { customSections: [emptyCustom] }) === false, 'Detects empty custom section');

console.log(`\nTotal: ${passed} passed, ${failed} failed`);
if (failed > 0) {
  process.exit(1);
}
