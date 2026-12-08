use anchor_lang::prelude::*;

pub mod constants;
pub mod errors;
pub mod events;
pub mod instructions;
pub mod state;

pub use constants::*;
pub use errors::*;
pub use events::*;
pub use instructions::*;
pub use state::*;

declare_id!("9b9JDAhacTsWhrXCJJoQN2dt3FfbjWtXB4qr868iktCn");

#[program]
pub mod owoda_safelock {
    use super::*;

    /// Creates a non-custodial time-locked SOL savings vault PDA owned solely by `owner`.
    pub fn create_lock(
        ctx: Context<CreateLock>,
        vault_id: u64,
        label: String,
        target_ngn: u64,
        unlock_at: i64,
        initial_lamports: u64,
    ) -> Result<()> {
        instructions::create_lock::process_create_lock(
            ctx,
            vault_id,
            label,
            target_ngn,
            unlock_at,
            initial_lamports,
        )
    }

    /// Adds additional SOL lamports to an existing SafeLock vault owned by `owner`.
    pub fn deposit_lock(ctx: Context<DepositLock>, amount_lamports: u64) -> Result<()> {
        instructions::deposit_lock::process_deposit_lock(ctx, amount_lamports)
    }

    /// Releases all locked SOL + rent back to `owner` and closes the PDA once `unlock_at` has passed.
    pub fn withdraw_lock(ctx: Context<WithdrawLock>) -> Result<()> {
        instructions::withdraw_lock::process_withdraw_lock(ctx)
    }
}
