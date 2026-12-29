import { afterEach, beforeEach, expect, test } from "vitest";
import {
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fields, openVault, type Entry } from "../src/lib/vault.js";

let directory: string;
let path: string;
const password = "test passphrase only";
const entry: Entry = {
  category: "Passwords",
  values: fields.Passwords.map((label) => "example-" + label),
};
beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "hashword-test-"));
  path = join(directory, "vault");
});
afterEach(() => rmSync(directory, { recursive: true, force: true }));

test("stores encrypted entries privately and reopens them after locking", async () => {
  const vault = await openVault(path, password, true);
  expect(vault.entries).toEqual([]);
  vault.save([entry]);
  const data = readFileSync(path, "utf8");
  expect(data).not.toContain(password);
  expect(data).not.toContain("example-");
  if (process.platform !== "win32")
    expect(statSync(path).mode & 0o777).toBe(0o600);
  expect(vault.verify("incorrect")).toBe(false);
  expect(vault.verify(password)).toBe(true);
  vault.lock();
  expect(vault.entries).toEqual([]);
  expect(() => vault.save([])).toThrow();
  const reopened = await openVault(path, password, false);
  expect(reopened.entries).toEqual([entry]);
  reopened.lock();
});

test("incorrect passwords and accidental re-creation leave the file byte-for-byte unchanged", async () => {
  const vault = await openVault(path, password, true);
  vault.save([entry]);
  vault.lock();
  const before = readFileSync(path);
  await expect(openVault(path, "incorrect password", false)).rejects.toThrow();
  await expect(openVault(path, "another passphrase", true)).rejects.toThrow();
  expect(readFileSync(path)).toEqual(before);
});

test("a modified encrypted payload cannot be opened", async () => {
  (await openVault(path, password, true)).lock();
  const file = JSON.parse(readFileSync(path, "utf8"));
  const data = file.contents.data;
  file.contents.data = (data[0] === "A" ? "B" : "A") + data.slice(1);
  writeFileSync(path, JSON.stringify(file));
  await expect(openVault(path, password, false)).rejects.toThrow();
});

test("stale writers cannot replace a newer vault", async () => {
  const first = await openVault(path, password, true);
  const second = await openVault(path, password, false);
  first.save([entry]);
  const before = readFileSync(path);
  expect(() => second.save([])).toThrow("changed");
  expect(readFileSync(path)).toEqual(before);
  first.lock();
  second.lock();
});
