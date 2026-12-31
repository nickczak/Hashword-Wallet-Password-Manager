use super::*;

#[test]
fn same_password_and_salt_recover_the_key() {
    let salt = generate_salt();
    let key = derive_key(b"test password", &salt).unwrap();
    let (nonce, ciphertext) = encrypt(b"test data", &key).unwrap();

    let recovered = derive_key(b"test password", &salt).unwrap();
    assert_eq!(
        decrypt(&nonce, &ciphertext, &recovered).unwrap(),
        b"test data"
    );
}

#[test]
fn each_encryption_uses_a_fresh_nonce() {
    let key = generate_key();
    let (first, _) = encrypt(b"test data", &key).unwrap();
    let (second, _) = encrypt(b"test data", &key).unwrap();
    assert_ne!(first.as_slice(), second.as_slice());
}

#[test]
fn rejects_wrong_key_nonce_and_modified_ciphertext() {
    let key = generate_key();
    let (nonce, ciphertext) = encrypt(b"test data", &key).unwrap();
    assert!(decrypt(&nonce, &ciphertext, &generate_key()).is_err());
    assert!(decrypt(&Nonce::generate(), &ciphertext, &key).is_err());

    let mut bytes = ciphertext.into_vec();
    *bytes.last_mut().unwrap() ^= 1;
    let modified = VecBox::from_bytes(&bytes).unwrap();
    assert!(decrypt(&nonce, &modified, &key).is_err());
}
