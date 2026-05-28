import Papa from 'papaparse';

const CONTENT_SIGNALS = ['subject', 'body', 'content', 'message', 'text'];

function detectMode(fields) {
  const lower = fields.map(f => f.toLowerCase().trim());
  return lower.some(f => CONTENT_SIGNALS.includes(f)) ? 'content' : 'address';
}

function findField(fields, lowerFields, candidates) {
  for (const name of candidates) {
    const idx = lowerFields.indexOf(name);
    if (idx !== -1) return fields[idx];
  }
  return null;
}

export function parseCSV(file, callback) {
  Papa.parse(file, {
    header: true,
    skipEmptyLines: true,
    complete: (result) => {
      if (result.errors.length > 0 && result.data.length === 0) {
        callback(null, null, 'Failed to parse CSV: ' + result.errors[0].message);
        return;
      }

      const fields = result.meta.fields || [];
      if (!fields.length) {
        callback(null, null, 'CSV has no columns.');
        return;
      }

      const lowerFields = fields.map(f => f.toLowerCase().trim());
      const mode = detectMode(fields);

      if (mode === 'content') {
        const fromField    = findField(fields, lowerFields, ['from', 'from_address', 'sender']);
        const toField      = findField(fields, lowerFields, ['to', 'to_address', 'recipient']);
        const subjectField = findField(fields, lowerFields, ['subject', 'title']);
        const bodyField    = findField(fields, lowerFields, ['body', 'content', 'message', 'text']);

        const records = result.data
          .map(row => ({
            from:    fromField    ? (row[fromField]    || '').trim() : '',
            to:      toField      ? (row[toField]      || '').trim() : '',
            subject: subjectField ? (row[subjectField] || '').trim() : '',
            body:    bodyField    ? (row[bodyField]    || '').trim() : '',
          }))
          .filter(r => r.subject || r.body);

        if (!records.length) {
          callback(null, null, 'No email records with a subject or body found in CSV.');
          return;
        }
        callback('content', records, null);

      } else {
        const emailField =
          fields.find(f => f.toLowerCase().trim() === 'email') || fields[0];

        const emails = result.data
          .map(row => (row[emailField] || '').trim())
          .filter(e => e.length > 0);

        if (!emails.length) {
          callback(null, null, 'No email addresses found in CSV.');
          return;
        }
        callback('address', emails, null);
      }
    },
    error: (err) => callback(null, null, 'CSV parse error: ' + err.message),
  });
}
