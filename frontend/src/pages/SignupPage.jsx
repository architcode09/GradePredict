/**
 * Signup Page — Premium Auth Screen
 */
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { signup } from '../api';

export default function SignupPage({ onAuth }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError('');
    try { await signup(form.name, form.email, form.password); if (onAuth) onAuth(); navigate('/dashboard'); }
    catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex bg-grid-pattern relative overflow-hidden">
      {/* Ambient Background */}
      <div className="ambient-bg">
        <div className="ambient-orb" style={{ width: 600, height: 600, top: '-10%', right: '-5%', background: 'rgba(99,102,241,0.06)' }} />
        <div className="ambient-orb" style={{ width: 500, height: 500, bottom: '-15%', left: '-5%', background: 'rgba(6,182,212,0.05)', animationDelay: '3s' }} />
      </div>

      {/* Left Branding Panel */}
      <div className="hidden lg:flex lg:w-1/2 relative items-center justify-center p-16">
        <div className="relative z-10 max-w-xl animate-fade-in-up">
          <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full border border-primary/10" />
          <div className="mb-10">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary via-primary-dark to-secondary
                            flex items-center justify-center shadow-2xl shadow-primary/30 mb-8">
              <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <h1 className="text-5xl font-extrabold leading-tight mb-5">
              <span className="gradient-text">Join GradePredict</span>
              <br />
              <span className="text-text">Start Predicting</span>
            </h1>
            <p className="text-xl text-text-muted leading-relaxed">
              Create your free account to access AI-powered grade predictions, personalized study suggestions, and comprehensive analytics.
            </p>
          </div>

          <div className="flex gap-8 mt-10">
            {[
              { icon: '🔒', label: 'Secure Authentication' },
              { icon: '🤖', label: 'ML-Powered Predictions' },
              { icon: '📊', label: 'Track Your History' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-2xl">{item.icon}</span>
                <span className="text-sm text-text-muted font-medium">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-16 relative z-10">
        <div className="w-full max-w-[480px] animate-fade-in-up" style={{ animationDelay: '0.15s', opacity: 0 }}>
          <div className="lg:hidden text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary to-secondary
                            flex items-center justify-center shadow-xl shadow-primary/30 animate-float">
              <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <h1 className="text-3xl font-extrabold gradient-text">Create Account</h1>
          </div>

          <div className="glass-strong rounded-3xl p-8 lg:p-10 shadow-2xl">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-text">Create your account</h2>
              <p className="text-text-muted mt-1.5">Get started with GradePredict in seconds</p>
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
                <label htmlFor="signup-name" className="block text-sm font-semibold text-text-secondary mb-2">Full Name</label>
                <input id="signup-name" type="text" name="name" value={form.name} onChange={handleChange} required minLength={2} placeholder="John Doe"
                  className="input-premium w-full px-4 py-3.5 rounded-2xl bg-surface-light border border-surface-lighter text-text placeholder-text-muted/50 focus:outline-none" />
              </div>

              <div>
                <label htmlFor="signup-email" className="block text-sm font-semibold text-text-secondary mb-2">Email Address</label>
                <input id="signup-email" type="email" name="email" value={form.email} onChange={handleChange} required placeholder="you@example.com"
                  className="input-premium w-full px-4 py-3.5 rounded-2xl bg-surface-light border border-surface-lighter text-text placeholder-text-muted/50 focus:outline-none" />
              </div>

              <div>
                <label htmlFor="signup-password" className="block text-sm font-semibold text-text-secondary mb-2">Password</label>
                <input id="signup-password" type="password" name="password" value={form.password} onChange={handleChange} required minLength={6} placeholder="Min 6 characters"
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
                    Creating account...
                  </span>
                ) : 'Create Account'}
              </button>
            </form>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-surface-lighter" /></div>
              <div className="relative flex justify-center"><span className="bg-surface-card px-4 text-sm text-text-muted">Already a member?</span></div>
            </div>

            <Link to="/login"
              className="block w-full py-3.5 rounded-2xl border border-surface-lighter text-center text-sm font-semibold
                         text-text-secondary hover:bg-surface-lighter/50 hover:border-primary/20 hover:text-primary-light
                         transition-all duration-300">
              Sign in instead
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
