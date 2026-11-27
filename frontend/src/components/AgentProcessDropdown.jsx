import { useState } from 'react';
import { FiChevronDown, FiChevronRight, FiLoader } from 'react-icons/fi';
import './AgentProcessDropdown.css';

function formatDuration(ms) {
  if (!ms || ms < 100) return '';
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

export default function AgentProcessDropdown({
  summaryTitle,
  steps = [],
  isStreaming = false,
  defaultExpanded = false,
}) {
  const [isOpen, setIsOpen] = useState(defaultExpanded);
  const [openStepIds, setOpenStepIds] = useState({});

  if (!summaryTitle && (!steps || steps.length === 0)) {
    return null;
  }

  const toggleStep = (stepId) => {
    setOpenStepIds((prev) => ({
      ...prev,
      [stepId]: !prev[stepId],
    }));
  };

  const activeStep = steps.find((s) => s.status === 'running');
  const displayTitle =
    summaryTitle ||
    (activeStep ? activeStep.title : null) ||
    (steps.length > 0 ? steps.map((s) => s.title).slice(0, 3).join(', ') : 'Thinking...');

  return (
    <div className={`claude-process-wrapper ${isStreaming ? 'is-streaming' : ''}`}>
      {/* Top-level Main Collapsible Heading (only this shows the animated spinner) */}
      <button
        type="button"
        className="claude-process-trigger"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
      >
        {isStreaming && (
          <span className="claude-live-dot-wrap" aria-hidden="true">
            <FiLoader size={13} className="claude-spin-icon" />
          </span>
        )}
        <span className={`claude-process-title ${isStreaming ? 'shimmer-text' : ''}`}>
          {displayTitle}
        </span>
        <span className="claude-trigger-chevron">
          {isOpen ? <FiChevronDown size={15} /> : <FiChevronRight size={15} />}
        </span>
      </button>

      {/* Nested Process Card (clean text rows matching Claude's UI, no circle spinners) */}
      {isOpen && (
        <div className="claude-process-card">
          {steps.length === 0 && isStreaming ? (
            <div className="claude-step-row">
              <div className="claude-step-header static">
                <span className="claude-step-label">Initializing agent pipeline...</span>
              </div>
            </div>
          ) : (
            steps.map((step) => {
              const stepExpanded = Boolean(openStepIds[step.id]);
              const duration = formatDuration(step.durationMs);
              const logs = step.logs || [];

              return (
                <div key={step.id} className={`claude-step-row status-${step.status}`}>
                  <button
                    type="button"
                    className="claude-step-header"
                    onClick={() => toggleStep(step.id)}
                    aria-expanded={stepExpanded}
                  >
                    <span className="claude-step-label">{step.title}</span>

                    <span className="claude-step-right">
                      {duration && <span className="claude-step-duration">{duration}</span>}
                      <span className="claude-step-chevron">
                        {stepExpanded ? <FiChevronDown size={14} /> : <FiChevronRight size={14} />}
                      </span>
                    </span>
                  </button>

                  {stepExpanded && (
                    <div className="claude-step-body">
                      {logs.length > 0 ? (
                        <ul className="claude-step-logs">
                          {logs.map((line, idx) => (
                            <li key={idx} className="claude-step-log-item">
                              {line}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="claude-step-empty">
                          {step.summary || (step.status === 'running' ? 'Streaming analysis...' : 'Completed.')}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
