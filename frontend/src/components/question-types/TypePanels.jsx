import { useState, useEffect, useMemo } from 'react';
import { FiImage, FiCode, FiActivity, FiTarget, FiSearch, FiLayers } from 'react-icons/fi';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { normalizeQuestionType } from '../QuestionTypeIcon';

function CodeSnippet({ filename, code }) {
  const ext = filename?.split('.').pop();
  const lang = ext === 'html' ? 'html' : ext === 'css' ? 'css' : 'javascript';
  return (
    <div style={{ marginBottom: '16px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-light, #e2e8f0)' }}>
      <div style={{ padding: '8px 12px', background: '#1e293b', fontSize: '12px', color: '#cbd5e1', borderBottom: '1px solid #334155', display: 'flex', justifyContent: 'space-between' }}>
        <span style={{ fontFamily: 'var(--font-mono, monospace)', fontWeight: 600 }}>{filename}</span>
        <span>{String(code || '').split('\n').length} lines</span>
      </div>
      <SyntaxHighlighter language={lang} style={vscDarkPlus} showLineNumbers customStyle={{ margin: 0, padding: '14px', fontSize: '12.5px', maxHeight: '420px' }}>
        {code || ''}
      </SyntaxHighlighter>
    </div>
  );
}

function MultiFileCodeGroup({ files }) {
  const entries = useMemo(() => (files ? Object.entries(files) : []), [files]);
  const [activeFile, setActiveFile] = useState(entries[0]?.[0] || '');

  useEffect(() => {
    if (entries.length > 0 && !files?.[activeFile]) {
      setActiveFile(entries[0][0]);
    }
  }, [files, activeFile, entries]);

  if (entries.length === 0) return null;
  if (entries.length === 1) {
    return <CodeSnippet filename={entries[0][0]} code={entries[0][1]} />;
  }

  const currentCode = files[activeFile] ?? entries[0][1];
  const currentName = files[activeFile] !== undefined ? activeFile : entries[0][0];

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' }}>
        {entries.map(([fname, fcode]) => {
          const isActive = fname === currentName;
          return (
            <button
              key={fname}
              type="button"
              onClick={() => setActiveFile(fname)}
              style={{
                padding: '6px 12px',
                borderRadius: '8px',
                fontSize: '12px',
                fontWeight: 600,
                fontFamily: 'var(--font-mono, monospace)',
                border: isActive ? '1px solid var(--primary, #ff6b35)' : '1px solid var(--border-light, #e2e8f0)',
                background: isActive ? 'var(--primary-light, #fff3e9)' : 'var(--bg-light, #f8fafc)',
                color: isActive ? 'var(--primary, #ea580c)' : 'var(--text-secondary, #475569)',
                cursor: 'pointer',
              }}
            >
              {fname} ({String(fcode || '').split('\n').length}L)
            </button>
          );
        })}
      </div>
      <CodeSnippet filename={currentName} code={currentCode} />
    </div>
  );
}

export function UIGenerationPanel({ question }) {
  return (
    <div className="qd-section">
      <h3 className="qd-section-title"><FiImage size={18} /> Target Design</h3>
      {question.referenceImage ? (
        <div className="qd-ref-image-container" style={{ marginTop: '12px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-light)' }}>
          <img src={question.referenceImage} alt="Reference Design" style={{ width: '100%', display: 'block', objectFit: 'contain' }} />
        </div>
      ) : (
        <div className="qd-ref-image" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px', background: 'var(--bg-light)', borderRadius: '8px', color: 'var(--text-secondary)' }}>
          <FiImage size={36} style={{ marginBottom: '12px' }} />
          <span>No Reference Design</span>
        </div>
      )}
    </div>
  );
}

