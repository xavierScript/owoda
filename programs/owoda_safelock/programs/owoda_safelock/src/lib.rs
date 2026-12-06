use anchor_lang::prelude::*;
use anchor_lang::system_program::{self, Transfer};

declare_id!("9b9JDAhacTsWhrXCJJoQN2dt3FfbjWtXB4qr868iktCn");

pub const SAFELOCK_SEED: &[u8] = b"safelock";
pub const MAX_LABEL_LEN: usize = 32;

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
        let now = Clock::get()?.unix_timestamp;
        let trimmed = label.trim();
        require!(!trimmed.is_empty(), OwodaLockError::EmptyLabel);
        require!(trimmed.len() <= MAX_LABEL_LEN, OwodaLockError::LabelTooLong);
        require!(initial_lamports > 0, OwodaLockError::InvalidAmount);
        require!(unlock_at > now, OwodaLockError::UnlockTimeInPast);

        let mut label_bytes = [0u8; MAX_LABEL_LEN];
        let src = trimmed.as_bytes();
        label_bytes[..src.len()].copy_from_slice(src);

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

    /// Adds additional SOL lamports to an existing SafeLock vault owned by `owner`.
    pub fn deposit_lock(ctx: Context<DepositLock>, amount_lamports: u64) -> Result<()> {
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

    /// Releases all locked SOL + rent back to `owner` and closes the PDA once `unlock_at` has passed.
    pub fn withdraw_lock(ctx: Context<WithdrawLock>) -> Result<()> {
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
}

#[derive(Accounts)]
#[instruction(vault_id: u64)]
pub struct CreateLock<'info> {
    #[account(mut)]
    pub owner: Signer<'info>,

    #[account(
        init,
        payer = owner,
        space = 8 + SolSafeLock::INIT_SPACE,
        seeds = [SAFELOCK_SEED, owner.key().as_ref(), &vault_id.to_le_bytes()],
        bump
    )]
    pub vault: Account<'info, SolSafeLock>,

    pub system_program: Program<'info, System>,
}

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

#[account]
#[derive(InitSpace)]
pub struct SolSafeLock {
    pub owner: Pubkey,
    pub vault_id: u64,
    pub label: [u8; 32],
    pub target_ngn: u64,
    pub deposited_lamports: u64,
    pub created_at: i64,
    pub unlock_at: i64,
    pub bump: u8,
}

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

#[error_code]
pub enum OwodaLockError {
    #[msg("Savings label cannot be empty.")]
    EmptyLabel,
    #[msg("Savings label must be 32 bytes or fewer.")]
    LabelTooLong,
    #[msg("Deposit amount must be greater than zero.")]
    InvalidAmount,
    #[msg("Unlock time must be in the future.")]
    UnlockTimeInPast,
    #[msg("Vault is still time-locked. Wait until unlock time to withdraw.")]
    VaultStillLocked,
    #[msg("Arithmetic overflow while updating vault balance.")]
    MathOverflow,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn account_space_matches_expected_layout() {
        // 32 (owner) + 8 (vault_id) + 32 (label) + 8 (target_ngn) + 8 (deposited) + 8 (created_at) + 8 (unlock_at) + 1 (bump)
        assert_eq!(SolSafeLock::INIT_SPACE, 105);
        assert_eq!(8 + SolSafeLock::INIT_SPACE, 113);
    }
}
