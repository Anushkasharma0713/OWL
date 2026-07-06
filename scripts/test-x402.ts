import 'dotenv/config';
import { X402Client } from '../agent/x402-client';
import { log } from '../agent/logger';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing env: ${name}`);
  return value;
}

async function main(): Promise<void> {
  const url = requireEnv('PAID_DATA_API_URL');
  const client = new X402Client(
    requireEnv('ACCOUNT_PRIVATE_KEY'),
    requireEnv('ACCOUNT_PUBLIC_KEY'),
    requireEnv('CASPER_NODE_URL'),
    requireEnv('CASPER_CHAIN_NAME'),
    requireEnv('X402_FACILITATOR_URL'),
  );

  log('info', 'Starting x402 end-to-end test', { url });
  const result = await client.request(url);

  log('info', 'Final response received', { data: result.data });
  if (result.paymentTxHash) {
    console.log('\nPayment tx hash:', result.paymentTxHash);
    console.log('Verify at: https://testnet.cspr.live/deploy/', result.paymentTxHash);
  }
}

main().catch((err) => {
  log('error', 'x402 test failed', { error: String(err) });
  process.exit(1);
});
