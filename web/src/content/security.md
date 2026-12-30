# Vault security

One encrypted file. No account. No server keeping a spare.

## Where does my data go?

The CLI saves everything to `~/.hashword/vault` and works offline. The website runs on sample data in your browser. It can’t open your vault.

## What if someone copies the file?

They get unlimited guesses, offline. Use a long master password you’ve never used anywhere else.

They can see the file size, modification time and encryption settings. Hashword encrypts every entry, down to the title.

### Key derivation

Argon2id v1.3 derives a 32-byte wrapping key from your password and a random 16-byte salt. Version 1 fixes the cost at three passes and 64 MiB.

### Authenticated encryption

A random 32-byte key encrypts the entries. The wrapping key encrypts that key. Both use libsodium secretbox with XSalsa20-Poly1305 and fresh 24-byte nonces. Hashword authenticates both layers on unlock.

## Who can see an unlocked vault?

Anyone at your terminal. Those dots are one **Enter** away from a password.

**Esc** hides the field. **Ctrl+L** locks the vault. Hashword locks automatically after five minutes without input.

Locking clears the key buffer and drops references to decrypted entries. JavaScript can’t guarantee every copy is gone from memory.

## File protection

On POSIX systems, Hashword uses `0700` for the directory and `0600` for the file. On Windows, check the permissions yourself.

Hashword writes encrypted data to a temporary file, then renames it. If another session saved first, [reopen the vault](#errors-and-recovery).

## Backups and recovery

Quit Hashword. Copy `~/.hashword/vault` somewhere secure. Verify the backup separately before deleting the original.

**A backup won’t save you from a forgotten password.** You need the password that locked that copy.

Old backups can still contain deleted entries. Hashword can’t tell if someone swapped in an older valid vault while it was closed.

## What if someone gets root?

They can read an open vault from memory. If it’s locked, they can change the program or record your next keystrokes.

Use a trusted machine before opening a backup or changing passwords. Terminal recordings, swap and crash dumps can all hold secrets.

Hashword has not been independently audited.
