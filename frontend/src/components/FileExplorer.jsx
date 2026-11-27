import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { FiFolder, FiFile, FiDownload, FiCode, FiFileText, FiHash, FiTerminal, FiEye, FiCheckCircle, FiMessageSquare, FiArrowRight, FiArrowLeft, FiArrowDown } from 'react-icons/fi';
import CodeViewer from './CodeViewer';
import ScaledPreview from './ScaledPreview';
import './FileExplorer.css';

const fileIcons = {
  html: <FiCode size={18} color="#e44d26" />,
  css: <FiHash size={18} color="#264de4" />,
  js: <FiTerminal size={18} color="#f7df1e" />,
  json: <FiFileText size={18} color="#000000" />,
  default: <FiFile size={18} color="#64748b" />,
};

const getFileType = (ext) => {
  const types = { html: 'HTML Document', css: 'Stylesheet', js: 'JavaScript', json: 'JSON Data' };
  return types[ext] || 'File';
};

const formatSize = (content) => {
  const bytes = new Blob([content]).size;
  if (bytes < 1024) return bytes + ' B';
  return (bytes / 1024).toFixed(1) + ' KB';
};

export default function FileExplorer({ files, questionType = 'ui-generation', onDownload, onGoToChat, onOpenPreview, previewHtml, onOpenFullPreview }) {
  const [selectedFile, setSelectedFile] = useState(null);

  const placeholderSpecs =
    questionType === 'testing'
      ? [{ name: 'tests.js', desc: 'Self-contained test suite', icon: <FiTerminal size={24} color="#f59e0b" /> }]
      : questionType === 'debugging'
      ? [{ name: 'fixed modules', desc: 'Patched multi-file code', icon: <FiCode size={24} color="#10b981" /> }]
      : questionType === 'optimization'
      ? [{ name: 'optimized modules', desc: 'Complexity-reduced code', icon: <FiTerminal size={24} color="#3b82f6" /> }]
      : questionType === 'system-scaling'
      ? [{ name: 'scaled service', desc: 'Production architecture', icon: <FiTerminal size={24} color="#8b5cf6" /> }]
      : [
          { name: 'index.html', desc: 'Structure & markup', icon: <FiCode size={24} color="#e44d26" /> },
          { name: 'styles.css', desc: 'Styling & responsive', icon: <FiHash size={24} color="#3b82f6" /> },
          { name: 'script.js', desc: 'Interactions & behavior', icon: <FiTerminal size={24} color="#f59e0b" /> },
        ];

  if (!files || Object.keys(files).length === 0) {
    return (
      <div className="fe-container" id="file-explorer-empty">
        <div className="fe-header-section">
          <div className="fe-header-titles">
            <h3 className="fe-heading">Files</h3>
            <p className="fe-subtitle">Reference assets and generated files</p>
          </div>
        </div>
        
        <div className="fe-empty-state-compact">
          <div className="fe-empty-icon-wrapper-small">
            <FiFolder size={32} />
          </div>
          <div className="fe-empty-text-compact">
            <h3 className="fe-empty-title-compact">No files generated yet</h3>
            <p className="fe-empty-desc-compact">Send a prompt in the chat to generate the files.</p>
          </div>
          <button className="btn-primary" onClick={onGoToChat}>
            Go to Prompt Chat <FiArrowRight size={16} style={{marginLeft: '4px'}} />
          </button>
        </div>

        <div className="fe-files-preview-section">
          <h4 className="fe-files-preview-title">Files you'll receive</h4>
          <div className="fe-placeholder-timeline">
            {placeholderSpecs.map((spec, idx) => (
              <div key={spec.name} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {idx > 0 && <div className="fe-timeline-arrow"><FiArrowRight size={16} color="#94a3b8" /></div>}
                <div className="fe-timeline-step">
                  <div className="fe-placeholder-card">
                    <div className="fe-placeholder-icon">{spec.icon}</div>
                    <div className="fe-placeholder-info">
                      <span className="fe-placeholder-name">{spec.name}</span>
                      <span className="fe-placeholder-desc">{spec.desc}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const fileNames = Object.keys(files);
  const ext = (name) => name.split('.').pop();

  return (
    <div className="fe-container" id="file-explorer">
      <div className="fe-header-section">
        <div className="fe-header-titles">
          <h3 className="fe-heading">Files</h3>
          <p className="fe-subtitle">Reference assets and generated files</p>
        </div>
        <button className="btn-primary pe-btn-premium" onClick={onDownload} id="download-btn">
          <FiDownload size={16} /> Download All
        </button>
      </div>
      
      {!selectedFile ? (
        <div className="fe-overview-state">
          <div className="fe-timeline">
            {Object.keys(files).map((name, i) => {
              if (!files[name]) return null;
              const extension = ext(name);
              return (
                <div className="fe-timeline-step" key={name}>
                  {i > 0 && <div className="fe-timeline-arrow"><FiArrowRight size={16} color="#94a3b8" /></div>}
                  <button className="fe-timeline-card" onClick={() => setSelectedFile(name)}>
                    <div className="fe-timeline-icon">
                      {fileIcons[extension] || fileIcons.default}
                    </div>
                    <div className="fe-timeline-info">
                      <span className="fe-timeline-name">{name}</span>
                      <span className="fe-timeline-meta">{formatSize(files[name])}</span>
                    </div>
                    <div className="fe-timeline-action">
                      <FiEye size={14} /> View
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
          
          {previewHtml && (
            <div className="fe-generated-card-compact">
              <div className="fe-generated-header">
                <FiCheckCircle size={20} color="#10b981" />
                <h4>Output Generated Successfully</h4>
              </div>
              <div className="fe-generated-preview-compact">
                <ScaledPreview html={previewHtml} />
              </div>
              <div className="fe-generated-footer" style={{ display: 'flex', gap: '12px' }}>
                <button className="btn-primary pe-btn-premium" onClick={onOpenPreview}>
                  <FiEye size={16} style={{marginRight: '8px'}} /> Open Split Preview
                </button>
                <button className="btn-outline pe-btn-premium" style={{ color: '#0f172a', borderColor: '#cbd5e1' }} onClick={() => onOpenFullPreview(previewHtml, 'desktop')}>
                  Open Full Preview
                </button>
              </div>
            </div>
          )}
        </div>
      ) : createPortal(
        <div className="fe-code-view-state">
          <div className="fe-code-view-header">
            <button className="fe-back-btn" onClick={() => setSelectedFile(null)}>
              <FiArrowLeft size={16} /> Close Full Screen
            </button>
            <div className="fe-code-file-info">
              {fileIcons[ext(selectedFile)]}
              <span>{selectedFile}</span>
            </div>
          </div>
          <div className="fe-code-wrapper">
            <CodeViewer code={files[selectedFile]} fileName={selectedFile} />
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
