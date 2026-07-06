use odra::prelude::*;

/// A single logged decision made by the OWL agent.
#[odra::odra_type]
pub struct Decision {
    pub decision_id: u64,
    pub action: String,
    pub token_in: String,
    pub token_out: String,
    pub amount: u64,
    pub reason: String,
    pub tx_hash: String,
    pub timestamp: u64,
}

/// Errors this contract can revert with.
#[odra::odra_error]
pub enum Error {
    NotOwner = 1,
    DecisionNotFound = 2,
}

/// On-chain audit trail for the OWL agent's decisions.
#[odra::module]
pub struct AuditLog {
    owner: Var<Address>,
    decisions: Mapping<u64, Decision>,
    count: Var<u64>,
}

#[odra::module]
impl AuditLog {
    /// Odra constructor. Sets the given address as the only account
    /// allowed to log decisions.
    pub fn init(&mut self, owner: Address) {
        self.owner.set(owner);
        self.count.set(0);
    }

    /// Record a new agent decision on-chain. Owner-only.
    pub fn log_decision(
        &mut self,
        action: String,
        token_in: String,
        token_out: String,
        amount: u64,
        reason: String,
        tx_hash: String,
    ) {
        let caller = self.env().caller();
        let owner = self.owner.get_or_revert_with(Error::NotOwner);
        if caller != owner {
            self.env().revert(Error::NotOwner)
        }

        let id = self.count.get_or_default();
        let timestamp = self.env().get_block_time();

        self.decisions.set(
            &id,
            Decision {
                decision_id: id,
                action,
                token_in,
                token_out,
                amount,
                reason,
                tx_hash,
                timestamp,
            },
        );
        self.count.set(id + 1);
    }

    /// Read a single decision by id.
    pub fn get_decision(&self, id: u64) -> Decision {
        self.decisions
            .get(&id)
            .unwrap_or_else(|| self.env().revert(Error::DecisionNotFound))
    }

    /// Total number of decisions logged so far.
    pub fn get_count(&self) -> u64 {
        self.count.get_or_default()
    }

    /// Return the last `n` decisions, most recent first.
    pub fn get_latest(&self, n: u64) -> Vec<Decision> {
        let count = self.count.get_or_default();
        let start = if n >= count { 0 } else { count - n };

        let mut result = Vec::new();
        let mut i = count;
        while i > start {
            i -= 1;
            if let Some(decision) = self.decisions.get(&i) {
                result.push(decision);
            }
        }
        result
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use odra::host::Deployer;

    fn sample_decision_args() -> (String, String, String, u64, String, String) {
        (
            "SWAP".to_string(),
            "CSPR".to_string(),
            "sCSPR".to_string(),
            1_000_000,
            "Price below buy threshold".to_string(),
            "deploy-hash-abc".to_string(),
        )
    }

    #[test]
    fn should_log_a_decision_and_retrieve_it() {
        let env = odra_test::env();
        let owner = env.get_account(0);
        env.set_caller(owner);

        let mut contract = AuditLog::deploy(&env, AuditLogInitArgs { owner });

        let (action, token_in, token_out, amount, reason, tx_hash) = sample_decision_args();
        contract.log_decision(action, token_in, token_out, amount, reason, tx_hash);

        let decision = contract.get_decision(0);
        assert_eq!(decision.action, "SWAP");
        assert_eq!(decision.amount, 1_000_000);
    }

    #[test]
    fn should_increment_count_on_each_log() {
        let env = odra_test::env();
        let owner = env.get_account(0);
        env.set_caller(owner);

        let mut contract = AuditLog::deploy(&env, AuditLogInitArgs { owner });
        assert_eq!(contract.get_count(), 0);

        contract.log_decision(
            "SKIP".to_string(),
            String::new(),
            String::new(),
            0,
            "No condition met".to_string(),
            String::new(),
        );

        assert_eq!(contract.get_count(), 1);
    }

    #[test]
    fn should_reject_log_decision_from_non_owner() {
        let env = odra_test::env();
        let owner = env.get_account(0);
        let attacker = env.get_account(1);

        env.set_caller(owner);
        let mut contract = AuditLog::deploy(&env, AuditLogInitArgs { owner });

        env.set_caller(attacker);
        let result = contract.try_log_decision(
            "SWAP".to_string(),
            "CSPR".to_string(),
            "sCSPR".to_string(),
            1,
            "attack".to_string(),
            String::new(),
        );

        assert!(result.is_err());
    }

    #[test]
    fn get_latest_should_return_last_n_items_in_reverse_order() {
        let env = odra_test::env();
        let owner = env.get_account(0);
        env.set_caller(owner);

        let mut contract = AuditLog::deploy(&env, AuditLogInitArgs { owner });

        for i in 0..5u64 {
            contract.log_decision(
                format!("ACTION_{i}"),
                "CSPR".to_string(),
                "sCSPR".to_string(),
                i,
                "test".to_string(),
                String::new(),
            );
        }

        let latest = contract.get_latest(3);
        assert_eq!(latest.len(), 3);
        assert_eq!(latest[0].action, "ACTION_4");
        assert_eq!(latest[1].action, "ACTION_3");
        assert_eq!(latest[2].action, "ACTION_2");
    }
}
