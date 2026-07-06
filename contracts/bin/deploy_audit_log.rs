//! Deploys the AuditLog contract to Casper livenet/testnet.
use odra::host::Deployer;
use odra::prelude::Addressable;
use contracts::audit_log::{AuditLog, AuditLogInitArgs};

fn main() {
    let env = odra_casper_livenet_env::env();
    let owner = env.caller();

    env.set_gas(400_000_000_000u64);
    let contract = AuditLog::deploy(&env, AuditLogInitArgs { owner });

    println!("AuditLog deployed at: {}", contract.address().to_string());
}
