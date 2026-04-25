/**
 * Dashboard Page — Student Performance Predictor (v3 — 13 Features)
 */
import { useState, useEffect } from 'react';
import { predict, getModelInfo, getStoredUser } from '../api';
import Navbar from '../components/Navbar';

const SECTIONS = [
  {
    title: 'Academic Performance',
    icon: (
      <svg className="w-5 h-5 text-primary-light" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
      </svg>
    ),
    fields: [
      { name: 'G1', label: 'First Period Grade (G1)', desc: '0 – 20', min: 0, max: 20 },
      { name: 'G2', label: 'Second Period Grade (G2)', desc: '0 – 20', min: 0, max: 20 },
      { name: 'studytime', label: 'Weekly Study Time', desc: '1 = <2h · 2 = 2-5h · 3 = 5-10h · 4 = >10h', min: 1, max: 4 },
      { name: 'failures', label: 'Past Failures', desc: '0 – 4', min: 0, max: 4 },
      { name: 'absences', label: 'School Absences', desc: '0 – 93', min: 0, max: 93 },
    ],
  },
  {
    title: 'Personal & Family',
    icon: (
      <svg className="w-5 h-5 text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
      </svg>
    ),
    fields: [
      { name: 'age', label: 'Age', desc: '15 – 22', min: 15, max: 22 },
      { name: 'Medu', label: "Mother's Education", desc: '0 = None · 1 = Primary · 2 = 5-9th · 3 = Secondary · 4 = Higher', min: 0, max: 4 },
      { name: 'Fedu', label: "Father's Education", desc: '0 = None · 1 = Primary · 2 = 5-9th · 3 = Secondary · 4 = Higher', min: 0, max: 4 },
      { name: 'higher', label: 'Wants Higher Education', desc: '0 = No · 1 = Yes', min: 0, max: 1 },
    ],
  },
  {
    title: 'Lifestyle & Health',
    icon: (
      <svg className="w-5 h-5 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
      </svg>
    ),
    fields: [
      { name: 'traveltime', label: 'Travel Time to School', desc: '1 = <15min · 2 = 15-30min · 3 = 30-60min · 4 = >1h', min: 1, max: 4 },
      { name: 'freetime', label: 'Free Time After School', desc: '1 = Very Low – 5 = Very High', min: 1, max: 5 },
      { name: 'goout', label: 'Going Out with Friends', desc: '1 = Very Low – 5 = Very High', min: 1, max: 5 },
      { name: 'health', label: 'Health Status', desc: '1 = Very Bad – 5 = Very Good', min: 1, max: 5 },
    ],
  },
];

const INITIAL_FORM = {
  studytime: '', failures: '', absences: '', G1: '', G2: '',
  age: '', Medu: '', Fedu: '', traveltime: '', freetime: '',
  goout: '', health: '', higher: '',
};

