use odra::prelude::*;
use odra::types::Mapping;

#[odra::module]
pub struct AuditLog {
    owner: odra::UninitializedState<Address>,
    decisions: Mapping<u64, Decision>,
    count: odra::UninitializedState<u64>,
}

#[odra::odra_type]
pub struct Decision {
    pub decision_id: String,
    pub action: String,
    pub token_in: String,
    pub token_out: String,
    pub amount: u64,
    pub reason: String,
    pub tx_hash: String,
    pub timestamp: u64,
}
