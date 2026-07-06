import 'dotenv/config';
import { CasperMCPClient } from '../agent/mcp-client';
import { log } from '../agent/logger';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing env: ${name}`);
  return value;
}

async function main(): Promise<void> {
  const publicKey = requireEnv('ACCOUNT_PUBLIC_KEY');
  const client = new CasperMCPClient(
    requireEnv('MCP_SERVER_URL'),
    requireEnv('CSPR_TRADE_MCP_URL'),
  );

  log('info', 'Example 1: GetAccountBalance');
  const balance = await client.getAccountBalance(publicKey);
  console.log(balance);

  log('info', 'Example 2: GetTransactionHistory');
  const history = await client.getTransactionHistory(publicKey, 5);
  console.log(history);

  log('info', 'Example 3: GetSwapQuote');
  const quote = await client.getSwapQuote('CSPR', 'sCSPR', '1000000000');
  console.log(quote);

  log('info', 'Example 4: GetContractState (placeholder hash/key)');
  try {
    const state = await client.getContractState('contract-hash-example', 'total_supply');
    console.log(state);
  } catch (error) {
    log('warn', 'GetContractState skipped or failed', { error: String(error) });
  }
}

main().catch((err) => {
  log('error', 'MCP example script failed', { error: String(err) });
  process.exit(1);
});
