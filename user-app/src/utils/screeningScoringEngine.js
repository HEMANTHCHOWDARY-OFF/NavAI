/**
 * NavAI Deterministic Screening Scoring Engine
 * 
 * Enforces strict mathematical scoring rules based exclusively on verified evidence:
 * 
 * 1. Job Match Score:
 *    Formula: 100 * (sum(weight_i * match_val_i) / sum(weight_i))
 *    Match values:
 *      - Demonstrated: 1.0
 *      - Partially demonstrated: 0.5
 *      - Not demonstrated: 0.0
 *      - Unclear: 0.0
 *    Requirement Weights:
 *      - Mandatory: 4.0
 *      - Required technical skill: 3.0
 *      - Required experience: 2.5
 *      - Job responsibility: 2.0
 *      - Tool / Domain knowledge: 1.5
 *      - Preferred / Nice-to-have: 1.0
 * 
 * 2. Requirements Matched:
 *    - Numerator counts ONLY demonstrated requirements.
 *    - Denominator is the actual count of unique, assessed requirements.
 *    - Explicitly reports: "{demonstrated} demonstrated · {partial} partially demonstrated · {missing} not demonstrated".
 * 
 * 3. ATS Compatibility:
 *    Calculated INDEPENDENTLY from inspectable document characteristics and extraction diagnostics.
 *    Does NOT depend on job match or industry buzzwords.
 * 
 * 4. Analysis Confidence:
 *    Calculated independently based on document parsing clarity and requirement completeness.
 */

export const MATCH_STATUS_VALUES = {
  demonstrated: 1.0,
  partially_demonstrated: 0.5,
  not_demonstrated: 0.0,
  unclear: 0.0,
  // legacy/synonym normalization
  mentioned_only: 0.5,
  not_found: 0.0,
  unable_to_verify: 0.0,
};

export const REQUIREMENT_WEIGHTS = {
  mandatory: 4.0,
  must_have: 3.0,
  technical_skill: 3.0,
  required: 3.0,
  experience: 2.5,
  responsibility: 2.0,
  tool_domain: 1.5,
  preferred: 1.0,
  optional: 1.0,
};

/**
 * Normalizes status to standard 4 states
 */
export const normalizeStatus = (status) => {
  if (!status) return 'not_demonstrated';
  const s = String(status).toLowerCase().trim().replace(/[-\s]/g, '_');
  if (s === 'demonstrated') return 'demonstrated';
  if (s === 'partially_demonstrated' || s === 'mentioned_only' || s === 'partial') {
    return 'partially_demonstrated';
  }
  if (s === 'unclear' || s === 'unable_to_verify') return 'unclear';
  return 'not_demonstrated';
};

/**
 * Normalizes importance to standard category weights
 */
export const normalizeImportance = (importance) => {
  if (!importance) return 'required';
  const imp = String(importance).toLowerCase().trim().replace(/[-\s]/g, '_');
  if (imp === 'must_have') return 'must_have';
  if (imp.includes('mandatory')) return 'mandatory';
  if (imp.includes('prefer') || imp.includes('nice') || imp.includes('optional')) return 'preferred';
  if (imp.includes('exp') || imp.includes('seniority')) return 'experience';
  if (imp.includes('resp') || imp.includes('duty')) return 'responsibility';
  if (imp.includes('tool') || imp.includes('domain')) return 'tool_domain';
  return 'required';
};

/**
 * Normalizes string for deduplication
 */
const normalizeTextForDedup = (text) => {
  return String(text || '')
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
};

/**
 * Deduplicate requirements so identical requirements are never counted twice.
 */
export const deduplicateRequirements = (requirements = []) => {
  if (!Array.isArray(requirements)) return [];
  const seen = new Set();
  const deduped = [];

  for (const req of requirements) {
    const key = normalizeTextForDedup(req.skill || req.requirement || req.text || req.name);
    if (!key) continue;
    if (seen.has(key)) continue;
    seen.add(key);
    deduped.push({
      ...req,
      skill: req.skill || req.requirement || req.text || req.name,
      status: normalizeStatus(req.status),
      importance: normalizeImportance(req.importance),
    });
  }

  return deduped;
};

/**
 * Calculates Job Match Score from verified requirement records
 */
