import axios from 'axios';
import { log, agentAction } from './logger';

export interface DecisionResult {
  decisionId: string;
  action: 'SWAP' | 'HOLD';
  tokenIn: string;
  tokenOut: string;
  amount: string;
  reason: string;
}

export class DecisionEngine {
  private apiKey: string;
  private endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async analyzeMarketData(priceData: any, balanceData: any): Promise<DecisionResult> {
    log('info', 'Analyzing market data with Gemini AI...');
    
    const prompt = `
You are an autonomous trading agent operating on the Casper network.
Here is the latest market data:
${JSON.stringify(priceData, null, 2)}

Here is your current wallet balance:
${JSON.stringify(balanceData, null, 2)}

Based on this data, decide whether to SWAP or HOLD.
If the price of CSPR has dropped and you have sufficient stablecoins, you might buy. If CSPR has spiked, you might sell.
Respond ONLY with a valid JSON object matching this schema:
{
  "action": "SWAP" or "HOLD",
  "tokenIn": "CSPR" or "USDC",
  "tokenOut": "USDC" or "CSPR",
  "amount": "string of amount in motes (e.g. 5000000000)",
  "reason": "short explanation of the decision"
}
`;

    try {
      const response = await axios.post(`${this.endpoint}?key=${this.apiKey}`, {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: "application/json"
        }
      });

      const text = response.data.candidates[0].content.parts[0].text;
      const parsed = JSON.parse(text);
      
      const result: DecisionResult = {
        decisionId: `dec-${Date.now()}`,
        action: parsed.action,
        tokenIn: parsed.tokenIn || '',
        tokenOut: parsed.tokenOut || '',
        amount: parsed.amount || '0',
        reason: parsed.reason || 'AI decision'
      };

      agentAction(`AI Decision: ${result.action}`, { reason: result.reason });
      return result;

    } catch (e) {
      log('error', 'Gemini AI evaluation failed. Defaulting to HOLD.', { error: String(e) });
      return {
        decisionId: `dec-${Date.now()}`,
        action: 'HOLD',
        tokenIn: '',
        tokenOut: '',
        amount: '0',
        reason: 'Error connecting to AI'
      };
    }
  }
}
