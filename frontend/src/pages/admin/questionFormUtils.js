export const QUESTION_TYPES = [
  {
    value: 'ui-generation',
    label: 'UI Generation',
    defaultCategory: 'Component',
    description: 'HTML/CSS/JS interface from design',
  },
  {
    value: 'debugging',
    label: 'Debugging',
    defaultCategory: 'Debugging',
    description: 'Find & fix bugs in provided code',
  },
  {
    value: 'testing',
    label: 'Testing',
    defaultCategory: 'Testing',
    description: 'Write tests to catch mutants',
  },
  {
    value: 'optimization',
    label: 'Optimization',
    defaultCategory: 'Optimization',
    description: 'Improve time/space complexity',
  },
  {
    value: 'code-review',
    label: 'Code Review',
    defaultCategory: 'Code Review',
    description: 'Audit security, quality & a11y',
  },
  {
    value: 'system-scaling',
    label: 'System Scaling',
    defaultCategory: 'System Scaling',
    description: 'Scale prototype for high traffic',
  },
];

export const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

export const DIFFICULTY_DOT_COLORS = {
  Easy: '#10B981',
  Medium: '#F59E0B',
  Hard: '#EF4444',
};

export const SEVERITY_DOT_COLORS = {
  critical: '#EF4444',
  major: '#F59E0B',
  minor: '#3B82F6',
};

export const CATEGORY_SUGGESTIONS = [
  'Component',
  'Landing Page',
  'Dashboard',
  'UI Cloning',
  'Optimization Challenge',
  'Debugging',
  'Testing',
  'Optimization',
  'Code Review',
  'System Scaling',
];

export const ISSUE_CATEGORIES = ['security', 'performance', 'accessibility', 'quality'];
export const ISSUE_SEVERITIES = ['critical', 'major', 'minor'];

export function normalizeQuestionType(type) {
  if (!type) return 'ui-generation';
  return String(type).trim().toLowerCase().replace(/[\s_]+/g, '-');
}

export function getQuestionTypeLabel(type) {
  const normalized = normalizeQuestionType(type);
  const found = QUESTION_TYPES.find((t) => t.value === normalized);
  return found ? found.label : 'UI Generation';
}

export function getDefaultCategoryForType(type) {
  const found = QUESTION_TYPES.find((t) => t.value === type);
  return found ? found.defaultCategory : 'Component';
}

function objectToCodeFiles(obj, fallbackFilename = 'app.js') {
  if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
    const entries = Object.entries(obj);
    if (entries.length > 0) {
      return entries.map(([filename, code]) => ({
        filename,
        code: code ?? '',
      }));
    }
  }
  return [{ filename: fallbackFilename, code: '' }];
}

function codeFilesToObject(files) {
  const result = {};
  (files || []).forEach(({ filename, code }) => {
    const cleanName = (filename || '').trim();
    if (cleanName) {
      result[cleanName] = code || '';
    }
  });
  return result;
}

function requiredContentToText(obj) {
  if (!obj || typeof obj !== 'object') return '';
  return Object.entries(obj)
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n');
}

function textToRequiredContent(text) {
  const result = {};
  String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .forEach((line) => {
      const idx = line.indexOf(':');
      if (idx > 0) {
        const key = line.slice(0, idx).trim();
        const val = line.slice(idx + 1).trim();
        if (key) result[key] = val;
      }
    });
  return result;
}

export function createEmptyFormData(type = 'ui-generation') {
  return {
    title: '',
    type,
    difficulty: 'Easy',
    category: '',
    description: '',
    requirements: '',
    constraints: '',
    maxPromptTurns: 5,
    isOptimizationTrap: false,

    // UI Generation
    referenceImage: '/images/references/placeholder.svg',
    requiredContentText: '',

    // Debugging
    expectedBehavior: '',
    bugCount: '',
    buggyFiles: [{ filename: 'app.js', code: '' }],
    bugDescriptions: '',

    // Testing
    functionSpec: '',
    functionCode: '',
    correctImplementation: '',
    mutantImplementations: [],

    // Optimization
    originalComplexity: '',
    performanceTarget: '',
    benchmarkInputSize: '',
    slowFiles: [{ filename: 'solution.js', code: '' }],

    // Code Review
    reviewFiles: [{ filename: 'app.js', code: '' }],
    knownIssues: [],

    // System Scaling
    scalingScenario: '',
    prototypeFiles: [{ filename: 'server.js', code: '' }],
    scalingRequirements: '',
    expectedPatterns: '',
  };
}

