import https from "https";
import axios from 'axios';
import { agentAction, log } from './logger';

export interface AccountBalance {
  balance: string;
  staked: string;
  delegations: number;
  transfers: number;
}

export interface Transaction {
  hash: string;
  type: string;
  amount: string;
  timestamp: string;
  status: string;
}

export interface TxResult {
  tx_hash: string;
  status: string;
}

export interface ContractStateValue {
  value: unknown;
  type: string;
}

export interface SwapQuote {
  amount_out: string;
  price_impact: string;
  route: string;
  min_received: string;
}

export interface SwapResult {
  tx_hash: string;
  amount_out: string;
  fee: string;
}

export class MCPError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MCPError';
  }
}

export class CasperMCPClient {
  constructor(
    private casperMCPUrl: string,
    private csprTradeMCPUrl: string,
  ) {}

  async getAccountBalance(publicKey: string): Promise<AccountBalance> {
    return this.callMCP(this.casperMCPUrl, 'GetAccountBalance', {
      public_key: publicKey,
    });
  }

  async getTransactionHistory(publicKey: string, limit = 10): Promise<Transaction[]> {
    return this.callMCP(this.casperMCPUrl, 'GetTransactionHistory', {
      public_key: publicKey,
      limit,
    });
  }

  async submitTransaction(signedDeploy: string): Promise<TxResult> {
    return this.callMCP(this.casperMCPUrl, 'SubmitTransaction', {
      signed_deploy: signedDeploy,
    });
  }

  async getContractState(contractHash: string, key: string): Promise<ContractStateValue> {
    return this.callMCP(this.casperMCPUrl, 'GetContractState', {
      contract_hash: contractHash,
      key,
    });
  }

  async getSwapQuote(
    tokenIn: string,
    tokenOut: string,
    amount: string,
  ): Promise<SwapQuote> {
    return this.callMCP(this.csprTradeMCPUrl, 'get_quote', {
      token_in: tokenIn,
      token_out: tokenOut,
      amount,
      type: 'exact_in',
    });
  }

  async executeSwap(
    tokenIn: string,
    tokenOut: string,
    amount: string,
    slippage = 0.5,
  ): Promise<SwapResult> {
    return this.callMCP(this.csprTradeMCPUrl, 'execute_swap', {
      token_in: tokenIn,
      token_out: tokenOut,
      amount,
      slippage,
    });
  }

  private async callMCP(baseUrl: string, toolName: string, args: object): Promise<any> {
    log('info', 'MCP call started', { baseUrl, toolName, args });

    const response = await axios.post(
    baseUrl,
    {
        jsonrpc: "2.0",
        method: "tools/call",
        params: {
            name: toolName,
            arguments: args
        },
        id: 1
    },
    {
        headers: {
            "Content-Type": "application/json"
        },
        httpsAgent: new https.Agent({
            rejectUnauthorized: false
        })
    }
);

    const body = response.data;

    if (body.error) {
      const message = body.error.message || 'MCP request failed';
      log('error', 'MCP call failed', { toolName, error: message });
      throw new MCPError(message);
    }

    agentAction('MCP call succeeded', {
      toolName,
      summary: typeof body.result === 'object' ? Object.keys(body.result) : body.result,
    });

    return body.result;
  }
}
