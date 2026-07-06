
import { 
  LayoutDashboard, Activity, Brain, ArrowRightLeft, 
  ShieldCheck, Box, Settings, Bell, User, Search
} from 'lucide-react';
import LiveStream from '../components/LiveStream';

// Top Navbar
const Navbar = () => (
  <header className="navbar">
    <div className="flex items-center gap-4">
      <div style={{ fontWeight: 700, fontSize: '1.25rem', letterSpacing: '-0.03em' }}>OWL</div>
      <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border-color)', margin: '0 1rem' }} />
      <div className="badge badge-gray">casper-testnet</div>
      <div className="badge badge-green">Agent Active</div>
    </div>
    
    <div className="flex items-center gap-6">
      <div className="flex items-center gap-2 text-secondary" style={{ fontSize: '0.875rem' }}>
        <Search size={18} />
        <span style={{ cursor: 'text' }}>Search transactions (Ctrl+K)</span>
      </div>
      <div className="flex items-center gap-4">
        <Bell size={20} className="text-secondary" style={{ cursor: 'pointer' }} />
        <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'var(--accent-blue-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-blue)' }}>
          <User size={18} />
        </div>
      </div>
    </div>
  </header>
);

// Sidebar Navigation
const Sidebar = () => {
  const items = [
    { name: 'Overview', icon: <LayoutDashboard size={20} />, active: true },
    { name: 'Live Activity', icon: <Activity size={20} /> },
    { name: 'AI Decisions', icon: <Brain size={20} /> },
    { name: 'Transactions', icon: <ArrowRightLeft size={20} /> },
    { name: 'Audit Log', icon: <ShieldCheck size={20} /> },
    { name: 'Architecture', icon: <Box size={20} /> },
  ];

  return (
    <aside className="sidebar">
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem' }}>
        {items.map((item, idx) => (
          <div 
            key={idx} 
            className="flex items-center gap-3"
            style={{
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: item.active ? 'var(--bg-secondary)' : 'transparent',
              color: item.active ? 'var(--text-primary)' : 'var(--text-secondary)',
              fontWeight: item.active ? 600 : 500,
              cursor: 'pointer',
              transition: 'background-color 0.2s'
            }}
          >
            {item.icon}
            <span style={{ fontSize: '0.95rem' }}>{item.name}</span>
          </div>
        ))}
      </div>
      <div 
        className="flex items-center gap-3 text-secondary" 
        style={{ padding: '0.75rem 1rem', cursor: 'pointer' }}
      >
        <Settings size={20} />
        <span style={{ fontSize: '0.95rem', fontWeight: 500 }}>Settings</span>
      </div>
    </aside>
  );
};

// Overview Metrics
const OverviewMetrics = () => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2.5rem' }}>
    <div className="card card-hover">
      <div className="metric-label">Agent Status</div>
      <div className="metric-value text-green" style={{ marginTop: '0.5rem' }}>Online</div>
      <div className="text-secondary" style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Loop running every 30s</div>
    </div>
    <div className="card card-hover">
      <div className="metric-label">Wallet Balance</div>
      <div className="metric-value" style={{ marginTop: '0.5rem' }}>450.00 <span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>CSPR</span></div>
      <div className="text-secondary" style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Testnet Account 1</div>
    </div>
    <div className="card card-hover">
      <div className="metric-label">Current Market</div>
      <div className="metric-value" style={{ marginTop: '0.5rem' }}>$0.035</div>
      <div className="text-green" style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>+2.4% (24h)</div>
    </div>
    <div className="card card-hover">
      <div className="metric-label">Total Decisions</div>
      <div className="metric-value" style={{ marginTop: '0.5rem' }}>1,024</div>
      <div className="text-blue" style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Verified on-chain</div>
    </div>
  </div>
);

// Main Dashboard View
export default function Dashboard() {
  return (
    <div className="dashboard-layout">
      <Sidebar />
      
      <div className="main-content">
        <Navbar />
        
        <div className="dashboard-container">
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ marginBottom: '2.5rem' }}>
              <h1>OWL Command Center</h1>
              <p className="subtitle">Real-time monitoring and AI decision auditing.</p>
            </div>
            
            <OverviewMetrics />
            
            <div className="card" style={{ flex: 1, minHeight: '300px', display: 'flex', flexDirection: 'column' }}>
              <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
                <h3>Recent AI Logic</h3>
                <button className="btn btn-outline" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                  View Full Audit Log
                </button>
              </div>
              
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', padding: '2rem' }}>
                <div style={{ textAlign: 'center', maxWidth: '400px' }}>
                  <Brain size={48} className="text-blue" style={{ margin: '0 auto 1.5rem auto' }} />
                  <h4 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Waiting for Next Evaluation</h4>
                  <p className="text-secondary">
                    Gemini 2.5 Flash is currently observing the market data from x402 endpoints. A decision will be formulated momentarily.
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          <div style={{ height: 'calc(100vh - 150px)', position: 'sticky', top: '100px' }}>
            <LiveStream />
          </div>
        </div>
      </div>
    </div>
  );
}
