import { homedir } from "node:os";
import { dirname, join } from "node:path";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmdirSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import sodium from "libsodium-wrappers-sumo";

export const vaultPath = join(homedir(), ".hashword", "vault");
export const fields = {
  Passwords: [
    "Title",
    "Username",
    "Email",
    "Password",
    "Website",
    "OTP secret",
    "Recovery codes",
    "Notes",
  ],
  Wallets: [
    "Title",
    "Network",
    "Public address",
    "Wallet type",
    "Private key",
    "Recovery phrase",
    "Passphrase",
    "PIN",
    "Notes",
  ],
};
export type Category = keyof typeof fields;
export type Entry = { category: Category; values: string[] };
export const sensitive = new Set([
  "Password",
  "OTP secret",
  "Recovery codes",
  "Private key",
  "Recovery phrase",
  "Passphrase",
  "PIN",
  "Notes",
]);

function validEntry(entry: Entry) {
  return (
    entry &&
    Object.hasOwn(fields, entry.category) &&
    Array.isArray(entry.values) &&
    entry.values.length === fields[entry.category].length &&
    entry.values.every(
      (value) =>
        typeof value === "string" && !/[\x00-\x1f\x7f-\x9f]/.test(value),
    ) &&
    !!entry.values[0].trim()
  );
}

// Version 1 fixes the KDF costs so a modified file cannot request arbitrary work.
function derive(password: string, salt: string) {
  const bytes = sodium.from_base64(salt);
  if (bytes.length !== sodium.crypto_pwhash_SALTBYTES)
    throw new Error("Invalid salt");
  return sodium.crypto_pwhash(
    32,
    password,
    bytes,
    3,
    64 * 1024 * 1024,
    sodium.crypto_pwhash_ALG_ARGON2ID13,
  );
}

function seal(value: Uint8Array, key: Uint8Array) {
  const nonce = sodium.randombytes_buf(sodium.crypto_secretbox_NONCEBYTES);
  return {
    nonce: sodium.to_base64(nonce),
    data: sodium.to_base64(sodium.crypto_secretbox_easy(value, nonce, key)),
  };
}

function open(box: ReturnType<typeof seal>, key: Uint8Array) {
  return sodium.crypto_secretbox_open_easy(
    sodium.from_base64(box.data),
    sodium.from_base64(box.nonce),
    key,
  );
}

function unwrap(
  password: string,
  salt: string,
  wrapped: ReturnType<typeof seal>,
) {
  const wrappingKey = derive(password, salt);
  try {
    return open(wrapped, wrappingKey);
  } finally {
    sodium.memzero(wrappingKey);
  }
}

// Serialize writers and refuse to replace a newer copy opened in another terminal.
function commit(path: string, previous: string | null, next: string) {
  const lock = path + ".write";
  mkdirSync(lock, { mode: 0o700 });
  const temp = join(lock, "encrypted");
  try {
    if (
      previous === null
        ? existsSync(path)
        : readFileSync(path, "utf8") !== previous
    )
      throw new Error("Vault changed. Lock and reopen.");
    writeFileSync(temp, next, { flag: "wx", mode: 0o600, flush: true });
    renameSync(temp, path);
  } finally {
    if (existsSync(temp)) unlinkSync(temp);
    rmdirSync(lock);
  }
}

export async function openVault(
  path: string,
  password: string,
  creating: boolean,
) {
  await sodium.ready;
  if (creating && Array.from(password).length < 16)
    throw new Error("Use at least 16 characters.");
  const directory = dirname(path);
  if (creating) mkdirSync(directory, { recursive: true, mode: 0o700 });
  const dir = lstatSync(directory);
  if (
    !dir.isDirectory() ||
    (process.platform !== "win32" &&
      (dir.uid !== process.getuid?.() || (dir.mode & 0o077) !== 0))
  )
    throw new Error("Vault directory must be private.");
  if (!creating && !lstatSync(path).isFile())
    throw new Error("Invalid vault file.");

  let previous = creating ? null : readFileSync(path, "utf8");
  let salt: string;
  let wrapped: ReturnType<typeof seal>;
  let key: Uint8Array;
  let entries: Entry[] = [];
  if (previous === null) {
    salt = sodium.to_base64(
      sodium.randombytes_buf(sodium.crypto_pwhash_SALTBYTES),
    );
    const wrappingKey = derive(password, salt);
    key = sodium.crypto_secretbox_keygen();
    try {
      wrapped = seal(key, wrappingKey);
    } finally {
      sodium.memzero(wrappingKey);
    }
  } else {
    const file = JSON.parse(previous);
    if (file.version !== 1) throw new Error("Unsupported vault version.");
    salt = file.salt;
    wrapped = file.wrapped;
    key = unwrap(password, salt, wrapped);
    try {
      const plain = open(file.contents, key);
      try {
        entries = JSON.parse(sodium.to_string(plain));
      } finally {
        sodium.memzero(plain);
      }
      if (!Array.isArray(entries) || !entries.every(validEntry))
        throw new Error("Invalid entries.");
    } catch (error) {
      sodium.memzero(key);
      throw error;
    }
  }
  password = "";
  let locked = false;
  function lock() {
    locked = true;
    sodium.memzero(key);
    entries = [];
  }
  function save(next: Entry[]) {
    if (locked || !next.every(validEntry)) throw new Error("Invalid save.");
    const plain = sodium.from_string(JSON.stringify(next));
    try {
      const file = JSON.stringify({
        version: 1,
        salt,
        wrapped,
        contents: seal(plain, key),
      });
      commit(path, previous, file);
      previous = file;
      entries = next;
    } finally {
      sodium.memzero(plain);
    }
  }
  if (creating) {
    try {
      save([]);
    } catch (error) {
      lock();
      throw error;
    }
  }
  return {
    get entries() {
      return entries;
    },
    save,
    lock,
    verify(candidate: string) {
      if (locked) return false;
      try {
        const check = unwrap(candidate, salt, wrapped);
        try {
          return sodium.memcmp(check, key);
        } finally {
          sodium.memzero(check);
        }
      } catch {
        return false;
      }
    },
  };
}
export type LocalVault = Awaited<ReturnType<typeof openVault>>;
