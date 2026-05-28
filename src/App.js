import React, { useState } from 'react';
import UploadZone from './components/UploadZone';
import ResultsTable from './components/ResultsTable';
import StatsBar from './components/StatsBar';
import EmailResultCard from './components/EmailResultCard';
import { sanitizeEmails } from './utils/sanitizeEmails';
import { analyzeEmailContent } from './utils/analyzeEmailContent';
import { downloadCSV } from './utils/downloadCSV';

// Sample data: realistic emails with spelling, grammar, address & tone errors
const SAMPLE_EMAIL_RECORDS = [
  {
    from: 'john.doe@gmail.com',
    to: 'sarah.jones@yahooo.com',
    subject: 'Projcet Update – Q4 Quraterly Reveiw',
    body: `Hi Sarah,

I am writting to provide you a update on our Q4 projcet progres. The teem has been working extremly hard this quarter.

Key achivements this month:
- Custumer satisfacton improved by 12 persent
- Prodcut launche was succesful across 3 new marktes
- Revennue target achived at 94% complition

We still have some challanges to adress befor year-end. Their is items that needs immdiate atention. Plese reveiw the atachd report and shedule a meetting at you're conveneince.

Bset regadrs,
John`,
  },
  {
    from: 'emily.smith@outlook.com',
    to: 'mike.brown@gmial.com',
    subject: 'Follow Up – Contract Signing',
    body: `Dear Mike,

Hope your doing well. I wanted to follow up on are previous discussion about the contract we was supposed to finalize last weak.

The legal teem has now completed there review and the documents are ready for you're signature. Please confirm when your available to procced with the signing.

Also, could you ensure the correct bank detailes are atached to the agreement befor we move foward.

Kind regads,
Emily`,
  },
  {
    from: 'manager@company.com',
    to: 'team@company.com',
    subject: 'URGENT!! Submision Deadline is Tomorow',
    body: `Team,

Reminder that the projcet submision deadline is tomorow at 5:00 PM. All memebers must ensure there deliverables are uploaded to the shared flder by then.

Do not delay until the last minuet as the sistem will automaticaly close at the shedule time. If you are having any issuses accessing the portal contact IT immediatly.

Faliure to submit on time will impact the entier team's performence review.

thankyou
Manager`,
  },
  {
    from: 'ALEX.KIM@GMAIL.COM',
    to: 'client@partner.org',
    subject: 'Exiting New Partnership Oportunity for Both Our Compnies',
    body: `Dear Valued Clent,

We are please to reach out regarding a exiting oportunity. Our compny has been a leader in this feild for over 10 year and we beleive that a partnership wood be mutaully benificial for both partys.

Attached is a detaled proposal for you're review. We wood apreciate it if you could revert back to use with you're thoughts at you're eralist conveniance.

Warm Regads,
Alex Kim`,
  },
  {
    from: 'lisa.white@hotmial.com',
    to: 'hr@company.com',
    subject: 'Leave Applicaton – Next Week',
    body: `Hello,

I am writting to formally request a leave of absense from Monday to Wednesday next weak due to a persnal family emregency.

My pending task have been handovered to my collegue James who has agreeed to cover my responsibilties in my absense. Please let me know if their is any additonal documentaion requried from my end.

Thanking you in adavance,
Lisa White`,
  },
];

function App() {
  const [mode, setMode]       = useState(null);   // 'address' | 'content' | null
  const [data, setData]       = useState([]);      // emails[] or records[]
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [error, setError]     = useState('');

  const handleUpload = (detectedMode, parsedData) => {
    setMode(detectedMode);
    setData(parsedData);
    setResults([]);
    setError('');
  };

  const handleSampleData = () => {
    setMode('content');
    setData(SAMPLE_EMAIL_RECORDS);
    setResults([]);
    setError('');
  };

  const handleAnalyze = async () => {
    if (!data.length) {
      setError('Please upload a CSV file or load sample data first.');
      return;
    }
    const apiKey = process.env.REACT_APP_ANTHROPIC_API_KEY;
    if (!apiKey || apiKey === 'your_key_here') {
      setError('API key missing. Add REACT_APP_ANTHROPIC_API_KEY to your .env file and restart.');
      return;
    }

    setLoading(true);
    setError('');
    setResults([]);
    setProgress({ current: 0, total: data.length });

    try {
      const out = mode === 'content'
        ? await analyzeEmailContent(data, apiKey, (c, t) => setProgress({ current: c, total: t }))
        : await sanitizeEmails(data, apiKey, (c, t) => setProgress({ current: c, total: t }));
      setResults(out);
    } catch (err) {
      setError(`Analysis failed: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const analyzeLabel = loading
    ? (mode === 'content' ? 'Analyzing…' : 'Sanitizing…')
    : (mode === 'content' ? 'Analyze Emails' : 'Sanitize Addresses');

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-icon" aria-hidden="true">✉</div>
        <h1>Email Sanitization Tool</h1>
        <p className="subtitle">
          Validate addresses · Analyze full email content for errors · Download clean results
        </p>
      </header>

      <main className="app-main">
        <div className="controls-card">
          <UploadZone onUpload={handleUpload} />

          <div className="action-row">
            <button className="btn btn-secondary" onClick={handleSampleData} disabled={loading}>
              Load Sample Emails
            </button>

            {data.length > 0 && (
              <span className="email-count">
                {data.length} {mode === 'content' ? 'email' : 'address'}{data.length !== 1 ? 's' : ''} loaded
                <span className="mode-pill">
                  {mode === 'content' ? 'Content Mode' : 'Address Mode'}
                </span>
              </span>
            )}

            <div className="action-row-right">
              {results.length > 0 && (
                <button className="btn btn-success" onClick={() => downloadCSV(results, mode)}>
                  Download CSV
                </button>
              )}
              <button
                className="btn btn-primary"
                onClick={handleAnalyze}
                disabled={loading || !data.length}
              >
                {analyzeLabel}
              </button>
            </div>
          </div>

          {loading && (
            <div className="progress-row">
              <span className="spinner" aria-hidden="true" />
              <span>
                {mode === 'content' ? 'Analyzing email' : 'Processing'} {progress.current} of {progress.total}…
              </span>
            </div>
          )}

          {error && <div className="error-banner">{error}</div>}
        </div>

        {results.length > 0 && (
          <>
            <StatsBar results={results} mode={mode} />

            {mode === 'content' ? (
              <div className="email-cards">
                {results.map(r => <EmailResultCard key={r.id} result={r} />)}
              </div>
            ) : (
              <ResultsTable results={results} />
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