export function questionToFormData(q) {
  const normalizedType = normalizeQuestionType(q.type);
  return {
    ...createEmptyFormData(normalizedType),
    title: q.title || '',
    type: normalizedType,
    difficulty: q.difficulty || 'Easy',
    category: q.category || '',
    description: q.description || '',
    requirements: Array.isArray(q.requirements) ? q.requirements.join('\n') : '',
    constraints: Array.isArray(q.constraints) ? q.constraints.join('\n') : '',
    maxPromptTurns: q.maxPromptTurns || 5,
    isOptimizationTrap: Boolean(q.isOptimizationTrap),

    // UI Generation
    referenceImage: q.referenceImage || '/images/references/placeholder.svg',
    requiredContentText: requiredContentToText(q.requiredContent),

    // Debugging
    expectedBehavior: q.expectedBehavior || '',
    bugCount: q.bugCount !== undefined && q.bugCount !== null ? String(q.bugCount) : '',
    buggyFiles: objectToCodeFiles(q.buggyCode, 'app.js'),
    bugDescriptions: Array.isArray(q.bugDescriptions) ? q.bugDescriptions.join('\n') : '',

    // Testing
    functionSpec: q.functionSpec || '',
    functionCode: q.functionCode || '',
    correctImplementation: q.correctImplementation || '',
    mutantImplementations: Array.isArray(q.mutantImplementations) ? [...q.mutantImplementations] : [],

    // Optimization
    originalComplexity: q.originalComplexity || '',
    performanceTarget: q.performanceTarget || '',
    benchmarkInputSize: q.benchmarkInputSize !== undefined && q.benchmarkInputSize !== null ? String(q.benchmarkInputSize) : '',
    slowFiles: objectToCodeFiles(q.slowCode, 'solution.js'),

    // Code Review
    reviewFiles: objectToCodeFiles(q.reviewCode, 'app.js'),
    knownIssues: Array.isArray(q.knownIssues)
      ? q.knownIssues.map((issue) => ({
          category: issue.category || 'security',
          severity: issue.severity || 'major',
          location: issue.location || '',
          description: issue.description || '',
        }))
      : [],

    // System Scaling
    scalingScenario: q.scalingScenario || '',
    prototypeFiles: objectToCodeFiles(q.prototypeCode, 'server.js'),
    scalingRequirements: Array.isArray(q.scalingRequirements) ? q.scalingRequirements.join('\n') : '',
    expectedPatterns: Array.isArray(q.expectedPatterns) ? q.expectedPatterns.join(', ') : '',
  };
}

