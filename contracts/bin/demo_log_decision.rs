//! Calls log_decision on the already-deployed AuditLog contract, then
//! reads the count and the decision back to prove the round trip works.
use std::str::FromStr;
use odra::host::HostRefLoader;
use odra::prelude::Address;
use contracts::audit_log::AuditLog;

fn main() {
    let env = odra_casper_livenet_env::env();

    let contract_hash = std::env::var("AUDIT_LOG_CONTRACT_HASH")
        .expect("Set AUDIT_LOG_CONTRACT_HASH env var to the deployed contract address");
    let address = Address::from_str(&contract_hash)
        .expect("Could not parse AUDIT_LOG_CONTRACT_HASH as an Address");

    let mut contract = AuditLog::load(&env, address);

    env.set_gas(3_000_000_000u64);
    let args: Vec<String> = std::env::args().collect();

if args.len() != 7 {
    panic!(
        "Usage: demo_log_decision ACTION TOKEN_IN TOKEN_OUT AMOUNT REASON TX_HASH"
    );
}

let action = args[1].clone();
let token_in = args[2].clone();
let token_out = args[3].clone();
let amount: u64 = args[4]
    .parse()
    .expect("Amount must be a number");
let reason = args[5].clone();
let tx_hash = args[6].clone();

contract.log_decision(
    action,
    token_in,
    token_out,
    amount,
    reason,
    tx_hash,
);    let count = contract.get_count();
    println!("Total decisions logged: {}", count);

    let latest = contract.get_latest(1);
    for decision in latest {
        println!(
            "Decision #{}: {} {} -> {} amount={} reason=\"{}\"",
            decision.decision_id,
            decision.action,
            decision.token_in,
            decision.token_out,
            decision.amount,
            decision.reason
        );
    }
}
