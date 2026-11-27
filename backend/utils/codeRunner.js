import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';

/**
 * Execute code in an isolated subprocess with strict timeouts and memory limits.
 * Environment variables containing secrets (MONGO_URI, JWT_SECRET, GEMINI_API_KEY)
 * are NEVER passed to the executed process.
 */
export async function executeCode({ language, code, input = '', timeoutMs = 4000 }) {
  const startTime = Date.now();
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agenttasks-runner-'));

  let fileName = 'solution';
  let command = '';
  let args = [];

  const lang = (language || '').toLowerCase();

  if (lang === 'javascript' || lang === 'js' || lang === 'node') {
    fileName = 'solution.js';
    command = process.execPath; // node binary
    args = ['--max-old-space-size=128', path.join(tempDir, fileName)];
  } else if (lang === 'python' || lang === 'py' || lang === 'python3') {
    fileName = 'solution.py';
    command = 'python';
    args = ['-I', path.join(tempDir, fileName)]; // -I: isolated mode
  } else {
    // Clean up
    try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch {}
    return {
      status: 'error',
      verdict: 'Compilation Error',
      stdout: '',
      stderr: `Unsupported programming language: ${language}`,
      executionTimeMs: 0
    };
  }

  const filePath = path.join(tempDir, fileName);
  fs.writeFileSync(filePath, code, 'utf8');

  // Minimal safe environment — PATH only
  const safeEnv = {
    PATH: process.env.PATH || '',
    TEMP: tempDir,
    TMP: tempDir,
    NODE_ENV: 'test'
  };

  return new Promise((resolve) => {
    let stdout = '';
    let stderr = '';
    let isTimedOut = false;

    let child;
    try {
      child = spawn(command, args, {
        cwd: tempDir,
        env: safeEnv,
        stdio: ['pipe', 'pipe', 'pipe']
      });
    } catch (err) {
      try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch {}
      return resolve({
        status: 'error',
        verdict: 'Runtime Error',
        stdout: '',
        stderr: err.message,
        executionTimeMs: Date.now() - startTime
      });
    }

    const timer = setTimeout(() => {
      isTimedOut = true;
      try {
        child.kill('SIGKILL');
      } catch {}
    }, timeoutMs);

    if (input) {
      try {
        child.stdin.write(input);
        child.stdin.end();
      } catch (err) {
        // Stdin closed or error
      }
    } else {
      try { child.stdin.end(); } catch {}
    }

    child.stdout.on('data', (data) => {
      stdout += data.toString();
      if (stdout.length > 500000) { // 500KB output limit
        child.kill('SIGKILL');
      }
    });

    child.stderr.on('data', (data) => {
      stderr += data.toString();
      if (stderr.length > 50000) {
        child.kill('SIGKILL');
      }
    });

    child.on('error', (err) => {
      clearTimeout(timer);
      try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch {}
      resolve({
        status: 'error',
        verdict: 'Runtime Error',
        stdout,
        stderr: stderr || err.message,
        executionTimeMs: Date.now() - startTime
      });
    });

    child.on('close', (exitCode) => {
      clearTimeout(timer);
      const executionTimeMs = Date.now() - startTime;
      try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch {}

      if (isTimedOut) {
        return resolve({
          status: 'timeout',
          verdict: 'Time Limit Exceeded',
          stdout,
          stderr: 'Execution timed out (exceeded limit of 4000ms)',
          executionTimeMs: timeoutMs
        });
      }

      if (exitCode !== 0) {
        return resolve({
          status: 'error',
          verdict: 'Runtime Error',
          stdout,
          stderr: stderr || `Process exited with code ${exitCode}`,
          executionTimeMs
        });
      }

      resolve({
        status: 'success',
        verdict: 'Success',
        stdout,
        stderr,
        executionTimeMs
      });
    });
  });
}

/**
 * Compare actual stdout with expected output.
 * Normalizes trailing whitespace, Windows/Unix linebreaks, and JSON formatting.
 */
export function compareOutputs(actual, expected) {
  const normActual = String(actual || '').trim().replace(/\r\n/g, '\n');
  const normExpected = String(expected || '').trim().replace(/\r\n/g, '\n');

  if (normActual === normExpected) return true;

  // Try parsing as JSON if both are objects/arrays
  try {
    const actJson = JSON.parse(normActual);
    const expJson = JSON.parse(normExpected);
    if (JSON.stringify(actJson) === JSON.stringify(expJson)) return true;
  } catch {}

  // Case-insensitive fallback if same words
  if (normActual.toLowerCase() === normExpected.toLowerCase()) return true;

  return false;
}

