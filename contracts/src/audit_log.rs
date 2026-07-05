use alloc::string::String;
use alloc::vec::Vec;

use odra::prelude::*;

#[odra::odra_type]
pub struct AgentDecision {
    pub decision_id: u64,
    pub action: String,
    pub token_in: String,
    pub token_out: String,
    pub amount: String,
    pub reason: String,
    pub tx_hash: String,
    pub timestamp: u64,
}

#[odra::odra_error]
pub enum Error {
    NotOwner = 1,
    DecisionNotFound = 2,
}

#[odra::module(errors = Error)]
pub struct AuditLog {
    decisions: Mapping<u64, AgentDecision>,
    decision_count: Var<u64>,
    owner: Var<Option<Address>>,
}

#[odra::module]
impl AuditLog {
    pub fn init(&mut self, owner: Address) {
        self.owner.set(Some(owner));
        self.decision_count.set(0);
    }

    pub fn log_decision(
        &mut self,
        action: String,
        token_in: String,
        token_out: String,
        amount: String,
        reason: String,
        tx_hash: String,
    ) {
        self.assert_owner();

        let decision_id = self.decision_count.get_or_default() + 1;

        let decision = AgentDecision {
            decision_id,
            action,
            token_in,
            token_out,
            amount,
            reason,
            tx_hash,
            timestamp: self.env().get_block_time(),
        };

        self.decisions.set(&decision_id, decision);
        self.decision_count.set(decision_id);
    }

    pub fn get_decision(&self, id: u64) -> AgentDecision {
        match self.decisions.get(&id) {
            Some(decision) => decision,
            None => self.env().revert(Error::DecisionNotFound),
        }
    }
    pub fn get_count(&self) -> u64 {
        self.decision_count.get_or_default()
    }

    pub fn get_latest(&self, n: u64) -> Vec<AgentDecision> {
        let count = self.decision_count.get_or_default();

        if count == 0 || n == 0 {
            return Vec::new();
        }

        let take = core::cmp::min(n, count);
        let mut result = Vec::new();

        for offset in 0..take {
            let id = count - offset;

            if let Some(decision) = self.decisions.get(&id) {
                result.push(decision);
            }
        }

        result
    }

    fn assert_owner(&self) {
        let owner = self.owner.get_or_default();

        match owner {
            Some(owner) => {
                if self.env().caller() != owner {
                    self.env().revert(Error::NotOwner);
                }
            }
            None => {
                self.env().revert(Error::NotOwner);
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::{AuditLogHostRef, AuditLogInitArgs, Error};
    use odra::host::Deployer;
    use odra::prelude::Address;

    #[test]
    fn should_log_a_decision_and_retrieve_it() {
        let env = odra_test::env();
        let owner = env.get_account(0);
        env.set_caller(owner);

        let mut contract = AuditLogHostRef::deploy(&env, AuditLogInitArgs { owner });

        contract.log_decision(
            "SWAP".into(),
            "CSPR".into(),
            "sCSPR".into(),
            "1000000000".into(),
            "price threshold met".into(),
            "deploy-hash-123".into(),
        );

        let decision = contract.get_decision(1);

        assert_eq!(decision.action, "SWAP");
        assert_eq!(decision.token_in, "CSPR");
        assert_eq!(decision.token_out, "sCSPR");
        assert_eq!(decision.tx_hash, "deploy-hash-123");
    }

    #[test]
    fn should_increment_count_on_each_log() {
        let env = odra_test::env();
        let owner = env.get_account(0);
        env.set_caller(owner);

        let mut contract = AuditLogHostRef::deploy(&env, AuditLogInitArgs { owner });

        contract.log_decision(
            "QUERY".into(),
            "CSPR".into(),
            String::new(),
            String::new(),
            "check price".into(),
            String::new(),
        );

        contract.log_decision(
            "SKIP".into(),
            "CSPR".into(),
            String::new(),
            String::new(),
            "no swap".into(),
            String::new(),
        );

        assert_eq!(contract.get_count(), 2);
        assert_eq!(contract.get_decision(2).action, "SKIP");
    }

    #[test]
    fn should_reject_log_decision_from_non_owner() {
        let env = odra_test::env();

        let owner = env.get_account(0);
        let other = env.get_account(1);

        env.set_caller(owner);

        let mut contract = AuditLogHostRef::deploy(&env, AuditLogInitArgs { owner });

        env.set_caller(other);

        let result = contract.try_log_decision(
            "SWAP".into(),
            "CSPR".into(),
            "sCSPR".into(),
            "1000000000".into(),
            "unauthorized".into(),
            String::new(),
        );

        assert_eq!(result, Err(Error::NotOwner.into()));
    }

    #[test]
    fn get_latest_should_return_last_n_items_in_reverse_order() {
        let env = odra_test::env();
        let owner = env.get_account(0);

        env.set_caller(owner);

        let mut contract = AuditLogHostRef::deploy(&env, AuditLogInitArgs { owner });

        for idx in 1..=3 {
            contract.log_decision(
                format!("ACTION_{idx}"),
                "CSPR".into(),
                String::new(),
                String::new(),
                format!("reason {idx}"),
                String::new(),
            );
        }

        let latest = contract.get_latest(2);

        assert_eq!(latest.len(), 2);
        assert_eq!(latest[0].action, "ACTION_3");
        assert_eq!(latest[1].action, "ACTION_2");
    }
}