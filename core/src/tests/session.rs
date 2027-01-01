use super::*;
use crate::{Entry, PasswordEntry};
use tempfile::tempdir;

const PASSWORD: &str = "fictional test password";

#[test]
fn short_password_does_not_create_a_file() {
    let dir = tempdir().unwrap();
    let path = dir.path().join("vault");
    assert!(
        matches!(VaultSession::create(&path, "short"), Err(e) if e.kind() == std::io::ErrorKind::InvalidInput)
    );
    assert!(!path.exists());
}

#[test]
fn saved_entries_survive_lock_and_unsaved_edits_do_not() {
    let dir = tempdir().unwrap();
    let path = dir.path().join("vault");
    let mut session = VaultSession::create(&path, PASSWORD).unwrap();
    let entry = Entry::Password(PasswordEntry::new(
        "example".into(),
        "secret test value".into(),
    ));
    let id = entry.id();
    assert!(session.vault_mut().add(entry));
    session.save().unwrap();
    let saved = std::fs::read_to_string(&path).unwrap();
    assert!(!saved.contains("secret test value"));
    assert!(!saved.contains(PASSWORD));
    session.vault_mut().remove(id).unwrap();
    session.lock();

    assert!(
        matches!(VaultSession::unlock(&path, "wrong"), Err(e) if e.kind() == std::io::ErrorKind::PermissionDenied)
    );
    let restored = VaultSession::unlock(&path, PASSWORD).unwrap();
    assert!(
        matches!(restored.vault().get(id), Some(Entry::Password(p)) if p.password == "secret test value")
    );
}

#[test]
fn stale_session_cannot_replace_a_newer_save() {
    let dir = tempdir().unwrap();
    let path = dir.path().join("vault");
    let mut first = VaultSession::create(&path, PASSWORD).unwrap();
    let mut second = VaultSession::unlock(&path, PASSWORD).unwrap();
    first.save().unwrap();
    let saved = std::fs::read(&path).unwrap();
    assert_eq!(
        second.save().unwrap_err().kind(),
        std::io::ErrorKind::WouldBlock
    );
    assert_eq!(std::fs::read(&path).unwrap(), saved);
}