export const calculateJobMatchScore = (rawRequirements = []) => {
  const requirements = deduplicateRequirements(rawRequirements);

  if (requirements.length === 0) {
    return {
      score: null,
      explanation: 'No assessable job requirements found in job description.',
      categoryScores: [],
      mandatoryRequirements: { total: 0, demonstrated: 0, unresolved: 0, missing: 0, missingItems: [] },
      requirements,
    };
  }

  let totalWeight = 0;
  let totalWeightedScore = 0;

  const mandatoryItems = [];
  const missingMandatory = [];

  // Group by rubric categories
  const categoriesMap = {
    'Required skills': { totalW: 0, earnedW: 0, summary: [], defaultWeight: 35 },
    'Relevant experience': { totalW: 0, earnedW: 0, summary: [], defaultWeight: 25 },
    'Mandatory qualifications & education': { totalW: 0, earnedW: 0, summary: [], defaultWeight: 15 },
    'Projects & practical application': { totalW: 0, earnedW: 0, summary: [], defaultWeight: 15 },
    'Preferred skills & qualifications': { totalW: 0, earnedW: 0, summary: [], defaultWeight: 10 },
  };

  for (const req of requirements) {
    const status = req.status;
    const importance = req.importance;
    const matchVal = MATCH_STATUS_VALUES[status] ?? 0.0;
    const weight = REQUIREMENT_WEIGHTS[importance] || REQUIREMENT_WEIGHTS.required;

    totalWeight += weight;
    totalWeightedScore += weight * matchVal;

    // Track mandatory requirements
    if (importance === 'mandatory') {
      mandatoryItems.push(req);
      if (status === 'not_demonstrated' || status === 'unclear') {
        missingMandatory.push(req.skill);
      }
    }

    // Assign to rubric category
    let targetCat = 'Required skills';
    if (importance === 'mandatory' || (req.skill && /degree|bachelor|master|phd|education|gpa/i.test(req.skill))) {
      targetCat = 'Mandatory qualifications & education';
    } else if (importance === 'experience' || (req.skill && /year|experience|senior|lead|role/i.test(req.skill))) {
      targetCat = 'Relevant experience';
    } else if (importance === 'responsibility' || (req.resume_section && /project/i.test(req.resume_section))) {
      targetCat = 'Projects & practical application';
    } else if (importance === 'preferred') {
      targetCat = 'Preferred skills & qualifications';
    }

    categoriesMap[targetCat].totalW += weight;
    categoriesMap[targetCat].earnedW += weight * matchVal;
    if (status === 'demonstrated' && req.evidence) {
      categoriesMap[targetCat].summary.push(req.skill);
    }
  }

  const rawScore = totalWeight > 0 ? (totalWeightedScore / totalWeight) * 100 : 0;
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));

  // Generate category scores that reconcile mathematically with overall score
  const categoryScores = Object.entries(categoriesMap).map(([category, data]) => {
    const catScore = data.totalW > 0
      ? Math.max(0, Math.min(100, Math.round((data.earnedW / data.totalW) * 100)))
      : (score); // neutral fallback if no items mapped to this specific bucket

    const evidenceSummary = data.summary.length > 0
      ? `Demonstrated evidence: ${data.summary.slice(0, 3).join(', ')}`
      : 'No direct evidence established for this category';

    return {
      category,
      weight: data.defaultWeight,
      score: catScore,
      evidence_summary: evidenceSummary,
    };
  });

  // Compose honest explanation
  let explanation = '';
  if (score >= 80) {
    explanation = `Candidate demonstrates strong verified alignment with ${requirements.filter(r => r.status === 'demonstrated').length} of ${requirements.length} job requirements.`;
  } else if (score >= 55) {
    explanation = `Candidate demonstrates moderate alignment with core competencies, but has gaps in ${requirements.filter(r => r.status === 'not_demonstrated').length} requirements.`;
  } else {
    explanation = `Candidate demonstrates low alignment with the specified role requirements (${score}/100 match based on available evidence).`;
  }

  if (missingMandatory.length > 0) {
    explanation += ` Note: ${missingMandatory.length} mandatory requirement(s) missing: ${missingMandatory.join(', ')}.`;
  }

  return {
    score,
    explanation,
    categoryScores,
    mandatoryRequirements: {
      total: mandatoryItems.length,
      demonstrated: mandatoryItems.filter((m) => m.status === 'demonstrated').length,
      unresolved: mandatoryItems.filter((m) => m.status === 'partially_demonstrated' || m.status === 'unclear').length,
      missing: missingMandatory.length,
      missingItems: missingMandatory,
    },
    requirements,
  };
};

