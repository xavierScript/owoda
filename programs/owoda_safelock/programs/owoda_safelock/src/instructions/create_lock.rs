use anchor_lang::prelude::*;
use anchor_lang::system_program::{self, Transfer};

use crate::constants::SAFELOCK_SEED;
use crate::errors::OwodaLockError;
use crate::events::SafeLockCreated;
use crate::state::SolSafeLock;

#[derive(Accounts)]
#[instruction(vault_id: u64)]
pub struct CreateLock<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,

    #[account(
        init,
        payer = owner,
        space = SolSafeLock::SPACE,
        seeds = [SAFELOCK_SEED, owner.key().as_ref(), &vault_id.to_le_bytes()],
        bump
    )]
    pub vault: Account<'info, SolSafeLock>,

    pub system_program: Program<'info, System>,
}

/// Creates a non-custodial time-locked SOL savings vault PDA owned solely by `owner`.
pub fn process_create_lock(
    ctx: Context<CreateLock>,
    vault_id: u64,
    label: String,
    target_ngn: u64,
    unlock_at: i64,
    initial_lamports: u64,
) -> Result<()> {
    let now = Clock::get()?.unix_timestamp;
    let label_bytes = SolSafeLock::encode_label(&label)?;
    require!(initial_lamports > 0, OwodaLockError::InvalidAmount);
    require!(unlock_at > now, OwodaLockError::UnlockTimeInPast);

    let owner_key = ctx.accounts.owner.key();
    let vault_key = ctx.accounts.vault.key();

    {
        let vault = &mut ctx.accounts.vault;
        vault.owner = owner_key;
        vault.vault_id = vault_id;
        vault.label = label_bytes;
        vault.target_ngn = target_ngn;
        vault.deposited_lamports = initial_lamports;
        vault.created_at = now;
        vault.unlock_at = unlock_at;
        vault.bump = ctx.bumps.vault;
    }

    system_program::transfer(
        CpiContext::new(
            ctx.accounts.system_program.key(),
            Transfer {
                from: ctx.accounts.owner.to_account_info(),
                to: ctx.accounts.vault.to_account_info(),
            },
        ),
        initial_lamports,
    )?;

    emit!(SafeLockCreated {
        owner: owner_key,
        vault: vault_key,
        vault_id,
        target_ngn,
        initial_lamports,
        unlock_at,
    });

    Ok(())
}
