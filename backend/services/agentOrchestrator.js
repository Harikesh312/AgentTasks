import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import Question from '../models/Question.js';
import SYSTEM_PROMPTS from '../prompts/systemPrompts.js';
import { ensureQuestionIndexed, searchQuestionVectors } from './vectorStore.js';
import { checkJavaScriptSyntax, runJavaScriptTestSuite } from '../utils/codeRunner.js';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const FAST_BRAIN_MODEL = 'gemini-3.1-flash-lite';
const DEEP_BRAIN_MODEL = 'gemini-3.1-flash-lite';

const generationConfig = {
  temperature: 0.7,
  topP: 0.95,
  topK: 40,
  maxOutputTokens: 16384,
  responseMimeType: 'text/plain',
};

function safeExtractJSON(text) {
  let cleaned = (text || '').trim();
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) cleaned = fenceMatch[1].trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
      } catch {}
    }
    return null;
  }
}

async function generateWithFallback({ modelName, systemInstruction, prompt, temperature = 0.3, maxOutputTokens = 2048 }) {
  const modelsToTry = modelName === DEEP_BRAIN_MODEL ? [DEEP_BRAIN_MODEL, FAST_BRAIN_MODEL] : [FAST_BRAIN_MODEL];
  let lastErr = null;
  for (const name of modelsToTry) {
    try {
      const model = genAI.getGenerativeModel({ model: name, systemInstruction });
      const res = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature, maxOutputTokens },
      });
      return { text: res.response.text(), modelUsed: name };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