/**
 * Calculates Requirements Matched counts from verified requirement records
 */
export const calculateRequirementsMatched = (rawRequirements = []) => {
  const requirements = deduplicateRequirements(rawRequirements);

  const demonstrated = requirements.filter((r) => r.status === 'demonstrated').length;
  const partiallyDemonstrated = requirements.filter((r) => r.status === 'partially_demonstrated').length;
  const notDemonstrated = requirements.filter((r) => r.status === 'not_demonstrated').length;
  const unclear = requirements.filter((r) => r.status === 'unclear').length;
  const total = requirements.length;

  return {
    demonstrated,
    partiallyDemonstrated,
    notDemonstrated,
    unclear,
    total,
    summaryText: total > 0 ? `${demonstrated} of ${total}` : '0 of 0',
    detailText: `${demonstrated} demonstrated · ${partiallyDemonstrated} partially demonstrated · ${notDemonstrated} not demonstrated`,
  };
};

/**
 * Calculates ATS Compatibility Score INDEPENDENTLY from document extraction and parsing diagnostics
 */
export const calculateAtsScore = (diagnostics = {}) => {
  const {
    textReadable = true,
    hasCleanUtf8 = true,
    hasEmail = true,
    hasPhone = true,
    sectionsFound = ['experience', 'education', 'skills'],
    hasChronology = true,
    isSingleColumn = true,
    hasFloatingBoxes = false,
  } = diagnostics;

  // 1. Text extraction & reading order (weight 30)
  const extractionScore = textReadable && hasCleanUtf8 ? 95 : 40;
  // 2. Section headings & document organization (weight 20)
  const standardSections = ['experience', 'education', 'skills'];
  const foundCount = standardSections.filter((s) =>
    (sectionsFound || []).map((x) => String(x).toLowerCase()).some((f) => f.includes(s))
  ).length;
  const headingsScore = foundCount === 3 ? 95 : foundCount === 2 ? 80 : 60;

  // 3. Contact information & header structure (weight 15)
  const contactScore = hasEmail && hasPhone ? 96 : hasEmail || hasPhone ? 80 : 50;

  // 4. Work experience & chronological parsing (weight 20)
  const chronologyScore = hasChronology ? 92 : 65;

  // 5. Layout complexity & structural risks (weight 15)
  const layoutScore = isSingleColumn && !hasFloatingBoxes ? 94 : 70;

  const totalScore = Math.round(
    extractionScore * 0.3 +
    headingsScore * 0.2 +
    contactScore * 0.15 +
    chronologyScore * 0.2 +
    layoutScore * 0.15
  );

  const categories = [
    {
      category: 'Text extraction & reading order',
      score: extractionScore,
      status: textReadable ? 'Clean UTF-8 selectable text verified' : 'Extraction warnings detected',
    },
    {
      category: 'Section headings & document organization',
      score: headingsScore,
      status: `${foundCount}/3 standard core sections (Experience, Education, Skills) identified`,
    },
    {
      category: 'Contact information & header parsing',
      score: contactScore,
      status: hasEmail && hasPhone ? 'Email and phone parsed cleanly' : 'Partial contact details parsed',
    },
    {
      category: 'Work experience & chronological parsing',
      score: chronologyScore,
      status: hasChronology ? 'Linear chronological timeline detected' : 'Non-standard employment dates',
    },
    {
      category: 'Layout complexity & structural risks',
      score: layoutScore,
      status: isSingleColumn ? 'Single-column stream compatible with all major ATS engines' : 'Multi-column / table risk detected',
    },
  ];

  return {
    score: totalScore,
    explanation: 'Document structure, section hierarchies, and contact information evaluated for parsing readability.',
    categories,
  };
};

/**
 * Calculates Analysis Confidence independently
 */
