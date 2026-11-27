import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import Question from '../models/Question.js';
import { checkJavaScriptSyntax, runJavaScriptTestSuite } from '../utils/codeRunner.js';

dotenv.config();

const router = express.Router();
const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

/**
 * Run deterministic Node sandbox checks before AI rubric scoring so mutant kill rate
 * and syntax validation are grounded in real execution results.
 */
async function runSandboxVerification(questionType, question, studentData) {
  const sandbox = {
    syntaxChecks: [],
    correctImplRun: null,
    mutantResults: [],
  };

  if (['debugging', 'optimization', 'system-scaling'].includes(questionType) && studentData.studentCode) {
    for (const [fname, code] of Object.entries(studentData.studentCode)) {
      if (fname.endsWith('.js') || fname.endsWith('.mjs')) {
        const syn = await checkJavaScriptSyntax(code);
        sandbox.syntaxChecks.push({ file: fname, valid: syn.valid, error: syn.error });
      }
    }
  }

  if (questionType === 'testing' && studentData.studentTests) {
    const syn = await checkJavaScriptSyntax(studentData.studentTests);
    sandbox.syntaxChecks.push({ file: 'tests.js', valid: syn.valid, error: syn.error });

    if (syn.valid && question.correctImplementation) {
      sandbox.correctImplRun = await runJavaScriptTestSuite(
        question.correctImplementation,
        studentData.studentTests
      );

      if (Array.isArray(question.mutantImplementations)) {
        for (let i = 0; i < question.mutantImplementations.length; i++) {
          const mRun = await runJavaScriptTestSuite(
            question.mutantImplementations[i],
            studentData.studentTests
          );
          sandbox.mutantResults.push({
            mutantId: i + 1,
            caught: !mRun.allPassed,
            details: !mRun.allPassed
              ? `Caught (${mRun.failed || 1} assertion(s) failed)`
              : 'Survived — all tests passed on this broken mutant',
          });
        }
      }
    }
  }

  return sandbox;
}

/**
 * Hybrid Evaluation: Combines real sandbox test/syntax execution with Gemini rubric scoring.
 */