/**
 * Strip ES module import/export keywords so multi-file/module JS snippets can be
 * syntax-checked and sandbox-executed cleanly inside a single Node script.
 */
export function stripModuleSyntax(code = '') {
  return String(code)
    .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^\s*import\s+['"][^'"]+['"];?\s*$/gm, '')
    .replace(/^\s*export\s+default\s+/gm, '')
    .replace(/^\s*export\s+(?=(?:async\s+)?(?:function|class|const|let|var)\b)/gm, '')
    .replace(/^\s*export\s*\{[^}]*\};?\s*$/gm, '');
}

/**
 * Check JavaScript syntax in an isolated `node --check` subprocess.
 */
export async function checkJavaScriptSyntax(code) {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agenttasks-syntax-'));
  const filePath = path.join(tempDir, 'check.mjs');
  fs.writeFileSync(filePath, String(code || ''), 'utf8');

  return new Promise((resolve) => {
    const child = spawn(process.execPath, ['--check', filePath], {
      cwd: tempDir,
      env: { PATH: process.env.PATH || '' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let stderr = '';
    child.stderr.on('data', (d) => { stderr += d.toString(); });
    child.on('error', (err) => {
      try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch {}
      resolve({ valid: false, error: err.message });
    });
    child.on('close', (exitCode) => {
      try { fs.rmSync(tempDir, { recursive: true, force: true }); } catch {}
      resolve({
        valid: exitCode === 0,
        error: exitCode === 0 ? null : (stderr.trim() || `Syntax check failed (code ${exitCode})`),
      });
    });
  });
}

/**
 * Execute a generated test suite against an implementation inside the isolated Node sandbox.
 * Counts PASS/FAIL lines and detects uncaught exceptions.
 */
export async function runJavaScriptTestSuite(implementationCode, testCode, timeoutMs = 4000) {
  const cleanImpl = stripModuleSyntax(implementationCode);
  const cleanTests = stripModuleSyntax(testCode);

  const harness = `
const __results = [];
function test(name, fn) {
  try {
    const out = fn();
    if (out && typeof out.then === 'function') {
      __results.push(
        out.then(
          () => ({ name, passed: true }),
          (e) => ({ name, passed: false, error: e?.message || String(e) })
        )
      );
    } else {
      __results.push(Promise.resolve({ name, passed: true }));
    }
  } catch (e) {
    __results.push(Promise.resolve({ name, passed: false, error: e?.message || String(e) }));
  }
}
function describe(name, fn) { fn(); }
function it(name, fn) { test(name, fn); }
function assertEqual(actual, expected, msg) {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a !== e) throw new Error((msg ? msg + ': ' : '') + 'Expected ' + e + ' but got ' + a);
}
function assertDeepEqual(actual, expected, msg) { assertEqual(actual, expected, msg); }
function assertTrue(cond, msg) { if (!cond) throw new Error(msg || 'Expected truthy value'); }
function assertThrows(fn, msg) {
  let threw = false;
  try { fn(); } catch { threw = true; }
  if (!threw) throw new Error(msg || 'Expected function to throw');
}

${cleanImpl}

${cleanTests}

Promise.all(__results).then((settled) => {
  const passed = settled.filter(r => r.passed).length;
  const failed = settled.filter(r => !r.passed).length;
  console.log('__TEST_SUMMARY__' + JSON.stringify({ total: settled.length, passed, failed, cases: settled.slice(0, 20) }));
  if (failed > 0) process.exitCode = 1;
}).catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
`;

  const execRes = await executeCode({ language: 'javascript', code: harness, timeoutMs });
  const match = (execRes.stdout || '').match(/__TEST_SUMMARY__(\{[\s\S]*\})/);
  if (match) {
    try {
      const summary = JSON.parse(match[1]);
      return {
        ran: true,
        allPassed: summary.total > 0 && summary.failed === 0 && execRes.status === 'success',
        ...summary,
        stderr: execRes.stderr,
        executionTimeMs: execRes.executionTimeMs,
      };
    } catch {}
  }

  // Fallback: parse PASS: / FAIL: lines if user's test code defined its own runner
  const passMatches = (execRes.stdout || '').match(/^PASS:/gm) || [];
  const failMatches = (execRes.stdout || '').match(/^FAIL:/gm) || [];
  const total = passMatches.length + failMatches.length;

  return {
    ran: total > 0 || execRes.status === 'success',
    allPassed: execRes.status === 'success' && failMatches.length === 0 && total > 0,
    total,
    passed: passMatches.length,
    failed: failMatches.length,
    cases: [],
    stderr: execRes.stderr,
    stdout: execRes.stdout,
    executionTimeMs: execRes.executionTimeMs,
  };
}

