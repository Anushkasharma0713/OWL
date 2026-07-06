import 'dotenv/config';
import * as fs from 'fs';
import * as path from 'path';
import {
  Args,
  Key,
  CLValue,
  Deploy,
  DeployHeader,
  ExecutableDeployItem,
  HttpHandler,
  KeyAlgorithm,
  PrivateKey,
  RpcClient,
} from 'casper-js-sdk';
import { log } from '../agent/logger';

const ROOT = process.cwd();
const WASM_PATH = path.join(ROOT, 'contracts', 'wasm', 'AuditLog.wasm');
const CONTRACTS_JSON = path.join(ROOT, 'contracts.json');
const DEPLOY_PAYMENT_MOTES = '150000000000'; // 150 CSPR

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing env: ${name}`);
  return value;
}

async function deploy(): Promise<void> {
  const nodeUrl = requireEnv('CASPER_NODE_URL');
  const chainName = requireEnv('CASPER_CHAIN_NAME');
  const pemRelPath = requireEnv('ACCOUNT_PRIVATE_KEY_PATH');

  if (!fs.existsSync(WASM_PATH)) {
    throw new Error(
      `WASM not found at ${WASM_PATH}. Run "cd contracts && cargo odra build -b casper" first.`,
    );
  }

  const pemPath = path.join(ROOT, pemRelPath);
  const pemContent = fs.readFileSync(pemPath, 'utf8');
  const privateKey = PrivateKey.fromPem(pemContent, KeyAlgorithm.SECP256K1);
  const publicKey = privateKey.publicKey;

  const wasmBytes = fs.readFileSync(WASM_PATH);

  // AuditLog::init(owner: Address) — pass our own account as owner
  const runtimeArgs = Args.fromMap({
    owner: CLValue.newCLKey(Key.newKey(publicKey.accountHash().toPrefixedString())),
  });

  const header = DeployHeader.default();
  header.account = publicKey;
  header.chainName = chainName;

  const payment = ExecutableDeployItem.standardPayment(DEPLOY_PAYMENT_MOTES);
  const session = ExecutableDeployItem.newModuleBytes(wasmBytes, runtimeArgs);
  const deployObj = Deploy.makeDeploy(header, payment, session);
  deployObj.sign(privateKey);

  const deployHash = deployObj.hash.toHex();
  log('info', 'Submitting AuditLog contract deploy', { deployHash, wasmBytes: wasmBytes.length });

  const rpcUrl = nodeUrl.endsWith('/rpc') ? nodeUrl : `${nodeUrl.replace(/\/$/, '')}/rpc`;
  const rpc = new RpcClient(new HttpHandler(rpcUrl));
  await rpc.putDeploy(deployObj);

  fs.writeFileSync(
    CONTRACTS_JSON,
    JSON.stringify(
      { deployHash, wasmPath: WASM_PATH, chainName, deployedAt: new Date().toISOString() },
      null,
      2,
    ),
  );

  console.log('\nDeploy submitted:', deployHash);
  console.log('Track it at: https://testnet.cspr.live/deploy/' + deployHash);
  console.log('\nOnce status shows "Success", open your account page on cspr.live,');
  console.log('find the new Named Key for the contract, and copy the contract hash');
  console.log('into your .env as AUDIT_LOG_CONTRACT_HASH.');
}

deploy().catch((error) => {
  log('error', 'Contract deploy failed', { error: String(error) });
  process.exit(1);
});
