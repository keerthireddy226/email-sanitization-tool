import React from 'react';
import StatusBadge from './StatusBadge';

function ResultsTable({ results }) {
  return (
    <div className="table-container">
      <table className="results-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Original Email</th>
            <th>Cleaned Email</th>
            <th>Status</th>
            <th>Issue</th>
          </tr>
        </thead>
        <tbody>
          {results.map((row, index) => (
            <tr key={index} className={`row-${row.status}`}>
              <td className="row-num">{index + 1}</td>
              <td className="email-cell">{row.original}</td>
              <td className="email-cell">{row.cleaned ?? '—'}</td>
              <td>
                <StatusBadge status={row.status} />
              </td>
              <td className="issue-cell">{row.issue ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default ResultsTable;
