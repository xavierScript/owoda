use anchor_lang::prelude::*;
use anchor_lang::system_program::{self, Transfer};

use crate::constants::SAFELOCK_SEED;
use crate::errors::OwodaLockError;
use crate::events::SafeLockDeposited;
use crate::state::SolSafeLock;

#[derive(Accounts)]
pub struct DepositLock<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,

    #[account(
        mut,
        has_one = owner,
        seeds = [SAFELOCK_SEED, owner.key().as_ref(), &vault.vault_id.to_le_bytes()],
        bump = vault.bump
    )]
    pub vault: Account<'info, SolSafeLock>,

    pub system_program: Program<'info, System>,
}

/// Adds additional SOL lamports to an existing SafeLock vault owned by `owner`.
pub fn process_deposit_lock(ctx: Context<DepositLock>, amount_lamports: u64) -> Result<()> {
    require!(amount_lamports > 0, OwodaLockError::InvalidAmount);

    let vault_key = ctx.accounts.vault.key();
    let (owner_key, vault_id, total_deposited_lamports) = {
        let vault = &mut ctx.accounts.vault;
        vault.deposited_lamports = vault
            .deposited_lamports
            .checked_add(amount_lamports)
            .ok_or(OwodaLockError::MathOverflow)?;
        (vault.owner, vault.vault_id, vault.deposited_lamports)
    };

    system_program::transfer(
        CpiContext::new(
            ctx.accounts.system_program.key(),
            Transfer {
                from: ctx.accounts.owner.to_account_info(),
                to: ctx.accounts.vault.to_account_info(),
            },
        ),
        amount_lamports,
    )?;

    emit!(SafeLockDeposited {
        owner: owner_key,
        vault: vault_key,
        vault_id,
        amount_lamports,
        total_deposited_lamports,
    });

    Ok(())
}
