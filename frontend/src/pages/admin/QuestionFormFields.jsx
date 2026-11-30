import { FiPlus, FiTrash2 } from 'react-icons/fi';
import QuestionTypeIcon from '../../components/QuestionTypeIcon';
import AdminSelect from './AdminSelect';
import {
  QUESTION_TYPES,
  DIFFICULTIES,
  DIFFICULTY_DOT_COLORS,
  SEVERITY_DOT_COLORS,
  CATEGORY_SUGGESTIONS,
  ISSUE_CATEGORIES,
  ISSUE_SEVERITIES,
  getDefaultCategoryForType,
  getQuestionTypeLabel,
} from './questionFormUtils';

function CodeFilesEditor({ label, files, onChange, placeholderFilename = 'app.js', required = true }) {
  const handleFileChange = (index, field, value) => {
    const next = files.map((f, i) => (i === index ? { ...f, [field]: value } : f));
    onChange(next);
  };

  const handleAddFile = () => {
    onChange([...files, { filename: `file${files.length + 1}.js`, code: '' }]);
  };

  const handleRemoveFile = (index) => {
    if (files.length <= 1) return;
    onChange(files.filter((_, i) => i !== index));
  };

  return (
    <div className="ap-form-group">
      <div className="apq-subhdr">
        <label className="ap-form-label">
          {label} {required && <span className="ap-required">*</span>}
        </label>
        <button type="button" className="ap-btn-secondary apq-mini-btn" onClick={handleAddFile}>
          <FiPlus size={13} /> Add File
        </button>
      </div>
      <div className="apq-file-list">
        {files.map((file, idx) => (
          <div key={idx} className="apq-file-card">
            <div className="apq-file-card-top">
              <input
                type="text"
                className="ap-form-input apq-filename-input"
                value={file.filename}
                onChange={(e) => handleFileChange(idx, 'filename', e.target.value)}
                placeholder={placeholderFilename}
                required={required}
              />
              {files.length > 1 && (
                <button
                  type="button"
                  className="ap-btn-danger"
                  onClick={() => handleRemoveFile(idx)}
                  title="Remove file"
                >
                  <FiTrash2 size={15} />
                </button>
              )}
            </div>
            <textarea
              className="ap-form-textarea apq-code-textarea"
              rows="5"
              value={file.code}
              onChange={(e) => handleFileChange(idx, 'code', e.target.value)}
              placeholder={`// Paste ${file.filename || placeholderFilename} code here...`}
              required={required && idx === 0}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function QuestionFormFields({ formData, setFormData, idPrefix = 'add' }) {
  const handleFieldChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === 'type') {
      const prevDefault = getDefaultCategoryForType(formData.type);
      const nextDefault = getDefaultCategoryForType(value);
      const shouldUpdateCategory =
        !formData.category.trim() || formData.category.trim() === prevDefault;
      setFormData((prev) => ({
        ...prev,
        type: value,
        category: shouldUpdateCategory ? nextDefault : prev.category,
      }));
      return;
    }
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const setField = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddMutant = () => {
    setField('mutantImplementations', [...(formData.mutantImplementations || []), '']);
  };

  const handleMutantChange = (idx, value) => {
    const next = (formData.mutantImplementations || []).map((m, i) => (i === idx ? value : m));
    setField('mutantImplementations', next);
  };

  const handleRemoveMutant = (idx) => {
    setField(
      'mutantImplementations',
      (formData.mutantImplementations || []).filter((_, i) => i !== idx)
    );
  };

  const handleAddIssue = () => {
    setField('knownIssues', [
      ...(formData.knownIssues || []),
      { category: 'security', severity: 'major', location: '', description: '' },
    ]);
  };

  const handleIssueChange = (idx, field, value) => {
    const next = (formData.knownIssues || []).map((issue, i) =>
      i === idx ? { ...issue, [field]: value } : issue
    );
    setField('knownIssues', next);
  };

  const handleRemoveIssue = (idx) => {
    setField(
      'knownIssues',
      (formData.knownIssues || []).filter((_, i) => i !== idx)
    );
  };

  const datalistId = `${idPrefix}-category-suggestions`;
  const activeType = formData.type || 'ui-generation';
  const typeLabel = getQuestionTypeLabel(activeType);

  const typeSelectOptions = QUESTION_TYPES.map((qt) => ({
    value: qt.value,
    label: qt.label,
    description: qt.description,
    icon: <QuestionTypeIcon type={qt.value} size={15} />,
  }));

  const difficultySelectOptions = DIFFICULTIES.map((diff) => ({
    value: diff,
    label: diff,
    dotColor: DIFFICULTY_DOT_COLORS[diff],
  }));

  const issueCategoryOptions = ISSUE_CATEGORIES.map((c) => ({
    value: c,
    label: c.charAt(0).toUpperCase() + c.slice(1),
  }));

  const issueSeverityOptions = ISSUE_SEVERITIES.map((s) => ({
    value: s,
    label: s.charAt(0).toUpperCase() + s.slice(1),
    dotColor: SEVERITY_DOT_COLORS[s],
  }));

  const handleTypeSelect = (nextType) => {
    const prevDefault = getDefaultCategoryForType(formData.type);
    const nextDefault = getDefaultCategoryForType(nextType);
    const shouldUpdateCategory =
      !formData.category.trim() || formData.category.trim() === prevDefault;
    setFormData((prev) => ({
      ...prev,
      type: nextType,
      category: shouldUpdateCategory ? nextDefault : prev.category,
    }));
  };

  return (
    <>
      <div className="ap-q-row">
        <div className="ap-form-group" style={{ flex: 2 }}>
          <label className="ap-form-label">
            Title <span className="ap-required">*</span>
          </label>
          <input
            type="text"
            name="title"
            className="ap-form-input"
            value={formData.title}
            onChange={handleFieldChange}
            required
            placeholder="e.g. Build a Hero Section"
          />
        </div>
        <div className="ap-form-group" style={{ flex: 1 }}>
          <label className="ap-form-label">
            Question Type <span className="ap-required">*</span>
          </label>
          <AdminSelect
            value={activeType}
            onChange={handleTypeSelect}
            options={typeSelectOptions}
            ariaLabel="Question Type"
          />
        </div>
      </div>

      <div className="ap-q-row">
        <div className="ap-form-group" style={{ flex: 1 }}>
          <label className="ap-form-label">
            Difficulty <span className="ap-required">*</span>
          </label>
          <AdminSelect
            value={formData.difficulty}
            onChange={(val) => setField('difficulty', val)}
            options={difficultySelectOptions}
            ariaLabel="Difficulty"
          />
        </div>
        <div className="ap-form-group" style={{ flex: 1 }}>
          <label className="ap-form-label">
            Category <span className="ap-required">*</span>
          </label>
          <input
            type="text"
            name="category"
            list={datalistId}
            className="ap-form-input"
            value={formData.category}
            onChange={handleFieldChange}
            placeholder={`e.g. ${getDefaultCategoryForType(activeType)}`}
            required
          />
          <datalist id={datalistId}>
            {CATEGORY_SUGGESTIONS.map((cat) => (
              <option key={cat} value={cat} />
            ))}
          </datalist>
        </div>
        <div className="ap-form-group" style={{ flex: 1 }}>
          <label className="ap-form-label">Max Prompt Turns</label>
          <input
            type="number"
            name="maxPromptTurns"
            className="ap-form-input"
            value={formData.maxPromptTurns}
            onChange={handleFieldChange}
            min="1"
            required
          />
        </div>
      </div>

      <div className="ap-form-group">
        <label className="ap-form-label">
          Description <span className="ap-required">*</span>
        </label>
        <textarea
          name="description"
          className="ap-form-textarea"
          value={formData.description}
          onChange={handleFieldChange}
          rows="3"
          required
          placeholder="Describe the question in detail..."
        />
      </div>

      {/* Dynamic Question Type Section */}
      <div className="apq-type-section">
        <div className="apq-type-section-hdr">
          <span className="apq-type-section-title">{typeLabel} Configuration</span>
          <span className="apq-type-section-sub">Fields specific to {typeLabel} problems</span>
        </div>

        {activeType === 'ui-generation' && (
          <>
            <div className="ap-form-group">
              <label className="ap-form-label">Reference Image Path</label>
              <input
                type="text"
                name="referenceImage"
                className="ap-form-input"
                value={formData.referenceImage}
                onChange={handleFieldChange}
                placeholder="/images/references/placeholder.svg"
              />
            </div>
            <div className="ap-form-group">
              <label className="ap-form-label">
                Required Exact Content{' '}
                <span style={{ fontWeight: 400, color: 'var(--ap-text-muted)' }}>
                  (optional, key: value per line)
                </span>
              </label>
              <textarea
                name="requiredContentText"
                className="ap-form-textarea"
                value={formData.requiredContentText}
                onChange={handleFieldChange}
                rows="3"
                placeholder={'headline: Build the Future Faster\ncta: Get Started'}
              />
            </div>
            <div className="ap-q-checkbox">
              <input
                type="checkbox"
                id={`${idPrefix}-isOptimizationTrap`}
                name="isOptimizationTrap"
                checked={formData.isOptimizationTrap}
                onChange={handleFieldChange}
                className="ap-checkbox"
              />
              <label htmlFor={`${idPrefix}-isOptimizationTrap`} className="ap-checkbox-label">
                Is Optimization Trap?
              </label>
            </div>
          </>
        )}

        {activeType === 'debugging' && (
          <>
            <div className="ap-q-row">
              <div className="ap-form-group" style={{ flex: 3 }}>
                <label className="ap-form-label">
                  Expected Behavior <span className="ap-required">*</span>
                </label>
                <textarea
                  name="expectedBehavior"
                  className="ap-form-textarea"
                  value={formData.expectedBehavior}
                  onChange={handleFieldChange}
                  rows="2"
                  required
                  placeholder="Describe what the fixed code should do..."
                />
              </div>
              <div className="ap-form-group" style={{ flex: 1 }}>
                <label className="ap-form-label">Bug Count</label>
                <input
                  type="number"
                  name="bugCount"
                  className="ap-form-input"
                  value={formData.bugCount}
                  onChange={handleFieldChange}
                  min="1"
                  placeholder="e.g. 3"
                />
              </div>
            </div>
            <CodeFilesEditor
              label="Buggy Code Files"
              files={formData.buggyFiles}
              onChange={(next) => setField('buggyFiles', next)}
              placeholderFilename="counter.js"
            />
            <div className="ap-form-group">
              <label className="ap-form-label">
                Bug Descriptions{' '}
                <span style={{ fontWeight: 400, color: 'var(--ap-text-muted)' }}>
                  (hidden evaluation rubric, one per line)
                </span>
              </label>
              <textarea
                name="bugDescriptions"
                className="ap-form-textarea"
                value={formData.bugDescriptions}
                onChange={handleFieldChange}
                rows="3"
                placeholder={'increment uses count + 1 without assignment\ndecrement allows negative numbers'}
              />
            </div>
          </>
        )}

        {activeType === 'testing' && (
          <>
            <div className="ap-form-group">
              <label className="ap-form-label">
                Function Specification <span className="ap-required">*</span>
              </label>
              <textarea
                name="functionSpec"
                className="ap-form-textarea"
                value={formData.functionSpec}
                onChange={handleFieldChange}
                rows="3"
                required
                placeholder="Describe inputs, outputs, and edge cases of the function/class..."
              />
            </div>
            <div className="ap-form-group">
              <label className="ap-form-label">
                Implementation Under Test (Function Code) <span className="ap-required">*</span>
              </label>
              <textarea
                name="functionCode"
                className="ap-form-textarea apq-code-textarea"
                value={formData.functionCode}
                onChange={handleFieldChange}
                rows="5"
                required
                placeholder="function add(a, b) { return a + b; }"
              />
            </div>
            <div className="ap-form-group">
              <label className="ap-form-label">
                Correct Reference Implementation{' '}
                <span style={{ fontWeight: 400, color: 'var(--ap-text-muted)' }}>
                  (optional — defaults to Function Code)
                </span>
              </label>
              <textarea
                name="correctImplementation"
                className="ap-form-textarea apq-code-textarea"
                value={formData.correctImplementation}
                onChange={handleFieldChange}
                rows="4"
                placeholder="Leave blank to reuse Function Code for sandbox test verification..."
              />
            </div>
            <div className="ap-form-group">
              <div className="apq-subhdr">
                <label className="ap-form-label">
                  Mutant Implementations{' '}
                  <span style={{ fontWeight: 400, color: 'var(--ap-text-muted)' }}>
                    (optional buggy variants for mutation testing)
                  </span>
                </label>
                <button type="button" className="ap-btn-secondary apq-mini-btn" onClick={handleAddMutant}>
                  <FiPlus size={13} /> Add Mutant
                </button>
              </div>
              {(formData.mutantImplementations || []).length > 0 && (
                <div className="apq-file-list">
                  {formData.mutantImplementations.map((mutant, idx) => (
                    <div key={idx} className="apq-file-card">
                      <div className="apq-file-card-top">
                        <span className="apq-item-tag">Mutant #{idx + 1}</span>
                        <button
                          type="button"
                          className="ap-btn-danger"
                          onClick={() => handleRemoveMutant(idx)}
                          title="Remove mutant"
                        >
                          <FiTrash2 size={15} />
                        </button>
                      </div>
                      <textarea
                        className="ap-form-textarea apq-code-textarea"
                        rows="3"
                        value={mutant}
                        onChange={(e) => handleMutantChange(idx, e.target.value)}
                        placeholder="Paste buggy mutant implementation..."
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {activeType === 'optimization' && (
          <>
            <div className="ap-q-row">
              <div className="ap-form-group" style={{ flex: 1 }}>
                <label className="ap-form-label">
                  Original Complexity <span className="ap-required">*</span>
                </label>
                <input
                  type="text"
                  name="originalComplexity"
                  className="ap-form-input"
                  value={formData.originalComplexity}
                  onChange={handleFieldChange}
                  required
                  placeholder="e.g. O(n²) time, O(1) space"
                />
              </div>
              <div className="ap-form-group" style={{ flex: 1 }}>
                <label className="ap-form-label">
                  Performance Target <span className="ap-required">*</span>
                </label>
                <input
                  type="text"
                  name="performanceTarget"
                  className="ap-form-input"
                  value={formData.performanceTarget}
                  onChange={handleFieldChange}
                  required
                  placeholder="e.g. O(n) time, O(n) space"
                />
              </div>
              <div className="ap-form-group" style={{ flex: 1 }}>
                <label className="ap-form-label">Benchmark Input Size</label>
                <input
                  type="number"
                  name="benchmarkInputSize"
                  className="ap-form-input"
                  value={formData.benchmarkInputSize}
                  onChange={handleFieldChange}
                  min="1"
                  placeholder="e.g. 100000"
                />
              </div>
            </div>
            <CodeFilesEditor
              label="Slow Code Files"
              files={formData.slowFiles}
              onChange={(next) => setField('slowFiles', next)}
              placeholderFilename="search.js"
            />
          </>
        )}

        {activeType === 'code-review' && (
          <>
            <CodeFilesEditor
              label="Code Files to Review"
              files={formData.reviewFiles}
              onChange={(next) => setField('reviewFiles', next)}
              placeholderFilename="login.js"
            />
            <div className="ap-form-group">
              <div className="apq-subhdr">
                <label className="ap-form-label">
                  Known Issues{' '}
                  <span style={{ fontWeight: 400, color: 'var(--ap-text-muted)' }}>
                    (evaluation answer key)
                  </span>
                </label>
                <button type="button" className="ap-btn-secondary apq-mini-btn" onClick={handleAddIssue}>
                  <FiPlus size={13} /> Add Issue
                </button>
              </div>
              {(formData.knownIssues || []).length > 0 && (
                <div className="apq-file-list">
                  {formData.knownIssues.map((issue, idx) => (
                    <div key={idx} className="apq-file-card">
                      <div className="ap-q-row" style={{ alignItems: 'center' }}>
                        <div className="ap-form-group" style={{ flex: 1 }}>
                          <AdminSelect
                            value={issue.category}
                            onChange={(val) => handleIssueChange(idx, 'category', val)}
                            options={issueCategoryOptions}
                            ariaLabel="Issue Category"
                            compact
                          />
                        </div>
                        <div className="ap-form-group" style={{ flex: 1 }}>
                          <AdminSelect
                            value={issue.severity}
                            onChange={(val) => handleIssueChange(idx, 'severity', val)}
                            options={issueSeverityOptions}
                            ariaLabel="Issue Severity"
                            compact
                          />
                        </div>
                        <div className="ap-form-group" style={{ flex: 1 }}>
                          <input
                            type="text"
                            className="ap-form-input"
                            value={issue.location}
                            onChange={(e) => handleIssueChange(idx, 'location', e.target.value)}
                            placeholder="Location (e.g. login.js:6)"
                          />
                        </div>
                        <button
                          type="button"
                          className="ap-btn-danger"
                          onClick={() => handleRemoveIssue(idx)}
                          title="Remove issue"
                        >
                          <FiTrash2 size={15} />
                        </button>
                      </div>
                      <input
                        type="text"
                        className="ap-form-input"
                        value={issue.description}
                        onChange={(e) => handleIssueChange(idx, 'description', e.target.value)}
                        placeholder="Describe the issue..."
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {activeType === 'system-scaling' && (
          <>
            <div className="ap-form-group">
              <label className="ap-form-label">
                Scaling Scenario <span className="ap-required">*</span>
              </label>
              <textarea
                name="scalingScenario"
                className="ap-form-textarea"
                value={formData.scalingScenario}
                onChange={handleFieldChange}
                rows="2"
                required
                placeholder="e.g. Currently serves 100 users. Need to scale to 1,000,000 users with sub-100ms response times."
              />
            </div>
            <CodeFilesEditor
              label="Prototype Code Files"
              files={formData.prototypeFiles}
              onChange={(next) => setField('prototypeFiles', next)}
              placeholderFilename="users.js"
            />
            <div className="ap-q-row">
              <div className="ap-form-group" style={{ flex: 1 }}>
                <label className="ap-form-label">
                  Scaling Requirements{' '}
                  <span style={{ fontWeight: 400, color: 'var(--ap-text-muted)' }}>(one per line)</span>
                </label>
                <textarea
                  name="scalingRequirements"
                  className="ap-form-textarea"
                  value={formData.scalingRequirements}
                  onChange={handleFieldChange}
                  rows="3"
                  placeholder={'Add cursor-based pagination\nAdd Redis caching with TTL'}
                />
              </div>
              <div className="ap-form-group" style={{ flex: 1 }}>
                <label className="ap-form-label">
                  Expected Patterns{' '}
                  <span style={{ fontWeight: 400, color: 'var(--ap-text-muted)' }}>
                    (comma-separated)
                  </span>
                </label>
                <textarea
                  name="expectedPatterns"
                  className="ap-form-textarea"
                  value={formData.expectedPatterns}
                  onChange={handleFieldChange}
                  rows="3"
                  placeholder="pagination, caching, database-indexing, compression"
                />
              </div>
            </div>
          </>
        )}
      </div>

      <div className="ap-q-row">
        <div className="ap-form-group" style={{ flex: 1 }}>
          <label className="ap-form-label">
            Requirements{' '}
            <span style={{ fontWeight: 400, color: 'var(--ap-text-muted)' }}>(one per line)</span>
          </label>
          <textarea
            name="requirements"
            className="ap-form-textarea"
            value={formData.requirements}
            onChange={handleFieldChange}
            rows="4"
            placeholder={'Requirement 1...\nRequirement 2...'}
          />
        </div>
        <div className="ap-form-group" style={{ flex: 1 }}>
          <label className="ap-form-label">
            Constraints{' '}
            <span style={{ fontWeight: 400, color: 'var(--ap-text-muted)' }}>(one per line)</span>
          </label>
          <textarea
            name="constraints"
            className="ap-form-textarea"
            value={formData.constraints}
            onChange={handleFieldChange}
            rows="4"
            placeholder={'You have up to 5 prompt turns\nConstraint 2...'}
          />
        </div>
      </div>
    </>
  );
}
