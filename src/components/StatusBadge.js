import React from 'react';

const CLASS_MAP = {
  valid: 'badge-valid',
  fixed: 'badge-fixed',
  invalid: 'badge-invalid',
  error: 'badge-error',
};

function StatusBadge({ status }) {
  return (
    <span className={`badge ${CLASS_MAP[status] ?? 'badge-error'}`}>
      {status}
    </span>
  );
}

export default StatusBadge;
