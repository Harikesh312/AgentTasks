import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  FiLock, FiEye, FiEyeOff,
  FiCheckCircle, FiAlertCircle
} from 'react-icons/fi';
import './SettingsPage.css';

export default function SettingsPage() {
  const { user, isInitializing, changePassword } = useAuth();

  // Password Form State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Handle Password Submit
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordSuccess('');
    setPasswordError('');

    if (!passwordForm.currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }

    if (!passwordForm.newPassword) {
      setPasswordError('Please enter a new password.');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long.');
      return;
    }

    if (passwordForm.currentPassword === passwordForm.newPassword) {
      setPasswordError('New password cannot be the same as your current password.');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }

    setPasswordLoading(true);

    try {
      await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });

      setPasswordSuccess('Password updated successfully! Your account is now secured with the new password.');
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (err) {
      setPasswordError(err.message || 'Failed to update password. Please check your current password.');
    } finally {
      setPasswordLoading(false);
    }
  };

  if (isInitializing) {
    return (
      <div className="sp-wrapper">
        <div className="sp-loading">
          <div className="sp-spinner" />
          <p>Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="sp-wrapper" id="settings-page">
      <div className="sp-container">

        {/* Page Header */}
        <header className="sp-header">
          <h1 className="sp-title">Settings</h1>
          <p className="sp-subtitle">
            Manage your account security and preferences.
          </p>
        </header>

        {/* Change Password Section */}
        <section className="sp-section-card animate-fade">
          <div className="sp-card-header">
            <div className="sp-card-header-icon sp-icon-blue">
              <FiLock size={20} />
            </div>
            <div>
              <h2 className="sp-section-title">Change Password</h2>
              <p className="sp-section-desc">
                Update your account password. Use a strong password with at least 6 characters.
              </p>
            </div>
          </div>

          {passwordSuccess && (
            <div className="sp-alert sp-alert-success animate-fade">
              <FiCheckCircle size={18} />
              <span>{passwordSuccess}</span>
            </div>
          )}

          {passwordError && (
            <div className="sp-alert sp-alert-danger animate-fade">
              <FiAlertCircle size={18} />
              <span>{passwordError}</span>
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="sp-form">
            {/* Field 1: Current Password */}
            <div className="sp-form-group">
              <label htmlFor="currentPassword" className="sp-form-label">
                Current Password <span className="sp-required">*</span>
              </label>
              <div className="sp-input-wrap">
                <input
                  id="currentPassword"
                  type={showCurrent ? 'text' : 'password'}
                  className="sp-input"
                  placeholder="Enter your current password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="sp-input-toggle-btn"
                  onClick={() => setShowCurrent(!showCurrent)}
                  aria-label={showCurrent ? 'Hide password' : 'Show password'}
                >
                  {showCurrent ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>
              <span className="sp-input-hint">
                Enter the existing password used to log in to your account.
              </span>
            </div>

            {/* Field 2: New Password */}
            <div className="sp-form-group">
              <label htmlFor="newPassword" className="sp-form-label">
                New Password <span className="sp-required">*</span>
              </label>
              <div className="sp-input-wrap">
                <input
                  id="newPassword"
                  type={showNew ? 'text' : 'password'}
                  className="sp-input"
                  placeholder="Enter new password (minimum 6 characters)"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  required
                  minLength={6}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="sp-input-toggle-btn"
                  onClick={() => setShowNew(!showNew)}
                  aria-label={showNew ? 'Hide password' : 'Show password'}
                >
                  {showNew ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>
              <span className="sp-input-hint">
                Must be at least 6 characters long and different from current password.
              </span>
            </div>

            {/* Field 3: Confirm New Password */}
            <div className="sp-form-group">
              <label htmlFor="confirmPassword" className="sp-form-label">
                Confirm New Password <span className="sp-required">*</span>
              </label>
              <div className="sp-input-wrap">
                <input
                  id="confirmPassword"
                  type={showConfirm ? 'text' : 'password'}
                  className="sp-input"
                  placeholder="Re-enter your new password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  required
                  minLength={6}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="sp-input-toggle-btn"
                  onClick={() => setShowConfirm(!showConfirm)}
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}
                >
                  {showConfirm ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>
            </div>

            <div className="sp-form-actions">
              <button
                type="submit"
                className="sp-btn-primary"
                disabled={passwordLoading}
              >
                <FiLock size={16} />
                {passwordLoading ? 'Updating Password...' : 'Update Password'}
              </button>
            </div>
          </form>
        </section>

      </div>
    </div>
  );
}
