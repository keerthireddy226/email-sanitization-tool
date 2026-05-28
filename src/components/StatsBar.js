import React from 'react';

function StatCard({ mod, icon, number, label }) {
  return (
    <div className={`stat-card ${mod}`}>
      <div className="stat-icon-box">{icon}</div>
      <div className="stat-body">
        <span className="stat-number">{number}</span>
        <span className="stat-label">{label}</span>
      </div>
    </div>
  );
}

function StatsBar({ results, mode }) {
  if (mode === 'content') {
    const total      = results.length;
    const clean      = results.filter(r => r.status === 'clean').length;
    const hasIssues  = results.filter(r => r.status === 'has_errors').length;
    const totalIssues = results.reduce((sum, r) => sum + (r.total_errors || 0), 0);

    return (
      <div className="stats-bar">
        <StatCard mod="stat-total"   icon="≡" number={total}       label="Emails Analyzed" />
        <StatCard mod="stat-valid"   icon="✓" number={clean}       label="Clean"           />
        <StatCard mod="stat-invalid" icon="✕" number={hasIssues}   label="Has Issues"      />
        <StatCard mod="stat-fixed"   icon="!" number={totalIssues} label="Total Issues"    />
      </div>
    );
  }

  // Address-only mode
  const total   = results.length;
  const valid   = results.filter(r => r.status === 'valid').length;
  const fixed   = results.filter(r => r.status === 'fixed').length;
  const invalid = results.filter(r => r.status === 'invalid').length;
  const errors  = results.filter(r => r.status === 'error').length;

  return (
    <div className="stats-bar">
      <StatCard mod="stat-total"   icon="≡" number={total}   label="Total"   />
      <StatCard mod="stat-valid"   icon="✓" number={valid}   label="Valid"   />
      <StatCard mod="stat-fixed"   icon="↻" number={fixed}   label="Fixed"   />
      <StatCard mod="stat-invalid" icon="✕" number={invalid} label="Invalid" />
      {errors > 0 && (
        <StatCard mod="stat-error" icon="⚠" number={errors} label="Errors" />
      )}
    </div>
  );
}

export default StatsBar;
