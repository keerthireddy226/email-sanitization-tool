import React, { useState, useRef } from 'react';
import { parseCSV } from '../utils/parseCSV';

function UploadZone({ onUpload }) {
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState('');
  const [parseError, setParseError] = useState('');
  const inputRef = useRef();

  const handleFile = (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setParseError('Please upload a .csv file.');
      return;
    }
    setParseError('');
    setFileName(file.name);

    parseCSV(file, (mode, data, err) => {
      if (err) {
        setParseError(err);
      } else {
        onUpload(mode, data);
      }
    });
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div
      className={`upload-zone ${dragging ? 'dragging' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      onClick={() => inputRef.current.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && inputRef.current.click()}
      aria-label="Upload CSV file"
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv"
        style={{ display: 'none' }}
        onChange={(e) => handleFile(e.target.files[0])}
        onClick={(e) => (e.target.value = null)}
      />

      <div className={`upload-icon-wrap${fileName ? ' uploaded' : ''}`}>
        <span className="upload-icon-glyph">{fileName ? '✔' : '⬆'}</span>
      </div>

      {fileName ? (
        <>
          <p className="upload-text"><strong>{fileName}</strong></p>
          <p className="upload-subtext upload-subtext--success">File ready — click Analyze to process</p>
        </>
      ) : (
        <>
          <p className="upload-text">Drag &amp; drop a CSV file here</p>
          <p className="upload-subtext">or <span className="upload-link">click to browse</span></p>
        </>
      )}

      <p className="upload-hint">
        <strong>Content mode</strong> — columns: <code>from</code> <code>to</code> <code>subject</code> <code>body</code>
        &nbsp;·&nbsp;
        <strong>Address mode</strong> — column: <code>email</code>
      </p>

      {parseError && <p className="upload-error">{parseError}</p>}
    </div>
  );
}

export default UploadZone;
