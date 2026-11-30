import { useState, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../../context/AuthContext';
import { API_URL } from '../../config';
import {
  FiPlus, FiSearch, FiFilter, FiEdit2, FiTrash2, FiEye, FiX, FiCopy,
  FiCalendar, FiClock, FiUsers, FiAward, FiCheckCircle, FiAlertCircle,
  FiChevronUp, FiChevronDown, FiSave, FiArrowLeft, FiSettings, FiList,
  FiFileText, FiTarget, FiZap, FiGlobe, FiImage, FiCheck
} from 'react-icons/fi';
import AdminSelect from './AdminSelect';
import './AdminContests.css';

/* ── Status badge styling ── */
const STATUS_CONFIG = {
  draft:     { label: 'Draft',     className: 'ac-badge-draft' },
  upcoming:  { label: 'Upcoming',  className: 'ac-badge-upcoming' },
  live:      { label: 'Live',      className: 'ac-badge-live' },
  completed: { label: 'Completed', className: 'ac-badge-completed' },
};

/* ── Category mapping for question types ── */
const CATEGORY_MAP = {
  'ui-generation': 'UI Generation',
  'debugging': 'Debugging',
  'testing': 'Testing',
  'optimization': 'Optimization',
  'code-review': 'Code Review',
  'system-scaling': 'System Scaling',
};

const TIMEZONES = (() => {
  const sysTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const common = ['UTC', 'Asia/Kolkata', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Europe/Berlin', 'Asia/Tokyo', 'Asia/Singapore', 'Australia/Sydney'];
  return Array.from(new Set([sysTz, ...common]));
})();

/* ── Format date/time helpers ── */
function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
}
function fmtTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}
function fmtDateTime(iso) {
  if (!iso) return '—';
  return `${fmtDate(iso)}, ${fmtTime(iso)}`;
}
function fmtDuration(ms) {
  if (!ms || ms <= 0) return '—';
  const totalMin = Math.round(ms / 60000);
  if (totalMin < 60) return `${totalMin} min`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}
function splitLocalDateAndTime(iso) {
  if (!iso) return { date: '', time: '' };
  const d = new Date(iso);
  if (isNaN(d.getTime())) return { date: '', time: '' };
  const off = d.getTimezoneOffset();
  const local = new Date(d.getTime() - off * 60000).toISOString();
  return { date: local.slice(0, 10), time: local.slice(11, 16) };
}
function toLocalISOString(date) {
  if (!date) return '';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';
  const off = d.getTimezoneOffset();
  const local = new Date(d.getTime() - off * 60000);
  return local.toISOString().slice(0, 16);
}
function combineDateAndTime(dateStr, timeStr) {
  if (!dateStr || !timeStr) return null;
  const d = new Date(`${dateStr}T${timeStr}`);
  return isNaN(d.getTime()) ? null : d;
}

/* ── Difficulty badge ── */
function DiffBadge({ diff }) {
  const cls = (diff || '').toLowerCase().includes('easy') ? 'ac-diff-easy'
    : (diff || '').toLowerCase().includes('hard') ? 'ac-diff-hard'
    : 'ac-diff-medium';
  return <span className={`ac-diff-badge ${cls}`}>{diff || 'Medium'}</span>;
}


