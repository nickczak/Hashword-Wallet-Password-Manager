//! An unlocked vault. Only the random vault key is retained between saves.
use crate::Vault;
use crate::crypto::{decrypt, derive_key, encrypt, generate_key, generate_salt};
use crate::storage::{EncryptedVault, VaultFile};
use dryoc::dryocsecretbox::Key;
use dryoc::types::Bytes;
use zeroize::Zeroizing;

pub struct VaultSession {
    file: VaultFile,
    encrypted: EncryptedVault,
    key: Key,
    vault: Vault,
}

impl VaultSession {
    pub fn create(path: &std::path::Path, password: &str) -> std::io::Result<Self> {
        if password.chars().count() < 16 {
            return Err(std::io::Error::new(
                std::io::ErrorKind::InvalidInput,
                "Use at least 16 characters.",
            ));
        }

        let vault = Vault::new();
        // Zeroizing automatically wipes the serialized plaintext buffer when it goes out of scope
        let plaintext = Zeroizing::new(vault.serialize()?);
        let key: Key = generate_key();
        let contents = encrypt(&plaintext, &key).map_err(std::io::Error::other)?;
        let salt = generate_salt();
        let derived_key = derive_key(password.as_bytes(), &salt).map_err(std::io::Error::other)?;
        let wrapped = encrypt(key.as_slice(), &derived_key).map_err(std::io::Error::other)?;
        let encrypted = EncryptedVault {
            salt,
            wrapped,
            contents,
        };
        let file = VaultFile::create(path, &encrypted)?;

        let session = Self {
            file,
            encrypted,
            key,
            vault,
        };

        Ok(session)
    }

    pub fn unlock(path: &std::path::Path, password: &str) -> std::io::Result<Self> {
        let (file, encrypted) = VaultFile::open(path)?;

        // Derive key + retrieve nonce and ciphertext
        let derived_key =
            derive_key(password.as_bytes(), &encrypted.salt).map_err(std::io::Error::other)?;
        let (nonce, ciphertext) = &encrypted.wrapped;

        // Now decrypt
        let key_bytes = Zeroizing::new(decrypt(nonce, ciphertext, &derived_key).map_err(|_| {
            std::io::Error::new(
                std::io::ErrorKind::PermissionDenied,
                "Incorrect password or damaged vault.",
            )
        })?);
        let key =
            Key::try_from(key_bytes.as_slice()).map_err(|_| std::io::ErrorKind::InvalidData)?;
        let (nonce, ciphertext) = &encrypted.contents;
        let plaintext =
            Zeroizing::new(decrypt(nonce, ciphertext, &key).map_err(|_| {
                std::io::Error::new(std::io::ErrorKind::InvalidData, "Damaged vault.")
            })?);

        let vault = Vault::deserialize(&plaintext)?;

        let session = Self {
            file,
            encrypted,
            key,
            vault,
        };

        Ok(session)
    }

    pub fn vault(&self) -> &Vault {
        &self.vault
    }

    pub fn vault_mut(&mut self) -> &mut Vault {
        &mut self.vault
    }

    pub fn save(&mut self) -> std::io::Result<()> {
        let plaintext = Zeroizing::new(self.vault.serialize()?);
        let contents = encrypt(&plaintext, &self.key).map_err(std::io::Error::other)?;
        self.encrypted.contents = contents;
        self.file.save(&self.encrypted)
    }

    pub fn lock(self) {
        drop(self)
    }
}

#[cfg(test)]
#[path = "tests/session.rs"]
mod tests;
