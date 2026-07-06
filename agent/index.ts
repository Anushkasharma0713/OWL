import 'dotenv/config';
import express from 'express';
import { CasperMCPClient } from './mcp-client';
import { X402Client } from './x402-client';
import { ContractClient } from './contract-client';
import { DecisionEngine } from './decision-engine';
import { log, agentAction, getLogHistory, getTxHistory } from './logger';
import cors from 'cors';

const app = express();
app.use(cors());

const PORT = process.env.DASHBOARD_PORT || 3001;

// Initialize clients
const mcp = new CasperMCPClient(
  process.env.MCP_SERVER_URL || '',
  process.env.CSPR_TRADE_MCP_URL || ''
);

const x402 = new X402Client(
  process.env.ACCOUNT_PRIVATE_KEY || '', // We won't strictly use this if we use path, but keeping API compatible.
  process.env.ACCOUNT_PUBLIC_KEY || '',
  process.env.CASPER_NODE_URL || '',
  process.env.CASPER_CHAIN_NAME || '',
  process.env.X402_FACILITATOR_URL || ''
);

// We assume if private key is not in env, we pass the path
const pkHexOrPath = process.env.ACCOUNT_PRIVATE_KEY || process.env.ACCOUNT_PRIVATE_KEY_PATH || '';
const contract = new ContractClient(
  process.env.CASPER_NODE_URL || '',
  process.env.CASPER_CHAIN_NAME || '',
  process.env.ACCOUNT_PUBLIC_KEY || '',
  pkHexOrPath,
  !process.env.ACCOUNT_PRIVATE_KEY // true if we used path
);

const engine = new DecisionEngine(process.env.GEMINI_API_KEY || '');
const auditContractHash = process.env.AUDIT_LOG_CONTRACT_HASH || '';
const pubKey = process.env.ACCOUNT_PUBLIC_KEY || '';

// SSE setup
let clients: express.Response[] = [];

app.get('/api/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  
  clients.push(res);
  
  // Send initial state
  res.write(`data: ${JSON.stringify({ type: 'init', logs: getLogHistory(), txs: getTxHistory() })}\n\n`);
  
  req.on('close', () => {
    clients = clients.filter(c => c !== res);
  });
});

// Helper to broadcast to SSE clients
function broadcast(event: any) {
  const data = `data: ${JSON.stringify(event)}\n\n`;
  clients.forEach(c => c.write(data));
}

// Intercept logs to broadcast them
const originalLog = console.log;
console.log = (...args: any[]) => {
  originalLog(...args);
  broadcast({ type: 'log', data: args.join(' ') });
};

async function agentLoop() {
  log('info', '--- Starting Agent Loop Cycle ---');
  try {
    // 1. Fetch balance
    const balance = await mcp.getAccountBalance(pubKey);
    log('info', 'Fetched wallet balance', balance);

    // 2. Mock x402 API call for market data
    // In a real scenario we'd use `x402.request(process.env.PAID_DATA_API_URL)`
    const marketData = {
      CSPR: { price_usd: 0.035, trend: -2.1 },
      USDC: { price_usd: 1.0, trend: 0.0 }
    };
    log('info', 'Fetched market data (mocked x402)', marketData);

    // 3. Make Decision
    const decision = await engine.analyzeMarketData(marketData, balance);
    
    // 4. Execute Swap & Log
    if (decision.action === 'SWAP') {
      log('info', 'Executing Swap via MCP...');
      // Simulated Swap for demo
      // const swapRes = await mcp.executeSwap(decision.tokenIn, decision.tokenOut, decision.amount);
      const mockTxHash = `tx-${Date.now().toString(16)}`;
      
      log('info', 'Swap complete. Logging to smart contract...', { mockTxHash });
      const deployHash = await contract.logDecision(
        auditContractHash,
        decision.decisionId,
        decision.action,
        decision.tokenIn,
        decision.tokenOut,
        decision.amount,
        decision.reason,
        mockTxHash
      );
      
      broadcast({
        type: 'decision',
        data: {
          ...decision,
          deployHash,
          timestamp: new Date().toISOString()
        }
      });
    } else {
      log('info', 'Decision is HOLD. No swap executed.');
      broadcast({
        type: 'decision',
        data: {
          ...decision,
          deployHash: null,
          timestamp: new Date().toISOString()
        }
      });
    }

  } catch (error) {
    log('error', 'Agent loop error', { error: String(error) });
  }

  log('info', '--- End Agent Loop Cycle ---\n');
}

app.listen(PORT, () => {
  log('info', `Dashboard API & SSE Server running on port ${PORT}`);
  
  // Run loop every 30 seconds
  agentLoop();
  setInterval(agentLoop, 30000);
});
