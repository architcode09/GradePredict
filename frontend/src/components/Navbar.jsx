/**
 * Navbar — Premium Glass Navigation
 */
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { logout, getStoredUser } from '../api';

export default function Navbar({ onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getStoredUser();

  const handleLogout = () => {
    logout();
    if (onLogout) onLogout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="glass-strong sticky top-0 z-50">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-[72px]">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-3 group">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary to-secondary rounded-xl blur-md opacity-40 group-hover:opacity-60 transition-opacity" />
              <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
            <div className="hidden sm:block">
              <span className="text-xl font-extrabold gradient-text tracking-tight">GradePredict</span>
              <span className="block text-[10px] text-text-muted font-medium tracking-widest uppercase -mt-0.5">AI Student Analytics</span>
            </div>
          </Link>

          {/* Center Nav Links */}
          <div className="flex items-center gap-1 bg-surface-light/50 rounded-2xl p-1.5 border border-border-light">
            <Link
              to="/dashboard"
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                isActive('/dashboard')
                  ? 'bg-gradient-to-r from-primary/20 to-secondary/10 text-primary-light shadow-sm shadow-primary/10'
                  : 'text-text-muted hover:text-text-secondary hover:bg-surface-lighter/50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              Dashboard
            </Link>
            <Link
              to="/history"
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${
                isActive('/history')
                  ? 'bg-gradient-to-r from-primary/20 to-secondary/10 text-primary-light shadow-sm shadow-primary/10'
                  : 'text-text-muted hover:text-text-secondary hover:bg-surface-lighter/50'
              }`}
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              History
            </Link>
          </div>

          {/* User Section */}
          <div className="flex items-center gap-4">
            {user && (
              <div className="hidden sm:flex items-center gap-3">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary to-secondary rounded-full blur-sm opacity-30" />
                  <div className="relative w-9 h-9 rounded-full bg-gradient-to-br from-primary via-secondary to-primary-light
                                  flex items-center justify-center text-sm font-bold text-white ring-2 ring-surface-card">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                </div>
                <div className="leading-tight">
                  <span className="text-sm font-semibold text-text block">{user.name}</span>
                  <span className="text-[11px] text-text-muted">{user.email}</span>
                </div>
              </div>
            )}
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-danger-light
                         border border-danger/20 hover:bg-danger/10 hover:border-danger/30
                         transition-all duration-200 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
