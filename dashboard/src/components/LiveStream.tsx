import { useEffect, useState, useRef } from 'react';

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
    if (ev.type === 'decision') {
      const dec = ev.content;
      return (
        <div key={ev.id} className="log-item decision">
          <div className="log-header">
            <span>AI Decision Engine</span>
            <span>{new Date(ev.timestamp).toLocaleTimeString()}</span>
          </div>
          <div className="log-title">
            <span className={`badge ${dec.action === 'HOLD' ? 'hold' : ''}`}>{dec.action}</span>
            {' '} {dec.action === 'SWAP' && `${dec.tokenIn} → ${dec.tokenOut}`}
          </div>
          <p>{dec.reason}</p>
          {dec.deployHash && (
            <div className="tx-hash">🔗 Contract Tx: {dec.deployHash}</div>
          )}
        </div>
      );
    }
    
    if (ev.type === 'tx') {
      const tx = ev.content;
      return (
        <div key={ev.id} className="log-item tx">
           <div className="log-header">
            <span>Blockchain Interaction</span>
            <span>{new Date(ev.timestamp).toLocaleTimeString()}</span>
          </div>
          <div className="log-title">{tx.action} {tx.amount && `(${tx.amount} motes)`}</div>
          <div className="tx-hash">{tx.txHash || tx.hash}</div>
        </div>
      );
    }
    
    // Fallback for general logs
    const logStr = typeof ev.content === 'string' ? ev.content : JSON.stringify(ev.content);
    return (
      <div key={ev.id} className="log-item">
        <div className="log-header">
          <span>System Log</span>
          <span>{new Date(ev.timestamp).toLocaleTimeString()}</span>
        </div>
        <div>{logStr}</div>
      </div>
    );
  };

  return (
    <div className="card glass-panel">
      <h2>
        <div style={{
          width: '10px', 
          height: '10px', 
          borderRadius: '50%', 
          backgroundColor: connected ? 'var(--accent-green)' : 'var(--text-tertiary)',
          display: 'inline-block'
        }} />
        Live Event Stream
      </h2>
      <div className="feed-container">
        {events.length === 0 && (
          <div className="log-item" style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
            Waiting for events...
          </div>
        )}
        {events.map(renderEvent)}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
