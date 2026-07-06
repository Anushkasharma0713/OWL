import * as fs from 'fs';
import * as path from 'path';
import { PrivateKey, KeyAlgorithm } from 'casper-js-sdk';
import { log } from '../agent/logger';

const WALLET_FILE = path.join(process.cwd(), 'wallet.json');

function main(): void {
  const privateKey = PrivateKey.generate(KeyAlgorithm.ED25519);
  const publicKey = privateKey.publicKey;

  const publicKeyHex = publicKey.toHex();
  const privateKeyHex = Buffer.from(privateKey.toBytes()).toString('hex');
  const accountHash = publicKey.accountHash().toPrefixedString();

  const wallet = {
    publicKey: publicKeyHex,
    privateKey: privateKeyHex,
    accountHash,
    createdAt: new Date().toISOString(),
  };

  fs.writeFileSync(WALLET_FILE, JSON.stringify(wallet, null, 2));

  log('info', 'New Ed25519 wallet generated');
  console.log('\nPublic key (hex):', publicKeyHex);
  console.log('Account hash (for faucet):', accountHash);
  console.log('\nSaved to:', WALLET_FILE);
  console.log('\nNext steps:');
  console.log('1. Go to https://testnet.cspr.live/tools/faucet');
  console.log('2. Paste the account hash above and request test CSPR');
  console.log('3. Copy keys from wallet.json into your .env file');
}

main();
