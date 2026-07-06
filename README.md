# 🦉 OWL — Autonomous AI DeFi Agent on Casper

> Autonomous AI that watches the market, thinks independently, and executes on-chain actions transparently on the Casper Network.

---

## 🚀 Project Overview

OWL is an autonomous AI agent that operates as an independent economic actor on the Casper blockchain.

It continuously:

- Monitors crypto market conditions  
- Pays for premium data using x402 micropayments  
- Makes trading decisions using an AI decision engine  
- Executes swaps via CSPR.trade MCP  
- Logs every action on-chain via Odra smart contracts  
- Streams live activity to a dashboard in real-time  

---

## 🧠 Core Idea

> An AI agent that doesn’t just think — it acts, pays, trades, and proves everything on-chain.

---

## ⚙️ System Architecture

```
Market Data API (x402 Paid)
          ↓
   OWL Agent (Node.js)
          ↓
Decision Engine (AI Logic)
          ↓
MCP Servers (Casper + CSPR.trade)
          ↓
Casper Blockchain (Transactions)
          ↓
Odra Smart Contract (Audit Log)
          ↓
React Dashboard (Live SSE Feed)
```

---

## 🧩 Tech Stack

- **Blockchain:** Casper Network (Testnet/Mainnet)
- **Micropayments:** x402 Protocol
- **AI Agent Runtime:** Node.js (TypeScript)
- **Blockchain Access:** MCP Servers (Casper + CSPR.trade)
- **Smart Contracts:** Odra Framework (Rust)
- **Streaming:** SSE (Server-Sent Events)
- **Dashboard:** React + Vite
- **Testing:** Jest + Rust tests (Odra)

---

## 🤖 What OWL Does

- Fetches paid market data (x402)
- Analyzes price conditions
- Decides: BUY / SELL / HOLD
- Executes swaps via MCP
- Pays fees autonomously
- Logs decisions on-chain (Odra contract)
- Streams everything to dashboard

---

## 📡 Live Agent Behavior Example

```
[INFO] Price fetched: $0.0212 (paid via x402)
[AGENT] Decision: SWAP
Reason: Price below buy threshold
[MCP] Swap quote received
[MCP] Swap executed → tx: abc123...
[CHAIN] Decision logged → contract
```

---

## 📜 Smart Contract (Audit Trail)

All agent actions are permanently recorded on-chain:

```rust
AgentDecision {
  decision_id,
  action,
  token_in,
  token_out,
  amount,
  reason,
  tx_hash,
  timestamp
}
```

### Functions

- `log_decision()`
- `get_decision(id)`
- `get_latest(n)`
- `get_count()`

---

## 🖥️ Dashboard

Live interface shows:

- Agent status (RUNNING / SKIP / SWAP)
- Real-time decision feed
- Transaction history
- On-chain verification links

---

## 🧪 Running the Project

### 1. Install dependencies
```bash
npm install
```

### 2. Setup wallet
```bash
npx ts-node scripts/setup-wallet.ts
```

### 3. Start agent
```bash
npx ts-node agent/index.ts
```

### 4. Start dashboard
```bash
cd dashboard
npm install
npm run dev
```

---

## 🧾 Environment Variables

```env
CASPER_NODE_URL=http://65.109.17.100:7777
CASPER_CHAIN_NAME=casper-test
ACCOUNT_PUBLIC_KEY=
ACCOUNT_PRIVATE_KEY=

CSPR_CLOUD_API_KEY=
MCP_SERVER_URL=https://mcp.casper.network
CSPR_TRADE_MCP_URL=https://mcp.cspr.trade
X402_FACILITATOR_URL=https://x402.casper.network
PAID_DATA_API_URL=

DASHBOARD_PORT=3001
```

---

## 🧠 Key Innovation

### 1. Autonomous Financial Agent
No human intervention required after startup.

### 2. Pay-per-Request Intelligence (x402)
Agent pays only for data it uses.

### 3. On-chain Verifiable AI
Every decision is stored in a smart contract.

### 4. MCP-based Blockchain Execution
Natural language → on-chain actions.

---

## 🧪 Testing

```bash
npm test
cd contracts && cargo test
```

---

## 📊 Proof of Activity (Testnet)

- **Swap Execution:**  
https://testnet.cspr.live/transaction/c3146ab7892a41856f8ccb25f83c876e2fbbdd7f2f8ed45ffa5c0fc459841375  

- **Contract Deploy:**  
https://testnet.cspr.live/contract-package/2233859731edc1a7624921b0b0f326c8a5b61984b8c0de10b53910258b144dbd  

---

## 🎥 Demo Video

🎬 https://youtube.com/watch?v=YOUR_DEMO_VIDEO

---

## 🏆 Built For

Casper Agentic Buildathon 2026  
DoraHacks #2202 — $150,000 Prize Pool  

---

## 📌 Vision

Building a world where AI agents become independent economic participants — transparent, accountable, and unstoppable.

---

## 🦉 Final Statement

OWL is not just an AI assistant.  
It is an autonomous financial actor living on-chain.
