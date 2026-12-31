use super::*;
use crate::entry::{PasswordEntry, WalletEntry};

fn login(title: &str) -> Entry {
    Entry::Password(PasswordEntry::new(title.into(), "test".into()))
}

#[test]
fn missing_ids_leave_the_vault_unchanged() {
    let mut vault = Vault::new();
    let missing = Uuid::new_v4();
    assert!(vault.get(missing).is_none());
    assert!(!vault.update(missing, login("new")));
    assert!(vault.remove(missing).is_none());
    assert!(vault.entries.is_empty());
}

#[test]
fn same_title_entries_keep_separate_ids() {
    let mut vault = Vault::new();
    let password = login("personal");
    let wallet = Entry::Wallet(WalletEntry::new(
        "personal".into(),
        "test".into(),
        "test".into(),
        "test".into(),
    ));
    let password_id = password.id();
    let wallet_id = wallet.id();
    assert_ne!(password_id, wallet_id);
    assert!(vault.add(password));
    assert!(vault.add(wallet));

    let replacement = login("renamed");
    let replacement_id = replacement.id();
    assert!(vault.update(password_id, replacement));
    assert_eq!(vault.get(password_id).unwrap().title(), "renamed");
    assert!(vault.get(replacement_id).is_none());
    assert_eq!(vault.get(wallet_id).unwrap().title(), "personal");

    assert!(matches!(
        vault.remove(password_id),
        Some(Entry::Password(_))
    ));
    assert!(vault.get(password_id).is_none());
    assert!(matches!(vault.get(wallet_id), Some(Entry::Wallet(_))));
}

#[test]
fn duplicate_ids_are_rejected() {
    let mut vault = Vault::new();
    let original = login("original");
    let id = original.id();
    assert!(vault.add(original));
    assert!(!vault.add(login("duplicate").with_id(id)));
    assert_eq!(vault.entries.len(), 1);
    assert_eq!(vault.get(id).unwrap().title(), "original");
}

#[test]
fn empty_vault_round_trips() {
    let bytes = Vault::new().serialize().unwrap();
    let restored = Vault::deserialize(&bytes).unwrap();
    assert!(restored.entries.is_empty());
}

#[test]
fn round_trip_preserves_both_entry_types_and_ids() {
    let mut vault = Vault::new();
    let mut login = PasswordEntry::new("café 🔐".into(), "test-password".into());
    login.username = Some("test-user".into());
    login.recovery_codes = vec!["one".into(), "two".into()];
    let login_id = login.id;

    let mut wallet = WalletEntry::new(
        login.title.clone(),
        "test-network".into(),
        "test-address".into(),
        "test-wallet".into(),
    );
    wallet.pin = Some("0012".into());
    wallet.notes = Some(String::new());
    let wallet_id = wallet.id;

    assert!(vault.add(Entry::Password(login)));
    assert!(vault.add(Entry::Wallet(wallet)));
    let bytes = vault.serialize().unwrap();
    let restored = Vault::deserialize(&bytes).unwrap();

    assert_eq!(restored.entries.len(), 2);
    let Some(Entry::Password(login)) = restored.get(login_id) else {
        panic!("missing password entry");
    };
    assert_eq!(login.title, "café 🔐");
    assert_eq!(login.username.as_deref(), Some("test-user"));
    assert_eq!(login.password, "test-password");
    assert_eq!(login.recovery_codes, ["one", "two"]);
    assert!(login.notes.is_none());

    let Some(Entry::Wallet(wallet)) = restored.get(wallet_id) else {
        panic!("missing wallet entry");
    };
    assert_eq!(wallet.title, login.title);
    assert_eq!(wallet.network, "test-network");
    assert_eq!(wallet.public_address, "test-address");
    assert_eq!(wallet.wallet_type, "test-wallet");
    assert_eq!(wallet.pin.as_deref(), Some("0012"));
    assert_eq!(wallet.notes.as_deref(), Some(""));
    assert!(wallet.private_key.is_none());
}

#[test]
fn round_trip_preserves_updates_and_removals() {
    let mut vault = Vault::new();
    let first = login("first");
    let second = login("second");
    let (first_id, second_id) = (first.id(), second.id());
    assert!(vault.add(first));
    assert!(vault.add(second));
    assert!(vault.update(first_id, login("renamed")));
    vault.remove(second_id).unwrap();

    let restored = Vault::deserialize(&vault.serialize().unwrap()).unwrap();
    assert_eq!(restored.get(first_id).unwrap().title(), "renamed");
    assert!(restored.get(second_id).is_none());
}

#[test]
fn rejects_malformed_and_truncated_json() {
    for input in [
        "",
        "not JSON",
        r#"{"entries":["#,
        r#"{"entries":[]}garbage"#,
    ] {
        assert!(Vault::deserialize(input.as_bytes()).is_err());
    }
}

#[test]
fn rejects_invalid_vault_and_entry_shapes() {
    for input in [
        r#"{}"#,
        r#"{"entries":null}"#,
        r#"{"entries":[{"Unknown":{}}]}"#,
        r#"{"entries":[{"Wallet":{}}]}"#,
    ] {
        assert!(Vault::deserialize(input.as_bytes()).is_err());
    }
}

#[test]
fn rejects_invalid_uuid() {
    let mut entry = serde_json::to_value(login("personal")).unwrap();
    entry["Password"]["id"] = serde_json::json!("invalid");
    let bytes = serde_json::to_vec(&serde_json::json!({"entries": [entry]})).unwrap();
    assert!(Vault::deserialize(&bytes).is_err());
}

#[test]
fn deserialization_cannot_bypass_unique_ids() {
    let entry = login("first");
    let duplicate = login("second").with_id(entry.id());
    let bytes = serde_json::to_vec(&serde_json::json!({"entries": [entry, duplicate]})).unwrap();
    assert!(Vault::deserialize(&bytes).is_err());
}
