import LiveStream from './components/LiveStream';

function App() {
  return (
    <div className="app-container">
      <header>
        <h1>OWL (Casper Mind)</h1>
        <p className="subtitle">Autonomous AI Agent Dashboard</p>
      </header>

      <div className="dashboard-grid">
        <div className="card glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h2>System Overview</h2>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', backgroundColor: 'var(--bg-color)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Status</span>
            <span style={{ color: 'var(--accent-green)', fontWeight: 600 }}>Active</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', backgroundColor: 'var(--bg-color)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Network</span>
            <span style={{ fontWeight: 500 }}>casper-test</span>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem', backgroundColor: 'var(--bg-color)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Decision Engine</span>
            <span style={{ fontWeight: 500 }}>Gemini 2.5 Flash</span>
          </div>

          <div style={{ marginTop: 'auto', paddingTop: '2rem' }}>
            <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Quick Actions</h3>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button className="button" onClick={() => window.open('https://testnet.cspr.live/', '_blank')}>
                View Explorer
              </button>
            </div>
          </div>
        </div>

        <LiveStream />
      </div>
    </div>
  );
}

export default App;