async function streamWithFallback({ systemInstruction, prompt, onToken, signal }) {
  const modelsToTry = [DEEP_BRAIN_MODEL, FAST_BRAIN_MODEL];
  let lastErr = null;
  for (const name of modelsToTry) {
    if (signal?.aborted) return { fullResponse: '', modelUsed: name, aborted: true };
    try {
      const model = genAI.getGenerativeModel({ model: name, systemInstruction });
      const result = await model.generateContentStream({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig,
      });
      let fullResponse = '';
      for await (const chunk of result.stream) {
        if (signal?.aborted) {
          return { fullResponse, modelUsed: name, aborted: true };
        }
        const text = chunk.text();
        if (text) {
          fullResponse += text;
          if (onToken) onToken(text);
        }
      }
      return { fullResponse, modelUsed: name, aborted: false };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

export function parseAIResponse(fullResponse, questionType) {
  let jsonStr = (fullResponse || '').trim();
  const jsonMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    jsonStr = jsonMatch[1].trim();
  } else {
    const firstBrace = jsonStr.indexOf('{');
    const lastBrace = jsonStr.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      jsonStr = jsonStr.slice(firstBrace, lastBrace + 1);
    }
  }

  try {
    const parsed = JSON.parse(jsonStr);

    switch (questionType) {
      case 'ui-generation': {
        const files = parsed.files || {};
        const explanation = parsed.explanation || '';
        let previewHtml = '';

        const htmlContent = files['index.html'] || '';
        const cssContent = files['styles.css'] || '';
        const jsContent = files['script.js'] || '';

        if (htmlContent) {
          previewHtml = htmlContent
            .replace(
              '<link rel="stylesheet" href="styles.css">',
              `<style>${cssContent}</style>`
            )
            .replace(
              /<link\s+rel=["']stylesheet["']\s+href=["']styles\.css["']\s*\/?>/gi,
              `<style>${cssContent}</style>`
            )
            .replace(
              '<script src="script.js"></script>',
              `<script>${jsContent}</script>`
            )
            .replace(
              /<script\s+src=["']script\.js["']\s*><\/script>/gi,
              `<script>${jsContent}</script>`
            );
        }

        return { files, explanation, previewHtml, typeData: {} };
      }

      case 'debugging':
        return {
          files: parsed.fixedCode || parsed.files || {},
          explanation: parsed.explanation || '',
          previewHtml: '',
          typeData: {
            bugsFound: parsed.bugsFound || [],
            testResults: parsed.testResults || '',
          },
        };

      case 'testing':
        return {
          files: { 'tests.js': parsed.testCode || '' },
          explanation: parsed.explanation || '',
          previewHtml: '',
          typeData: {
            testCount: parsed.testCount || 0,
            coverageAreas: parsed.coverageAreas || [],
          },
        };

      case 'optimization':
        return {
          files: parsed.optimizedCode || parsed.files || {},
          explanation: parsed.explanation || '',
          previewHtml: '',
          typeData: {
            analysis: parsed.analysis || {},
            benchmarkNotes: parsed.benchmarkNotes || '',
          },
        };

      case 'code-review':
        return {
          files: {},
          explanation: parsed.explanation || '',
          previewHtml: '',
          typeData: {
            issues: parsed.issues || [],
            summary: parsed.summary || {},
          },
        };

      case 'system-scaling':
        return {
          files: parsed.scaledCode || parsed.files || {},
          explanation: parsed.explanation || '',
          previewHtml: '',
          typeData: {
            patternsApplied: parsed.patternsApplied || [],
            architectureNotes: parsed.architectureNotes || '',
          },
        };

      default:
        return {
          files: parsed.files || {},
          explanation: parsed.explanation || fullResponse,
          previewHtml: '',
          typeData: {},
        };
    }
  } catch {
    return {
      files: { 'response.md': fullResponse },
      explanation: fullResponse,
      previewHtml: '',
      typeData: {},
    };
  }
}

/**
 * Run the real multi-step Agentic AI workflow:
 * 1. Brain Request Analysis & Strategy Decision (Gemini Flash Lite)
 * 2. MongoDB Vector Search Retrieval for large/multi-file problems (gemini-embedding-001 + MongoDB)
 * 3. Deep Code Inspection & Action Plan Decision (Gemini 3.8 Flash)
 * 4. Streaming Solution Generation
 * 5. Automated Sandbox + LLM Verification (with 1x autonomous self-repair loop if issues found)
 */
export async function runAgenticWorkflow({ prompt, context, questionType, questionId, sendEvent, signal }) {
  const type = questionType || 'ui-generation';
  const agentSteps = [];
  const isAborted = () => Boolean(signal?.aborted);

  const recordStepStart = (id, title, initialLog = '') => {
    const step = {
      id,
      title,
      status: 'running',
      startedAt: Date.now(),
      durationMs: 0,
      logs: initialLog ? [initialLog] : [],
      summary: '',
    };
    agentSteps.push(step);
    sendEvent('step_start', { stepId: id, title, log: initialLog });
    return step;
  };

  const appendStepLog = (step, logLine) => {
    if (!logLine) return;
    step.logs.push(logLine);
    sendEvent('step_delta', { stepId: step.id, log: logLine });
  };

  const finishStep = (step, { title, status = 'done', summary = '' } = {}) => {
    if (title) step.title = title;
    step.status = status;
    step.summary = summary;
    step.durationMs = Date.now() - step.startedAt;
    sendEvent('step_complete', {
      stepId: step.id,
      title: step.title,
      status: step.status,
      durationMs: step.durationMs,
      summary: step.summary,
    });
  };

  // Load full question record from MongoDB if questionId is available
  let questionDoc = null;
  if (questionId) {
    try {
      questionDoc = await Question.findOne({ id: Number(questionId) }).lean();
    } catch {}
  }

  const contextLength = (context || '').length;
  const codeFileCount =
    (questionDoc?.buggyCode ? Object.keys(questionDoc.buggyCode).length : 0) +
    (questionDoc?.slowCode ? Object.keys(questionDoc.slowCode).length : 0) +
    (questionDoc?.reviewCode ? Object.keys(questionDoc.reviewCode).length : 0) +
    (questionDoc?.prototypeCode ? Object.keys(questionDoc.prototypeCode).length : 0);

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 1: Brain Request Analysis & Strategy Decision
  // ─────────────────────────────────────────────────────────────────────────
  sendEvent('agent_title', { title: 'Analyzing request & planning agent strategy' });
  sendEvent('phase', { phase: 'analyzing', message: 'Analyzing your request...' });

  const step1 = recordStepStart(
    'analyze_request',
    'Analyzing request & deciding execution path',
    `Evaluating prompt against ${type} task (${contextLength.toLocaleString()} context chars, ${codeFileCount || 1} file(s)).`
  );

  const brainRouterPrompt = `User prompt: "${prompt}"
Task type: ${type}
Question title: ${questionDoc?.title || 'Unknown'}
Context size: ${contextLength} chars, Code files: ${codeFileCount}

Respond ONLY with valid JSON:
{
  "valid": true/false,
  "invalidReason": "only if valid is false",
  "intent": "concise 4-8 word intent summary",
  "targetFiles": ["list of specific filenames or areas implied, empty if general"],
  "needsVectorSearch": true/false,
  "vectorQueries": ["2-3 focused semantic search queries for retrieving relevant code chunks"],
  "strategyDecision": "1-2 sentence explanation of how the agent should tackle this request"
}

Mark "valid": false ONLY if the prompt is pure gibberish (e.g. "asdfgh"), casual small talk ("hi", "how are you"), or completely unrelated to software engineering/UI. Even short actionable prompts like "fix the race condition" or "write edge case tests" are VALID.`;

  const { text: routerRaw } = await generateWithFallback({
    modelName: FAST_BRAIN_MODEL,
    systemInstruction: 'You are the routing brain of an autonomous coding agent. Output ONLY valid JSON.',
    prompt: brainRouterPrompt,
    temperature: 0.1,
    maxOutputTokens: 512,
  });

  const routerDecision = safeExtractJSON(routerRaw) || {
    valid: true,
    intent: `Handle ${type} request`,
    targetFiles: [],
    needsVectorSearch: contextLength > 1600 || codeFileCount >= 2,
    vectorQueries: [prompt],
    strategyDecision: 'Proceed with full problem inspection and targeted code generation.',
  };

  if (routerDecision.valid === false) {
    finishStep(step1, {
      title: 'Rejected invalid prompt',
      status: 'error',
      summary: routerDecision.invalidReason || 'Prompt is not a valid coding/UI task.',
    });
    sendEvent('error', {
      phase: 'error',
      code: 'INVALID_INPUT',
      message: routerDecision.invalidReason || 'Invalid input. Please describe what coding, debugging, testing, or design task you want the agent to do.',
    });
    return { aborted: true };
  }

  const shouldUseVectorDB = Boolean(
    routerDecision.needsVectorSearch || contextLength > 1500 || codeFileCount >= 2
  );

  appendStepLog(step1, `Intent: ${routerDecision.intent}`);
  appendStepLog(step1, `Strategy Decision: ${routerDecision.strategyDecision}`);
  appendStepLog(
    step1,
    shouldUseVectorDB
      ? `Decision -> Context is large/multi-file; invoking MongoDB Vector Search with ${routerDecision.vectorQueries?.length || 1} semantic queries.`
      : `Decision -> Compact single-unit context; proceeding directly to deep analysis.`
  );
  finishStep(step1, {
    title: `Analyzed request (${routerDecision.intent})`,
    status: 'done',
    summary: routerDecision.strategyDecision,
  });

  if (isAborted()) return { aborted: true };

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 2: MongoDB Vector Search Retrieval (for large / multi-file problems)
  // ─────────────────────────────────────────────────────────────────────────
  let retrievedVectorContext = '';
  if (shouldUseVectorDB && (questionDoc || context)) {
    sendEvent('agent_title', { title: 'Analyzing request, searching MongoDB vector store' });
    const step2 = recordStepStart(
      'vector_retrieval',
      'Searching codebase via MongoDB Vector DB',
      `Checking MongoDB QuestionChunk embeddings for Question #${questionId || 0}...`
    );

    try {
      const indexStats = await ensureQuestionIndexed(
        questionId || 0,
        questionDoc,
        context,
        (msg) => appendStepLog(step2, msg)
      );

      const queries = routerDecision.vectorQueries?.length ? routerDecision.vectorQueries : [prompt];
      appendStepLog(step2, `Running vector similarity search for: ${queries.map((q) => `"${q}"`).join(', ')}`);

      const searchResult = await searchQuestionVectors(questionId || 0, queries, 6);
      appendStepLog(
        step2,
        `Retrieval engine: ${searchResult.method} (${searchResult.chunks.length}/${indexStats.totalChunks} chunks selected)`
      );

      for (const ch of searchResult.chunks) {
        appendStepLog(step2, `  • [${ch.sourceFile}] chunk #${ch.chunkIndex} (similarity: ${ch.score})`);
      }

      if (searchResult.chunks.length > 0) {
        retrievedVectorContext = searchResult.chunks
          .map((c) => `--- [Vector Match: ${c.sourceFile} | chunk #${c.chunkIndex} | score=${c.score}] ---\n${c.content}`)
          .join('\n\n');
      }

      finishStep(step2, {
        title: `Searched MongoDB Vector Store (${searchResult.chunks.length} chunks matched)`,
        status: 'done',
        summary: `${searchResult.method} over ${indexStats.totalChunks} chunks`,
      });
    } catch (vecErr) {
      appendStepLog(step2, `Vector search fallback triggered: ${vecErr.message}`);
      finishStep(step2, {
        title: 'Vector lookup fell back to full context',
        status: 'warning',
        summary: vecErr.message,
      });
    }
  }

  if (isAborted()) return { aborted: true };

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 3: Deep Code Inspection & Action Plan Decision (LLM Brain #2)
  // ─────────────────────────────────────────────────────────────────────────
  sendEvent('agent_title', {
    title: shouldUseVectorDB
      ? 'Analyzed request, searched vector DB, inspecting codebase'
      : 'Analyzing codebase & deciding solution plan',
  });
  sendEvent('phase', { phase: 'planning', message: 'Inspecting code & deciding action plan...' });

  const step3 = recordStepStart(
    'deep_analysis',
    'Inspecting codebase & deciding action plan',
    `Reasoning with ${DEEP_BRAIN_MODEL} over ${retrievedVectorContext ? 'vector-retrieved chunks + workspace context' : 'problem specification'}...`
  );

  const plannerPrompt = `You are the senior engineering brain planning the next action for a "${type}" task.

USER REQUEST:
${prompt}

${retrievedVectorContext ? `HIGH-RELEVANCE VECTOR CHUNKS FROM MONGODB:\n${retrievedVectorContext}\n` : ''}

FULL WORKSPACE CONTEXT:
${context || questionDoc?.description || ''}

Analyze the user's request carefully. Notice that the user may only be asking about one specific symptom or trying a partial prompt — reason deeply about cross-file invariants, hidden edge cases, and what exact changes are safe.
Respond ONLY with valid JSON:
{
  "findings": ["3-5 concrete technical observations, root-cause hypotheses, or bottlenecks found in the code"],
  "decisions": ["2-4 concrete architectural/implementation decisions you will execute next"],
  "filesToTouch": ["exact filenames you will generate or modify"],
  "risksToAvoid": ["1-2 potential regressions or 'local-pass, global-break' traps to guard against"]
}`;

  const { text: planRaw, modelUsed: plannerModel } = await generateWithFallback({
    modelName: DEEP_BRAIN_MODEL,
    systemInstruction: 'You are a principal software engineer performing deep code analysis before writing code. Respond ONLY with valid JSON.',
    prompt: plannerPrompt,
    temperature: 0.25,
    maxOutputTokens: 1500,
  });

  const actionPlan = safeExtractJSON(planRaw) || {
    findings: ['Inspected problem requirements and existing module interfaces.'],
    decisions: ['Generate complete, invariant-preserving solution matching user instructions.'],
    filesToTouch: [],
    risksToAvoid: ['Avoid breaking existing public signatures.'],
  };

  appendStepLog(step3, `Brain model: ${plannerModel}`);
  (actionPlan.findings || []).forEach((f) => appendStepLog(step3, `Finding: ${f}`));
  (actionPlan.decisions || []).forEach((d) => appendStepLog(step3, `Decision: ${d}`));
  (actionPlan.risksToAvoid || []).forEach((r) => appendStepLog(step3, `Guardrail: ${r}`));

  const targetCount = actionPlan.filesToTouch?.length || 1;
  finishStep(step3, {
    title: `Analyzed ${targetCount} target ${targetCount === 1 ? 'area' : 'areas'} & planned solution`,
    status: 'done',
    summary: (actionPlan.decisions || [])[0] || 'Execution plan ready.',
  });

  if (isAborted()) return { aborted: true };

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 4: Solution / Code Generation (Streaming)
  // ─────────────────────────────────────────────────────────────────────────
  sendEvent('agent_title', { title: 'Generating solution & writing files' });
  sendEvent('phase', { phase: 'generating', message: 'Generating solution...' });

  const step4 = recordStepStart(
    'generate_code',
    'Generating code & structured output',
    'Streaming response from Gemini generator...'
  );

  const systemPrompt = SYSTEM_PROMPTS[type] || SYSTEM_PROMPTS['ui-generation'];
  const generatorPrompt = `AGENT ANALYSIS & DECISIONS (follow these carefully):
Findings:
${(actionPlan.findings || []).map((f) => `- ${f}`).join('\n')}

Execution Decisions:
${(actionPlan.decisions || []).map((d) => `- ${d}`).join('\n')}

Guardrails:
${(actionPlan.risksToAvoid || []).map((r) => `- ${r}`).join('\n')}

${retrievedVectorContext ? `KEY VECTOR-RETRIEVED CODE SEGMENTS:\n${retrievedVectorContext}\n` : ''}
${context ? `FULL CONTEXT:\n${context}\n` : ''}
USER PROMPT:
${prompt}`;

  const seenStreamingFiles = new Set();
  const { fullResponse, modelUsed: genModel, aborted: streamAborted } = await streamWithFallback({
    systemInstruction: systemPrompt,
    prompt: generatorPrompt,
    signal,
    onToken: (token) => {
      sendEvent('token', { token });
    },
  });

  if (streamAborted || isAborted()) return { aborted: true };

  let parsed = parseAIResponse(fullResponse, type);
  const generatedFileNames = Object.keys(parsed.files || {});
  generatedFileNames.forEach((fn) => {
    if (!seenStreamingFiles.has(fn)) {
      seenStreamingFiles.add(fn);
      const lines = String(parsed.files[fn] || '').split('\n').length;
      appendStepLog(step4, `Generated ${fn} (${lines} lines)`);
    }
  });
  appendStepLog(step4, `Generator model: ${genModel}`);

  finishStep(step4, {
    title:
      generatedFileNames.length > 0
        ? `Generated ${generatedFileNames.length} ${generatedFileNames.length === 1 ? 'file' : 'files'}: ${generatedFileNames.join(', ')}`
        : 'Generated structured analysis report',
    status: 'done',
    summary: parsed.explanation ? parsed.explanation.slice(0, 140) : 'Generation complete',
  });

  if (isAborted()) return { aborted: true };

  // ─────────────────────────────────────────────────────────────────────────
  // STEP 5: Verification & Autonomous Self-Repair Loop
  // ─────────────────────────────────────────────────────────────────────────
  sendEvent('agent_title', { title: 'Verifying output in sandbox & checking requirements' });
  sendEvent('phase', { phase: 'creating_files', message: 'Verifying generated solution...' });

  const runVerificationPass = async (candidateParsed) => {
    const issues = [];
    const checks = [];

    // 5A. Syntax & Sandbox verification for JS code
    if (['debugging', 'optimization', 'system-scaling'].includes(type)) {
      const filesObj = candidateParsed.files || {};
      if (Object.keys(filesObj).length === 0) {
        issues.push('No code files were produced in the JSON output.');
      } else {
        for (const [fname, code] of Object.entries(filesObj)) {
          if (fname.endsWith('.js') || fname.endsWith('.mjs')) {
            const syn = await checkJavaScriptSyntax(code);
            if (syn.valid) {
              checks.push(`Syntax OK: ${fname}`);
            } else {
              issues.push(`Syntax error in ${fname}: ${syn.error}`);
            }
          }
        }
      }
    }

    // 5B. Real Mutant & Implementation Sandbox Execution for `testing`
    if (type === 'testing') {
      const testCode = candidateParsed.files?.['tests.js'] || '';
      if (!testCode.trim()) {
        issues.push('No testCode was generated.');
      } else {
        const syn = await checkJavaScriptSyntax(testCode);
        if (!syn.valid) {
          issues.push(`Syntax error in tests.js: ${syn.error}`);
        } else {
          checks.push('Syntax OK: tests.js');
        }

        if (syn.valid && questionDoc?.correctImplementation) {
          const correctRun = await runJavaScriptTestSuite(questionDoc.correctImplementation, testCode);
          if (correctRun.total === 0) {
            checks.push('Test harness executed (custom assertions).');
          } else if (correctRun.allPassed) {
            checks.push(`Baseline pass: ${correctRun.passed}/${correctRun.total} tests passed on correct implementation.`);
          } else {
            issues.push(
              `False failure on correctImplementation: ${correctRun.failed}/${correctRun.total} tests failed (${correctRun.stderr || JSON.stringify(correctRun.cases.filter((c) => !c.passed))}).`
            );
          }

          if (Array.isArray(questionDoc.mutantImplementations) && questionDoc.mutantImplementations.length > 0) {
            let killed = 0;
            for (const mutant of questionDoc.mutantImplementations) {
              const mRun = await runJavaScriptTestSuite(mutant, testCode);
              if (!mRun.allPassed) killed++;
            }
            checks.push(`Mutant kill rate (live sandbox): ${killed}/${questionDoc.mutantImplementations.length} mutants caught.`);
          }
        }
      }
    }

    // 5C. UI-Generation HTML/CSS/JS & verbatim copy verification
    if (type === 'ui-generation') {
      const html = candidateParsed.files?.['index.html'] || '';
      if (!html) issues.push('Missing index.html');
      else checks.push('index.html present');
      if (questionDoc?.requiredContent) {
        const combined = Object.values(candidateParsed.files || {}).join('\n').toLowerCase();
        for (const [k, val] of Object.entries(questionDoc.requiredContent)) {
          if (!combined.includes(String(val).toLowerCase())) {
            issues.push(`Missing required verbatim ${k}: "${val}"`);
          } else {
            checks.push(`Verified verbatim ${k}`);
          }
        }
      }
    }

    // 5D. LLM Verifier Critic Pass (checks requirement adherence & subtle edge cases)
    try {
      const criticPrompt = `Verify whether this generated ${type} output fulfills the user's request without syntax or logical regressions.
User Request: "${prompt}"
Planner Decisions: ${(actionPlan.decisions || []).join('; ')}
Sandbox Checks So Far: ${checks.join('; ') || 'None'}
Detected Issues So Far: ${issues.join('; ') || 'None'}
Generated Summary: ${candidateParsed.explanation || ''}
Generated Files: ${Object.keys(candidateParsed.files || {}).join(', ')}

Respond ONLY with JSON:
{
  "approved": true/false,
  "needsRepair": true/false,
  "summary": "1 sentence verification verdict",
  "remainingRisks": ["any subtle edge cases or follow-up areas"]
}`;
      const { text: criticRaw } = await generateWithFallback({
        modelName: FAST_BRAIN_MODEL,
        systemInstruction: 'You are a strict QA verifier. Output ONLY valid JSON.',
        prompt: criticPrompt,
        temperature: 0.1,
        maxOutputTokens: 512,
      });
      const critic = safeExtractJSON(criticRaw);
      if (critic) {
        if (critic.summary) checks.push(`Critic: ${critic.summary}`);
        if (critic.needsRepair && issues.length === 0 && critic.remainingRisks?.length) {
          // Only trigger repair on concrete issues or explicit critic rejection
          if (critic.approved === false) {
            issues.push(critic.remainingRisks[0]);
          }
        }
      }
    } catch {}

    return { issues, checks };
  };

  const step5 = recordStepStart(
    'verify_solution',
    'Verifying solution in sandbox & reviewing invariants',
    'Running automated syntax, execution, and requirement checks...'
  );

  let verification = await runVerificationPass(parsed);
  verification.checks.forEach((c) => appendStepLog(step5, `✓ ${c}`));
  verification.issues.forEach((iss) => appendStepLog(step5, `✗ ${iss}`));

  // Autonomous Self-Repair if verification caught concrete breakage
  if (verification.issues.length > 0) {
    finishStep(step5, {
      title: `Verification caught ${verification.issues.length} issue(s) — repairing`,
      status: 'warning',
      summary: verification.issues[0],
    });

    sendEvent('agent_title', { title: 'Verification found issues — self-correcting solution' });
    const step6 = recordStepStart(
      'self_repair',
      'Self-correcting detected verification failures',
      `Repairing: ${verification.issues.join(' | ')}`
    );

    const repairPrompt = `Your previous output failed automated verification. Fix ALL listed issues and return the complete valid JSON in the exact required schema.

VERIFICATION FAILURES:
${verification.issues.map((i) => `- ${i}`).join('\n')}

PREVIOUS OUTPUT:
${fullResponse.slice(0, 12000)}

USER REQUEST:
${prompt}`;

    const { fullResponse: repairedRaw } = await streamWithFallback({
      systemInstruction: systemPrompt,
      prompt: repairPrompt,
    });
    const repairedParsed = parseAIResponse(repairedRaw, type);
    const recheck = await runVerificationPass(repairedParsed);

    recheck.checks.forEach((c) => appendStepLog(step6, `✓ ${c}`));
    recheck.issues.forEach((iss) => appendStepLog(step6, `✗ ${iss}`));

    if (recheck.issues.length <= verification.issues.length) {
      parsed = repairedParsed;
      verification = recheck;
    }

    finishStep(step6, {
      title: recheck.issues.length === 0 ? 'Self-repair passed all checks' : 'Self-repair applied partial fixes',
      status: recheck.issues.length === 0 ? 'done' : 'warning',
      summary: recheck.checks[recheck.checks.length - 1] || 'Repair finished',
    });
  } else {
    finishStep(step5, {
      title: `Verified output (${verification.checks.length} checks passed)`,
      status: 'done',
      summary: verification.checks[verification.checks.length - 1] || 'All checks passed',
    });
  }

  const finalSummaryTitle = agentSteps
    .map((s) => s.title.split(' (')[0].split(':')[0].trim())
    .slice(0, 4)
    .join(', ');

  sendEvent('agent_title', { title: finalSummaryTitle });

  return {
    aborted: false,
    files: parsed.files,
    explanation: parsed.explanation,
    previewHtml: parsed.previewHtml,
    typeData: parsed.typeData,
    rawResponse: fullResponse,
    agentSteps,
    summaryTitle: finalSummaryTitle,
  };
}
