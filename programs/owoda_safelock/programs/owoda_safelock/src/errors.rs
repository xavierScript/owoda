use anchor_lang::prelude::*;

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
