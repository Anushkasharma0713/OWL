import 'dotenv/config';
import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import {
  Args,
  CLValue,
  Deploy,
  DeployHeader,
  ExecutableDeployItem,
  HttpHandler,
  KeyAlgorithm,
  PrivateKey,
  PublicKey,
  RpcClient,
} from 'casper-js-sdk';
import { log } from '../agent/logger';

const ROOT = process.cwd();
const CONTRACTS_DIR = path.join(ROOT, 'contracts');
const DIST_DIR = path.join(ROOT, 'dist');
const WASM_PATH = path.join(DIST_DIR, 'audit_log.wasm');
const CONTRACTS_JSON = path.join(ROOT, 'contracts.json');
const DEPLOY_PAYMENT_MOTES = '50000000000';

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing env: ${name}`);
  return value;
}

function buildWasm(): void {
  fs.mkdirSync(DIST_DIR, { recursive: true });

  log('info', 'Compiling Odra contract to WASM');
  try {
    execSync('cargo odra build -c audit_log --output ../dist/audit_log.wasm', {
      cwd: CONTRACTS_DIR,
      stdio: 'inherit',
    });
  } catch {
    execSync('cargo odra build -c audit_log', {
      cwd: CONTRACTS_DIR,
      stdio: 'inherit',
    });

    const defaultWasm = path.join(CONTRACTS_DIR, 'wasm', 'audit_log.wasm');
    if (!fs.existsSync(defaultWasm)) {
      throw new Error(`WASM not found at ${defaultWasm}. Install cargo-odra and retry.`);
    }
    fs.copyFileSync(defaultWasm, WASM_PATH);
  }

  if (!fs.existsSync(WASM_PATH)) {
    throw new Error(`WASM output missing at ${WASM_PATH}`);
  }
}

async function deploy(): Promise<void> {
  const nodeUrl = requireEnv('CASPER_NODE_URL');
  const chainName = requireEnv('CASPER_CHAIN_NAME');
  const publicKeyHex = requireEnv('ACCOUNT_PUBLIC_KEY');
  const privateKeyHex = requireEnv('ACCOUNT_PRIVATE_KEY');

  buildWasm();

  const wasmBytes = fs.readFileSync(WASM_PATH);
  const privateKey = PrivateKey.fromHex(privateKeyHex, KeyAlgorithm.ED25519);
  const publicKey = PublicKey.fromHex(publicKeyHex);

  const runtimeArgs = Args.fromMap({
    owner: CLValue.newCLPublicKey(publicKey),
  });

  const header = DeployHeader.default();
  header.account = publicKey;
  header.chainName = chainName;

  const payment = ExecutableDeployItem.standardPayment(DEPLOY_PAYMENT_MOTES);
  const session = ExecutableDeployItem.newModuleBytes(wasmBytes, runtimeArgs);
  const deploy = Deploy.makeDeploy(header, payment, session);
  deploy.sign(privateKey);

  const deployHash = deploy.hash.toHex();
  log('info', 'Submitting contract deploy', { deployHash, wasmBytes: wasmBytes.length });

  const rpcUrl = nodeUrl.endsWith('/rpc') ? nodeUrl : `${nodeUrl.replace(/\/$/, '')}/rpc`;
  const rpc = new RpcClient(new HttpHandler(rpcUrl));
  await rpc.putDeploy(deploy);

  const record = {
    deployHash,
    contractHash: null as string | null,
    wasmPath: WASM_PATH,
    chainName,
    deployedAt: new Date().toISOString(),
  };

  fs.writeFileSync(CONTRACTS_JSON, JSON.stringify(record, null, 2));
  fs.writeFileSync(
    path.join(ROOT, '.env.local'),
    `AUDIT_LOG_DEPLOY_HASH=${deployHash}\nAUDIT_LOG_WASM_PATH=${WASM_PATH}\n`,
  );

  console.log('\nDeploy submitted:', deployHash);
  console.log('Verify at: https://testnet.cspr.live/deploy/', deployHash);
  console.log('Saved to:', CONTRACTS_JSON);
  console.log('Note the contract hash from the explorer after success (needed for Phase 5).');
}

deploy().catch((error) => {
  log('error', 'Contract deploy failed', { error: String(error) });
  process.exit(1);
});
