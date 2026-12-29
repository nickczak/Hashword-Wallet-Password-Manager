# Local vault API

Hashword exposes an internal TypeScript module in `cli/src/lib/vault.ts`. The website is static. There is no HTTP API, account login, token, or remote vault endpoint. The browser demo uses separate fictional records.

## Open or create a vault

```ts
openVault(path: string, password: string, creating: boolean): Promise<LocalVault>
```

The CLI passes `vaultPath`, which resolves to `~/.hashword/vault`. Use `true` only for first-time creation. Creation requires at least 16 characters and refuses to replace an existing file. Use `false` to unlock an existing file. A wrong password or unreadable file rejects the promise. Never fall back to creation on an unlock error.

## LocalVault

- **entries** returns the current decrypted entry array. Keep it in memory and avoid logging it. Read it as a snapshot and make copies for edits.
- **verify(candidate)** returns a boolean. The CLI uses it to check the master password before revealing a masked field.
- **save(next)** synchronously replaces the entire entry list with an encrypted snapshot. Pass the complete list. Invalid entries, a locked vault or conflicting writes cause an error.
- **lock()** clears the mutable key buffer and drops the vault's references to its entries. The caller must also release any copies. Reopen the file to unlock it again.

## Example

This example assumes the CLI has already collected a password through a masked input. It reads a count without printing any secret.

```ts
import { openVault, vaultPath } from "./lib/vault.js";

async function countEntries(password: string) {
  const vault = await openVault(vaultPath, password, false);
  try {
    return vault.entries.length;
  } finally {
    vault.lock();
  }
}
```

## Entry format

```ts
type Category = "Passwords" | "Wallets";
type Entry = { category: Category; values: string[] };
```

Values follow the order of `fields[category]`. The title is required. Empty strings represent unused fields. Control characters are rejected.

- **Passwords:** Title, Username, Email, Password, Website, OTP secret, Recovery codes, Notes.
- **Wallets:** Title, Network, Public address, Wallet type, Private key, Recovery phrase, Passphrase, PIN, Notes.

## Compatibility

The version 1 file uses Argon2id and libsodium secretbox. Only the TypeScript implementation exists today. The planned Rust core must pass cross-language file tests before it replaces this module.
