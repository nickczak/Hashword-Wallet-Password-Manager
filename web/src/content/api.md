# Vault reference

The CLI calls `cli/src/lib/vault.ts` directly. No HTTP API.

## Open an existing vault

Read the password from the masked prompt. Lock in `finally` so an error can’t leave the vault open.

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

## openVault()

```ts
openVault(
  path: string,
  password: string,
  creating: boolean
): Promise<LocalVault>
```

- Pass `vaultPath` for `~/.hashword/vault`.
- `password` needs at least 16 characters for a new vault.
- `creating` is `true` for a new file and `false` to unlock one.

Returns an unlocked `LocalVault`. A bad password, invalid file, unsupported version or permission error rejects the promise.

Creation won’t overwrite an existing vault. If unlock fails, leave the file alone.

## entries

```ts
vault.entries: Entry[]
```

This is the live array. Copy it and the fields you’re editing. Call `save()` to write changes to disk.

## save()

```ts
vault.save(next: Entry[]): void
```

`save()` writes the **entire vault** synchronously. Pass `[]` and you just saved an empty vault. Keep the existing entries when you add one.

```ts
import { fields, type Entry } from "./lib/vault.js";

const entry: Entry = {
  category: "Passwords",
  values: fields.Passwords.map(field =>
    field === "Title" ? "quickquill.ink" : ""
  ),
};

vault.save([...vault.entries, entry]);
```

Writes throw on failure. If another session saved first, reopen before retrying.

## verify()

```ts
vault.verify(candidate: string): boolean
```

Returns `false` for a wrong password or a locked vault. Revealing a field skips this check.

## lock()

```ts
vault.lock(): void
```

Clears the key buffer and releases the entries. You’re responsible for any copies you made. After locking, `entries` returns `[]` and `save()` throws. Call `openVault()` to get back in.

## Entry format

```ts
type Category = "Passwords" | "Wallets";
type Entry = { category: Category; values: string[] };
```

Match the order in `fields[category]`. Give each entry a title. Use `""` for unused fields. No control characters.

- **Passwords** — Title, Username, Email, Password, Website, OTP secret, Recovery codes, Notes.
- **Wallets** — Title, Network, Public address, Wallet type, Private key, Recovery phrase, Passphrase, PIN, Notes.

## Errors and recovery

- **Unlock failed.** Check the password, file path and permissions. Preserve the file if authentication fails.
- **Invalid save.** Check the entry shape and confirm the vault is unlocked.
- **Vault changed.** Another copy may have saved first. Lock and reopen before editing.
- **Write lock exists.** Close other instances. Back up the encrypted file before investigating an interrupted write.

See [file protection and backups](#backups-and-recovery) for recovery limits.