async function aiEvaluate(questionType, question, studentData, sandbox) {
  const evalPrompts = {
    debugging: `You are evaluating a candidate's debugging solution (FAANG AI-interview rubric).

ORIGINAL BUGGY CODE:
${JSON.stringify(question.buggyCode, null, 2)}

KNOWN BUGS (answer key — hidden from candidate):
${(question.bugDescriptions || []).map((b, i) => `${i + 1}. ${b}`).join('\n')}

CANDIDATE'S FIXED CODE:
${JSON.stringify(studentData.studentCode, null, 2)}

CANDIDATE'S BUG ANALYSIS:
${JSON.stringify(studentData.bugsFound || [], null, 2)}

SANDBOX SYNTAX CHECKS:
${JSON.stringify(sandbox.syntaxChecks, null, 2)}

TURNS USED: ${studentData.turnsUsed} / ${question.maxPromptTurns || 5}

Evaluate strictly: check every known bug and check for regressions or incomplete fixes.
Respond with ONLY a valid JSON object:
{
  "score": <0-100>,
  "metrics": {
    "bugsFound": <0-100>,
    "testCasesPassed": <0-100>,
    "fixQuality": <0-100>,
    "promptEfficiency": <0-100>,
    "explanationQuality": <0-100>
  },
  "testResults": [
    { "name": "Bug / Invariant check name", "passed": true/false, "details": "..." }
  ],
  "feedback": "Overall engineering feedback",
  "improvements": ["specific improvement 1", "specific improvement 2"]
}`,

    testing: `You are evaluating a candidate's test suite against mutation testing.

FUNCTION SPECIFICATION:
${question.functionSpec || ''}

STUDENT'S TEST CODE:
${studentData.studentTests || ''}

REAL SANDBOX RUN ON CORRECT IMPLEMENTATION:
${JSON.stringify(sandbox.correctImplRun, null, 2)}

REAL SANDBOX MUTANT EXECUTION RESULTS:
${JSON.stringify(sandbox.mutantResults, null, 2)}

TURNS USED: ${studentData.turnsUsed} / ${question.maxPromptTurns || 5}

Use the REAL sandbox mutant results above to determine mutantKillRate and falsePositiveRate!
Respond with ONLY a valid JSON object:
{
  "score": <0-100>,
  "metrics": {
    "mutantKillRate": <0-100>,
    "testCoverage": <0-100>,
    "falsePositiveRate": <0-100>,
    "testQuality": <0-100>,
    "promptEfficiency": <0-100>
  },
  "testResults": [
    { "name": "test area", "passed": true/false, "details": "..." }
  ],
  "mutantResults": ${JSON.stringify(sandbox.mutantResults)},
  "feedback": "Overall feedback string",
  "improvements": ["suggestion 1", "suggestion 2"]
}`,

    optimization: `You are evaluating a candidate's performance optimization work.

ORIGINAL SLOW CODE:
${JSON.stringify(question.slowCode, null, 2)}

ORIGINAL COMPLEXITY: ${question.originalComplexity || 'Unknown'}
TARGET: ${question.performanceTarget || 'Significant improvement'}

STUDENT'S OPTIMIZED CODE:
${JSON.stringify(studentData.studentCode, null, 2)}

SANDBOX SYNTAX CHECKS:
${JSON.stringify(sandbox.syntaxChecks, null, 2)}

STUDENT'S ANALYSIS:
${JSON.stringify(studentData.analysis || {}, null, 2)}

Evaluate correctness, asymptotic complexity, memory/eviction safety, and speedup.
Respond with ONLY a valid JSON object:
{
  "score": <0-100>,
  "metrics": {
    "correctness": <0-100>,
    "performanceImprovement": <0-100>,
    "complexityAnalysis": <0-100>,
    "codeQuality": <0-100>,
    "promptStrategy": <0-100>
  },
  "benchmarkResults": {
    "originalTime": "estimated time",
    "optimizedTime": "estimated time",
    "speedup": "Nx faster"
  },
  "feedback": "Overall feedback string",
  "improvements": ["suggestion 1", "suggestion 2"]
}`,

    'code-review': `You are evaluating a student's code review work.

CODE BEING REVIEWED:
${JSON.stringify(question.reviewCode, null, 2)}

KNOWN ISSUES (answer key):
${JSON.stringify(question.knownIssues || [], null, 2)}

STUDENT'S REVIEW FINDINGS:
${JSON.stringify(studentData.studentReview || {}, null, 2)}

Respond with ONLY a valid JSON object:
{
  "score": <0-100>,
  "metrics": {
    "issuesFound": <0-100>,
    "severityClassification": <0-100>,
    "fixSuggestions": <0-100>,
    "falsePositives": <0-100>,
    "comprehensiveness": <0-100>
  },
  "issueResults": [
    { "knownIssue": "description", "found": true/false, "studentMatch": "what student said" }
  ],
  "feedback": "Overall feedback string",
  "improvements": ["suggestion 1", "suggestion 2"]
}`,

    'system-scaling': `You are evaluating a student's system scaling work.

ORIGINAL PROTOTYPE CODE:
${JSON.stringify(question.prototypeCode, null, 2)}

SCALING SCENARIO: ${question.scalingScenario || ''}
EXPECTED PATTERNS: ${(question.expectedPatterns || []).join(', ')}

STUDENT'S SCALED CODE:
${JSON.stringify(studentData.studentCode, null, 2)}

SANDBOX SYNTAX CHECKS:
${JSON.stringify(sandbox.syntaxChecks, null, 2)}

STUDENT'S ANALYSIS:
${JSON.stringify(studentData.patternsApplied || [], null, 2)}

Respond with ONLY a valid JSON object:
{
  "score": <0-100>,
  "metrics": {
    "scalabilityPatterns": <0-100>,
    "correctness": <0-100>,
    "architectureQuality": <0-100>,
    "tradeoffAwareness": <0-100>,
    "promptStrategy": <0-100>
  },
  "patternResults": [
    { "pattern": "name", "applied": true/false, "quality": "good/fair/poor" }
  ],
  "feedback": "Overall feedback string",
  "improvements": ["suggestion 1", "suggestion 2"]
}`,
  };

  const evalPrompt = evalPrompts[questionType];
  if (!evalPrompt) {
    throw new Error(`No evaluation prompt for type: ${questionType}`);
  }

  const modelsToTry = ['gemini-3.1-flash-lite', 'gemini-3.6-flash'];
  let responseText = '';
  for (const modelName of modelsToTry) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: 'You are an expert code evaluator. Respond with ONLY valid JSON — no markdown, no code fences, no extra text.',
      });
      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: evalPrompt }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 4096 },
      });
      responseText = result.response.text().trim();
      break;
    } catch {}
  }

  const jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) responseText = jsonMatch[1].trim();
  const parsed = JSON.parse(responseText);

  // Enforce ground-truth mutant kill rate if real sandbox executed mutants
  if (questionType === 'testing' && sandbox.mutantResults.length > 0) {
    const caught = sandbox.mutantResults.filter((m) => m.caught).length;
    const realKillRate = Math.round((caught / sandbox.mutantResults.length) * 100);
    parsed.metrics = parsed.metrics || {};
    parsed.metrics.mutantKillRate = realKillRate;
    parsed.mutantResults = sandbox.mutantResults;
    if (sandbox.correctImplRun && !sandbox.correctImplRun.allPassed) {
      parsed.score = Math.min(parsed.score || 45, 45);
    }
  }

  return parsed;
}

// POST /api/agent/evaluate
router.post('/evaluate', async (req, res) => {
  const { questionId, questionType, studentCode, studentTests, studentReview, bugsFound, analysis, patternsApplied, turnsUsed } = req.body;

  if (!questionId || !questionType) {
    return res.status(400).json({ error: 'questionId and questionType are required' });
  }

  if (questionType === 'ui-generation') {
    return res.status(400).json({ error: 'UI generation questions use client-side evaluation' });
  }

  try {
    const question = await Question.findOne({ id: questionId });
    if (!question) {
      return res.status(404).json({ error: 'Question not found' });
    }

    const studentData = {
      studentCode,
      studentTests,
      studentReview,
      bugsFound,
      analysis,
      patternsApplied,
      turnsUsed: turnsUsed || 1,
    };

    const sandbox = await runSandboxVerification(questionType, question, studentData);
    const evalResult = await aiEvaluate(questionType, question, studentData, sandbox);

    res.json({
      score: evalResult.score || 0,
      metrics: evalResult.metrics || {},
      testResults: evalResult.testResults || evalResult.mutantResults || evalResult.issueResults || evalResult.patternResults || [],
      mutantResults: evalResult.mutantResults || sandbox.mutantResults || [],
      sandboxSummary: sandbox,
      feedback: evalResult.feedback || '',
      improvements: evalResult.improvements || [],
      benchmarkResults: evalResult.benchmarkResults || null,
    });
  } catch (error) {
    console.error('Evaluation error:', error);
    res.status(500).json({
      error: 'Evaluation failed',
      message: error.message,
    });
  }
});

export default router;
