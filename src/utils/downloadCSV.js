function escapeCell(value) {
  const str = String(value ?? '');
  return `"${str.replace(/"/g, '""')}"`;
}

function formatIssues(issues = []) {
  return issues
    .map(i => `[${i.type}] "${i.text}" → "${i.correction}"`)
    .join('; ');
}

export function downloadCSV(results, mode = 'address') {
  let headers, rows;

  if (mode === 'content') {
    headers = [
      'id', 'from', 'to', 'subject', 'status', 'total_errors',
      'from_issues', 'to_issues', 'subject_issues', 'body_issues',
      'corrected_subject', 'corrected_body',
    ];
    rows = results.map(r => [
      r.id ?? '',
      r.from ?? '',
      r.to ?? '',
      r.subject ?? '',
      r.status ?? '',
      r.total_errors ?? 0,
      formatIssues(r.from_issues),
      formatIssues(r.to_issues),
      formatIssues(r.subject_issues),
      formatIssues(r.body_issues),
      r.corrected_subject ?? '',
      r.corrected_body ?? '',
    ]);
  } else {
    headers = ['original_email', 'cleaned_email', 'status', 'issue'];
    rows = results.map(r => [
      r.original ?? '',
      r.cleaned ?? '',
      r.status ?? '',
      r.issue ?? '',
    ]);
  }

  const csv = [headers, ...rows]
    .map(row => row.map(escapeCell).join(','))
    .join('\r\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = mode === 'content' ? 'email_analysis.csv' : 'sanitized_addresses.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
