# Vault security

Hashword keeps one encrypted vault on your computer. This guide explains what the CLI protects, what changes when you unlock it and how to preserve a backup.

## Security boundaries

Hashword has not been independently audited.

- **CLI** — Opens, edits and saves a file locally. It needs no account or network connection after installation.
- **Website** — Uses fictional records in browser memory. Its public demo password cannot unlock a CLI vault.
- **Device** — You control the vault file, backups and master password. There is no recovery service.

## Encryption at rest

Version 1 uses libsodium to encrypt the entire entry list, including titles. A person who obtains the file can see its size, modification time and public encryption parameters. They can also try password guesses offline. Choose a long, unique master password.

### Key derivation

Argon2id v1.3 derives a 32-byte wrapping key from the password and a random 16-byte salt. Version 1 uses three passes and 64 MiB of memory. The file cannot request higher costs.

### Authenticated encryption

A random 32-byte vault key encrypts the entries. The wrapping key encrypts the vault key. Both operations use libsodium secretbox with XSalsa20-Poly1305 and fresh 24-byte nonces. Unlocking authenticates both layers before opening the editor.

## Unlocking and locking

Enter your master password once per session. Incorrect passwords leave the file unchanged. While unlocked, anyone using the terminal can reveal sensitive fields.

- **Enter** reveals a masked field for up to 15 seconds. **Escape** hides it sooner.
- **Ctrl+L** locks immediately. The CLI also locks after five minutes without input.
- **Ctrl+Q** quits. **Ctrl+P** opens the recovery notice while unlocked.

Locking clears the mutable key buffer and releases references to the entries. JavaScript cannot guarantee erasure of every copy in memory.

## File protection

The default file is `~/.hashword/vault`. The CLI creates a private directory and file on POSIX systems with modes `0700` and `0600`. Check access permissions separately on Windows.

A save writes encrypted bytes to a temporary file before renaming it. Hashword rejects stale saves when another instance has changed the file. See [save errors](/docs/api/#errors-and-recovery) before retrying.

## Backups and recovery

1. Close Hashword and copy the encrypted vault file to a secure location.
2. Keep the original file until you have verified the backup in a separate, private test directory.
3. Keep the master password available independently of the device. A backup still needs the password that protected it.

**There is no password reset.** Losing the password or every copy of the file means losing access. Older backups can contain deleted entries, and an older valid file can replace a newer one without detection on a fresh unlock.

## Device compromise

Encryption cannot protect a session from malware or an administrator who controls the device. An attacker could capture input, read decrypted memory or change the application before the next unlock.

Avoid terminal recording and shared sessions. Swap, crash dumps and screen captures can retain secrets. If you suspect compromise, use a trusted device before opening a backup or changing credentials.