export function DebuggingPanel({ question }) {
  const fileCount = question.buggyCode ? Object.keys(question.buggyCode).length : 0;
  return (
    <div className="qd-section">
      <h3 className="qd-section-title">
        <FiCode size={18} /> Codebase ({fileCount} {fileCount === 1 ? 'file' : 'files'})
      </h3>
      <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '14px', lineHeight: 1.6 }}>
        <strong>Expected Behavior:</strong> {question.expectedBehavior}
        {question.bugCount ? ` (${question.bugCount} issues across the codebase)` : ''}
      </p>
      <MultiFileCodeGroup files={question.buggyCode} />
    </div>
  );
}

export function TestingPanel({ question }) {
  return (
    <div className="qd-section">
      <h3 className="qd-section-title"><FiActivity size={18} /> Implementation Under Test</h3>
      <div style={{ marginBottom: '16px', padding: '12px 14px', background: 'var(--bg-light, #f8fafc)', border: '1px solid var(--border-light, #e2e8f0)', borderRadius: '8px', fontSize: '13.5px' }}>
        <h4 style={{ margin: '0 0 8px 0', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.04em', color: 'var(--text-secondary)' }}>Specification</h4>
        <pre style={{ margin: 0, whiteSpace: 'pre-wrap', fontFamily: 'inherit', lineHeight: 1.55 }}>{question.functionSpec}</pre>
      </div>
      <CodeSnippet filename="implementation.js" code={question.functionCode} />
    </div>
  );
}

export function OptimizationPanel({ question }) {
  return (
    <div className="qd-section">
      <h3 className="qd-section-title"><FiTarget size={18} /> Target Performance</h3>
      <div style={{ marginBottom: '16px', display: 'flex', gap: '12px' }}>
        <div style={{ flex: 1, padding: '12px', background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '8px' }}>
          <div style={{ fontSize: '12px', color: '#ef4444', fontWeight: 600, marginBottom: '4px' }}>Original Complexity</div>
          <div style={{ fontWeight: 600, fontSize: '13.5px' }}>{question.originalComplexity}</div>
        </div>
        <div style={{ flex: 1, padding: '12px', background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(16, 185, 129, 0.2)', borderRadius: '8px' }}>
          <div style={{ fontSize: '12px', color: '#10b981', fontWeight: 600, marginBottom: '4px' }}>Target Complexity</div>
          <div style={{ fontWeight: 600, fontSize: '13.5px' }}>{question.performanceTarget}</div>
        </div>
      </div>
      <h3 className="qd-section-title" style={{ marginTop: '20px' }}><FiCode size={18} /> Slow Code</h3>
      <MultiFileCodeGroup files={question.slowCode} />
    </div>
  );
}

export function CodeReviewPanel({ question }) {
  return (
    <div className="qd-section">
      <h3 className="qd-section-title"><FiSearch size={18} /> Code to Review</h3>
      <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '14px' }}>
        Audit these files for security vulnerabilities, performance anti-patterns, concurrency bugs, and code quality issues.
      </p>
      <MultiFileCodeGroup files={question.reviewCode} />
    </div>
  );
}

export function SystemScalingPanel({ question }) {
  return (
    <div className="qd-section">
      <h3 className="qd-section-title"><FiLayers size={18} /> Scaling Scenario</h3>
      <div style={{ marginBottom: '16px', padding: '12px 14px', background: 'var(--bg-light)', border: '1px solid var(--border-light)', borderRadius: '8px', fontSize: '14px' }}>
        {question.scalingScenario}
      </div>
      <h3 className="qd-section-title" style={{ marginTop: '20px' }}><FiCode size={18} /> Prototype Code</h3>
      <MultiFileCodeGroup files={question.prototypeCode} />
    </div>
  );
}

export function renderTypePanel(question) {
  switch (normalizeQuestionType(question.type)) {
    case 'debugging': return <DebuggingPanel question={question} />;
    case 'testing': return <TestingPanel question={question} />;
    case 'optimization': return <OptimizationPanel question={question} />;
    case 'code-review': return <CodeReviewPanel question={question} />;
    case 'system-scaling': return <SystemScalingPanel question={question} />;
    case 'ui-generation':
    default:
      return <UIGenerationPanel question={question} />;
  }
}
