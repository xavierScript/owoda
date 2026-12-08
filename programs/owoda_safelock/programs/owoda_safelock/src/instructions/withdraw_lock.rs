use anchor_lang::prelude::*;

use crate::constants::SAFELOCK_SEED;
use crate::errors::OwodaLockError;
use crate::events::SafeLockWithdrawn;
use crate::state::SolSafeLock;

#[derive(Accounts)]
pub struct WithdrawLock<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,

    #[account(
        mut,
        has_one = owner,
        close = owner,
        seeds = [SAFELOCK_SEED, owner.key().as_ref(), &vault.vault_id.to_le_bytes()],
        bump = vault.bump
    )]
    pub vault: Account<'info, SolSafeLock>,
}

/// Releases all locked SOL + rent back to `owner` and closes the PDA once `unlock_at` has passed.
pub fn process_withdraw_lock(ctx: Context<WithdrawLock>) -> Result<()> {
    let now = Clock::get()?.unix_timestamp;
    let vault = &ctx.accounts.vault;
    require!(now >= vault.unlock_at, OwodaLockError::VaultStillLocked);

    let withdrawn_lamports = vault.deposited_lamports;
    emit!(SafeLockWithdrawn {
        owner: vault.owner,
        vault: ctx.accounts.vault.key(),
        vault_id: vault.vault_id,
        withdrawn_lamports,
        withdrawn_at: now,
    });

    Ok(())
}
