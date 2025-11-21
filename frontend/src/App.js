import React, { useState } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function App() {
  const [pdfFile, setPdfFile] = useState(null);
  const [rules, setRules] = useState(['', '', '']);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
      setError('');
    } else {
      setError('Please select a valid PDF file');
      setPdfFile(null);
    }
  };

  const handleRuleChange = (index, value) => {
    const newRules = [...rules];
    newRules[index] = value;
    setRules(newRules);
  };

  const handleCheckDocument = async () => {
    if (!pdfFile) {
      setError('Please upload a PDF file');
      return;
    }

    const validRules = rules.filter(rule => rule.trim() !== '');
    if (validRules.length === 0) {
      setError('Please enter at least one rule');
      return;
    }

    setLoading(true);
    setError('');
    setResults([]);

    try {
      const formData = new FormData();
      formData.append('pdf', pdfFile);
      formData.append('rules', JSON.stringify(validRules));

      const response = await axios.post(`${API_URL}/api/check-pdf`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setResults(response.data.results);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to check document. Please try again.');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    return status === 'pass' ? '#10b981' : '#ef4444';
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return '#10b981';
    if (confidence >= 50) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="App">
      <div className="container">
        <header className="header">
          <h1>📄 PDF Rule Checker</h1>
          <p>Upload a PDF and check it against custom rules using AI</p>
        </header>

        <div className="upload-section">
          <div className="upload-box">
            <input
              type="file"
              id="pdf-upload"
              accept=".pdf"
              onChange={handleFileChange}
              className="file-input"
            />
            <label htmlFor="pdf-upload" className="upload-label">
              {pdfFile ? `📎 ${pdfFile.name}` : '📤 Upload PDF File'}
            </label>
          </div>
        </div>

        <div className="rules-section">
          <h2>Enter 3 Rules to Check</h2>
          {rules.map((rule, index) => (
            <div key={index} className="rule-input-group">
              <label htmlFor={`rule-${index}`}>Rule {index + 1}:</label>
              <input
                id={`rule-${index}`}
                type="text"
                value={rule}
                onChange={(e) => handleRuleChange(index, e.target.value)}
                placeholder="e.g., The document must have a purpose section."
                className="rule-input"
              />
            </div>
          ))}
        </div>

        {error && <div className="error-message">{error}</div>}

        <button
          onClick={handleCheckDocument}
          disabled={loading || !pdfFile}
          className="check-button"
        >
          {loading ? '⏳ Checking Document...' : '✅ Check Document'}
        </button>

        {results.length > 0 && (
          <div className="results-section">
            <h2>Results</h2>
            <div className="results-table-container">
              <table className="results-table">
                <thead>
                  <tr>
                    <th>Rule</th>
                    <th>Status</th>
                    <th>Evidence</th>
                    <th>Reasoning</th>
                    <th>Confidence</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((result, index) => (
                    <tr key={index}>
                      <td className="rule-cell">{result.rule}</td>
                      <td>
                        <span
                          className="status-badge"
                          style={{ backgroundColor: getStatusColor(result.status) }}
                        >
                          {result.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="evidence-cell">{result.evidence}</td>
                      <td className="reasoning-cell">{result.reasoning}</td>
                      <td>
                        <div className="confidence-container">
                          <div
                            className="confidence-bar"
                            style={{
                              width: `${result.confidence}%`,
                              backgroundColor: getConfidenceColor(result.confidence)
                            }}
                          />
                          <span className="confidence-text">{result.confidence}%</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;

