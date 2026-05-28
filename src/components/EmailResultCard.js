import React, { useState } from 'react';

const FIELD_LABEL = {
  from:    'From',
  to:      'To',
  subject: 'Subject',
  body:    'Body',
};

const TYPE_CLASS = {
  spelling: 'itype--spelling',
  grammar:  'itype--grammar',
  format:   'itype--format',
  tone:     'itype--tone',
};

function IssueRow({ issue, field }) {
  return (
    <div className="irow">
      <span className="irow-field">{FIELD_LABEL[field] ?? field}</span>
      <span className={`irow-type ${TYPE_CLASS[issue.type] ?? ''}`}>{issue.type}</span>
      <div className="irow-detail">
        <span className="irow-original">"{issue.text}"</span>
        {issue.correction && (
          <>
            <span className="irow-arrow"> → </span>
            <span className="irow-fix">"{issue.correction}"</span>
          </>
        )}
        {issue.description && (
          <span className="irow-desc"> — {issue.description}</span>
        )}
      </div>
    </div>
  );
}

function EmailResultCard({ result }) {
  const [open, setOpen] = useState(false);
  const [showCorrected, setShowCorrected] = useState(false);

  const allIssues = [
    ...(result.from_issues    ?? []).map(i => ({ ...i, field: 'from' })),
    ...(result.to_issues      ?? []).map(i => ({ ...i, field: 'to' })),
    ...(result.subject_issues ?? []).map(i => ({ ...i, field: 'subject' })),
    ...(result.body_issues    ?? []).map(i => ({ ...i, field: 'body' })),
  ];

  const isClean = result.status === 'clean';
  const isApiError = result.status === 'error';
  const count = allIssues.length;

  const subjectSnippet = result.subject
    ? (result.subject.length > 65 ? result.subject.slice(0, 65) + '…' : result.subject)
    : '(no subject)';

  let cardMod = '';
  if (isApiError) cardMod = 'ecard--api-error';
  else if (isClean) cardMod = 'ecard--clean';
  else cardMod = 'ecard--issues';

  return (
    <div className={`ecard ${cardMod}`}>

      {/* ── Header ─────────────────────────────────────────── */}
      <button className="ecard-hd" onClick={() => setOpen(o => !o)}>
        <div className="ecard-hd-left">
          <span className="ecard-num">#{result.id}</span>
          <div className="ecard-meta">
            <div className="ecard-route">
              <span className="ecard-addr">{result.from || '—'}</span>
              <span className="ecard-rarrow">→</span>
              <span className="ecard-addr">{result.to || '—'}</span>
            </div>
            <div className="ecard-subj">{subjectSnippet}</div>
          </div>
        </div>

        <div className="ecard-hd-right">
          {isApiError && <span className="epill epill--error">API Error</span>}
          {isClean    && <span className="epill epill--clean">✓ Clean</span>}
          {!isClean && !isApiError && (
            <span className="epill epill--issues">
              {count} {count === 1 ? 'issue' : 'issues'}
            </span>
          )}
          <span className="ecard-chevron">{open ? '▲' : '▼'}</span>
        </div>
      </button>

      {/* ── Body ───────────────────────────────────────────── */}
      {open && (
        <div className="ecard-bd">

          {isApiError && (
            <p className="ecard-msg ecard-msg--error">
              Could not analyze this email: {result.error}
            </p>
          )}

          {isClean && !isApiError && (
            <p className="ecard-msg ecard-msg--clean">
              No issues detected — this email looks great!
            </p>
          )}

          {!isClean && !isApiError && (
            <>
              {/* Issues table */}
              <div className="ilist">
                <div className="ilist-hd">
                  <span className="ilist-title">Issues Found</span>
                  <span className="ilist-badge">{count}</span>
                </div>
                {allIssues.map((issue, i) => (
                  <IssueRow key={i} issue={issue} field={issue.field} />
                ))}
              </div>

              {/* Corrected version toggle */}
              <button
                className="btn-corrected"
                onClick={() => setShowCorrected(s => !s)}
              >
                {showCorrected ? '▲ Hide' : '▼ Show'} corrected version
              </button>

              {showCorrected && (
                <div className="corrected-wrap">
                  <div className="corrected-row">
                    <span className="corrected-label">Subject</span>
                    <p className="corrected-val">
                      {result.corrected_subject || result.subject || '—'}
                    </p>
                  </div>
                  <div className="corrected-row">
                    <span className="corrected-label">Body</span>
                    <pre className="corrected-body">
                      {result.corrected_body || result.body || '—'}
                    </pre>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

export default EmailResultCard;
