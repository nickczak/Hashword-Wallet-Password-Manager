//! Key derivation and authenticated encryption.

use dryoc::Error as CryptoError;
use dryoc::classic::crypto_pwhash::{PasswordHashAlgorithm, crypto_pwhash};
use dryoc::constants::CRYPTO_PWHASH_SALTBYTES;
use dryoc::dryocsecretbox::{DryocSecretBox, Key, Nonce, VecBox};
use dryoc::types::{Bytes, MutBytes, NewByteArray, StackByteArray};

pub(crate) type Salt = StackByteArray<CRYPTO_PWHASH_SALTBYTES>;

pub(crate) fn generate_salt() -> Salt {
    Salt::generate()
}

pub(crate) fn generate_key() -> Key {
    Key::generate()
}

pub(crate) fn derive_key(password: &[u8], salt: &Salt) -> Result<Key, CryptoError> {
    // Allocate empty 32-byte buffer
    let mut key = Key::new_byte_array();

    crypto_pwhash(
        key.as_mut_slice(),
        password,
        salt.as_slice(),
        3,                // iterations
        64 * 1024 * 1024, // 64 MiB of memory
        PasswordHashAlgorithm::Argon2id13,
    )?;

    Ok(key)
}

// Store the public nonce alongside the authenticated ciphertext.
pub(crate) fn encrypt(plaintext: &[u8], key: &Key) -> Result<(Nonce, VecBox), CryptoError> {
    let nonce = Nonce::generate();
    let ciphertext = DryocSecretBox::encrypt_to_vecbox(plaintext, &nonce, key)?;
    Ok((nonce, ciphertext))
}

pub(crate) fn decrypt(
    nonce: &Nonce,
    ciphertext: &VecBox,
    key: &Key,
) -> Result<Vec<u8>, CryptoError> {
    ciphertext.decrypt_to_vec(nonce, key)
}

#[cfg(test)]
#[path = "tests/crypto.rs"]
mod tests;
