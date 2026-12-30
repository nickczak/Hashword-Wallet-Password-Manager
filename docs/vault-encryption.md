# Local vault design

The CLI reads and writes only the local vault. The static website has its own
sample records and never imports CLI storage code.

## File format, version 1

The JSON file at `~/.hashword/vault` contains a version, a random salt, a
wrapped key and encrypted contents. Binary fields use libsodium's default
base64 encoding. The encrypted payload contains every title and field.
File size and modification times remain observable.

- Argon2id v1.3 derives a 32-byte wrapping key with a random 16-byte salt,
  three passes and 64 MiB of memory. Version 1 fixes these parameters.
- Libsodium secretbox (XSalsa20-Poly1305) authenticates and encrypts a random
  vault key under the wrapping key, and the entries under the vault key.
  Each encryption uses a fresh random 24-byte nonce.
- Unlocking authenticates both layers before opening the editor. Invalid
  passwords and damaged ciphertext leave the original file alone.
- Saves write encrypted bytes to a private temporary file and rename it.
  The CLI rejects concurrent writes and stale snapshots. A crash can leave
  a `vault.write` directory. Close all instances and back up the original
  file before investigating a failed save.

## Limits

POSIX directory and file modes are 0700 and 0600. Windows users must check
their own filesystem ACLs. Keep the vault outside synced folders. Backups can
be replayed, and an older backup may retain entries deleted later.

Manual or idle locking drops access to the entries and clears the mutable key
buffer. JavaScript strings, native library memory, swap, terminal recordings
and crash dumps may retain sensitive information. Anyone with access to an unlocked session can reveal fields without
re-entering the password. A compromised process or root user
can read unlocked data or capture the next password.

There is no recovery service. Keep an encrypted backup and a strong, unique
master password. This is experimental software. Use fictional data only.