export function buildQuestionPayload(formData) {
  const title = (formData.title || '').trim();
  const category = (formData.category || '').trim();
  const description = (formData.description || '').trim();
  const type = normalizeQuestionType(formData.type);

  if (!title) throw new Error('Title is required');
  if (!category) throw new Error('Category is required');
  if (!description) throw new Error('Description is required');

  const requirements = String(formData.requirements || '')
    .split('\n')
    .map((r) => r.trim())
    .filter(Boolean);
  const constraints = String(formData.constraints || '')
    .split('\n')
    .map((c) => c.trim())
    .filter(Boolean);

  const payload = {
    title,
    type,
    difficulty: formData.difficulty || 'Easy',
    category,
    description,
    requirements,
    constraints,
    maxPromptTurns: parseInt(formData.maxPromptTurns, 10) || 5,
    isOptimizationTrap: Boolean(formData.isOptimizationTrap),
  };

  if (type === 'ui-generation') {
    payload.referenceImage = (formData.referenceImage || '').trim() || '/images/references/placeholder.svg';
    payload.requiredContent = textToRequiredContent(formData.requiredContentText);
  } else if (type === 'debugging') {
    const buggyCode = codeFilesToObject(formData.buggyFiles);
    const hasCode = Object.values(buggyCode).some((code) => code.trim() !== '');
    if (!hasCode) throw new Error('At least one buggy code file with code is required');
    if (!(formData.expectedBehavior || '').trim()) {
      throw new Error('Expected behavior is required for Debugging questions');
    }
    const bugDescriptions = String(formData.bugDescriptions || '')
      .split('\n')
      .map((b) => b.trim())
      .filter(Boolean);

    payload.expectedBehavior = formData.expectedBehavior.trim();
    payload.buggyCode = buggyCode;
    payload.bugDescriptions = bugDescriptions;
    if (formData.bugCount !== '' && formData.bugCount !== undefined) {
      payload.bugCount = parseInt(formData.bugCount, 10) || bugDescriptions.length || 1;
    } else if (bugDescriptions.length > 0) {
      payload.bugCount = bugDescriptions.length;
    }
  } else if (type === 'testing') {
    if (!(formData.functionSpec || '').trim()) {
      throw new Error('Function specification is required for Testing questions');
    }
    if (!(formData.functionCode || '').trim()) {
      throw new Error('Function code is required for Testing questions');
    }
    payload.functionSpec = formData.functionSpec.trim();
    payload.functionCode = formData.functionCode;
    payload.correctImplementation = (formData.correctImplementation || '').trim()
      ? formData.correctImplementation
      : formData.functionCode;
    payload.mutantImplementations = (formData.mutantImplementations || [])
      .map((m) => String(m || ''))
      .filter((m) => m.trim() !== '');
  } else if (type === 'optimization') {
    const slowCode = codeFilesToObject(formData.slowFiles);
    const hasCode = Object.values(slowCode).some((code) => code.trim() !== '');
    if (!hasCode) throw new Error('At least one slow code file with code is required');
    if (!(formData.originalComplexity || '').trim()) {
      throw new Error('Original complexity is required for Optimization questions');
    }
    if (!(formData.performanceTarget || '').trim()) {
      throw new Error('Performance target is required for Optimization questions');
    }
    payload.originalComplexity = formData.originalComplexity.trim();
    payload.performanceTarget = formData.performanceTarget.trim();
    payload.slowCode = slowCode;
    if (formData.benchmarkInputSize !== '' && formData.benchmarkInputSize !== undefined) {
      const num = parseInt(formData.benchmarkInputSize, 10);
      if (!Number.isNaN(num)) payload.benchmarkInputSize = num;
    }
  } else if (type === 'code-review') {
    const reviewCode = codeFilesToObject(formData.reviewFiles);
    const hasCode = Object.values(reviewCode).some((code) => code.trim() !== '');
    if (!hasCode) throw new Error('At least one code file to review is required');
    payload.reviewCode = reviewCode;
    payload.knownIssues = (formData.knownIssues || [])
      .filter((issue) => (issue.description || '').trim() !== '')
      .map((issue) => ({
        category: issue.category || 'security',
        severity: issue.severity || 'major',
        location: (issue.location || '').trim(),
        description: issue.description.trim(),
      }));
  } else if (type === 'system-scaling') {
    const prototypeCode = codeFilesToObject(formData.prototypeFiles);
    const hasCode = Object.values(prototypeCode).some((code) => code.trim() !== '');
    if (!(formData.scalingScenario || '').trim()) {
      throw new Error('Scaling scenario is required for System Scaling questions');
    }
    if (!hasCode) throw new Error('At least one prototype code file with code is required');
    payload.scalingScenario = formData.scalingScenario.trim();
    payload.prototypeCode = prototypeCode;
    payload.scalingRequirements = String(formData.scalingRequirements || '')
      .split('\n')
      .map((r) => r.trim())
      .filter(Boolean);
    payload.expectedPatterns = String(formData.expectedPatterns || '')
      .split(/[,\n]/)
      .map((p) => p.trim())
      .filter(Boolean);
  }

  return payload;
}
