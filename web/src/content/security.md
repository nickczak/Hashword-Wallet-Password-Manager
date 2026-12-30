# What stays on your device

Hashword runs in your terminal. The CLI uses one local encrypted file. It has no online account, sync service or password reset. This website only displays fictional examples.

## When the vault is locked

The CLI uses libsodium's Argon2id to derive a key from your master password and a random salt. That key protects a random vault key. Authenticated encryption protects the entire list of entries, including titles. A wrong password leaves the file unchanged.

## While you work

The CLI keeps decrypted data in memory, masks sensitive fields and lets anyone using the unlocked session reveal them for up to 15 seconds. Lock manually with **Ctrl+L** before stepping away. The vault also locks after five minutes without input.

## What encryption cannot protect

Malware or an administrator controlling your machine can capture keystrokes, inspect memory or alter the program. Terminal recording, swap and crash dumps may retain secrets. JavaScript cannot guarantee complete memory erasure.

## Backups and recovery

With Hashword closed, copy `~/.hashword/vault` to a secure backup location. A backup still requires the original master password. If you lose the password or every copy of the file, there is no recovery service.

**Experimental software.** Hashword has not had an independent security audit. Do not use it for real passwords, private keys or recovery phrases yet.
