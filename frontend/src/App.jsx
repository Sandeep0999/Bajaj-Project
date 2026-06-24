import React, { useState } from 'react';
import { 
  Network, 
  Play, 
  AlertTriangle, 
  GitFork, 
  Layers, 
  Terminal, 
  HelpCircle,
  CheckCircle2,
  Trash2,
  FolderOpen
} from 'lucide-react';

const SAMPLES = {
  pdfExample: {
    name: 'PDF Example',
    data: ["A->B", "A->C", "B->D", "C->E", "E->F", "X->Y", "Y->Z", "Z->X", "P->Q", "Q->R", "G->H", "G->H", "G->I", "hello", "1->2", "A->"]
  },
  pureCycle: {
    name: 'Pure Cycle',
    data: ["X->Y", "Y->Z", "Z->X"]
  },
  multiParent: {
    name: 'Multi-Parent (Diamond)',
    data: ["A->B", "A->C", "B->D", "C->D"]
  },
  multipleTrees: {
    name: 'Multiple Trees',
    data: ["A->B", "B->C", "X->Y", "Y->Z", "M->N"]
  }
};

export default function App() {
  const [inputText, setInputText] = useState(JSON.stringify(SAMPLES.pdfExample.data, null, 2));
  const [apiUrl, setApiUrl] = useState('https://bajaj-project-ztkp.onrender.com/bfhl');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [response, setResponse] = useState(null);
  const [activeTab, setActiveTab] = useState('summary');

  const handleLoadSample = (sampleKey) => {
    setInputText(JSON.stringify(SAMPLES[sampleKey].data, null, 2));
  };

  const handleClear = () => {
    setInputText('[]');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      let parsedData;
      try {
        parsedData = JSON.parse(inputText);
      } catch (err) {
        parsedData = inputText
          .split(',')
          .map(item => item.trim().replace(/^["']|["']$/g, ''))
          .filter(item => item.length > 0);
      }

      if (!Array.isArray(parsedData)) {
        throw new Error('Input must be a JSON array or a comma-separated list of edges.');
      }

      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ data: parsedData })
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`API Error (${res.status}): ${errText || res.statusText}`);
      }

      const data = await res.json();
      setResponse(data);
      setActiveTab('summary');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const renderTreeNodes = (nodesObj) => {
    const keys = Object.keys(nodesObj);
    if (keys.length === 0) return null;
    return (
      <div className="nested-nodes">
        {keys.map((key) => {
          const children = nodesObj[key];
          const isLeaf = Object.keys(children).length === 0;
          return (
            <div key={key} className="nested-node">
              <div className="node-element">
                <span className="node-name">{key}</span>
                {isLeaf && <span className="node-leaf-tag">(Leaf)</span>}
              </div>
              {renderTreeNodes(children)}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1 className="title">Chitkara Hierarchy Visualizer</h1>
        <p className="subtitle">REST API & Interactive Hierarchical Tree Insights Generator</p>
      </header>

      <div className="grid">
        <div className="glass-card">
          <form onSubmit={handleSubmit}>
            <div className="api-url-group">
              <label className="form-label">API Endpoint URL</label>
              <input
                type="text"
                className="form-input"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <label className="form-label" style={{ marginBottom: 0 }}>Input Node List</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="sample-btn"
                    style={{ padding: '0.2rem 0.5rem', fontSize: '0.75rem' }}
                    onClick={handleClear}
                  >
                    <Trash2 size={12} style={{ marginRight: '0.25rem' }} /> Clear
                  </button>
                </div>
              </div>

              <div className="sample-buttons">
                {Object.keys(SAMPLES).map((key) => (
                  <button
                    key={key}
                    type="button"
                    className="sample-btn"
                    onClick={() => handleLoadSample(key)}
                  >
                    <FolderOpen size={12} style={{ marginRight: '0.25rem' }} />
                    {SAMPLES[key].name}
                  </button>
                ))}
              </div>

              <textarea
                className="form-input"
                rows="8"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder='["A->B", "A->C", "B->D"]'
                required
              />
            </div>

            <button type="submit" className="btn" disabled={loading}>
              {loading && <span className="loader"></span>}
              <Play size={18} style={{ marginRight: '0.5rem' }} />
              {loading ? 'Processing...' : 'Run Tree Construction'}
            </button>
          </form>
        </div>

        <div className="glass-card">
          {error && (
            <div className="error-banner">
              <AlertTriangle size={20} />
              <span>{error}</span>
            </div>
          )}

          {!response && !error && (
            <div style={{ textAlign: 'center', padding: '4rem 1.5rem', color: '#64748b' }}>
              <Network size={48} style={{ margin: '0 auto 1.5rem', opacity: 0.4 }} />
              <h3 style={{ color: '#94a3b8', marginBottom: '0.5rem' }}>Awaiting Input</h3>
              <p style={{ fontSize: '0.9rem' }}>Fill in the parent-child node list on the left and trigger construction to analyze relationships.</p>
            </div>
          )}

          {response && (
            <div>
              <div className="tabs-container">
                <button
                  className={`tab-btn ${activeTab === 'summary' ? 'active' : ''}`}
                  onClick={() => setActiveTab('summary')}
                >
                  Summary
                </button>
                <button
                  className={`tab-btn ${activeTab === 'visualizer' ? 'active' : ''}`}
                  onClick={() => setActiveTab('visualizer')}
                >
                  Tree Visualizer
                </button>
                <button
                  className={`tab-btn ${activeTab === 'validation' ? 'active' : ''}`}
                  onClick={() => setActiveTab('validation')}
                >
                  Validation Report
                </button>
                <button
                  className={`tab-btn ${activeTab === 'raw' ? 'active' : ''}`}
                  onClick={() => setActiveTab('raw')}
                >
                  Raw Response
                </button>
              </div>

              {activeTab === 'summary' && (
                <div>
                  <div className="metrics-grid">
                    <div className="metric-card">
                      <div className="metric-value">{response.summary.total_trees}</div>
                      <div className="metric-label">Valid Trees</div>
                    </div>
                    <div className="metric-card">
                      <div className="metric-value">{response.summary.total_cycles}</div>
                      <div className="metric-label">Cycles Detected</div>
                    </div>
                  </div>

                  <div className="list-group" style={{ marginBottom: '1.5rem' }}>
                    <div className="list-header">
                      <Layers size={18} style={{ color: '#818cf8' }} />
                      <span>Analysis Summary</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.95rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#94a3b8' }}>User ID:</span>
                        <span style={{ fontWeight: 600 }}>{response.user_id}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#94a3b8' }}>Email Address:</span>
                        <span style={{ fontWeight: 600 }}>{response.email_id}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#94a3b8' }}>College Roll No:</span>
                        <span style={{ fontWeight: 600 }}>{response.college_roll_number}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#94a3b8' }}>Largest Tree Root:</span>
                        <span style={{ fontWeight: 600, color: response.summary.largest_tree_root ? '#38bdf8' : '#64748b' }}>
                          {response.summary.largest_tree_root || 'None'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'visualizer' && (
                <div className="tree-list">
                  {response.hierarchies.length === 0 ? (
                    <div className="empty-state">No structures detected in current layout.</div>
                  ) : (
                    response.hierarchies.map((h, i) => (
                      <div key={i} className="tree-container">
                        <div className="tree-header">
                          <div className="tree-root-label">
                            <GitFork size={16} />
                            <span>Root: {h.root}</span>
                          </div>
                          <div>
                            {h.has_cycle ? (
                              <span className="badge badge-danger">Cyclic Group</span>
                            ) : (
                              <span className="badge badge-info">Depth: {h.depth}</span>
                            )}
                          </div>
                        </div>
                        {h.has_cycle ? (
                          <div className="empty-state" style={{ color: '#fca5a5' }}>
                            A cyclic relationship is present. Tree graph construction skipped.
                          </div>
                        ) : (
                          renderTreeNodes(h.tree)
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'validation' && (
                <div className="meta-grid">
                  <div className="list-group">
                    <div className="list-header">
                      <AlertTriangle size={18} style={{ color: '#f87171' }} />
                      <span>Invalid Entries ({response.invalid_entries.length})</span>
                    </div>
                    {response.invalid_entries.length === 0 ? (
                      <div className="empty-state">All entries were formatted correctly.</div>
                    ) : (
                      <div className="list-items">
                        {response.invalid_entries.map((item, index) => (
                          <div key={index} className="list-item">
                            <span style={{ color: '#f87171' }}>•</span>
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="list-group">
                    <div className="list-header">
                      <HelpCircle size={18} style={{ color: '#fbbf24' }} />
                      <span>Duplicate Edges ({response.duplicate_edges.length})</span>
                    </div>
                    {response.duplicate_edges.length === 0 ? (
                      <div className="empty-state">No duplicate edges processed.</div>
                    ) : (
                      <div className="list-items">
                        {response.duplicate_edges.map((item, index) => (
                          <div key={index} className="list-item">
                            <span style={{ color: '#fbbf24' }}>•</span>
                            <span>{item}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'raw' && (
                <pre className="raw-json">
                  {JSON.stringify(response, null, 2)}
                </pre>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
