const BATCH_SIZE = 20;
// Relative URL — proxied through CRA dev server to avoid CORS (see src/setupProxy.js)
const API_URL = '/anthropic/v1/messages';

function buildPrompt(emails) {
  const list = emails.map((e, i) => `${i + 1}. ${e}`).join('\n');
  return `You are an email validation expert. Analyze these email addresses and fix any issues.

Check for:
- Domain typos (gmial→gmail, yahooo→yahoo, hotmial→hotmail, outloook→outlook, gmai→gmail, yahooo→yahoo)
- Leading or trailing spaces
- Double @@ symbols
- Missing @ symbol
- Missing domain or TLD (e.g. "user@" or "user@.com")
- Double dots in domain (e.g. email..com)
- Uppercase letters — always lowercase the result
- Any other clearly invalid formatting

Rules:
- If the email looks valid with no changes needed: status = "valid", cleaned = original (lowercased)
- If you can fix it: status = "fixed", cleaned = corrected email
- If it is impossible to fix (e.g. missing @ with no recognisable domain): status = "invalid", cleaned = null
- "issue" should be a brief human-readable description, or null when status is "valid"

Return ONLY a raw JSON array — no markdown, no backticks, no surrounding text. Each element must have exactly these keys: original, cleaned, status, issue.

Emails to analyze:
${list}`;
}

function stripMarkdown(text) {
  return text
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

async function processBatch(batch, apiKey) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-5',
      max_tokens: 1500,
      messages: [{ role: 'user', content: buildPrompt(batch) }],
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(
      errData?.error?.message || `HTTP ${response.status} ${response.statusText}`
    );
  }

  const data = await response.json();
  const raw = stripMarkdown(data.content[0].text);
  return JSON.parse(raw);
}

export async function sanitizeEmails(emails, apiKey, onProgress) {
  const results = [];
  const total = emails.length;
  let processed = 0;

  onProgress(processed, total);

  for (let i = 0; i < emails.length; i += BATCH_SIZE) {
    const batch = emails.slice(i, i + BATCH_SIZE);

    try {
      const batchResults = await processBatch(batch, apiKey);
      results.push(...batchResults);
    } catch (err) {
      // Keep going — mark failed emails individually rather than aborting
      batch.forEach((email) =>
        results.push({
          original: email,
          cleaned: null,
          status: 'error',
          issue: `API error: ${err.message}`,
        })
      );
    }

    processed += batch.length;
    onProgress(processed, total);
  }

  return results;
}
