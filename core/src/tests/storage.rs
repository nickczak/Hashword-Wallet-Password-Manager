use super::*;
use crate::crypto::{decrypt, encrypt, generate_key, generate_salt};
use tempfile::tempdir;

fn sample() -> EncryptedVault {
    let key = generate_key();
    EncryptedVault {
        salt: generate_salt(),
        wrapped: encrypt(key.as_slice(), &generate_key()).unwrap(),
        contents: encrypt(b"fictional login", &key).unwrap(),
    }
}

#[test]
fn encrypted_file_round_trip() {
    let dir = tempdir().unwrap();
    let path = dir.path().join("vault");
    let wrapping_key = generate_key();
    let key = generate_key();
    let encrypted = EncryptedVault {
        salt: generate_salt(),
        wrapped: encrypt(key.as_slice(), &wrapping_key).unwrap(),
        contents: encrypt(b"fictional login", &key).unwrap(),
    };
    VaultFile::create(&path, &encrypted).unwrap();
    assert!(
        !std::fs::read_to_string(&path)
            .unwrap()
            .contains("fictional login")
    );
    let (_, restored) = VaultFile::open(&path).unwrap();
    assert_eq!(restored.salt.as_slice(), encrypted.salt.as_slice());
    let (nonce, wrapped) = restored.wrapped;
    let unwrapped = decrypt(&nonce, &wrapped, &wrapping_key).unwrap();
    assert!(unwrapped == key.as_slice());
    let (nonce, contents) = restored.contents;
    assert_eq!(
        decrypt(&nonce, &contents, &key).unwrap(),
        b"fictional login"
    );
    #[cfg(unix)]
    {
        assert_eq!(
            std::os::unix::fs::PermissionsExt::mode(&path.metadata().unwrap().permissions())
                & 0o777,
            0o600
        );
    }
}

#[test]
fn create_and_stale_save_never_overwrite_existing_data() {
    let dir = tempdir().unwrap();
    let path = dir.path().join("vault");
    let mut first = VaultFile::create(&path, &sample()).unwrap();
    let (mut second, _) = VaultFile::open(&path).unwrap();
    first.save(&sample()).unwrap();
    let latest = std::fs::read(&path).unwrap();
    assert!(VaultFile::create(&path, &sample()).is_err());
    assert_eq!(
        second.save(&sample()).unwrap_err().kind(),
        std::io::ErrorKind::WouldBlock
    );
    assert_eq!(std::fs::read(&path).unwrap(), latest);
    assert!(!dir.path().join("vault.write").exists());
}

#[test]
fn active_writer_blocks_save_without_removing_its_lock() {
    let dir = tempdir().unwrap();
    let path = dir.path().join("vault");
    let mut file = VaultFile::create(&path, &sample()).unwrap();
    let before = std::fs::read(&path).unwrap();
    let lock = dir.path().join("vault.write");
    std::fs::create_dir(&lock).unwrap();
    assert!(file.save(&sample()).is_err());
    assert!(lock.exists());
    assert_eq!(std::fs::read(&path).unwrap(), before);
}

#[test]
fn rejects_invalid_files_without_modifying_them() {
    let dir = tempdir().unwrap();
    let path = dir.path().join("vault");
    let valid: serde_json::Value = serde_json::from_slice(&sample().encode().unwrap()).unwrap();
    for (field, value) in [
        ("/version", serde_json::json!(1)),
        ("/version", serde_json::json!(99)),
        ("/salt", serde_json::json!("AA")),
        ("/wrapped/data", serde_json::json!("AAAAAAAAAAAAAAAAAAAAAA")),
        ("/contents/nonce", serde_json::json!("AA")),
        ("/contents/data", serde_json::json!("!")),
    ] {
        let mut invalid = valid.clone();
        *invalid.pointer_mut(field).unwrap() = value;
        let bytes = serde_json::to_vec(&invalid).unwrap();
        std::fs::write(&path, &bytes).unwrap();
        assert!(VaultFile::open(&path).is_err(), "{field}");
        assert_eq!(std::fs::read(&path).unwrap(), bytes);
    }
}
