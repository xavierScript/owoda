use anchor_lang::prelude::*;

#[event]
pub struct SafeLockCreated {
    pub owner: Pubkey,
    pub vault: Pubkey,
    pub vault_id: u64,
    pub target_ngn: u64,
    pub initial_lamports: u64,
    pub unlock_at: i64,
}

#[event]
pub struct SafeLockDeposited {
    pub owner: Pubkey,
    pub vault: Pubkey,
    pub vault_id: u64,
    pub amount_lamports: u64,
    pub total_deposited_lamports: u64,
}

#[event]
pub struct SafeLockWithdrawn {
    pub owner: Pubkey,
    pub vault: Pubkey,
    pub vault_id: u64,
    pub withdrawn_lamports: u64,
    pub withdrawn_at: i64,
}
