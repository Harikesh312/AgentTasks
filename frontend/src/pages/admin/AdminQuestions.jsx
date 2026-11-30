import { useState, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../../context/AuthContext';
import { API_URL } from '../../config';
import { FiSave, FiCheckCircle, FiAlertCircle, FiPlus, FiSearch, FiFilter, FiEdit2, FiTrash2, FiEye, FiX } from 'react-icons/fi';
import QuestionTypeIcon from '../../components/QuestionTypeIcon';
import AdminSelect from './AdminSelect';
import QuestionFormFields from './QuestionFormFields';
import {
  QUESTION_TYPES,
  DIFFICULTIES,
  DIFFICULTY_DOT_COLORS,
  normalizeQuestionType,
  getQuestionTypeLabel,
  createEmptyFormData,
  questionToFormData,
  buildQuestionPayload,
} from './questionFormUtils';
import './AdminQuestions.css';

function ViewCodeMap({ label, codeMap }) {
  if (!codeMap || typeof codeMap !== 'object' || Object.keys(codeMap).length === 0) return null;
  return (
    <div className="ap-view-field">
      <span className="ap-view-label">{label}</span>
      <div className="apq-view-code-list">
        {Object.entries(codeMap).map(([fname, code]) => (
          <div key={fname} className="apq-view-code-item">
            <div className="apq-view-code-fname">{fname}</div>
            <pre className="apq-view-code-pre">{code}</pre>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminQuestions() {
  const { memoryToken } = useAuth();

  // Modal state for Add Question
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // List state
  const [questions, setQuestions] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  // Form state (for Add Question)
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [formData, setFormData] = useState(() => createEmptyFormData());

  // View modal state
  const [viewQuestion, setViewQuestion] = useState(null);

  // Edit modal state
  const [editQuestion, setEditQuestion] = useState(null);
  const [editFormData, setEditFormData] = useState(() => createEmptyFormData());
  const [editLoading, setEditLoading] = useState(false);
  const [editError, setEditError] = useState('');

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  // Toast notification
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  // Auth headers helpers
  const getHeaders = useCallback(() => {
    const h = {};
    if (memoryToken) h['Authorization'] = `Bearer ${memoryToken}`;
    return h;
  }, [memoryToken]);

  const getJsonHeaders = useCallback(() => {
    const h = { 'Content-Type': 'application/json' };
    if (memoryToken) h['Authorization'] = `Bearer ${memoryToken}`;
    return h;
  }, [memoryToken]);

  const fetchQuestions = useCallback(async () => {
    setLoadingList(true);
    setListError('');
    try {
      const res = await fetch(`${API_URL}/api/questions`, { headers: getHeaders(), credentials: 'include' });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.message || `Failed to fetch questions (HTTP ${res.status})`);
      setQuestions(Array.isArray(data) ? data : []);
    } catch (err) {
      setListError(
        err instanceof TypeError
          ? `Cannot connect to backend server (${API_URL}). Please ensure the backend server is running.`
          : err.message || 'Failed to fetch questions'
      );
    } finally {
      setLoadingList(false);
    }
  }, [getHeaders]);

  // Fetch questions on mount or token change
  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  // Lock body scroll when any modal is open
  useEffect(() => {
    const anyOpen = !!(isAddModalOpen || viewQuestion || editQuestion || deleteTarget);
    document.body.style.overflow = anyOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isAddModalOpen, viewQuestion, editQuestion, deleteTarget]);

  const filteredQuestions = useMemo(() => {
    return questions.filter((q) => {
      const qType = normalizeQuestionType(q.type);
      const qTypeLabel = getQuestionTypeLabel(qType).toLowerCase();
      const qSearch = searchQuery.toLowerCase();
      const matchesSearch =
        !qSearch ||
        q.title?.toLowerCase().includes(qSearch) ||
        q.category?.toLowerCase().includes(qSearch) ||
        qTypeLabel.includes(qSearch);
      const matchesDiff = difficultyFilter === 'All' || q.difficulty === difficultyFilter;
      const matchesType = typeFilter === 'All' || qType === typeFilter;
      return matchesSearch && matchesDiff && matchesType;
    });
  }, [questions, searchQuery, difficultyFilter, typeFilter]);

  const stats = useMemo(() => ({
    total: questions.length,
    easy: questions.filter(q => q.difficulty === 'Easy').length,
    medium: questions.filter(q => q.difficulty === 'Medium').length,
    hard: questions.filter(q => q.difficulty === 'Hard').length,
  }), [questions]);

  // ──── ADD QUESTION HANDLERS ────

  const openAddModal = () => {
    setError('');
    setSuccess('');
    setFormData(createEmptyFormData());
    setIsAddModalOpen(true);
  };

  const closeAddModal = (force = false) => {
    if (!force && (formData.title.trim() || formData.category.trim() || formData.description.trim())) {
      if (!window.confirm('Discard unsaved question details?')) return;
    }
    setError('');
    setSuccess('');
    setIsAddModalOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError(''); setSuccess('');
    try {
      const processedData = buildQuestionPayload(formData);
      const res = await fetch(`${API_URL}/api/admin/questions`, {
        method: 'POST', headers: getJsonHeaders(), credentials: 'include',
        body: JSON.stringify(processedData)
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.message || 'Failed to create question'); }
      const newQuestion = await res.json();
      setQuestions(prev => [newQuestion, ...prev]);
      setSuccess('Question created successfully!');
      setFormData(createEmptyFormData());
      setTimeout(() => {
        setSuccess('');
        setIsAddModalOpen(false);
        showToast('Question created successfully.');
      }, 700);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  // ──── VIEW HANDLER ────

  const handleView = (q) => setViewQuestion(q);

  // ──── EDIT HANDLERS ────

  const handleEditOpen = (q) => {
    setEditError('');
    setEditQuestion(q);
    setEditFormData(questionToFormData(q));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditLoading(true); setEditError('');
    try {
      const processedData = buildQuestionPayload(editFormData);
      const res = await fetch(`${API_URL}/api/admin/questions/${editQuestion.id}`, {
        method: 'PUT', headers: getJsonHeaders(), credentials: 'include',
        body: JSON.stringify(processedData)
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.message || 'Failed to update question'); }
      const updated = await res.json();
      setQuestions(prev => prev.map(q => q.id === editQuestion.id ? updated : q));
      setEditQuestion(null);
      showToast('Question updated successfully.');
    } catch (err) { setEditError(err.message || 'Unable to update question. Please try again.'); }
    finally { setEditLoading(false); }
  };

  // ──── DELETE HANDLERS ────

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true); setDeleteError('');
    try {
      const res = await fetch(`${API_URL}/api/admin/questions/${deleteTarget.id}`, {
        method: 'DELETE', headers: getHeaders(), credentials: 'include'
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.message || 'Failed to delete question'); }
      setQuestions(prev => prev.filter(q => q.id !== deleteTarget.id));
      setDeleteTarget(null);
      showToast('Question deleted successfully.');
    } catch (err) { setDeleteError(err.message || 'Unable to delete question. Please try again.'); }
    finally { setDeleteLoading(false); }
  };

  // ════════════════════════════════════════
  //  QUESTIONS VIEW
  // ════════════════════════════════════════

  return (
    <div className="ap-questions" style={{ animation: 'apFadeInUp 0.4s ease forwards' }}>
      <div className="ap-page-header ap-flex-header">
        <div>
          <h1>Questions</h1>
          <p>Manage and organize interview questions.</p>
        </div>
        <button className="ap-btn-primary" onClick={openAddModal}>
          <FiPlus size={17} /> Add Question
        </button>
      </div>

      {/* Stats Summary */}
      <div className="ap-q-stats">
        <div className="ap-q-stat-card ap-shade-lavender">
          <div className="ap-q-stat-val">{stats.total}</div>
          <div className="ap-q-stat-lbl">Total Questions</div>
        </div>
        <div className="ap-q-stat-card ap-shade-green">
          <div className="ap-q-stat-val" style={{ color: '#059669' }}>{stats.easy}</div>
          <div className="ap-q-stat-lbl">Easy</div>
        </div>
        <div className="ap-q-stat-card ap-shade-orange">
          <div className="ap-q-stat-val" style={{ color: '#D97706' }}>{stats.medium}</div>
          <div className="ap-q-stat-lbl">Medium</div>
        </div>
        <div className="ap-q-stat-card ap-shade-red">
          <div className="ap-q-stat-val" style={{ color: 'var(--ap-danger)' }}>{stats.hard}</div>
          <div className="ap-q-stat-lbl">Hard</div>
        </div>
      </div>

      <div className="ap-card ap-shade-lavender">
        <div className="ap-card-header" style={{ padding: '16px 22px' }}>
          <div className="ap-q-toolbar">
            <div className="ap-search-wrap" style={{ flex: 1, maxWidth: '400px' }}>
              <FiSearch size={16} className="ap-search-ico" />
              <input type="text" className="ap-search" placeholder="Search questions..."
                value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
            <div className="ap-q-filters">
              <AdminSelect
                value={typeFilter}
                onChange={setTypeFilter}
                prefixIcon={<FiFilter size={14} />}
                ariaLabel="Filter by Question Type"
                className="aps-toolbar-select"
                options={[
                  { value: 'All', label: 'All Types' },
                  ...QUESTION_TYPES.map((qt) => ({
                    value: qt.value,
                    label: qt.label,
                    icon: <QuestionTypeIcon type={qt.value} size={14} />,
                  })),
                ]}
              />
              <AdminSelect
                value={difficultyFilter}
                onChange={setDifficultyFilter}
                prefixIcon={<FiFilter size={14} />}
                ariaLabel="Filter by Difficulty"
                className="aps-toolbar-select"
                options={[
                  { value: 'All', label: 'All Difficulties' },
                  ...DIFFICULTIES.map((diff) => ({
                    value: diff,
                    label: diff,
                    dotColor: DIFFICULTY_DOT_COLORS[diff],
                  })),
                ]}
              />
            </div>
          </div>
        </div>

        <div className="ap-table-wrapper" style={{ border: 'none', boxShadow: 'none', borderRadius: 0 }}>
          {loadingList ? (
            <div className="ap-loading" style={{ padding: '40px 0' }}>
              <div className="ap-spinner" /><span className="ap-loading-text">Loading questions...</span>
            </div>
          ) : listError ? (
            <div className="ap-error-msg" style={{ margin: '20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiAlertCircle size={18} /> {listError}
              </span>
              <button type="button" className="ap-btn-secondary" onClick={fetchQuestions}>
                Retry
              </button>
            </div>
          ) : filteredQuestions.length > 0 ? (
            <table className="ap-table">
              <thead>
                <tr>
                  <th>ID</th><th>Question</th><th>Type</th><th>Category</th><th>Difficulty</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredQuestions.map(q => (
                  <tr key={q.id}>
                    <td style={{ color: 'var(--ap-text-muted)', fontWeight: 600 }}>#{q.id}</td>
                    <td><div style={{ fontWeight: 600, color: 'var(--ap-text)' }}>{q.title}</div></td>
                    <td>
                      <span className="ap-badge apq-badge-type">{getQuestionTypeLabel(q.type)}</span>
                    </td>
                    <td>{q.category}</td>
                    <td>
                      <span className={`ap-badge ap-badge-${(q.difficulty || 'Easy').toLowerCase()}`}>{q.difficulty}</span>
                    </td>
                    <td>
                      <div className="ap-action-btns">
                        <button className="ap-btn-ghost" onClick={() => handleView(q)} title="View Question">
                          <FiEye size={15} />
                        </button>
                        <button className="ap-btn-ghost" onClick={() => handleEditOpen(q)} title="Edit">
                          <FiEdit2 size={15} />
                        </button>
                        <button className="ap-btn-danger" onClick={() => { setDeleteError(''); setDeleteTarget(q); }} title="Delete">
                          <FiTrash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="ap-empty-state">
              <div className="ap-empty-icon"><FiSearch size={24} /></div>
              <h3>No questions found</h3><p>Try adjusting your search or filters.</p>
            </div>
          )}
        </div>
      </div>

      {/* ══════════ PORTALLED MODALS — rendered on document.body ══════════ */}

      {/* CREATE NEW QUESTION MODAL */}
      {isAddModalOpen && createPortal(
        <div
          className="apq-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget && !loading) closeAddModal();
          }}
        >
          <div className="apq-modal apq-modal-add">
            <div className="apq-modal-header">
              <div>
                <h2>Create New Question</h2>
                <p>Add a new practice problem to the database.</p>
              </div>
              <button
                type="button"
                className="ap-modal-close"
                onClick={() => !loading && closeAddModal()}
                title="Close"
              >
                <FiX size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="apq-form">
              <div className="apq-modal-body">
                {success && <div className="ap-success-msg"><FiCheckCircle size={17} />{success}</div>}
                {error && <div className="ap-error-msg"><FiAlertCircle size={17} />{error}</div>}

                <QuestionFormFields formData={formData} setFormData={setFormData} idPrefix="add" />
              </div>

              <div className="apq-modal-footer">
                <button
                  type="button"
                  className="ap-btn-secondary"
                  onClick={() => !loading && closeAddModal()}
                  disabled={loading}
                >
                  Cancel
                </button>
                <button type="submit" className="ap-btn-primary" disabled={loading}>
                  <FiSave size={15} /> {loading ? 'Saving...' : 'Save Question'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* VIEW QUESTION MODAL */}
      {viewQuestion && createPortal(
        <div className="apq-overlay" onClick={(e) => e.target === e.currentTarget && setViewQuestion(null)}>
          <div className="apq-modal apq-modal-view">
            <div className="apq-modal-header">
              <div>
                <h2>View Question</h2>
                <p>Complete question details</p>
              </div>
              <button className="ap-modal-close" onClick={() => setViewQuestion(null)}><FiX size={20} /></button>
            </div>
            <div className="apq-modal-body">
              <div className="ap-view-field">
                <span className="ap-view-label">ID</span>
                <span className="ap-view-value">#{viewQuestion.id}</span>
              </div>
              <div className="ap-view-field">
                <span className="ap-view-label">Question</span>
                <span className="ap-view-value" style={{ fontWeight: 600 }}>{viewQuestion.title}</span>
              </div>
              <div className="ap-view-row">
                <div className="ap-view-field" style={{ flex: 1 }}>
                  <span className="ap-view-label">Question Type</span>
                  <span className="ap-view-value">
                    <span className="ap-badge apq-badge-type">{getQuestionTypeLabel(viewQuestion.type)}</span>
                  </span>
                </div>
                <div className="ap-view-field" style={{ flex: 1 }}>
                  <span className="ap-view-label">Category</span>
                  <span className="ap-view-value">{viewQuestion.category}</span>
                </div>
                <div className="ap-view-field" style={{ flex: 1 }}>
                  <span className="ap-view-label">Difficulty</span>
                  <span className="ap-view-value">
                    <span className={`ap-badge ap-badge-${(viewQuestion.difficulty || 'Easy').toLowerCase()}`}>{viewQuestion.difficulty}</span>
                  </span>
                </div>
              </div>
              <div className="ap-view-field">
                <span className="ap-view-label">Description</span>
                <span className="ap-view-value ap-view-desc">{viewQuestion.description}</span>
              </div>

              {/* Type-specific details */}
              {normalizeQuestionType(viewQuestion.type) === 'debugging' && (
                <>
                  {viewQuestion.expectedBehavior && (
                    <div className="ap-view-field">
                      <span className="ap-view-label">Expected Behavior</span>
                      <span className="ap-view-value ap-view-desc">{viewQuestion.expectedBehavior}</span>
                    </div>
                  )}
                  <ViewCodeMap label="Buggy Code" codeMap={viewQuestion.buggyCode} />
                  {viewQuestion.bugDescriptions?.length > 0 && (
                    <div className="ap-view-field">
                      <span className="ap-view-label">Known Bug Descriptions</span>
                      <ul className="ap-view-list">{viewQuestion.bugDescriptions.map((b, i) => <li key={i}>{b}</li>)}</ul>
                    </div>
                  )}
                </>
              )}

              {normalizeQuestionType(viewQuestion.type) === 'testing' && (
                <>
                  {viewQuestion.functionSpec && (
                    <div className="ap-view-field">
                      <span className="ap-view-label">Function Specification</span>
                      <span className="ap-view-value ap-view-desc">{viewQuestion.functionSpec}</span>
                    </div>
                  )}
                  {viewQuestion.functionCode && (
                    <ViewCodeMap label="Function Code" codeMap={{ 'implementation.js': viewQuestion.functionCode }} />
                  )}
                </>
              )}

              {normalizeQuestionType(viewQuestion.type) === 'optimization' && (
                <>
                  <div className="ap-view-row">
                    <div className="ap-view-field" style={{ flex: 1 }}>
                      <span className="ap-view-label">Original Complexity</span>
                      <span className="ap-view-value">{viewQuestion.originalComplexity || '—'}</span>
                    </div>
                    <div className="ap-view-field" style={{ flex: 1 }}>
                      <span className="ap-view-label">Performance Target</span>
                      <span className="ap-view-value">{viewQuestion.performanceTarget || '—'}</span>
                    </div>
                  </div>
                  <ViewCodeMap label="Slow Code" codeMap={viewQuestion.slowCode} />
                </>
              )}

              {normalizeQuestionType(viewQuestion.type) === 'code-review' && (
                <>
                  <ViewCodeMap label="Code to Review" codeMap={viewQuestion.reviewCode} />
                  {viewQuestion.knownIssues?.length > 0 && (
                    <div className="ap-view-field">
                      <span className="ap-view-label">Known Issues ({viewQuestion.knownIssues.length})</span>
                      <ul className="ap-view-list">
                        {viewQuestion.knownIssues.map((iss, i) => (
                          <li key={i}>
                            <strong>[{iss.severity} / {iss.category}]</strong> {iss.location ? `(${iss.location}) ` : ''}{iss.description}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}

              {normalizeQuestionType(viewQuestion.type) === 'system-scaling' && (
                <>
                  {viewQuestion.scalingScenario && (
                    <div className="ap-view-field">
                      <span className="ap-view-label">Scaling Scenario</span>
                      <span className="ap-view-value ap-view-desc">{viewQuestion.scalingScenario}</span>
                    </div>
                  )}
                  <ViewCodeMap label="Prototype Code" codeMap={viewQuestion.prototypeCode} />
                  {viewQuestion.scalingRequirements?.length > 0 && (
                    <div className="ap-view-field">
                      <span className="ap-view-label">Scaling Requirements</span>
                      <ul className="ap-view-list">{viewQuestion.scalingRequirements.map((r, i) => <li key={i}>{r}</li>)}</ul>
                    </div>
                  )}
                  {viewQuestion.expectedPatterns?.length > 0 && (
                    <div className="ap-view-field">
                      <span className="ap-view-label">Expected Patterns</span>
                      <span className="ap-view-value">{viewQuestion.expectedPatterns.join(', ')}</span>
                    </div>
                  )}
                </>
              )}

              {viewQuestion.requirements?.length > 0 && (
                <div className="ap-view-field">
                  <span className="ap-view-label">Requirements</span>
                  <ul className="ap-view-list">{viewQuestion.requirements.map((r, i) => <li key={i}>{r}</li>)}</ul>
                </div>
              )}
              {viewQuestion.constraints?.length > 0 && (
                <div className="ap-view-field">
                  <span className="ap-view-label">Constraints</span>
                  <ul className="ap-view-list">{viewQuestion.constraints.map((c, i) => <li key={i}>{c}</li>)}</ul>
                </div>
              )}
              <div className="ap-view-row">
                <div className="ap-view-field" style={{ flex: 1 }}>
                  <span className="ap-view-label">Max Prompt Turns</span>
                  <span className="ap-view-value">{viewQuestion.maxPromptTurns}</span>
                </div>
                <div className="ap-view-field" style={{ flex: 1 }}>
                  <span className="ap-view-label">Optimization Trap</span>
                  <span className="ap-view-value">{viewQuestion.isOptimizationTrap ? 'Yes' : 'No'}</span>
                </div>
              </div>
              {normalizeQuestionType(viewQuestion.type) === 'ui-generation' && viewQuestion.referenceImage && (
                <div className="ap-view-field">
                  <span className="ap-view-label">Reference Image</span>
                  <span className="ap-view-value" style={{ fontSize: '0.82rem', wordBreak: 'break-all' }}>{viewQuestion.referenceImage}</span>
                </div>
              )}
            </div>
            <div className="apq-modal-footer">
              <button className="ap-btn-secondary" onClick={() => setViewQuestion(null)}>Close</button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* EDIT QUESTION MODAL */}
      {editQuestion && createPortal(
        <div className="apq-overlay" onClick={(e) => e.target === e.currentTarget && !editLoading && setEditQuestion(null)}>
          <div className="apq-modal apq-modal-edit">
            <div className="apq-modal-header">
              <div>
                <h2>Edit Question</h2>
                <p>Update question #{editQuestion.id}</p>
              </div>
              <button className="ap-modal-close" onClick={() => !editLoading && setEditQuestion(null)}><FiX size={20} /></button>
            </div>
            <form onSubmit={handleEditSubmit} className="apq-edit-form">
              <div className="apq-modal-body">
                {editError && <div className="ap-error-msg"><FiAlertCircle size={16} /> {editError}</div>}

                <QuestionFormFields formData={editFormData} setFormData={setEditFormData} idPrefix="edit" />
              </div>

              <div className="apq-modal-footer">
                <button type="button" className="ap-btn-secondary" onClick={() => !editLoading && setEditQuestion(null)} disabled={editLoading}>Cancel</button>
                <button type="submit" className="ap-btn-primary" disabled={editLoading}>
                  <FiSave size={15} /> {editLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && createPortal(
        <div className="apq-overlay" onClick={(e) => e.target === e.currentTarget && !deleteLoading && setDeleteTarget(null)}>
          <div className="apq-modal apq-modal-delete">
            <div className="apq-modal-header">
              <div><h2>Delete Question</h2></div>
              <button className="ap-modal-close" onClick={() => !deleteLoading && setDeleteTarget(null)}><FiX size={20} /></button>
            </div>
            <div className="apq-modal-body" style={{ textAlign: 'center' }}>
              <div className="ap-del-icon"><FiAlertCircle size={26} /></div>
              <p style={{ color: 'var(--ap-text-sec)', fontSize: '0.9rem', margin: '16px 0 6px', lineHeight: 1.5 }}>
                Are you sure you want to delete this question?
              </p>
              <p style={{ color: 'var(--ap-text)', fontSize: '0.88rem', fontWeight: 600, margin: '0 0 6px', lineHeight: 1.5 }}>
                "{deleteTarget.title}"
              </p>
              <p style={{ color: 'var(--ap-text-muted)', fontSize: '0.8rem', margin: '0', lineHeight: 1.5 }}>
                This action cannot be undone.
              </p>
              {deleteError && (
                <div className="ap-error-msg" style={{ textAlign: 'left', marginTop: '16px' }}>
                  <FiAlertCircle size={16} /> {deleteError}
                </div>
              )}
            </div>
            <div className="apq-modal-footer" style={{ justifyContent: 'center' }}>
              <button className="ap-btn-secondary" onClick={() => setDeleteTarget(null)} disabled={deleteLoading}>Cancel</button>
              <button className="ap-btn-primary" style={{ background: 'linear-gradient(135deg, #EF4444, #DC2626)', boxShadow: '0 4px 12px rgba(239,68,68,0.25)' }}
                onClick={handleDeleteConfirm} disabled={deleteLoading}>
                <FiTrash2 size={15} /> {deleteLoading ? 'Deleting...' : 'Delete Question'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* TOAST NOTIFICATION */}
      {toast && createPortal(
        <div className={`ap-toast ap-toast-${toast.type}`}>
          {toast.type === 'success' ? <FiCheckCircle size={16} /> : <FiAlertCircle size={16} />}
          {toast.message}
        </div>,
        document.body
      )}
    </div>
  );
}