export default function DashboardPage({ onLogout }) {
  const user = getStoredUser();
  const [form, setForm] = useState(INITIAL_FORM);
  const [result, setResult] = useState(null);
  const [modelInfo, setModelInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeSection, setActiveSection] = useState(0);

  useEffect(() => { getModelInfo().then(setModelInfo).catch(() => {}); }, []);

  const handleChange = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setError(''); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true); setError(''); setResult(null);
    try {
      const d = {};
      for (const key of Object.keys(INITIAL_FORM)) d[key] = parseFloat(form[key]);
      setResult(await predict(d));
    } catch (err) { setError(err.message); } finally { setLoading(false); }
  };

  const handleReset = () => { setForm(INITIAL_FORM); setResult(null); setError(''); };

  const filledCount = Object.values(form).filter(v => v !== '').length;
  const totalFields = Object.keys(INITIAL_FORM).length;

  return (
    <div className="min-h-screen bg-grid-pattern relative">
      <Navbar onLogout={onLogout} />

      <div className="ambient-bg">
        <div className="ambient-orb" style={{ width: 600, height: 600, top: '5%', left: '10%', background: 'rgba(99,102,241,0.05)' }} />
        <div className="ambient-orb" style={{ width: 400, height: 400, bottom: '10%', right: '5%', background: 'rgba(6,182,212,0.04)', animationDelay: '4s' }} />
      </div>

      <main className="relative z-10 w-full max-w-[1600px] mx-auto px-6 lg:px-10 py-10">
        {/* Welcome */}
        <div className="mb-10 animate-fade-in-up">
          <h1 className="text-4xl lg:text-5xl font-extrabold text-text tracking-tight">
            Hello, <span className="gradient-text">{user?.name || 'Student'}</span> 👋
          </h1>
          <p className="text-lg text-text-muted mt-2 max-w-2xl">
            Enter comprehensive student data across {totalFields} features to get an AI-powered grade prediction with personalized suggestions.
          </p>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-5 gap-8 lg:gap-10">
          {/* ─── LEFT: Form (3 cols) ─── */}
          <div className="xl:col-span-3 animate-fade-in-up stagger-1" style={{ opacity: 0 }}>
            <div className="glass-strong rounded-3xl p-8 lg:p-10 card-hover">
              {/* Form Header + Progress */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/10 border border-primary/20 flex items-center justify-center">
                    <svg className="w-7 h-7 text-primary-light" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-text">Student Data Input</h2>
                    <p className="text-sm text-text-muted mt-0.5">{filledCount} / {totalFields} fields completed</p>
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="h-2 bg-surface-lighter/80 rounded-full overflow-hidden mb-8">
                <div className="h-full rounded-full bg-gradient-to-r from-primary via-primary-light to-secondary transition-all duration-500" style={{ width: `${(filledCount / totalFields) * 100}%` }} />
              </div>

              <form onSubmit={handleSubmit}>
                {error && (
                  <div className="flex items-center gap-2 bg-danger/10 border border-danger/20 text-danger-light rounded-2xl px-5 py-4 text-base mb-6 animate-scale-in">
                    <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    {error}
                  </div>
                )}

                {/* Section Tabs */}
                <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
                  {SECTIONS.map((sec, i) => (
                    <button key={i} type="button" onClick={() => setActiveSection(i)}
                      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all duration-300 cursor-pointer ${
                        activeSection === i
                          ? 'bg-gradient-to-r from-primary/20 to-secondary/10 text-primary-light border border-primary/25 shadow-sm'
                          : 'text-text-muted hover:text-text-secondary hover:bg-surface-lighter/50 border border-transparent'
                      }`}>
                      {sec.icon}
                      {sec.title}
                    </button>
                  ))}
                </div>

                {/* Active Section Fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                  {SECTIONS[activeSection].fields.map((f, i) => (
                    <div key={f.name} className={`${i === SECTIONS[activeSection].fields.length - 1 && SECTIONS[activeSection].fields.length % 2 !== 0 ? 'md:col-span-2' : ''}`}>
                      <label htmlFor={`f-${f.name}`} className="flex items-center gap-2 text-base font-semibold text-text-secondary mb-2">
                        {f.label}
                      </label>
                      <input
                        id={`f-${f.name}`} type="number" name={f.name} value={form[f.name]} onChange={handleChange}
                        required min={f.min} max={f.max} step={f.name === 'absences' || f.name === 'age' ? '1' : 'any'} placeholder={f.desc}
                        className="input-premium w-full px-5 py-4 rounded-2xl bg-surface-light border border-surface-lighter text-text text-base placeholder-text-muted/40 focus:outline-none"
                      />
                    </div>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4">
                  <button type="submit" disabled={loading || filledCount < totalFields}
                    className="btn-glow flex-1 py-4 rounded-2xl bg-gradient-to-r from-primary via-primary-dark to-primary text-white font-bold text-lg shadow-xl shadow-primary/25 hover:shadow-primary/40 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 transition-all duration-300 cursor-pointer">
                    {loading ? (
                      <span className="flex items-center justify-center gap-3">
                        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                        Predicting...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                        Predict Grade
                      </span>
                    )}
                  </button>
                  <button type="button" onClick={handleReset}
                    className="px-8 py-4 rounded-2xl border border-surface-lighter text-text-muted font-semibold text-base hover:bg-surface-lighter/50 hover:text-text hover:border-primary/20 transition-all duration-300 cursor-pointer">
                    Reset
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* ─── RIGHT: Results (2 cols) ─── */}
          <div className="xl:col-span-2 space-y-8 animate-fade-in-up stagger-2" style={{ opacity: 0 }}>
            {result ? (
              <div className="glass-strong rounded-3xl p-8 lg:p-10 card-hover animate-scale-in">
                <div className="text-center mb-8">
                  <p className="text-base font-semibold text-text-muted mb-4 uppercase tracking-wider">Predicted Final Grade</p>
                  <div className="grade-circle inline-flex items-center justify-center w-40 h-40 rounded-full relative">
                    <div className={`absolute inset-0 rounded-full ${
                      result.performance === 'Good Performance'
                        ? 'bg-gradient-to-br from-success/20 via-success/10 to-transparent border-2 border-success/30 shadow-lg shadow-success/10'
                        : 'bg-gradient-to-br from-warning/20 via-warning/10 to-transparent border-2 border-warning/30 shadow-lg shadow-warning/10'
                    }`} />
                    <span className={`relative text-5xl font-extrabold ${
                      result.performance === 'Good Performance' ? 'text-success-light' : 'text-warning-light'
                    }`}>{result.predicted_G3}</span>
                  </div>
                  <div className="mt-5">
                    <span className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-base font-semibold ${
                      result.performance === 'Good Performance'
                        ? 'bg-success/15 text-success-light border border-success/20'
                        : 'bg-warning/15 text-warning-light border border-warning/20'
                    }`}>
                      {result.performance === 'Good Performance' ? '✓ ' : '⚠ '}{result.performance}
                    </span>
                  </div>
                  <p className="text-sm text-text-muted mt-3">Scale: 0 – 20 | Pass threshold: 8 | Features used: 13</p>
                </div>

                {result.suggestions?.length > 0 && (
                  <div>
                    <h3 className="text-sm font-bold text-text-muted uppercase tracking-widest mb-4">💡 Suggestions</h3>
                    <div className="space-y-3">
                      {result.suggestions.map((s, i) => (
                        <div key={i} className="flex gap-3 p-4 rounded-2xl bg-surface-light/60 border border-border-light text-base text-text-secondary leading-relaxed">{s}</div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="glass-strong rounded-3xl p-10 lg:p-12 text-center">
                <div className="w-24 h-24 mx-auto mb-6 rounded-3xl bg-surface-lighter/40 border border-border-light flex items-center justify-center">
                  <svg className="w-12 h-12 text-text-muted/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-text mb-2">No Prediction Yet</h3>
                <p className="text-base text-text-muted max-w-xs mx-auto">Complete all {totalFields} fields across 3 sections and click "Predict Grade"</p>
              </div>
            )}

            {/* Feature Importance */}
            {modelInfo?.feature_importance && (
              <div className="glass-strong rounded-3xl p-8 card-hover animate-fade-in-up stagger-3" style={{ opacity: 0 }}>
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-secondary/20 to-secondary/5 border border-secondary/20 flex items-center justify-center">
                    <svg className="w-6 h-6 text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-text">Feature Importance</h3>
                    <p className="text-sm text-text-muted">{modelInfo.model_name} · R² = {modelInfo.r2_score?.toFixed(4)}</p>
                  </div>
                </div>
                <div className="space-y-3">
                  {Object.entries(modelInfo.feature_importance).sort(([,a],[,b]) => b - a).slice(0, 8).map(([feat, imp], i) => (
                    <div key={feat}>
                      <div className="flex justify-between text-sm mb-1.5">
                        <span className="text-text-secondary font-medium capitalize">{feat}</span>
                        <span className="text-text font-bold">{(imp * 100).toFixed(1)}%</span>
                      </div>
                      <div className="h-2.5 bg-surface-lighter/80 rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-gradient-to-r from-primary via-primary-light to-secondary animate-bar-grow" style={{ width: `${Math.max(imp * 100, 2)}%`, animationDelay: `${i * 0.1}s` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
