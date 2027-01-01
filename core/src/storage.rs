//! Read and write encrypted vaults. Passwords and plaintext stay out of this module.

use crate::crypto::Salt;
use base64::{Engine, engine::general_purpose::URL_SAFE_NO_PAD as BASE64};
use dryoc::constants::CRYPTO_SECRETBOX_KEYBYTES;
use dryoc::dryocsecretbox::{Nonce, VecBox};
use dryoc::types::Bytes;
use serde::{Deserialize, Serialize};
use tempfile::NamedTempFile;

// Version 1 used positional arrays without UUIDs. Never overwrite it as version 2.
const VERSION: u8 = 2;

pub(crate) struct EncryptedVault {
    pub salt: Salt,
    pub wrapped: (Nonce, VecBox),
    pub contents: (Nonce, VecBox),
}

#[derive(Serialize, Deserialize)]
struct FileFormat {
    version: u8,
    salt: String,
    wrapped: EncodedBox,
    contents: EncodedBox,
}

#[derive(Serialize, Deserialize)]
struct EncodedBox {
    nonce: String,
    data: String,
}

fn invalid_data(msg: impl std::fmt::Display) -> std::io::Error {
    std::io::Error::new(std::io::ErrorKind::InvalidData, msg.to_string())
}

impl EncodedBox {
    fn encode((nonce, data): &(Nonce, VecBox)) -> Self {
        Self {
            nonce: BASE64.encode(nonce.as_slice()),
            data: BASE64.encode(data.to_vec()),
        }
    }

    fn decode(self) -> std::io::Result<(Nonce, VecBox)> {
        let nonce_bytes = BASE64.decode(self.nonce).map_err(invalid_data)?;
        let data_bytes = BASE64.decode(self.data).map_err(invalid_data)?;

        let nonce = Nonce::try_from(nonce_bytes.as_slice()).map_err(invalid_data)?;
        let data = VecBox::from_bytes(&data_bytes).map_err(invalid_data)?;
        Ok((nonce, data))
    }
}

impl EncryptedVault {
    fn encode(&self) -> std::io::Result<Vec<u8>> {
        let file = FileFormat {
            version: VERSION,
            salt: BASE64.encode(self.salt.as_slice()),
            wrapped: EncodedBox::encode(&self.wrapped),
            contents: EncodedBox::encode(&self.contents),
        };

        serde_json::to_vec(&file).map_err(invalid_data)
    }

    fn decode(bytes: &[u8]) -> std::io::Result<Self> {
        let file: FileFormat = serde_json::from_slice(bytes).map_err(invalid_data)?;
        if file.version != VERSION {
            return Err(invalid_data("unsupported version"));
        }
        let salt = BASE64.decode(file.salt).map_err(invalid_data)?;
        let vault = Self {
            salt: Salt::try_from(salt.as_slice()).map_err(invalid_data)?,
            wrapped: file.wrapped.decode()?,
            contents: file.contents.decode()?,
        };
        vault.validate()?;
        Ok(vault)
    }

    fn validate(&self) -> std::io::Result<()> {
        if self.wrapped.1.data().len() != CRYPTO_SECRETBOX_KEYBYTES {
            return Err(invalid_data("Invalid wrapped key length"));
        }
        Ok(())
    }
}

// Keep the exact bytes we opened so a stale session can't overwrite another save.
pub(crate) struct VaultFile {
    path: std::path::PathBuf,
    snapshot: Vec<u8>,
}

impl VaultFile {
    pub(crate) fn open(path: &std::path::Path) -> std::io::Result<(Self, EncryptedVault)> {
        let bytes = std::fs::read(path)?;
        let vault = EncryptedVault::decode(&bytes)?;
        let file = Self {
            path: path.to_path_buf(),
            snapshot: bytes,
        };
        Ok((file, vault))
    }

    pub(crate) fn create(path: &std::path::Path, vault: &EncryptedVault) -> std::io::Result<Self> {
        let mut file = Self {
            path: path.to_path_buf(),
            snapshot: Vec::new(),
        };

        file.write(vault, true)?;

        Ok(file)
    }

    pub(crate) fn save(&mut self, vault: &EncryptedVault) -> std::io::Result<()> {
        self.write(vault, false)
    }

    fn write(&mut self, vault: &EncryptedVault, creating: bool) -> std::io::Result<()> {
        vault.validate()?;
        let bytes = vault.encode()?;

        let dir = self.path.parent().ok_or_else(|| {
            std::io::Error::new(std::io::ErrorKind::InvalidInput, "Invalid vault path")
        })?;
        let mut lock_path = self.path.as_os_str().to_owned();
        lock_path.push(".write");
        std::fs::create_dir(&lock_path)?;
        let _lock = WriteLock(lock_path.into());

        if !creating && std::fs::read(&self.path)? != self.snapshot {
            return Err(std::io::Error::new(
                std::io::ErrorKind::WouldBlock,
                "Vault modified by another session",
            ));
        }

        let mut tmp = NamedTempFile::new_in(dir)?;
        std::io::Write::write_all(&mut tmp, &bytes)?;
        tmp.as_file().sync_all()?;
        if creating {
            tmp.persist_noclobber(&self.path)?;
        } else {
            tmp.persist(&self.path)?;
        }
        self.snapshot = bytes;
        Ok(())
    }
}

struct WriteLock(std::path::PathBuf);

impl Drop for WriteLock {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir(&self.0);
    }
}

#[cfg(test)]
#[path = "tests/storage.rs"]
mod tests;
