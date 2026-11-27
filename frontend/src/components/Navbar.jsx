import { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiUser, FiLogOut, FiMenu, FiX, FiShield, FiSettings } from 'react-icons/fi';
import './Navbar.css';

export default function Navbar() {
  const { isLoggedIn, logout, user } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => { setMobileOpen(false); }, [location]);

  if (location.pathname === '/login' || location.pathname === '/signup') {
    return null;
  }

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <nav className="navbar" id="main-navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-logo">
          <img src="/logo02.png" alt="Logo" className="logo-icon" />
          <span className="logo-text">AgentTasks</span>
        </Link>

        <button className="mobile-toggle" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
          {mobileOpen ? <FiX size={22} /> : <FiMenu size={22} />}
        </button>

        <div className={`navbar-links ${mobileOpen ? 'mobile-open' : ''}`}>
          <Link to="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>Dashboard</Link>
          <Link to="/questions" className={`nav-link ${isActive('/questions') ? 'active' : ''}`}>Problems</Link>
          <Link to="/contest" className={`nav-link ${isActive('/contest') ? 'active' : ''}`}>Contest</Link>
          <Link to="/discuss" className={`nav-link ${isActive('/discuss') ? 'active' : ''}`}>Discuss</Link>
          <Link to="/profile" className={`nav-link ${isActive('/profile') ? 'active' : ''}`}>Profile</Link>
        </div>

        <div className="navbar-actions">
          {isLoggedIn ? (
            <div className="profile-dropdown" ref={dropdownRef}>
              <button className="avatar-btn" onClick={() => setDropdownOpen(!dropdownOpen)} id="profile-avatar-btn">
                <div className="avatar">{userInitial}</div>
              </button>
              {dropdownOpen && (
                <div className="dropdown-menu animate-fade">
                  {/* User Information Section */}
                  <div className="dropdown-user-info">
                    <div className="dropdown-user-avatar">{userInitial}</div>
                    <div className="dropdown-user-meta">
                      <span className="dropdown-user-name">{user?.name || 'User'}</span>
                      <span className="dropdown-user-email">{user?.email || ''}</span>
                    </div>
                  </div>

                  <div className="dropdown-divider" />

                  {/* Profile */}
                  <Link to="/profile" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                    <FiUser size={18} /> Profile
                  </Link>

                  {/* Settings */}
                  <Link to="/settings" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                    <FiSettings size={18} /> Settings
                  </Link>

                  <div className="dropdown-divider" />

                  {/* Logout */}
                  <button className="dropdown-item dropdown-item-logout" onClick={() => { logout(); setDropdownOpen(false); navigate('/login'); }}>
                    <FiLogOut size={18} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn-outline btn-sm">Log In</Link>
              <Link to="/signup" className="btn-primary btn-sm">Sign Up</Link>
            </div>
          )}

          {isLoggedIn && user?.role === 'admin' && (
            <Link to="/admin" className="nav-link" style={{ display: 'flex', alignItems: 'center', marginLeft: '16px', marginRight: '0', textDecoration: 'none' }}>
              <FiShield size={16} style={{ marginRight: '6px' }} />
              Admin
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