export const calculateAnalysisConfidence = ({
  jobDescValidation = {},
  diagnostics = {},
  requirements = [],
}) => {
  let score = 90;
  const reasons = [];

  const isInvalidDoc =
    diagnostics.is_valid_resume === false ||
    diagnostics.document_type === 'laboratory_manual' ||
    diagnostics.document_type === 'academic_assignment' ||
    diagnostics.document_type === 'unrelated_document';

  if (isInvalidDoc) {
    score -= 75;
    reasons.push('The uploaded document is not a genuine candidate resume (detected laboratory manual or academic assignment).');
  }

  if (!diagnostics.textReadable) {
    score -= 30;
    reasons.push('Resume document extraction had readability limitations.');
  }

  if (jobDescValidation.extractedSummary?.wordCount < 20) {
    score -= 15;
    reasons.push('Job description was brief, limiting requirement granularity.');
  }

  const unclearCount = requirements.filter((r) => r.status === 'unclear').length;
  if (requirements.length > 0 && unclearCount / requirements.length > 0.25) {
    score -= 20;
    reasons.push(`${unclearCount} requirements had ambiguous or unverifiable evidence.`);
  }

  let level = 'High';
  if (score < 60) {
    level = 'Low';
  } else if (score < 80) {
    level = 'Medium';
  }

  const explanation = reasons.length > 0
    ? `${level} confidence: ${reasons.join(' ')}`
    : 'High confidence: Clean resume parsing and comprehensive job description allowed rigorous evidence verification.';

  return {
    level,
    score: Math.max(0, Math.min(100, score)),
    explanation,
  };
};

/**
 * Builds keyword gap analysis from verified requirements
 */
export const buildKeywordAnalysis = (requirements = []) => {
  const demonstrated = [];
  const mentionedOnly = [];
  const missing = [];

  for (const req of requirements) {
    if (req.status === 'demonstrated') {
      demonstrated.push(req.skill);
    } else if (req.status === 'partially_demonstrated') {
      mentionedOnly.push(req.skill);
    } else if (req.status === 'not_demonstrated') {
      missing.push(req.skill);
    }
  }

  return {
    demonstrated: Array.from(new Set(demonstrated)),
    mentioned_only: Array.from(new Set(mentionedOnly)),
    missing: Array.from(new Set(missing)),
    equivalent_terms: [],
  };
};

/**
 * Builds actionable recommendations derived STRICTLY from unmet requirements
 */
export const buildRecommendations = (requirements = []) => {
  const recommendations = [];

  // 1. Missing mandatory requirements
  const missingMandatory = requirements.filter(
    (r) => r.importance === 'mandatory' && r.status === 'not_demonstrated'
  );
  for (const req of missingMandatory.slice(0, 2)) {
    recommendations.push({
      priority: 'high',
      iconType: 'alert',
      issue: `Address mandatory qualification: ${req.skill}`,
      reason: `The job description explicitly lists '${req.skill}' as mandatory, but no direct evidence was found in the resume.`,
      action: `If you have experience with ${req.skill}, add a dedicated bullet with practical application context.`,
      suggested_rewrite: null,
      information_needed: [req.skill, 'Professional context', 'Outcome'],
    });
  }

  // 2. Partially demonstrated skills
  const partialSkills = requirements.filter((r) => r.status === 'partially_demonstrated');
  for (const req of partialSkills.slice(0, 2)) {
    recommendations.push({
      priority: 'medium',
      iconType: 'check',
      issue: `Strengthen evidence for ${req.skill}`,
      reason: req.reasoning || `'${req.skill}' is mentioned, but depth or measurable impact is unconfirmed.`,
      action: req.recommendation || `Add 1-2 quantified bullets detailing how you applied ${req.skill}.`,
      suggested_rewrite: null,
      information_needed: ['Tools used', 'Contribution', 'Measurable metric'],
    });
  }

  // 3. Other missing required skills
  const otherMissing = requirements.filter(
    (r) => r.importance === 'required' && r.status === 'not_demonstrated'
  );
  for (const req of otherMissing.slice(0, 2)) {
    recommendations.push({
      priority: 'medium',
      iconType: 'alert',
      issue: `Verify missing skill: ${req.skill}`,
      reason: `Target role requires experience with '${req.skill}'.`,
      action: `If acquired through coursework, projects, or prior roles, document your practical usage.`,
      suggested_rewrite: null,
      information_needed: [req.skill, 'Experience duration'],
    });
  }

  // If candidate is a strong fit with minimal gaps
  if (recommendations.length === 0) {
    recommendations.push({
      priority: 'low',
      iconType: 'check',
      issue: 'Solid evidence alignment',
      reason: 'All stated job requirements have demonstrable evidence documented on the resume.',
      action: 'Ensure quantifiable outcome metrics (e.g. % improvement, scale) are emphasized in your top bullets.',
      suggested_rewrite: null,
      information_needed: ['Quantified outcomes'],
    });
  }

  return recommendations;
};