/* ═══════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════ */
export default function AdminContests() {
  const { memoryToken } = useAuth();

  // ── State ──
  const [contests, setContests] = useState([]);
  const [stats, setStats] = useState({ total: 0, upcoming: 0, active: 0, completed: 0, draft: 0 });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');

  // Form/Modal state
  const [view, setView] = useState('list'); // 'list' | 'create' | 'edit' | 'detail'
  const [initialFormTab, setInitialFormTab] = useState('basic');
  const [currentContest, setCurrentContest] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Toast
  const [toast, setToast] = useState(null);
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  // ── Auth headers ──
  const getHeaders = useCallback(() => {
    const h = { 'Content-Type': 'application/json' };
    if (memoryToken) h['Authorization'] = `Bearer ${memoryToken}`;
    return h;
  }, [memoryToken]);

  // ── Fetch contests ──
  const fetchContests = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/admin/contests`, {
        headers: getHeaders(), credentials: 'include'
      });
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setContests(data.contests || []);
      setStats(data.stats || { total: 0, upcoming: 0, active: 0, completed: 0, draft: 0 });
    } catch (err) {
      console.error(err);
      showToast('Failed to fetch contests', 'error');
    } finally {
      setLoading(false);
    }
  }, [getHeaders, showToast]);

  useEffect(() => { fetchContests(); }, [fetchContests]);

  // ── Filtered & sorted contests ──
  const filteredContests = useMemo(() => {
    let list = [...contests];
    if (statusFilter !== 'All') {
      list = list.filter(c => c.status === statusFilter.toLowerCase());
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(c =>
        (c.name || '').toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q)
      );
    }
    if (sortOrder === 'newest') list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    else if (sortOrder === 'oldest') list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    else if (sortOrder === 'startAsc') list.sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
    else if (sortOrder === 'startDesc') list.sort((a, b) => new Date(b.startTime) - new Date(a.startTime));
    return list;
  }, [contests, statusFilter, searchQuery, sortOrder]);

  // ── Delete handler ──
  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/admin/contests/${deleteTarget.id}`, {
        method: 'DELETE', headers: getHeaders(), credentials: 'include'
      });
      if (!res.ok) throw new Error('Delete failed');
      showToast('Contest deleted successfully');
      setDeleteTarget(null);
      if (view === 'detail') setView('list');
      fetchContests();
    } catch (err) {
      showToast('Failed to delete contest', 'error');
    } finally {
      setDeleteLoading(false);
    }
  };

  // ── Duplicate handler ──
  const handleDuplicate = async (contest) => {
    try {
      const res = await fetch(`${API_URL}/api/admin/contests/${contest.id}/duplicate`, {
        method: 'POST', headers: getHeaders(), credentials: 'include'
      });
      if (!res.ok) throw new Error('Duplicate failed');
      showToast('Contest duplicated successfully');
      fetchContests();
    } catch (err) {
      showToast('Failed to duplicate contest', 'error');
    }
  };

  // ── View handlers ──
  const openCreate = () => {
    setCurrentContest(null);
    setInitialFormTab('basic');
    setView('create');
  };
  const openEdit = (c, tab = 'basic') => {
    setCurrentContest(c);
    setInitialFormTab(tab);
    setView('edit');
  };
  const openDetail = (c) => {
    setCurrentContest(c);
    setView('detail');
  };
  const backToList = (refresh) => {
    setView('list');
    setCurrentContest(null);
    if (refresh) fetchContests();
  };

  // ── Render sub-views ──
  if (view === 'create' || view === 'edit') {
    return (
      <ContestForm
        contest={currentContest}
        isEdit={view === 'edit'}
        initialTab={initialFormTab}
        onBack={backToList}
        memoryToken={memoryToken}
        showToast={showToast}
      />
    );
  }

  if (view === 'detail' && currentContest) {
    return (
      <>
        <ContestDetail
          contestId={currentContest.id}
          onBack={backToList}
          onEdit={(tab = 'basic') => openEdit(currentContest, tab)}
          onDelete={() => setDeleteTarget(currentContest)}
          memoryToken={memoryToken}
          showToast={showToast}
        />
        {deleteTarget && (
          <DeleteModal
            target={deleteTarget}
            loading={deleteLoading}
            onCancel={() => setDeleteTarget(null)}
            onConfirm={handleDelete}
          />
        )}
      </>
    );
  }

  return (
    <div className="ac-page" style={{ animation: 'apFadeInUp 0.4s ease' }}>
      {/* Toast */}
      {toast && createPortal(
        <div className={`ac-toast ${toast.type === 'error' ? 'ac-toast-error' : 'ac-toast-success'}`}>
          {toast.type === 'error' ? <FiAlertCircle size={16} /> : <FiCheckCircle size={16} />}
          {toast.message}
        </div>,
        document.body
      )}

      {/* Page Header */}
      <div className="ap-page-header ap-flex-header">
        <div>
          <h1>Contest Management</h1>
          <p>Create, schedule, and manage coding contests.</p>
        </div>
        <button className="ap-btn-primary" onClick={openCreate}>
          <FiPlus size={16} /> Create Contest
        </button>
      </div>

      {/* Stats Cards */}
      <div className="ac-stats-grid">
        <div className="ap-metric ap-shade-lavender">
          <div className="ap-metric-ico" style={{ background: '#EAE5FD', color: '#7C5CFC' }}>
            <FiAward size={22} />
          </div>
          <div className="ap-metric-data">
            <span className="ap-metric-val">{stats.total}</span>
            <span className="ap-metric-lbl">Total Contests</span>
          </div>
        </div>
        <div className="ap-metric ap-shade-blue">
          <div className="ap-metric-ico" style={{ background: '#DBEAFE', color: '#2563EB' }}>
            <FiCalendar size={22} />
          </div>
          <div className="ap-metric-data">
            <span className="ap-metric-val">{stats.upcoming}</span>
            <span className="ap-metric-lbl">Upcoming Contests</span>
          </div>
        </div>
        <div className="ap-metric ap-shade-green">
          <div className="ap-metric-ico" style={{ background: '#D1FAE5', color: '#059669' }}>
            <FiZap size={22} />
          </div>
          <div className="ap-metric-data">
            <span className="ap-metric-val">{stats.active}</span>
            <span className="ap-metric-lbl">Active Contests</span>
          </div>
        </div>
        <div className="ap-metric ap-shade-purple">
          <div className="ap-metric-ico" style={{ background: '#E9D5FF', color: '#7C3AED' }}>
            <FiCheckCircle size={22} />
          </div>
          <div className="ap-metric-data">
            <span className="ap-metric-val">{stats.completed}</span>
            <span className="ap-metric-lbl">Completed Contests</span>
          </div>
        </div>
      </div>

      {/* Contests Table Card (Toolbar + Table unified full-width) */}
      <div className="ap-card ap-shade-lavender ac-table-card">
        <div className="ap-card-header" style={{ padding: '16px 22px' }}>
          <div className="ac-toolbar">
            <div className="ap-search-wrap ac-toolbar-search">
              <FiSearch className="ap-search-ico" size={16} />
              <input
                className="ap-search"
                placeholder="Search contests by name or description..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="ac-toolbar-right">
              <AdminSelect
                value={statusFilter}
                onChange={setStatusFilter}
                prefixIcon={<FiFilter size={14} />}
                ariaLabel="Filter by Status"
                className="ac-toolbar-select"
                options={[
                  { value: 'All', label: 'All Statuses' },
                  { value: 'Draft', label: 'Draft' },
                  { value: 'Upcoming', label: 'Upcoming' },
                  { value: 'Live', label: 'Live' },
                  { value: 'Completed', label: 'Completed' },
                ]}
              />
              <AdminSelect
                value={sortOrder}
                onChange={setSortOrder}
                prefixIcon={<FiCalendar size={14} />}
                ariaLabel="Sort Contests"
                className="ac-toolbar-select"
                options={[
                  { value: 'newest', label: 'Newest First' },
                  { value: 'oldest', label: 'Oldest First' },
                  { value: 'startAsc', label: 'Start Date (Earliest)' },
                  { value: 'startDesc', label: 'Start Date (Latest)' },
                ]}
              />
            </div>
          </div>
        </div>

        <div className="ap-table-wrapper" style={{ border: 'none', boxShadow: 'none', borderRadius: 0 }}>
          {loading ? (
            <div className="ap-loading">
              <div className="ap-spinner" />
              <span className="ap-loading-text">Loading contests...</span>
            </div>
          ) : filteredContests.length === 0 ? (
            <div className="ap-empty-state">
              <div className="ap-empty-icon"><FiAward size={26} /></div>
              <h3>{searchQuery || statusFilter !== 'All' ? 'No matching contests' : 'No contests yet'}</h3>
              <p>{searchQuery || statusFilter !== 'All' ? 'Try adjusting your search or filter criteria.' : 'Create your first contest to get started.'}</p>
              {!searchQuery && statusFilter === 'All' && (
                <button className="ap-btn-primary" style={{ marginTop: 16 }} onClick={openCreate}>
                  <FiPlus size={16} /> Create Contest
                </button>
              )}
            </div>
          ) : (
            <div className="ac-table-scroll">
              <table className="ap-table ac-table">
                <thead>
                  <tr>
                    <th>Contest Name</th>
                    <th>Description</th>
                    <th>Start Date &amp; Time</th>
                    <th>End Date &amp; Time</th>
                    <th>Duration</th>
                    <th className="ac-th-center">Questions</th>
                    <th className="ac-th-center">Participants</th>
                    <th>Status</th>
                    <th className="ac-th-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredContests.map(c => (
                    <tr key={c.id}>
                      <td>
                        <div className="ac-contest-cell">
                          <span className="ac-contest-name" title={c.name}>{c.name}</span>
                          <div className="ac-contest-tags">
                            <span className="ac-mini-tag">{c.type || 'Custom'}</span>
                            {c.visibility === 'private' && <span className="ac-mini-tag ac-mini-private">Private</span>}
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="ac-contest-desc" title={c.description || ''}>
                          {c.description || 'No description'}
                        </span>
                      </td>
                      <td className="ac-nowrap">
                        <div className="ac-schedule-cell">
                          <span>{fmtDate(c.startTime)}</span>
                          <span className="ac-schedule-time">{fmtTime(c.startTime)}</span>
                        </div>
                      </td>
                      <td className="ac-nowrap">
                        <div className="ac-schedule-cell">
                          <span>{fmtDate(c.endTime)}</span>
                          <span className="ac-schedule-time">{fmtTime(c.endTime)}</span>
                        </div>
                      </td>
                      <td className="ac-nowrap">{fmtDuration(c.durationMs)}</td>
                      <td className="ac-td-center ac-nowrap">
                        <span className="ac-count-badge" title={`${c.totalPoints || 0} Total Points`}>
                          {c.questionCount}
                        </span>
                      </td>
                      <td className="ac-td-center ac-nowrap">
                        <span className="ac-count-badge">{c.totalParticipants}</span>
                      </td>
                      <td className="ac-nowrap">
                        <span className={`ac-status-badge ${STATUS_CONFIG[c.status]?.className || ''}`}>
                          {STATUS_CONFIG[c.status]?.label || c.status}
                        </span>
                      </td>
                      <td className="ac-td-right ac-nowrap">
                        <div className="ap-action-btns">
                          <button className="ap-btn-ghost" title="View Contest Details" onClick={() => openDetail(c)}><FiEye size={15} /></button>
                          <button className="ap-btn-ghost" title="Edit Contest" onClick={() => openEdit(c, 'basic')}><FiEdit2 size={15} /></button>
                          <button className="ap-btn-ghost" title="Manage Questions" onClick={() => openEdit(c, 'questions')}><FiList size={15} /></button>
                          <button className="ap-btn-ghost" title="Duplicate Contest" onClick={() => handleDuplicate(c)}><FiCopy size={15} /></button>
                          <button className="ap-btn-danger" title="Delete Contest" onClick={() => setDeleteTarget(c)}><FiTrash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <DeleteModal
          target={deleteTarget}
          loading={deleteLoading}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}

function DeleteModal({ target, loading, onCancel, onConfirm }) {
  return createPortal(
    <div className="ap-modal-overlay" onClick={() => !loading && onCancel()}>
      <div className="ap-modal" onClick={e => e.stopPropagation()}>
        <div className="ap-modal-header">
          <div>
            <h2>Delete Contest</h2>
            <p>This action cannot be undone.</p>
          </div>
          <button className="ap-modal-close" onClick={onCancel}><FiX size={18} /></button>
        </div>
        <div className="ap-modal-body">
          <p style={{ margin: 0, lineHeight: 1.5 }}>
            Are you sure you want to delete <strong>{target.name}</strong>?
            All submissions and participant records for this contest will be permanently removed.
          </p>
        </div>
        <div className="ap-modal-footer">
          <button className="ap-btn-secondary" onClick={onCancel} disabled={loading}>Cancel</button>
          <button className="ap-btn-primary" style={{ background: 'var(--ap-danger)' }} onClick={onConfirm} disabled={loading}>
            {loading ? 'Deleting...' : 'Delete Contest'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}


/* ═══════════════════════════════════════════════
   CONTEST FORM (Create / Edit)
   ═══════════════════════════════════════════════ */
function ContestForm({ contest, isEdit, initialTab = 'basic', onBack, memoryToken, showToast }) {
  const getHeaders = useCallback(() => {
    const h = { 'Content-Type': 'application/json' };
    if (memoryToken) h['Authorization'] = `Bearer ${memoryToken}`;
    return h;
  }, [memoryToken]);

  const sysTz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

  // Form data with explicit startDate, startTime, endDate, endTime
  const [form, setForm] = useState(() => {
    if (isEdit && contest) {
      const sSplit = splitLocalDateAndTime(contest.startTime);
      const eSplit = splitLocalDateAndTime(contest.endTime);
      return {
        name: contest.name || '',
        description: contest.description || '',
        instructions: contest.instructions || '',
        bannerUrl: contest.bannerUrl || '',
        type: contest.type || 'Custom',
        contestType: contest.contestType || 'individual',
        visibility: contest.visibility || 'public',
        startDate: sSplit.date,
        startTime: sSplit.time,
        endDate: eSplit.date,
        endTime: eSplit.time,
        timeZone: contest.timeZone || sysTz,
        difficulty: contest.difficulty || 'Medium',
        status: contest.status === 'draft' ? 'draft' : 'upcoming',
        scoring: contest.scoring || '',
      };
    }
    return {
      name: '', description: '', instructions: '', bannerUrl: '',
      type: 'Weekly', contestType: 'individual', visibility: 'public',
      startDate: '', startTime: '', endDate: '', endTime: '',
      timeZone: sysTz, difficulty: 'Medium',
      status: 'upcoming', scoring: '',
    };
  });

  const [rules, setRules] = useState(() => (isEdit && Array.isArray(contest?.rules) ? contest.rules : []));
  const [newRule, setNewRule] = useState('');

  const [settings, setSettings] = useState(() => {
    const s = (isEdit && contest?.settings) ? contest.settings : {};
    return {
      maxParticipants: s.maxParticipants || 0,
      registrationStart: s.registrationStart ? toLocalISOString(s.registrationStart) : '',
      registrationDeadline: s.registrationDeadline ? toLocalISOString(s.registrationDeadline) : '',
      lateRegistration: s.lateRegistration || false,
      allowJoinAfterStart: s.allowJoinAfterStart !== false,
      negativeMarking: s.negativeMarking || false,
      showResultsImmediately: s.showResultsImmediately !== false,
      showCorrectAnswers: s.showCorrectAnswers !== false,
      leaderboardVisibility: s.leaderboardVisibility || 'public',
    };
  });

  // Question selection
  const [availableQuestions, setAvailableQuestions] = useState([]);
  const [selectedQuestions, setSelectedQuestions] = useState(() => {
    if (isEdit && contest?.questionRefs) return contest.questionRefs;
    return [];
  });
  const [checkedQuestionIds, setCheckedQuestionIds] = useState(new Set());
  const [previewQuestion, setPreviewQuestion] = useState(null);
  const [qSearch, setQSearch] = useState('');
  const [qCategoryFilter, setQCategoryFilter] = useState('All');
  const [qDiffFilter, setQDiffFilter] = useState('All');
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [activeSection, setActiveSection] = useState(initialTab);

  // Fetch available questions
  useEffect(() => {
    const fetchQuestions = async () => {
      setLoadingQuestions(true);
      try {
        const headers = {};
        if (memoryToken) headers['Authorization'] = `Bearer ${memoryToken}`;
        const res = await fetch(`${API_URL}/api/admin/contests/questions/available`, {
          headers, credentials: 'include'
        });
        if (res.ok) {
          const data = await res.json();
          setAvailableQuestions(data);
        }
      } catch (err) {
        console.error('Failed to fetch questions:', err);
      } finally {
        setLoadingQuestions(false);
      }
    };
    fetchQuestions();
  }, [memoryToken]);

  // If editing, load full contest detail for questionRefs, rules, settings
  useEffect(() => {
    if (isEdit && contest?.id) {
      const loadDetail = async () => {
        try {
          const headers = {};
          if (memoryToken) headers['Authorization'] = `Bearer ${memoryToken}`;
          const res = await fetch(`${API_URL}/api/admin/contests/${contest.id}`, {
            headers, credentials: 'include'
          });
          if (res.ok) {
            const data = await res.json();
            if (data.questionRefs?.length) setSelectedQuestions(data.questionRefs);
            if (Array.isArray(data.rules)) setRules(data.rules);
            if (data.bannerUrl) setForm(prev => ({ ...prev, bannerUrl: data.bannerUrl }));
            if (data.timeZone) setForm(prev => ({ ...prev, timeZone: data.timeZone }));
            if (data.instructions) setForm(prev => ({ ...prev, instructions: data.instructions }));
            if (data.scoring) setForm(prev => ({ ...prev, scoring: data.scoring }));
            if (data.settings) {
              setSettings({
                maxParticipants: data.settings.maxParticipants || 0,
                registrationStart: data.settings.registrationStart ? toLocalISOString(data.settings.registrationStart) : '',
                registrationDeadline: data.settings.registrationDeadline ? toLocalISOString(data.settings.registrationDeadline) : '',
                lateRegistration: data.settings.lateRegistration || false,
                allowJoinAfterStart: data.settings.allowJoinAfterStart !== false,
                negativeMarking: data.settings.negativeMarking || false,
                showResultsImmediately: data.settings.showResultsImmediately !== false,
                showCorrectAnswers: data.settings.showCorrectAnswers !== false,
                leaderboardVisibility: data.settings.leaderboardVisibility || 'public',
              });
            }
          }
        } catch (err) { console.error(err); }
      };
      loadDetail();
    }
  }, [isEdit, contest?.id, memoryToken]);

  // Computed Start / End Date objects
  const startDateObj = useMemo(() => combineDateAndTime(form.startDate, form.startTime), [form.startDate, form.startTime]);
  const endDateObj = useMemo(() => combineDateAndTime(form.endDate, form.endTime), [form.endDate, form.endTime]);

  const durationMs = useMemo(() => {
    if (!startDateObj || !endDateObj) return 0;
    return endDateObj.getTime() - startDateObj.getTime();
  }, [startDateObj, endDateObj]);

  const scheduleInvalid = Boolean(startDateObj && endDateObj && durationMs <= 0);

  const totalPoints = useMemo(() =>
    selectedQuestions.reduce((s, q) => s + (Number(q.points) || 0), 0),
  [selectedQuestions]);

  // Filtered available questions
  const filteredAvailable = useMemo(() => {
    const selectedIds = new Set(selectedQuestions.map(q => q.questionNumericId || q.questionId));
    let list = availableQuestions.filter(q => !selectedIds.has(q.id) && !selectedIds.has(q._id));
    if (qSearch.trim()) {
      const s = qSearch.toLowerCase();
      list = list.filter(q => q.title.toLowerCase().includes(s) || (q.category || '').toLowerCase().includes(s));
    }
    if (qCategoryFilter !== 'All') {
      list = list.filter(q => q.type === qCategoryFilter || q.category === qCategoryFilter);
    }
    if (qDiffFilter !== 'All') {
      list = list.filter(q => q.difficulty === qDiffFilter);
    }
    return list;
  }, [availableQuestions, selectedQuestions, qSearch, qCategoryFilter, qDiffFilter]);

  // Handlers
  const updateForm = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
  };
  const updateSettings = (field, value) => setSettings(prev => ({ ...prev, [field]: value }));

  const toggleCheckQuestion = (qId) => {
    setCheckedQuestionIds(prev => {
      const next = new Set(prev);
      if (next.has(qId)) next.delete(qId);
      else next.add(qId);
      return next;
    });
  };

  const addQuestion = (q) => {
    setSelectedQuestions(prev => [...prev, {
      questionId: q._id,
      questionNumericId: q.id,
      title: q.title,
      category: CATEGORY_MAP[q.type] || q.category || q.type || '',
      difficulty: q.difficulty,
      points: 100,
      order: prev.length,
    }]);
    setCheckedQuestionIds(prev => {
      const next = new Set(prev);
      next.delete(q.id);
      return next;
    });
  };

  const addSelectedBatch = () => {
    if (checkedQuestionIds.size === 0) return;
    const toAdd = availableQuestions.filter(q => checkedQuestionIds.has(q.id));
    setSelectedQuestions(prev => [
      ...prev,
      ...toAdd.map((q, idx) => ({
        questionId: q._id,
        questionNumericId: q.id,
        title: q.title,
        category: CATEGORY_MAP[q.type] || q.category || q.type || '',
        difficulty: q.difficulty,
        points: 100,
        order: prev.length + idx,
      })),
    ]);
    setCheckedQuestionIds(new Set());
  };

  const removeQuestion = (idx) => {
    setSelectedQuestions(prev => prev.filter((_, i) => i !== idx));
  };

  const updateQuestionPoints = (idx, pts) => {
    setSelectedQuestions(prev => prev.map((q, i) => i === idx ? { ...q, points: Math.max(0, Number(pts) || 0) } : q));
  };

  const moveQuestion = (idx, dir) => {
    setSelectedQuestions(prev => {
      const list = [...prev];
      const target = idx + dir;
      if (target < 0 || target >= list.length) return list;
      [list[idx], list[target]] = [list[target], list[idx]];
      return list.map((q, i) => ({ ...q, order: i }));
    });
  };

  const addRule = () => {
    if (!newRule.trim()) return;
    setRules(prev => [...prev, newRule.trim()]);
    setNewRule('');
  };

  // Validate
  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Contest name is required';
    if (!form.startDate) errs.startDate = 'Start date is required';
    if (!form.startTime) errs.startTime = 'Start time is required';
    if (!form.endDate) errs.endDate = 'End date is required';
    if (!form.endTime) errs.endTime = 'End time is required';

    if (startDateObj && endDateObj && endDateObj <= startDateObj) {
      errs.endDate = 'End date/time must be later than start date/time';
    }

    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      if (errs.name) setActiveSection('basic');
      else if (errs.startDate || errs.startTime || errs.endDate || errs.endTime) setActiveSection('schedule');
      showToast('Please fix validation errors before saving', 'error');
      return false;
    }
    return true;
  };

  // Submit
  const handleSubmit = async (overrideStatus) => {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        description: form.description,
        instructions: form.instructions,
        bannerUrl: form.bannerUrl,
        type: form.type,
        contestType: form.contestType,
        visibility: form.visibility,
        difficulty: form.difficulty,
        scoring: form.scoring,
        rules,
        timeZone: form.timeZone,
        status: overrideStatus || form.status,
        startTime: startDateObj.toISOString(),
        endTime: endDateObj.toISOString(),
        questionRefs: selectedQuestions,
        settings: {
          ...settings,
          maxParticipants: Number(settings.maxParticipants) || 0,
          registrationStart: settings.registrationStart ? new Date(settings.registrationStart).toISOString() : null,
          registrationDeadline: settings.registrationDeadline ? new Date(settings.registrationDeadline).toISOString() : null,
        },
      };

      const url = isEdit
        ? `${API_URL}/api/admin/contests/${contest.id}`
        : `${API_URL}/api/admin/contests`;
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method, headers: getHeaders(), credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to save');
      }

      showToast(isEdit ? 'Contest updated successfully' : 'Contest created successfully');
      onBack(true);
    } catch (err) {
      showToast(err.message || 'Failed to save contest', 'error');
    } finally {
      setSaving(false);
    }
  };

  const sections = [
    { key: 'basic', label: 'Basic Information', icon: <FiFileText size={15} /> },
    { key: 'schedule', label: 'Schedule', icon: <FiCalendar size={15} /> },
    { key: 'questions', label: 'Question Selection', icon: <FiList size={15} /> },
    { key: 'settings', label: 'Rules & Settings', icon: <FiSettings size={15} /> },
  ];

  return (
    <div className="ac-page" style={{ animation: 'apFadeInUp 0.4s ease' }}>
      {/* Header */}
      <div className="ap-page-header ap-flex-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="ap-btn-ghost" onClick={() => onBack(false)} style={{ padding: 8 }}>
            <FiArrowLeft size={18} />
          </button>
          <div>
            <h1>{isEdit ? 'Edit Contest' : 'Create Contest'}</h1>
            <p>{isEdit ? `Editing: ${contest?.name || ''}` : 'Configure contest details, schedule, questions, and rules.'}</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="ap-btn-secondary" onClick={() => handleSubmit('draft')} disabled={saving}>
            Save as Draft
          </button>
          <button className="ap-btn-primary" onClick={() => handleSubmit(form.status === 'draft' ? 'upcoming' : form.status)} disabled={saving}>
            <FiSave size={16} /> {saving ? 'Saving...' : (isEdit ? 'Update Contest' : 'Save & Publish Contest')}
          </button>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="ac-section-tabs">
        {sections.map(s => (
          <button
            key={s.key}
            className={`ac-section-tab ${activeSection === s.key ? 'active' : ''}`}
            onClick={() => setActiveSection(s.key)}
          >
            {s.icon} {s.label}
            {s.key === 'questions' && selectedQuestions.length > 0 && (
              <span className="ac-tab-count">{selectedQuestions.length}</span>
            )}
          </button>
        ))}
      </div>

      {/* ── Basic Information ── */}
      {activeSection === 'basic' && (
        <div className="ap-card" style={{ marginBottom: 20 }}>
          <div className="ap-card-header">
            <div className="ap-section-icon"><FiFileText size={18} /></div>
            <div className="ap-card-header-text">
              <h3>Basic Information</h3>
              <p>General details about the contest</p>
            </div>
          </div>
          <div className="ap-card-body">
            <div className="ac-form-grid">
              <div className="ap-form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="ap-form-label">Contest Name <span className="ap-required">*</span></label>
                <input className="ap-form-input" placeholder="e.g., Weekly Agent Coding Challenge #5"
                  value={form.name} onChange={e => updateForm('name', e.target.value)} />
                {errors.name && <span className="ac-field-error">{errors.name}</span>}
              </div>

              <div className="ap-form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="ap-form-label">Contest Description</label>
                <textarea className="ap-form-textarea" rows={3} placeholder="Describe the theme, goals, and focus of this contest..."
                  value={form.description} onChange={e => updateForm('description', e.target.value)} />
              </div>

              <div className="ap-form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="ap-form-label">Contest Instructions</label>
                <textarea className="ap-form-textarea" rows={3} placeholder="Provide clear instructions for participants..."
                  value={form.instructions} onChange={e => updateForm('instructions', e.target.value)} />
              </div>

              <div className="ap-form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="ap-form-label"><FiImage size={14} style={{ marginRight: 6, verticalAlign: '-2px' }} />Contest Thumbnail / Banner URL (Optional)</label>
                <input className="ap-form-input" placeholder="/contest-hero.jpg or https://..."
                  value={form.bannerUrl} onChange={e => updateForm('bannerUrl', e.target.value)} />
                {form.bannerUrl && (
                  <div className="ac-banner-preview">
                    <img src={form.bannerUrl} alt="Banner Preview" onError={e => { e.target.style.display = 'none'; }} />
                  </div>
                )}
              </div>

              <div className="ap-form-group">
                <label className="ap-form-label">Participation Type</label>
                <select className="ap-form-select" value={form.contestType} onChange={e => updateForm('contestType', e.target.value)}>
                  <option value="individual">Individual</option>
                  <option value="team">Team</option>
                </select>
              </div>

              <div className="ap-form-group">
                <label className="ap-form-label">Visibility</label>
                <select className="ap-form-select" value={form.visibility} onChange={e => updateForm('visibility', e.target.value)}>
                  <option value="public">Public (Visible to all users)</option>
                  <option value="private">Private (Hidden from public listing)</option>
                </select>
              </div>

              <div className="ap-form-group">
                <label className="ap-form-label">Contest Category</label>
                <select className="ap-form-select" value={form.type} onChange={e => updateForm('type', e.target.value)}>
                  <option value="Weekly">Weekly</option>
                  <option value="Biweekly">Biweekly</option>
                  <option value="Monthly">Monthly</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Advanced">Advanced</option>
                  <option value="Custom">Custom</option>
                </select>
              </div>

              <div className="ap-form-group">
                <label className="ap-form-label">Difficulty Level</label>
                <select className="ap-form-select" value={form.difficulty} onChange={e => updateForm('difficulty', e.target.value)}>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                  <option value="Mixed">Mixed (Easy → Hard)</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Schedule ── */}
      {activeSection === 'schedule' && (
        <div className="ap-card" style={{ marginBottom: 20 }}>
          <div className="ap-card-header">
            <div className="ap-section-icon"><FiCalendar size={18} /></div>
            <div className="ap-card-header-text">
              <h3>Contest Schedule</h3>
              <p>Set start and end dates/times; duration and live status update automatically</p>
            </div>
          </div>
          <div className="ap-card-body">
            <div className="ac-form-grid">
              <div className="ap-form-group">
                <label className="ap-form-label">Start Date <span className="ap-required">*</span></label>
                <input type="date" className="ap-form-input"
                  value={form.startDate} onChange={e => updateForm('startDate', e.target.value)} />
                {errors.startDate && <span className="ac-field-error">{errors.startDate}</span>}
              </div>

              <div className="ap-form-group">
                <label className="ap-form-label">Start Time <span className="ap-required">*</span></label>
                <input type="time" className="ap-form-input"
                  value={form.startTime} onChange={e => updateForm('startTime', e.target.value)} />
                {errors.startTime && <span className="ac-field-error">{errors.startTime}</span>}
              </div>

              <div className="ap-form-group">
                <label className="ap-form-label">End Date <span className="ap-required">*</span></label>
                <input type="date" className="ap-form-input"
                  value={form.endDate} onChange={e => updateForm('endDate', e.target.value)} />
                {errors.endDate && <span className="ac-field-error">{errors.endDate}</span>}
              </div>

              <div className="ap-form-group">
                <label className="ap-form-label">End Time <span className="ap-required">*</span></label>
                <input type="time" className="ap-form-input"
                  value={form.endTime} onChange={e => updateForm('endTime', e.target.value)} />
                {errors.endTime && <span className="ac-field-error">{errors.endTime}</span>}
              </div>

              <div className="ap-form-group" style={{ gridColumn: '1 / -1' }}>
                <label className="ap-form-label"><FiGlobe size={14} style={{ marginRight: 6, verticalAlign: '-2px' }} />Time Zone</label>
                <select className="ap-form-select" value={form.timeZone} onChange={e => updateForm('timeZone', e.target.value)}>
                  {TIMEZONES.map(tz => <option key={tz} value={tz}>{tz}</option>)}
                </select>
              </div>
            </div>

            {scheduleInvalid && (
              <div className="ap-error-msg" style={{ marginTop: 18, marginBottom: 0 }}>
                <FiAlertCircle size={16} /> End date & time must be later than start date & time.
              </div>
            )}

            {durationMs > 0 && (
              <div className="ac-schedule-preview">
                <div className="ac-schedule-preview-item">
                  <FiCalendar size={16} />
                  <span><strong>Start:</strong> {fmtDateTime(startDateObj)}</span>
                </div>
                <div className="ac-schedule-preview-item">
                  <FiCalendar size={16} />
                  <span><strong>End:</strong> {fmtDateTime(endDateObj)}</span>
                </div>
                <div className="ac-schedule-preview-item">
                  <FiClock size={16} />
                  <span><strong>Calculated Duration:</strong> {fmtDuration(durationMs)}</span>
                </div>
                <div className="ac-schedule-preview-item">
                  <FiGlobe size={16} />
                  <span><strong>Time Zone:</strong> {form.timeZone}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Question Selection ── */}
      {activeSection === 'questions' && (
        <div className="ac-questions-section">
          {/* Selected Questions */}
          <div className="ap-card" style={{ marginBottom: 20 }}>
            <div className="ap-card-header">
              <div className="ap-section-icon"><FiList size={18} /></div>
              <div className="ap-card-header-text">
                <h3>Selected Contest Questions ({selectedQuestions.length})</h3>
                <p>Total Contest Score: <strong>{totalPoints} pts</strong></p>
              </div>
            </div>
            <div className="ap-card-body" style={{ padding: selectedQuestions.length ? '0' : undefined }}>
              {selectedQuestions.length === 0 ? (
                <div className="ac-no-questions">
                  <FiTarget size={24} style={{ color: 'var(--ap-text-muted)' }} />
                  <p>No questions added yet. Select questions from the database below.</p>
                </div>
              ) : (
                <div className="ac-selected-questions-list">
                  {selectedQuestions.map((q, idx) => (
                    <div key={`${q.questionNumericId || q.questionId}-${idx}`} className="ac-selected-q-row">
                      <div className="ac-sq-order">
                        <button type="button" className="ac-sq-move" onClick={() => moveQuestion(idx, -1)} disabled={idx === 0} title="Move Up">
                          <FiChevronUp size={14} />
                        </button>
                        <span className="ac-sq-num">{idx + 1}</span>
                        <button type="button" className="ac-sq-move" onClick={() => moveQuestion(idx, 1)} disabled={idx === selectedQuestions.length - 1} title="Move Down">
                          <FiChevronDown size={14} />
                        </button>
                      </div>
                      <div className="ac-sq-info">
                        <span className="ac-sq-title">{q.title}</span>
                        <div className="ac-sq-meta">
                          <span className="ac-sq-cat">{q.category}</span>
                          <DiffBadge diff={q.difficulty} />
                        </div>
                      </div>
                      <div className="ac-sq-points">
                        <input type="number" min="0" className="ac-points-input"
                          value={q.points} onChange={e => updateQuestionPoints(idx, e.target.value)} />
                        <span className="ac-pts-label">pts</span>
                      </div>
                      <button type="button" className="ap-btn-danger" title="Remove question" onClick={() => removeQuestion(idx)}>
                        <FiX size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Available Questions */}
          <div className="ap-card">
            <div className="ap-card-header" style={{ justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="ap-section-icon"><FiFileText size={18} /></div>
                <div className="ap-card-header-text">
                  <h3>Question Bank ({filteredAvailable.length})</h3>
                  <p>Select questions from the existing Questions database</p>
                </div>
              </div>
              {checkedQuestionIds.size > 0 && (
                <button type="button" className="ap-btn-primary" onClick={addSelectedBatch}>
                  <FiPlus size={15} /> Add Selected ({checkedQuestionIds.size})
                </button>
              )}
            </div>
            <div className="ap-card-body">
              <div className="ac-q-filters">
                <div className="ap-search-wrap" style={{ flex: 1 }}>
                  <FiSearch className="ap-search-ico" size={16} />
                  <input className="ap-search" placeholder="Search questions by title..."
                    value={qSearch} onChange={e => setQSearch(e.target.value)} />
                </div>
                <select className="ap-filter-sel" value={qCategoryFilter} onChange={e => setQCategoryFilter(e.target.value)}>
                  <option value="All">All Categories</option>
                  <option value="ui-generation">UI Generation</option>
                  <option value="debugging">Debugging</option>
                  <option value="testing">Testing</option>
                  <option value="optimization">Optimization</option>
                  <option value="code-review">Code Review</option>
                  <option value="system-scaling">System Scaling</option>
                </select>
                <select className="ap-filter-sel" value={qDiffFilter} onChange={e => setQDiffFilter(e.target.value)}>
                  <option value="All">All Difficulties</option>
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>

              {loadingQuestions ? (
                <div className="ap-loading" style={{ padding: '32px 0' }}>
                  <div className="ap-spinner" /><span className="ap-loading-text">Loading questions...</span>
                </div>
              ) : filteredAvailable.length === 0 ? (
                <div className="ac-no-questions" style={{ padding: '24px 0' }}>
                  <p>{qSearch || qCategoryFilter !== 'All' || qDiffFilter !== 'All' ? 'No matching questions found.' : 'All available questions have been added.'}</p>
                </div>
              ) : (
                <div className="ac-available-questions-list">
                  {filteredAvailable.map(q => {
                    const checked = checkedQuestionIds.has(q.id);
                    return (
                      <div key={q._id || q.id} className={`ac-avail-q-row ${checked ? 'ac-avail-q-checked' : ''}`}>
                        <label className="ac-q-checkbox-wrap">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleCheckQuestion(q.id)}
                          />
                          <span className="ac-q-checkbox-box">
                            {checked && <FiCheck size={12} />}
                          </span>
                        </label>
                        <div className="ac-aq-info">
                          <span className="ac-aq-title">{q.title}</span>
                          <div className="ac-aq-meta">
                            <span className="ac-aq-cat">{CATEGORY_MAP[q.type] || q.category || q.type}</span>
                            <DiffBadge diff={q.difficulty} />
                            <span className="ac-aq-id">#{q.id}</span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button type="button" className="ap-btn-ghost" style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                            onClick={() => setPreviewQuestion(q)}>
                            <FiEye size={14} /> View
                          </button>
                          <button type="button" className="ap-btn-secondary" style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                            onClick={() => addQuestion(q)}>
                            <FiPlus size={14} /> Add
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Rules & Settings ── */}
      {activeSection === 'settings' && (
        <div className="ap-card" style={{ marginBottom: 20 }}>
          <div className="ap-card-header">
            <div className="ap-section-icon"><FiSettings size={18} /></div>
            <div className="ap-card-header-text">
              <h3>Contest Rules & Settings</h3>
              <p>Configure registration limits, scoring behavior, and visibility</p>
            </div>
          </div>
          <div className="ap-card-body">
            <div className="ac-form-grid">
              <div className="ap-form-group">
                <label className="ap-form-label">Maximum Participants (0 = Unlimited)</label>
                <input type="number" className="ap-form-input" min="0"
                  value={settings.maxParticipants} onChange={e => updateSettings('maxParticipants', e.target.value)} />
              </div>

              <div className="ap-form-group">
                <label className="ap-form-label">Leaderboard Visibility</label>
                <select className="ap-form-select" value={settings.leaderboardVisibility}
                  onChange={e => updateSettings('leaderboardVisibility', e.target.value)}>
                  <option value="public">Public (Visible to everyone)</option>
                  <option value="participants">Participants Only</option>
                  <option value="private">Private (Admin Only)</option>
                </select>
              </div>

              <div className="ap-form-group">
                <label className="ap-form-label">Registration Start Date & Time</label>
                <input type="datetime-local" className="ap-form-input"
                  value={settings.registrationStart} onChange={e => updateSettings('registrationStart', e.target.value)} />
              </div>

              <div className="ap-form-group">
                <label className="ap-form-label">Registration Deadline</label>
                <input type="datetime-local" className="ap-form-input"
                  value={settings.registrationDeadline} onChange={e => updateSettings('registrationDeadline', e.target.value)} />
              </div>
            </div>

            <div className="ac-toggles-grid">
              {[
                { key: 'lateRegistration', label: 'Late Registration', desc: 'Allow users to register after registration deadline' },
                { key: 'allowJoinAfterStart', label: 'Allow Joining After Contest Starts', desc: 'Participants can enter even if contest is already live' },
                { key: 'negativeMarking', label: 'Negative Marking', desc: 'Deduct 10% points on incorrect submissions' },
                { key: 'showResultsImmediately', label: 'Show Results Immediately', desc: 'Display submission verdicts and scores right away' },
                { key: 'showCorrectAnswers', label: 'Show Correct Answers After Contest Ends', desc: 'Allow participants to inspect solutions after completion' },
              ].map(t => (
                <div key={t.key} className="ac-toggle-row" onClick={() => updateSettings(t.key, !settings[t.key])}>
                  <div className="ac-toggle-info">
                    <span className="ac-toggle-label">{t.label}</span>
                    <span className="ac-toggle-desc">{t.desc}</span>
                  </div>
                  <div className={`ac-toggle ${settings[t.key] ? 'ac-toggle-on' : ''}`}>
                    <div className="ac-toggle-knob" />
                  </div>
                </div>
              ))}
            </div>

            {/* Rules List */}
            <div className="ap-form-group" style={{ marginTop: 20 }}>
              <label className="ap-form-label">Contest Rules</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input className="ap-form-input" style={{ flex: 1 }} placeholder="Add a rule (e.g., No external copying allowed)..."
                  value={newRule} onChange={e => setNewRule(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addRule(); } }} />
                <button type="button" className="ap-btn-secondary" onClick={addRule}>
                  <FiPlus size={15} /> Add Rule
                </button>
              </div>
              {rules.length > 0 && (
                <ul className="ac-rules-edit-list">
                  {rules.map((r, idx) => (
                    <li key={idx}>
                      <span>{r}</span>
                      <button type="button" className="ap-btn-danger" onClick={() => setRules(prev => prev.filter((_, i) => i !== idx))}>
                        <FiX size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="ap-form-group" style={{ marginTop: 16 }}>
              <label className="ap-form-label">Scoring Description</label>
              <textarea className="ap-form-textarea" rows={2}
                placeholder="Describe how contest points and tie-breakers are awarded..."
                value={form.scoring} onChange={e => updateForm('scoring', e.target.value)} />
            </div>
          </div>
        </div>
      )}

      {/* Question Preview Modal */}
      {previewQuestion && createPortal(
        <div className="ap-modal-overlay" onClick={() => setPreviewQuestion(null)}>
          <div className="ap-modal" style={{ maxWidth: 640 }} onClick={e => e.stopPropagation()}>
            <div className="ap-modal-header">
              <div>
                <h2>{previewQuestion.title}</h2>
                <p>Question #{previewQuestion.id} · {CATEGORY_MAP[previewQuestion.type] || previewQuestion.category}</p>
              </div>
              <button className="ap-modal-close" onClick={() => setPreviewQuestion(null)}><FiX size={18} /></button>
            </div>
            <div className="ap-modal-body">
              <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
                <DiffBadge diff={previewQuestion.difficulty} />
                <span className="ac-mini-tag">{CATEGORY_MAP[previewQuestion.type] || previewQuestion.type}</span>
                {previewQuestion.testCases?.length > 0 && (
                  <span className="ac-mini-tag">{previewQuestion.testCases.length} Test Cases</span>
                )}
              </div>
              <div className="ac-detail-field" style={{ marginBottom: 14 }}>
                <span className="ac-detail-label">Description</span>
                <p className="ac-detail-value" style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{previewQuestion.description}</p>
              </div>
              {previewQuestion.requirements?.length > 0 && (
                <div className="ac-detail-field" style={{ marginBottom: 14 }}>
                  <span className="ac-detail-label">Requirements</span>
                  <ul style={{ margin: '4px 0 0', paddingLeft: 20 }}>
                    {previewQuestion.requirements.map((r, i) => <li key={i} style={{ fontSize: '0.86rem', marginBottom: 4 }}>{r}</li>)}
                  </ul>
                </div>
              )}
              {previewQuestion.constraints?.length > 0 && (
                <div className="ac-detail-field">
                  <span className="ac-detail-label">Constraints</span>
                  <ul style={{ margin: '4px 0 0', paddingLeft: 20 }}>
                    {previewQuestion.constraints.map((c, i) => <li key={i} style={{ fontSize: '0.86rem', marginBottom: 4 }}>{c}</li>)}
                  </ul>
                </div>
              )}
            </div>
            <div className="ap-modal-footer">
              <button className="ap-btn-secondary" onClick={() => setPreviewQuestion(null)}>Close</button>
              <button className="ap-btn-primary" onClick={() => { addQuestion(previewQuestion); setPreviewQuestion(null); }}>
                <FiPlus size={15} /> Add to Contest
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}


/* ═══════════════════════════════════════════════
   CONTEST DETAIL VIEW
   ═══════════════════════════════════════════════ */
function ContestDetail({ contestId, onBack, onEdit, onDelete, memoryToken, showToast }) {
  const [contest, setContest] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const headers = {};
        if (memoryToken) headers['Authorization'] = `Bearer ${memoryToken}`;
        const res = await fetch(`${API_URL}/api/admin/contests/${contestId}`, {
          headers, credentials: 'include'
        });
        if (res.ok) {
          const data = await res.json();
          setContest(data);
        } else {
          showToast('Failed to load contest details', 'error');
        }
      } catch (err) {
        showToast('Error loading contest', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [contestId, memoryToken, showToast]);

  if (loading) {
    return (
      <div className="ap-loading">
        <div className="ap-spinner" /><span className="ap-loading-text">Loading contest details...</span>
      </div>
    );
  }

  if (!contest) {
    return (
      <div className="ap-empty-state">
        <h3>Contest not found</h3>
        <button className="ap-btn-secondary" onClick={() => onBack(false)}><FiArrowLeft size={16} /> Back</button>
      </div>
    );
  }

  const totalPoints = (contest.questionRefs || []).reduce((s, q) => s + (q.points || 0), 0)
    + (contest.problems || []).reduce((s, p) => s + (p.points || 0), 0);
  const questionCount = (contest.questionRefs?.length || 0) + (contest.problems?.length || 0);
  const totalParticipants = contest.totalParticipants || 0;

  return (
    <div className="ac-page" style={{ animation: 'apFadeInUp 0.4s ease' }}>
      {/* Header */}
      <div className="ap-page-header ap-flex-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="ap-btn-ghost" onClick={() => onBack(false)} style={{ padding: 8 }}>
            <FiArrowLeft size={18} />
          </button>
          <div>
            <h1>{contest.name}</h1>
            <p>Contest ID #{contest.id} · {contest.type || 'Custom'} Contest</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="ap-btn-secondary" onClick={() => onEdit('basic')}><FiEdit2 size={15} /> Edit Contest</button>
          <button className="ap-btn-secondary" onClick={() => onEdit('questions')}><FiList size={15} /> Manage Questions</button>
          <button className="ap-btn-primary" style={{ background: 'var(--ap-danger)' }} onClick={onDelete}><FiTrash2 size={15} /> Delete Contest</button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="ac-detail-stats" style={{ marginBottom: 20 }}>
        <div className="ac-detail-stat">
          <FiList size={18} />
          <div>
            <span className="ac-ds-val">{questionCount}</span>
            <span className="ac-ds-lbl">Questions</span>
          </div>
        </div>
        <div className="ac-detail-stat">
          <FiTarget size={18} />
          <div>
            <span className="ac-ds-val">{totalPoints}</span>
            <span className="ac-ds-lbl">Total Marks</span>
          </div>
        </div>
        <div className="ac-detail-stat">
          <FiUsers size={18} />
          <div>
            <span className="ac-ds-val">{totalParticipants}</span>
            <span className="ac-ds-lbl">Participants</span>
          </div>
        </div>
        <div className="ac-detail-stat">
          <FiClock size={18} />
          <div>
            <span className="ac-ds-val">{contest.duration || fmtDuration(contest.durationMs)}</span>
            <span className="ac-ds-lbl">Duration</span>
          </div>
        </div>
      </div>

      {/* Detail Cards */}
      <div className="ac-detail-grid">
        {/* Main Info */}
        <div className="ap-card">
          <div className="ap-card-header">
            <div className="ap-section-icon"><FiAward size={18} /></div>
            <div className="ap-card-header-text">
              <h3>Contest Information</h3>
            </div>
            <span className={`ac-status-badge ${STATUS_CONFIG[contest.status]?.className || ''}`} style={{ marginLeft: 'auto' }}>
              {STATUS_CONFIG[contest.status]?.label || contest.status}
            </span>
          </div>
          <div className="ap-card-body">
            {contest.bannerUrl && (
              <div className="ac-banner-preview" style={{ marginBottom: 16 }}>
                <img src={contest.bannerUrl} alt={contest.name} onError={e => { e.target.style.display = 'none'; }} />
              </div>
            )}
            <div className="ac-detail-fields">
              <div className="ac-detail-field">
                <span className="ac-detail-label">Description</span>
                <span className="ac-detail-value">{contest.description || '—'}</span>
              </div>
              {contest.instructions && (
                <div className="ac-detail-field">
                  <span className="ac-detail-label">Instructions</span>
                  <span className="ac-detail-value" style={{ whiteSpace: 'pre-wrap' }}>{contest.instructions}</span>
                </div>
              )}
              {contest.rules?.length > 0 && (
                <div className="ac-detail-field">
                  <span className="ac-detail-label">Rules</span>
                  <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
                    {contest.rules.map((r, i) => <li key={i} style={{ fontSize: '0.88rem', marginBottom: 3 }}>{r}</li>)}
                  </ul>
                </div>
              )}
              {contest.scoring && (
                <div className="ac-detail-field">
                  <span className="ac-detail-label">Scoring</span>
                  <span className="ac-detail-value">{contest.scoring}</span>
                </div>
              )}
              <div className="ac-detail-row">
                <div className="ac-detail-field">
                  <span className="ac-detail-label">Category</span>
                  <span className="ac-detail-value">{contest.type || '—'}</span>
                </div>
                <div className="ac-detail-field">
                  <span className="ac-detail-label">Visibility</span>
                  <span className="ac-detail-value" style={{ textTransform: 'capitalize' }}>{contest.visibility || 'public'}</span>
                </div>
                <div className="ac-detail-field">
                  <span className="ac-detail-label">Participation</span>
                  <span className="ac-detail-value" style={{ textTransform: 'capitalize' }}>{contest.contestType || 'individual'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Schedule & Registration */}
        <div className="ap-card">
          <div className="ap-card-header">
            <div className="ap-section-icon"><FiCalendar size={18} /></div>
            <div className="ap-card-header-text">
              <h3>Schedule & Registration</h3>
            </div>
          </div>
          <div className="ap-card-body">
            <div className="ac-detail-fields">
              <div className="ac-detail-row">
                <div className="ac-detail-field">
                  <span className="ac-detail-label">Start Date & Time</span>
                  <span className="ac-detail-value">{fmtDateTime(contest.startTime)}</span>
                </div>
                <div className="ac-detail-field">
                  <span className="ac-detail-label">End Date & Time</span>
                  <span className="ac-detail-value">{fmtDateTime(contest.endTime)}</span>
                </div>
              </div>
              <div className="ac-detail-row">
                <div className="ac-detail-field">
                  <span className="ac-detail-label">Time Zone</span>
                  <span className="ac-detail-value">{contest.timeZone || 'UTC'}</span>
                </div>
                <div className="ac-detail-field">
                  <span className="ac-detail-label">Difficulty</span>
                  <span className="ac-detail-value">{contest.difficulty || '—'}</span>
                </div>
              </div>
              <div className="ac-detail-row">
                <div className="ac-detail-field">
                  <span className="ac-detail-label">Registration Start</span>
                  <span className="ac-detail-value">{contest.settings?.registrationStart ? fmtDateTime(contest.settings.registrationStart) : 'Immediate'}</span>
                </div>
                <div className="ac-detail-field">
                  <span className="ac-detail-label">Registration Deadline</span>
                  <span className="ac-detail-value">{contest.settings?.registrationDeadline ? fmtDateTime(contest.settings.registrationDeadline) : 'None'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Questions List */}
      <div className="ap-card" style={{ marginTop: 20 }}>
        <div className="ap-card-header" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="ap-section-icon"><FiFileText size={18} /></div>
            <div className="ap-card-header-text">
              <h3>Selected Questions ({questionCount})</h3>
              <p>Total Contest Score: {totalPoints} points</p>
            </div>
          </div>
          <button className="ap-btn-secondary" style={{ padding: '7px 14px', fontSize: '0.82rem' }} onClick={() => onEdit('questions')}>
            <FiEdit2 size={14} /> Edit Questions
          </button>
        </div>
        <div className="ap-card-body" style={{ padding: questionCount ? 0 : undefined }}>
          {questionCount === 0 ? (
            <p style={{ margin: 0, color: 'var(--ap-text-muted)' }}>No questions assigned to this contest yet.</p>
          ) : (
            <table className="ap-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Difficulty</th>
                  <th>Points</th>
                </tr>
              </thead>
              <tbody>
                {(contest.questionRefs || []).map((q, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td style={{ fontWeight: 600 }}>{q.title}</td>
                    <td>{q.category || '—'}</td>
                    <td><DiffBadge diff={q.difficulty} /></td>
                    <td><strong>{q.points}</strong></td>
                  </tr>
                ))}
                {(contest.problems || []).map((p, i) => (
                  <tr key={`p-${i}`}>
                    <td>{(contest.questionRefs?.length || 0) + i + 1}</td>
                    <td style={{ fontWeight: 600 }}>{p.title}</td>
                    <td>Algorithm</td>
                    <td><DiffBadge diff={p.difficulty} /></td>
                    <td><strong>{p.points}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Settings Summary */}
      {contest.settings && (
        <div className="ap-card" style={{ marginTop: 20 }}>
          <div className="ap-card-header">
            <div className="ap-section-icon"><FiSettings size={18} /></div>
            <div className="ap-card-header-text">
              <h3>Contest Settings</h3>
            </div>
          </div>
          <div className="ap-card-body">
            <div className="ac-settings-summary">
              <div className="ac-setting-item">
                <span>Max Participants</span>
                <span>{contest.settings.maxParticipants || 'Unlimited'}</span>
              </div>
              <div className="ac-setting-item">
                <span>Late Registration</span>
                <span>{contest.settings.lateRegistration ? 'Allowed' : 'Disabled'}</span>
              </div>
              <div className="ac-setting-item">
                <span>Join After Start</span>
                <span>{contest.settings.allowJoinAfterStart !== false ? 'Allowed' : 'Disabled'}</span>
              </div>
              <div className="ac-setting-item">
                <span>Negative Marking</span>
                <span>{contest.settings.negativeMarking ? 'Enabled (-10%)' : 'Disabled'}</span>
              </div>
              <div className="ac-setting-item">
                <span>Show Results Immediately</span>
                <span>{contest.settings.showResultsImmediately !== false ? 'Yes' : 'No'}</span>
              </div>
              <div className="ac-setting-item">
                <span>Show Correct Answers After End</span>
                <span>{contest.settings.showCorrectAnswers !== false ? 'Yes' : 'No'}</span>
              </div>
              <div className="ac-setting-item">
                <span>Leaderboard Visibility</span>
                <span style={{ textTransform: 'capitalize' }}>{contest.settings.leaderboardVisibility || 'Public'}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Registered Participants */}
      <div className="ap-card" style={{ marginTop: 20 }}>
        <div className="ap-card-header">
          <div className="ap-section-icon"><FiUsers size={18} /></div>
          <div className="ap-card-header-text">
            <h3>Registered Participants ({contest.participants?.length || 0})</h3>
          </div>
        </div>
        <div className="ap-card-body" style={{ padding: contest.participants?.length ? 0 : undefined }}>
          {!contest.participants?.length ? (
            <p style={{ margin: 0, color: 'var(--ap-text-muted)' }}>No registered users yet.</p>
          ) : (
            <table className="ap-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Registered At</th>
                </tr>
              </thead>
              <tbody>
                {contest.participants.map((p, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td style={{ fontWeight: 600 }}>{p.userId?.name || 'User'}</td>
                    <td>{p.userId?.email || '—'}</td>
                    <td>{fmtDateTime(p.registeredAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Leaderboard / Submissions */}
      {contest.submissionStats?.length > 0 && (
        <div className="ap-card" style={{ marginTop: 20 }}>
          <div className="ap-card-header">
            <div className="ap-section-icon"><FiAward size={18} /></div>
            <div className="ap-card-header-text">
              <h3>Results & Leaderboard ({contest.submissionStats.length} participants)</h3>
            </div>
          </div>
          <div className="ap-card-body" style={{ padding: 0 }}>
            <table className="ap-table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Participant</th>
                  <th>Accepted</th>
                  <th>Total Points</th>
                  <th>Submissions</th>
                </tr>
              </thead>
              <tbody>
                {contest.submissionStats.map((s, i) => (
                  <tr key={i}>
                    <td><strong>#{i + 1}</strong></td>
                    <td>{s.userName || s._id?.toString().slice(-6) || 'Anonymous'}</td>
                    <td>{s.acceptedCount ?? 0}</td>
                    <td><strong>{s.totalPoints}</strong></td>
                    <td>{s.submissions}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
