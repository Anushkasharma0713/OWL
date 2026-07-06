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
    contract.log_decision(
        "SWAP".to_string(),
        "CSPR".to_string(),
        "sCSPR".to_string(),
        1_000_000,
        "Demo: price below buy threshold".to_string(),
        "demo-tx-hash".to_string(),
    );

    let count = contract.get_count();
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
