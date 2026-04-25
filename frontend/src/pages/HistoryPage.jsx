/**
 * History Page — Premium Prediction History (v3 — 13 Features)
 */
import { useState, useEffect } from 'react';
import { getHistory } from '../api';
import Navbar from '../components/Navbar';

export default function HistoryPage({ onLogout }) {
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedRow, setExpandedRow] = useState(null);

  useEffect(() => {
    getHistory().then(setPredictions).catch(e => setError(e.message)).finally(() => setLoading(false));
  }, []);

  const formatDate = (dateStr) => {
    try { return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
    catch { return dateStr; }
  };

  const goodCount = predictions.filter(p => p.performance === 'Good Performance').length;
  const badCount = predictions.filter(p => p.performance === 'Needs Improvement').length;
  const avgGrade = predictions.length ? (predictions.reduce((s, p) => s + p.predicted_G3, 0) / predictions.length) : 0;

  return (
    <div className="min-h-screen bg-grid-pattern relative">
      <Navbar onLogout={onLogout} />

      <div className="ambient-bg">
        <div className="ambient-orb" style={{ width: 500, height: 500, top: '0%', right: '15%', background: 'rgba(99,102,241,0.05)' }} />
        <div className="ambient-orb" style={{ width: 400, height: 400, bottom: '10%', left: '10%', background: 'rgba(6,182,212,0.04)', animationDelay: '3s' }} />
      </div>

      <main className="relative z-10 w-full max-w-[1600px] mx-auto px-6 lg:px-10 py-10">
        <div className="mb-10 animate-fade-in-up">
          <h1 className="text-4xl lg:text-5xl font-extrabold text-text tracking-tight">
            Prediction <span className="gradient-text">History</span>
          </h1>
          <p className="text-lg text-text-muted mt-2">Track all your past grade predictions and monitor trends over time</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-32">
            <div className="flex flex-col items-center gap-4">
              <svg className="animate-spin h-10 w-10 text-primary" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
              <span className="text-text-muted text-lg">Loading predictions...</span>
            </div>
          </div>
        ) : error ? (
          <div className="glass-strong rounded-3xl p-10"><div className="bg-danger/10 border border-danger/20 text-danger-light rounded-2xl px-6 py-4 text-base">{error}</div></div>
        ) : predictions.length === 0 ? (
          <div className="glass-strong rounded-3xl p-16 text-center max-w-2xl mx-auto animate-fade-in-up">
            <div className="w-28 h-28 mx-auto mb-8 rounded-3xl bg-surface-lighter/40 border border-border-light flex items-center justify-center">
              <svg className="w-14 h-14 text-text-muted/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-text mb-3">No Predictions Yet</h3>
            <p className="text-lg text-text-muted max-w-md mx-auto">Head to the Dashboard to make your first prediction.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Stats Summary */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 animate-fade-in-up stagger-1" style={{ opacity: 0 }}>
              {[
                { value: predictions.length, label: 'Total Predictions', color: 'text-primary-light', glow: 'stat-glow-indigo', bg: 'bg-primary/15', border: 'border-primary/20' },
                { value: goodCount, label: 'Good Performance', color: 'text-success-light', glow: 'stat-glow-green', bg: 'bg-success/15', border: 'border-success/20' },
                { value: badCount, label: 'Needs Improvement', color: 'text-warning-light', glow: 'stat-glow-amber', bg: 'bg-warning/15', border: 'border-warning/20' },
                { value: avgGrade.toFixed(1), label: 'Average Grade', color: 'text-secondary-light', glow: 'stat-glow-cyan', bg: 'bg-secondary/15', border: 'border-secondary/20' },
              ].map((s, i) => (
                <div key={i} className={`glass-strong rounded-2xl p-6 lg:p-8 card-hover ${s.glow}`}>
                  <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 rounded-2xl ${s.bg} ${s.border} border flex items-center justify-center`}>
                      <p className={`text-2xl font-extrabold ${s.color}`}>{s.value}</p>
                    </div>
                    <p className="text-sm text-text-muted font-medium">{s.label}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Predictions List */}
            <div className="glass-strong rounded-3xl shadow-2xl overflow-hidden animate-fade-in-up stagger-2" style={{ opacity: 0 }}>
              <div className="px-8 py-6 border-b border-border">
                <h2 className="text-xl font-bold text-text">All Predictions</h2>
                <p className="text-sm text-text-muted mt-1">Click a row to see all 13 features · Sorted by most recent</p>
              </div>

              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      {['#', 'G1', 'G2', 'Predicted G3', 'Study', 'Failures', 'Absences', 'Status', 'Date'].map(h => (
                        <th key={h} className="px-5 py-5 text-left text-sm font-bold text-text-muted uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-light">
                    {predictions.map((p, i) => (
                      <>
                        <tr key={p.id} className="table-row-hover cursor-pointer" onClick={() => setExpandedRow(expandedRow === p.id ? null : p.id)}>
                          <td className="px-5 py-5 text-base text-text-muted font-medium">{i + 1}</td>
                          <td className="px-5 py-5 text-base text-text font-medium">{p.G1}</td>
                          <td className="px-5 py-5 text-base text-text font-medium">{p.G2}</td>
                          <td className="px-5 py-5">
                            <span className={`text-lg font-extrabold ${p.performance === 'Good Performance' ? 'text-success-light' : 'text-warning-light'}`}>{p.predicted_G3}</span>
                          </td>
                          <td className="px-5 py-5 text-base text-text font-medium">{p.studytime}</td>
                          <td className="px-5 py-5 text-base text-text font-medium">{p.failures}</td>
                          <td className="px-5 py-5 text-base text-text font-medium">{p.absences}</td>
                          <td className="px-5 py-5">
                            <span className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold ${
                              p.performance === 'Good Performance' ? 'bg-success/15 text-success-light border border-success/20' : 'bg-warning/15 text-warning-light border border-warning/20'
                            }`}>
                              {p.performance === 'Good Performance' ? '✓ Good' : '⚠ Improve'}
                            </span>
                          </td>
                          <td className="px-5 py-5 text-sm text-text-muted">{formatDate(p.created_at)}</td>
                        </tr>
                        {expandedRow === p.id && (
                          <tr key={`${p.id}-detail`}>
                            <td colSpan={9} className="px-5 py-4 bg-surface-light/30">
                              <div className="grid grid-cols-4 gap-4 text-sm">
                                {[
                                  { label: 'Age', value: p.age },
                                  { label: "Mother's Edu", value: p.Medu },
                                  { label: "Father's Edu", value: p.Fedu },
                                  { label: 'Travel Time', value: p.traveltime },
                                  { label: 'Free Time', value: p.freetime },
                                  { label: 'Going Out', value: p.goout },
                                  { label: 'Health', value: p.health },
                                  { label: 'Higher Ed', value: p.higher != null ? (p.higher === 1 ? 'Yes' : 'No') : '—' },
                                ].map(d => (
                                  <div key={d.label} className="flex items-center gap-2 p-2 rounded-xl bg-surface-lighter/40">
                                    <span className="text-text-muted font-medium">{d.label}:</span>
                                    <span className="text-text font-bold">{d.value ?? '—'}</span>
                                  </div>
                                ))}
                              </div>
                            </td>
                          </tr>
                        )}
                      </>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden divide-y divide-border-light">
                {predictions.map((p, i) => (
                  <div key={p.id} className="p-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-base font-semibold text-text-muted">Prediction #{i + 1}</span>
                      <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-semibold ${
                        p.performance === 'Good Performance' ? 'bg-success/15 text-success-light' : 'bg-warning/15 text-warning-light'
                      }`}>
                        {p.performance === 'Good Performance' ? '✓ Good' : '⚠ Improve'}
                      </span>
                    </div>
                    <div className="flex items-center gap-6 mb-3">
                      <span className={`text-3xl font-extrabold ${p.performance === 'Good Performance' ? 'text-success-light' : 'text-warning-light'}`}>{p.predicted_G3}</span>
                      <div className="text-sm text-text-muted space-y-1">
                        <p>G1: {p.G1} · G2: {p.G2} · Study: {p.studytime}</p>
                        <p>Failures: {p.failures} · Absences: {p.absences}</p>
                      </div>
                    </div>
                    <p className="text-sm text-text-muted">{formatDate(p.created_at)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
