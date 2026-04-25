/**
 * Login Page — Premium Auth Screen
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login } from '../api';

export default function LoginPage({ onAuth }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    try { await login(form.email, form.password); if (onAuth) onAuth(); navigate('/dashboard'); }
    catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex bg-grid-pattern relative overflow-hidden">
      {/* Ambient Background */}
      <div className="ambient-bg">
        <div className="ambient-orb" style={{ width: 500, height: 500, top: '-10%', left: '-5%', background: 'rgba(99,102,241,0.06)' }} />
        <div className="ambient-orb" style={{ width: 400, height: 400, bottom: '-15%', right: '-5%', background: 'rgba(6,182,212,0.05)', animationDelay: '3s' }} />
        <div className="ambient-orb" style={{ width: 300, height: 300, top: '40%', right: '20%', background: 'rgba(139,92,246,0.04)', animationDelay: '5s' }} />
      </div>

      {/* Left Branding Panel */}
      <div className="hidden lg:flex lg:w-1/2 relative items-center justify-center p-12">
        <div className="relative z-10 max-w-lg animate-fade-in-up">
          {/* Decorative rings */}
          <div className="absolute -top-20 -left-20 w-64 h-64 rounded-full border border-primary/10 animate-pulse-glow" style={{ animationDuration: '6s' }} />
          <div className="absolute -bottom-10 -right-10 w-48 h-48 rounded-full border border-secondary/10" />

          <div className="mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary via-primary-dark to-secondary
                            flex items-center justify-center shadow-2xl shadow-primary/30 mb-6">
              <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h1 className="text-5xl font-extrabold leading-tight mb-4">
              <span className="gradient-text">Predict Student</span>
              <br />
              <span className="text-text">Performance</span>
            </h1>
            <p className="text-lg text-text-muted leading-relaxed">
              Leverage machine learning to forecast final grades and get personalized improvement strategies for every student.
            </p>
          </div>

          {/* Stats Preview */}
          <div className="flex gap-6 mt-10">
            {[
              { value: '86%', label: 'Model Accuracy', color: 'text-success' },
              { value: '13', label: 'Input Features', color: 'text-secondary' },
              { value: '0-20', label: 'Grade Scale', color: 'text-accent' },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                <p className="text-xs text-text-muted mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 relative z-10">
        <div className="w-full max-w-[440px] animate-fade-in-up" style={{ animationDelay: '0.15s', opacity: 0 }}>
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary to-secondary
                            flex items-center justify-center shadow-xl shadow-primary/30 animate-float">
              <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h1 className="text-3xl font-extrabold gradient-text">GradePredict</h1>
          </div>

          {/* Form Card */}
          <div className="glass-strong rounded-3xl p-8 lg:p-10 shadow-2xl">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-text">Welcome back</h2>
              <p className="text-text-muted mt-1.5">Sign in to access your dashboard</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="flex items-center gap-2 bg-danger/10 border border-danger/20 text-danger-light rounded-2xl px-4 py-3 text-sm animate-scale-in">
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="login-email" className="block text-sm font-semibold text-text-secondary mb-2">Email Address</label>
                <input id="login-email" type="email" name="email" value={form.email} onChange={handleChange} required placeholder="you@example.com"
                  className="input-premium w-full px-4 py-3.5 rounded-2xl bg-surface-light border border-surface-lighter text-text placeholder-text-muted/50 focus:outline-none" />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-sm font-semibold text-text-secondary mb-2">Password</label>
                <input id="login-password" type="password" name="password" value={form.password} onChange={handleChange} required placeholder="Enter your password"
                  className="input-premium w-full px-4 py-3.5 rounded-2xl bg-surface-light border border-surface-lighter text-text placeholder-text-muted/50 focus:outline-none" />
              </div>

              <button type="submit" disabled={loading}
                className="btn-glow w-full py-4 rounded-2xl bg-gradient-to-r from-primary via-primary-dark to-primary
                           text-white font-bold text-base shadow-xl shadow-primary/25
                           hover:shadow-primary/40 hover:scale-[1.02] active:scale-[0.98]
                           disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
                           transition-all duration-300 cursor-pointer mt-2">
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                    Signing in...
                  </span>
                ) : 'Sign In'}
              </button>
            </form>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-surface-lighter" /></div>
              <div className="relative flex justify-center"><span className="bg-surface-card px-4 text-sm text-text-muted">New here?</span></div>
            </div>

            <Link to="/signup"
              className="block w-full py-3.5 rounded-2xl border border-surface-lighter text-center text-sm font-semibold
                         text-text-secondary hover:bg-surface-lighter/50 hover:border-primary/20 hover:text-primary-light
                         transition-all duration-300">
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
