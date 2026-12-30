# Vault reference

Create, unlock and edit a Hashword vault from the terminal application. This reference covers the internal TypeScript module in `cli/src/lib/vault.ts`.

The CLI works offline. There are no HTTP endpoints, access tokens or cloud accounts. The browser demo uses separate fictional data.

## Quickstart

Open an existing vault, read an entry count and lock it even if an operation fails. Supply the password from a masked prompt. Keep passwords and decrypted values out of logs and shell arguments.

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

### Parameters

- **path** — The vault file location. The exported `vaultPath` resolves to `~/.hashword/vault`.
- **password** — The master password entered locally. Creation requires at least 16 characters.
- **creating** — Pass `true` to create a new file or `false` to unlock an existing one.

### Returns

A promise that resolves to an unlocked `LocalVault`. Creation refuses to replace an existing file. A wrong password, invalid file, unsupported version or inaccessible directory rejects the promise.

> Never retry a failed unlock as a create operation. Keep the original file intact.

## entries

```ts
vault.entries: Entry[]
```

Returns the current decrypted entries by reference. Copy the array and any values you plan to change. Mutating this array alone does not save the file.

## save()

```ts
vault.save(next: Entry[]): void
```

Synchronously saves the **complete list**. Passing an empty array saves an empty vault. This example adds a fictional login while preserving existing entries.

```ts
import { fields, type Entry } from "./lib/vault.js";

const entry: Entry = {
  category: "Passwords",
  values: fields.Passwords.map(field =>
    field === "Title" ? "Example login" : ""
  ),
};

vault.save([...vault.entries, entry]);
```

A failed write throws. If another instance saved changes, reopen the vault and review them before retrying.

## verify()

```ts
vault.verify(candidate: string): boolean
```

Checks a candidate master password against the open vault. Returns `false` for a mismatch or a locked vault. It does not start a new session. The CLI lets you reveal fields without repeating this check.

## lock()

```ts
vault.lock(): void
```

Clears the mutable vault key and drops the vault’s references to decrypted entries. Reads then return an empty array and saves fail. Release any copies you kept. Call `openVault` again to unlock.

## Entry format

```ts
type Category = "Passwords" | "Wallets";
type Entry = { category: Category; values: string[] };
```

The position of each string matches `fields[category]`. Use a nonblank title and an empty string for each unused field. Control characters are rejected.

- **Passwords** — Title, Username, Email, Password, Website, OTP secret, Recovery codes, Notes.
- **Wallets** — Title, Network, Public address, Wallet type, Private key, Recovery phrase, Passphrase, PIN, Notes.

## Errors and recovery

- **Unlock failed.** Check the password, file path and permissions. Preserve the file if authentication fails.
- **Invalid save.** Check the entry shape and confirm the vault is unlocked.
- **Vault changed.** Another copy may have saved first. Lock and reopen before editing.
- **Write lock exists.** Close other instances. Back up the encrypted file before investigating an interrupted write.

See [file protection and backups](/docs/security/#backups-and-recovery) for recovery limits.
