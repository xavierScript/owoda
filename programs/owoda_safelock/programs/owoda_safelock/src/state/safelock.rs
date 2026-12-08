use anchor_lang::prelude::*;

use crate::constants::{ANCHOR_DISCRIMINATOR_LEN, MAX_LABEL_LEN};
use crate::errors::OwodaLockError;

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

impl SolSafeLock {
    /// Total allocated byte size including the 8-byte Anchor discriminator.
    pub const SPACE: usize = ANCHOR_DISCRIMINATOR_LEN + Self::INIT_SPACE;

    /// Validates and encodes a UTF-8 savings label into a zero-padded 32-byte array.
    pub fn encode_label(label: &str) -> Result<[u8; MAX_LABEL_LEN]> {
        let trimmed = label.trim();
        require!(!trimmed.is_empty(), OwodaLockError::EmptyLabel);
        require!(trimmed.len() <= MAX_LABEL_LEN, OwodaLockError::LabelTooLong);

        let mut bytes = [0u8; MAX_LABEL_LEN];
        let src = trimmed.as_bytes();
        bytes[..src.len()].copy_from_slice(src);
        Ok(bytes)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn account_space_matches_expected_layout() {
        // 32 (owner) + 8 (vault_id) + 32 (label) + 8 (target_ngn) + 8 (deposited) + 8 (created_at) + 8 (unlock_at) + 1 (bump)
        assert_eq!(SolSafeLock::INIT_SPACE, 105);
        assert_eq!(SolSafeLock::SPACE, 113);
    }

    #[test]
    fn encode_label_trims_and_pads() {
        let encoded = SolSafeLock::encode_label("  Rent 2026  ").expect("valid label");
        assert_eq!(&encoded[..9], b"Rent 2026");
        assert!(encoded[9..].iter().all(|&b| b == 0));
    }

    #[test]
    fn encode_label_rejects_empty_and_oversized() {
        assert!(SolSafeLock::encode_label("   ").is_err());
        let too_long = "a".repeat(MAX_LABEL_LEN + 1);
        assert!(SolSafeLock::encode_label(&too_long).is_err());
    }
}
