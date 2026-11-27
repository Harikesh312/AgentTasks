import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiCheckCircle, FiRefreshCw, FiArrowRight, FiXCircle, FiTrendingUp, FiShield } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import './EvaluationCard.css';

function formatMetricLabel(key) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}

export default function EvaluationCard({ evaluation, questionId, questionType = 'ui-generation', onTryAgain }) {
  const [loading, setLoading] = useState(questionType === 'ui-generation');
  const navigate = useNavigate();
  const { completeQuestion } = useAuth();

  useEffect(() => {
    if (questionType !== 'ui-generation') {
      setLoading(false);
      if (evaluation.score >= 70) {
        completeQuestion(questionId);
      }
      return;
    }

    const timer = setTimeout(() => {
      setLoading(false);
      if (evaluation.score >= 70) {
        completeQuestion(questionId);
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, [evaluation.score, questionId, questionType, completeQuestion]);

  if (loading) {
    return (
      <div className="eval-card loading premium-card" id="eval-loading">
        <div className="eval-loader">
          <div className="premium-spinner" />
          <p className="loader-text">Analyzing agent output...</p>
          <div className="premium-loader-bar">
            <div className="premium-loader-fill" />
          </div>
        </div>
      </div>
    );
  }

  const score = evaluation.score ?? 0;
  const isUI = questionType === 'ui-generation';
  const metricEntries = isUI
    ? [
        ['Visual Match', evaluation.visualMatch ?? 0],
        ['Code Optimization', evaluation.codeOptimization ?? 0],
        ['Prompt Efficiency', evaluation.promptEfficiency ?? 0],
      ]
    : Object.entries(evaluation.metrics || {}).map(([k, v]) => [formatMetricLabel(k), Number(v) || 0]);

  const checkItems = evaluation.testResults || evaluation.mutantResults || [];
  const improvements = evaluation.improvements || evaluation.improvementPoints || [];

  return (
    <div className="eval-card premium-card animate-slide-up" id="evaluation-card">
      <div className="premium-eval-header">
        <h3 className="premium-title">Evaluation Complete</h3>
        <span className="premium-subtitle">
          {score >= 70
            ? 'Passed — Challenge marked as completed'
            : 'Needs refinement — review the breakdown below'}
        </span>
      </div>

      <div className="premium-eval-grid">
        <div className="premium-score-section">
          <div className="premium-score-circle-wrapper">
            <svg viewBox="0 0 110 110" className="premium-score-svg">
              <circle cx="55" cy="55" r="48" className="premium-score-track" />
              <circle
                cx="55" cy="55" r="48"
                className="premium-score-fill"
                style={{ strokeDasharray: `${(score / 100) * 301} 301` }}
              />
            </svg>
            <div className="premium-score-content">
              <span className="premium-score-num">{score}</span>
              <span className="premium-score-total">/100</span>
            </div>
          </div>
          <div className="premium-score-label">Overall Score</div>
        </div>

        <div className="premium-breakdown-section">
          {metricEntries.map(([label, val], idx) => (
            <div className="premium-metric" key={label}>
              <div className="premium-metric-info">
                <span className="premium-metric-name">{label}</span>
                <span className="premium-metric-val">{val}%</span>
              </div>
              <div className="premium-metric-bar">
                <div
                  className={`premium-metric-fill metric-${(idx % 3) + 1}`}
                  style={{ width: `${Math.min(100, Math.max(0, val))}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {isUI ? (
        <div className="premium-diff-section">
          <div className="premium-diff-box">
            <div className="premium-diff-header">
              <span className="diff-title">Reference Target</span>
            </div>
            <div className="premium-diff-window reference">
              <div className="diff-mock-ui">
                <div className="mock-nav" />
                <div className="mock-hero" />
              </div>
            </div>
          </div>

          <div className="premium-diff-divider">
            <div className="divider-line" />
            <div className="divider-badge">VS</div>
            <div className="divider-line" />
          </div>

          <div className="premium-diff-box">
            <div className="premium-diff-header">
              <span className="diff-title">Agent Output</span>
              {(evaluation.visualMatch ?? 0) > 80 ? (
                <span className="diff-status success"><FiCheckCircle size={12} /> Match</span>
              ) : (
                <span className="diff-status warning"><FiXCircle size={12} /> Differs</span>
              )}
            </div>
            <div className="premium-diff-window generated">
              <div className="diff-mock-ui generated-ui">
                <div className="mock-nav" />
                <div className="mock-hero alt" />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {evaluation.benchmarkResults && (
            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
              <div style={{ flex: 1, padding: '10px 14px', borderRadius: '8px', background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Original</div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{evaluation.benchmarkResults.originalTime}</div>
              </div>
              <div style={{ flex: 1, padding: '10px 14px', borderRadius: '8px', background: '#ecfdf5', border: '1px solid #a7f3d0' }}>
                <div style={{ fontSize: '0.72rem', color: '#059669' }}>Optimized</div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#065f46' }}>{evaluation.benchmarkResults.optimizedTime}</div>
              </div>
              <div style={{ flex: 1, padding: '10px 14px', borderRadius: '8px', background: '#fff7ed', border: '1px solid #fed7aa' }}>
                <div style={{ fontSize: '0.72rem', color: '#ea580c' }}>Speedup</div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#9a3412' }}>{evaluation.benchmarkResults.speedup}</div>
              </div>
            </div>
          )}

          {checkItems.length > 0 && (
            <div style={{ marginBottom: '18px', border: '1px solid #e2e8f0', borderRadius: '10px', overflow: 'hidden' }}>
              <div style={{ padding: '10px 14px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', fontSize: '0.78rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <FiShield size={14} /> Verification Breakdown ({checkItems.length})
              </div>
              <div style={{ maxHeight: '190px', overflowY: 'auto' }}>
                {checkItems.map((item, idx) => {
                  const ok = item.passed ?? item.caught ?? item.found ?? item.applied ?? false;
                  const title = item.name || (item.mutantId ? `Mutant #${item.mutantId}` : null) || item.knownIssue || item.pattern || `Check ${idx + 1}`;
                  const detail = item.details || item.studentMatch || item.quality || '';
                  return (
                    <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', padding: '10px 14px', borderBottom: idx < checkItems.length - 1 ? '1px solid #f1f5f9' : 'none', fontSize: '0.82rem' }}>
                      {ok ? (
                        <FiCheckCircle size={15} style={{ color: '#10b981', marginTop: '2px', flexShrink: 0 }} />
                      ) : (
                        <FiXCircle size={15} style={{ color: '#ef4444', marginTop: '2px', flexShrink: 0 }} />
                      )}
                      <div>
                        <div style={{ fontWeight: 600, color: '#0f172a' }}>{title}</div>
                        {detail && <div style={{ color: '#64748b', fontSize: '0.76rem', marginTop: '2px' }}>{detail}</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      <div className="premium-feedback-box">
        <div className="feedback-icon-wrapper">
          <FiTrendingUp className="feedback-icon" size={20} />
        </div>
        <div className="feedback-content">
          <h4>AI Coach Feedback</h4>
          <p>{evaluation.feedback}</p>
          {improvements.length > 0 && (
            <ul style={{ marginTop: '8px', paddingLeft: '18px', fontSize: '0.8rem', color: '#475569' }}>
              {improvements.map((imp, i) => (
                <li key={i} style={{ marginBottom: '3px' }}>{imp}</li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="premium-actions">
        <button className="premium-btn outline" onClick={onTryAgain}>
          <FiRefreshCw size={14} /> Try Again
        </button>
        <button className="premium-btn solid" onClick={() => navigate(`/questions/${questionId + 1}`)}>
          Next Challenge <FiArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}
