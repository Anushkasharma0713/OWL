import { exec } from "child_process";
import { promisify } from "util";
import { log, txLog } from "./logger";

const execAsync = promisify(exec);

export class ContractClient {
  constructor() {}

  async logDecision(
  contractHash: string,
  decisionId: string,
  action: string,
  tokenIn: string,
  tokenOut: string,
  amount: string,
  reason: string,
  txHash: string
): Promise<string> {

  const cmd = `
export AUDIT_LOG_CONTRACT_HASH=${contractHash}
cd ~/projects/owl/contracts
cargo run --bin demo_log_decision --features livenet -- \
"${action}" \
"${tokenIn}" \
"${tokenOut}" \
${amount} \
"${reason}" \
"${txHash}"
`;

  log("info", "Executing Rust contract call...");

  try {
    const { stdout, stderr } = await execAsync(cmd, {
      shell: "/bin/bash",
    });

    console.log(stdout);

    if (stderr) {
      console.error(stderr);
    }

    txLog(txHash, "log_decision", amount);

    return txHash;
  } catch (e) {
    log("error", "Rust contract execution failed", {
      error: String(e),
    });

    throw e;
  }
}
}
