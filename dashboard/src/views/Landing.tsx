import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Cpu, Activity, ShieldCheck, 
  Wifi, BarChart3, Box, ArrowRight
} from 'lucide-react';

const AbstractNetwork = () => {
  return (
    <div style={{ position: 'relative', height: '400px', width: '100%', overflow: 'hidden' }}>
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        style={{
          position: 'absolute', top: '20%', left: '30%',
          width: '60px', height: '60px', backgroundColor: 'var(--bg-primary)',
          borderRadius: '16px', border: '1px solid var(--border-color)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: 'var(--shadow-md)'
        }}
      >
        <Cpu size={24} className="text-blue" />
      </motion.div>
      <motion.div
        animate={{ y: [0, 15, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        style={{
          position: 'absolute', top: '50%', left: '60%',
          width: '80px', height: '80px', backgroundColor: 'var(--bg-primary)',
          borderRadius: '20px', border: '1px solid var(--border-color)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: 'var(--shadow-lg)'
        }}
      >
        <Box size={32} />
      </motion.div>
      <motion.div
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        style={{
          position: 'absolute', top: '70%', left: '20%',
          width: '50px', height: '50px', backgroundColor: 'var(--bg-primary)',
          borderRadius: '50%', border: '1px solid var(--border-light)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <Activity size={20} className="text-green" />
      </motion.div>
      
      {/* Connecting Lines */}
      <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: -1 }}>
        <motion.path 
          d="M 35% 25% L 65% 55%" 
          stroke="var(--border-color)" 
          strokeWidth="2" 
          strokeDasharray="4 4"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <motion.path 
          d="M 25% 75% L 62% 60%" 
          stroke="var(--border-color)" 
          strokeWidth="2" 
          strokeDasharray="4 4"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2, delay: 1, repeat: Infinity }}
        />
      </svg>
    </div>
  );
};

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div style={{ backgroundColor: 'var(--bg-secondary)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      
      {/* Navigation */}
      <nav style={{ padding: '2rem 4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontWeight: 700, fontSize: '1.5rem', letterSpacing: '-0.03em' }}>OWL</div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-outline" onClick={() => window.open('https://github.com', '_blank')}>
            Source
          </button>
          <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
            Launch Dashboard <ArrowRight size={18} />
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={{ maxWidth: '1200px', margin: '4rem auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center', padding: '0 2rem' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <div className="badge badge-blue" style={{ marginBottom: '1.5rem' }}>Casper Hackathon</div>
          <h1 style={{ marginBottom: '1.5rem' }}>Autonomous Intelligence for Casper</h1>
          <p className="subtitle" style={{ marginBottom: '2.5rem', maxWidth: '480px' }}>
            An AI-powered autonomous trading agent that continuously observes markets, reasons over real-time data using Gemini, executes intelligent decisions, and permanently records every action on Casper.
          </p>
          <div className="flex gap-4">
            <button className="btn btn-primary" onClick={() => navigate('/dashboard')} style={{ padding: '1rem 2rem' }}>
              Launch Dashboard
            </button>
            <button className="btn btn-secondary" onClick={() => document.getElementById('architecture')?.scrollIntoView({ behavior: 'smooth' })} style={{ padding: '1rem 2rem' }}>
              Explore Architecture
            </button>
          </div>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }}>
          <AbstractNetwork />
        </motion.div>
      </section>

      {/* Metrics */}
      <section style={{ backgroundColor: 'var(--bg-primary)', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)', padding: '4rem 0' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2rem', textAlign: 'center' }}>
          <div>
            <div className="metric-value">24/7</div>
            <div className="metric-label" style={{ marginTop: '0.5rem' }}>Autonomous Monitoring</div>
          </div>
          <div>
            <div className="metric-value">100%</div>
            <div className="metric-label" style={{ marginTop: '0.5rem' }}>Decision Auditability</div>
          </div>
          <div>
            <div className="metric-value text-blue">AI</div>
            <div className="metric-label" style={{ marginTop: '0.5rem' }}>Gemini Powered</div>
          </div>
          <div>
            <div className="metric-value text-green">Casper</div>
            <div className="metric-label" style={{ marginTop: '0.5rem' }}>Native Integration</div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section style={{ maxWidth: '1200px', margin: '6rem auto', padding: '0 2rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <h2>Built for the Future of DeFi</h2>
          <p className="subtitle" style={{ marginTop: '1rem' }}>Modular architecture with production-grade design.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem' }}>
          {[
            { icon: <Cpu />, title: 'AI Decision Engine', desc: 'Gemini-powered reasoning.' },
            { icon: <Activity />, title: 'Autonomous Execution', desc: 'Makes intelligent trading decisions.' },
            { icon: <ShieldCheck />, title: 'Immutable Audit Trail', desc: 'Every decision stored on Casper.' },
            { icon: <Wifi />, title: 'Live Event Streaming', desc: 'Real-time monitoring via SSE.' },
            { icon: <BarChart3 />, title: 'Market Intelligence', desc: 'Continuously observes price movement.' },
            { icon: <Box />, title: 'Built for Hackathons', desc: 'Modular architecture with premium design.' },
          ].map((feature, i) => (
            <motion.div key={i} whileHover={{ y: -5 }} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', backgroundColor: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-primary)' }}>
                {feature.icon}
              </div>
              <h4>{feature.title}</h4>
              <p className="text-secondary" style={{ fontSize: '0.95rem' }}>{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Architecture Flow */}
      <section id="architecture" style={{ backgroundColor: 'var(--bg-primary)', borderTop: '1px solid var(--border-color)', padding: '6rem 2rem' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ marginBottom: '4rem' }}>Architecture Flow</h2>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
            {['OWL Agent', 'Gemini AI Decision Engine', 'Swap Executor', 'Casper Smart Contract', 'Audit Dashboard'].map((step, idx, arr) => (
              <React.Fragment key={idx}>
                <div className="card" style={{ padding: '1rem 3rem', minWidth: '300px', fontWeight: 600 }}>
                  {step}
                </div>
                {idx < arr.length - 1 && (
                  <motion.div animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 2, repeat: Infinity }}>
                    <ArrowRight size={24} style={{ transform: 'rotate(90deg)', color: 'var(--border-color)' }} />
                  </motion.div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      <footer style={{ padding: '4rem 2rem', textAlign: 'center', borderTop: '1px solid var(--border-color)', marginTop: 'auto' }}>
        <div style={{ fontWeight: 700, fontSize: '1.25rem', marginBottom: '1rem' }}>OWL</div>
        <p className="text-secondary" style={{ marginBottom: '2rem' }}>Autonomous AI Trading Agent for Casper</p>
        <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
          Launch Dashboard
        </button>
      </footer>
    </div>
  );
}