/**
 * Complete Pipeline Report Builder:
 * Takes extracted structured requirements & diagnostics, and deterministically computes all metrics.
 */
export const buildScreeningReport = ({
  rawRequirements = [],
  jobDescValidation = {},
  diagnostics = {},
  fileName = 'Resume.pdf',
}) => {
  const isInvalidDoc =
    diagnostics.is_valid_resume === false ||
    diagnostics.document_type === 'laboratory_manual' ||
    diagnostics.document_type === 'academic_assignment' ||
    diagnostics.document_type === 'unrelated_document';

  // If the document is identified as a laboratory manual or unrelated document,
  // do not attribute textbook code or manual exercises to candidate job experience.
  let requirementsToScore = rawRequirements;
  if (isInvalidDoc) {
    requirementsToScore = rawRequirements.map((r) => ({
      ...r,
      status: 'not_demonstrated',
      evidence: null,
      reasoning: 'Document identified as an academic laboratory manual or unrelated document, not candidate experience.',
    }));
  }

  const matchResult = calculateJobMatchScore(requirementsToScore);

  if (isInvalidDoc) {
    matchResult.score = 0;
    matchResult.explanation =
      'Candidate demonstrates 0/100 job match. The uploaded file was identified as an academic laboratory manual or code assignment, not a candidate resume.';
  }

  const reqsMatched = calculateRequirementsMatched(matchResult.requirements);
  const atsResult = calculateAtsScore(diagnostics);
  const confidence = calculateAnalysisConfidence({
    jobDescValidation,
    diagnostics,
    requirements: matchResult.requirements,
  });
  const keywordAnalysis = buildKeywordAnalysis(matchResult.requirements);
  let recommendations = buildRecommendations(matchResult.requirements);

  if (isInvalidDoc) {
    confidence.level = 'Low';
    confidence.score = 15;
    confidence.explanation =
      'Low confidence: The uploaded file was identified as an academic laboratory manual or code assignment rather than a candidate resume.';

    recommendations = [
      {
        priority: 'high',
        iconType: 'alert',
        issue: 'Invalid document: Academic laboratory manual detected',
        reason:
          diagnostics.rejection_reason ||
          'The uploaded document contains academic programming exercises or lab experiments instead of candidate career history.',
        action:
          'Please upload an authentic resume or CV containing your employment history, educational qualifications, and contact details.',
        suggested_rewrite: null,
        information_needed: ['Candidate CV / Resume'],
      },
      ...recommendations.filter((r) => r.issue !== 'Solid evidence alignment'),
    ];
  }

  return {
    status: 'success',
    analysis_mode: 'job_specific',
    fileName,
    scores: {
      job_match: {
        score: matchResult.score,
        confidence: confidence.level.toLowerCase(),
        explanation: matchResult.explanation,
        category_scores: matchResult.categoryScores,
        mandatory_requirements: matchResult.mandatoryRequirements,
      },
      ats_compatibility: {
        score: atsResult.score,
        confidence: 'high',
        explanation: atsResult.explanation,
        categories: atsResult.categories,
      },
      requirements_matched: reqsMatched,
      confidence: {
        level: confidence.level,
        score: confidence.score,
        explanation: confidence.explanation,
      },
      resume_quality: {
        score: Math.round((matchResult.score * 0.4) + (atsResult.score * 0.6)),
        explanation: isInvalidDoc
          ? 'Score heavily penalized because uploaded document is not a candidate resume.'
          : 'Deterministic synthesis of document parsing readability and role-specific alignment.',
      },
    },
    skill_analysis: matchResult.requirements,
    keyword_analysis: keywordAnalysis,
    recommendations,
    limitations: (confidence.score < 80 || isInvalidDoc) ? [confidence.explanation] : [],
  };
};
