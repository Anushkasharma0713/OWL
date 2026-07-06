import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Link as LinkIcon, Activity, AlertCircle, RefreshCw } from 'lucide-react';

export interface FeedEvent {
  id: string;
  type: 'log' | 'agent' | 'tx' | 'decision';
  content: any;
  timestamp: string;
}

export default function LiveStream() {
  const [events, setEvents] = useState<FeedEvent[]>([]);
  const [connected, setConnected] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sse = new EventSource('http://localhost:3001/api/stream');
    
    sse.onopen = () => setConnected(true);
    sse.onerror = () => setConnected(false);
    
    sse.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        if (data.type === 'init') {
          const initEvents: FeedEvent[] = [];
          data.logs.forEach((log: any, i: number) => {
            initEvents.push({ id: `init-log-${i}`, type: log.type || 'log', content: log, timestamp: log.timestamp });
          });
          data.txs.forEach((tx: any, i: number) => {
            initEvents.push({ id: `init-tx-${i}`, type: 'tx', content: tx, timestamp: tx.timestamp });
          });
          initEvents.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
          setEvents(initEvents);
        } else {
          setEvents(prev => [...prev, {
            id: `evt-${Date.now()}-${Math.random()}`,
            type: data.type,
            content: data.data || data,
            timestamp: new Date().toISOString()
          }].slice(-50)); // keep last 50
        }
      } catch (err) {
        console.error('Failed to parse SSE data', err);
      }
    };

    return () => sse.close();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [events]);

  const renderEvent = (ev: FeedEvent) => {
    const timeStr = new Date(ev.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    if (ev.type === 'decision') {
      const dec = ev.content;
      return (
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="timeline-item" key={ev.id}>
          <div className="timeline-icon decision"><Bot size={14} className="text-green" /></div>
          <div className="log-content">
            <div className="flex justify-between items-center" style={{ marginBottom: '0.75rem' }}>
              <div className="flex items-center gap-2">
                <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>AI Decision</span>
                <span className={`badge ${dec.action === 'BUY' ? 'badge-green' : dec.action === 'SWAP' ? 'badge-blue' : 'badge-gray'}`}>
                  {dec.action}
                </span>
              </div>
              <span className="text-secondary" style={{ fontSize: '0.75rem' }}>{timeStr}</span>
            </div>
            
            <p className="text-primary" style={{ fontSize: '0.95rem', marginBottom: '0.5rem' }}>
              {dec.reason}
            </p>
            
            {dec.action === 'SWAP' && dec.tokenIn && dec.tokenOut && (
              <div className="flex items-center gap-2" style={{ fontSize: '0.875rem', marginTop: '0.5rem', fontWeight: 500 }}>
                <RefreshCw size={14} className="text-secondary" /> 
                {dec.tokenIn} → {dec.tokenOut} ({dec.amount} motes)
              </div>
            )}
            
            {dec.deployHash && (
              <div className="tx-hash flex items-center gap-2">
                <LinkIcon size={12} /> {dec.deployHash}
              </div>
            )}
          </div>
        </motion.div>
      );
    }
    
    if (ev.type === 'tx') {
      const tx = ev.content;
      return (
        <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="timeline-item" key={ev.id}>
          <div className="timeline-icon tx"><LinkIcon size={12} className="text-blue" /></div>
          <div className="log-content" style={{ backgroundColor: 'var(--bg-secondary)', border: 'none' }}>
            <div className="flex justify-between items-center" style={{ marginBottom: '0.25rem' }}>
              <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>Blockchain Transaction</span>
              <span className="text-secondary" style={{ fontSize: '0.75rem' }}>{timeStr}</span>
            </div>
            <div style={{ fontSize: '0.875rem' }}>{tx.action} {tx.amount && `(${tx.amount})`}</div>
            <div className="tx-hash">{tx.txHash || tx.hash}</div>
          </div>
        </motion.div>
      );
    }
    
    // General system log
    const logStr = typeof ev.content === 'string' ? ev.content : JSON.stringify(ev.content);
    return (
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="timeline-item" key={ev.id}>
        <div className="timeline-icon" style={{ borderColor: 'var(--border-light)' }}>
          <Activity size={10} className="text-secondary" />
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', paddingTop: '2px' }}>
          <span style={{ marginRight: '0.5rem' }}>{timeStr}</span> 
          {logStr.replace(/\[\d{4}-\d{2}-\d{2}T.*?Z\]\s*\[.*?\]\s*/g, '') /* strip raw timestamp prefix */}
        </div>
      </motion.div>
    );
  };

  return (
    <div className="card h-full flex flex-col">
      <div className="flex justify-between items-center" style={{ marginBottom: '1.5rem' }}>
        <h3>Live Event Feed</h3>
        <div className="flex items-center gap-2">
          <div style={{ 
            width: '8px', height: '8px', borderRadius: '50%', 
            backgroundColor: connected ? 'var(--accent-green)' : 'var(--warning)',
            boxShadow: connected ? '0 0 0 4px var(--accent-green-bg)' : '0 0 0 4px var(--warning-bg)'
          }} />
          <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
            {connected ? 'Connected' : 'Connecting...'}
          </span>
        </div>
      </div>
      
      <div className="feed-container" style={{ flex: 1 }}>
        <AnimatePresence>
          {events.length === 0 && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-full gap-4 text-secondary"
            >
              <AlertCircle size={32} style={{ opacity: 0.3 }} />
              <p>Waiting for network events...</p>
            </motion.div>
          )}
          {events.map(renderEvent)}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
