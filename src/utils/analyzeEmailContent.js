const API_URL = '/anthropic/v1/messages';

function buildPrompt(record, num) {
  return `You are a professional email quality analyst. Analyze email #${num} below and identify EVERY error, no matter how minor.

FROM: ${record.from || '(not provided)'}
TO: ${record.to || '(not provided)'}
SUBJECT: ${record.subject || '(not provided)'}
BODY:
${record.body || '(not provided)'}

Check for ALL of the following:
1. From/To address issues — domain typos (gmial→gmail, hotmial→hotmail, gmial→gmail, outloook→outlook), invalid format, uppercase letters
2. Subject line — spelling mistakes, grammar errors, wrong capitalisation, excessive punctuation (e.g. !!!)
3. Body — spelling errors, grammatical mistakes, wrong word (your/you're, their/there/they're, are/our, was/were, weak/week), repeated or missing words, run-on sentences, punctuation issues, unclear phrases
4. Tone / professionalism — unsigned, overly casual, missing greeting or sign-off

Return ONLY a raw JSON object — absolutely no markdown, no backticks, no extra text:
{
  "from_issues":    [{"text": "exact_original_text", "correction": "corrected_text", "type": "spelling|grammar|format|tone", "description": "brief explanation"}],
  "to_issues":      [],
  "subject_issues": [],
  "body_issues":    [],
  "corrected_subject": "the full corrected subject line",
  "corrected_body":    "the full corrected body text",
  "total_errors": 0,
  "status": "clean"
}

Rules:
- Use [] for sections with no issues
- "text" must be the exact problematic phrase/word from the original — keep it short (1–5 words)
- "correction" is the fixed version of that phrase/word
- total_errors = sum of all four issue arrays
- status = "clean" if total_errors = 0, otherwise "has_errors"`;
}

function stripMarkdown(text) {
  return text
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

async function analyzeOne(record, apiKey, num) {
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
      max_tokens: 2500,
      messages: [{ role: 'user', content: buildPrompt(record, num) }],
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData?.error?.message || `HTTP ${response.status}`);
  }

  const data = await response.json();
  const raw = stripMarkdown(data.content[0].text);
  return JSON.parse(raw);
}

export async function analyzeEmailContent(records, apiKey, onProgress) {
  const results = [];
  onProgress(0, records.length);

  for (let i = 0; i < records.length; i++) {
    const record = records[i];
    try {
      const analysis = await analyzeOne(record, apiKey, i + 1);
      results.push({
        id: i + 1,
        from: record.from,
        to: record.to,
        subject: record.subject,
        body: record.body,
        from_issues:    Array.isArray(analysis.from_issues)    ? analysis.from_issues    : [],
        to_issues:      Array.isArray(analysis.to_issues)      ? analysis.to_issues      : [],
        subject_issues: Array.isArray(analysis.subject_issues) ? analysis.subject_issues : [],
        body_issues:    Array.isArray(analysis.body_issues)    ? analysis.body_issues    : [],
        corrected_subject: analysis.corrected_subject ?? record.subject,
        corrected_body:    analysis.corrected_body    ?? record.body,
        total_errors: typeof analysis.total_errors === 'number' ? analysis.total_errors : 0,
        status: analysis.status || 'clean',
      });
    } catch (err) {
      results.push({
        id: i + 1,
        from: record.from,
        to: record.to,
        subject: record.subject,
        body: record.body,
        from_issues: [], to_issues: [], subject_issues: [], body_issues: [],
        corrected_subject: record.subject,
        corrected_body: record.body,
        total_errors: 0,
        status: 'error',
        error: err.message,
      });
    }

    onProgress(i + 1, records.length);
  }

  return results;
}
