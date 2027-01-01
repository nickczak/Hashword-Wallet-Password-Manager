import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeEach, expect, test } from "vitest";
import { core, type PasswordEntry, type WalletEntry } from "../src/core.js";

const master = "temporary test passphrase";
const login: PasswordEntry = {
  category: "Passwords",
  title: "Example login",
  password: "test password",
  recoveryCodes: ["first", "second"],
};
const wallet: WalletEntry = {
  category: "Wallets",
  title: "Example wallet",
  network: "test",
  publicAddress: "example address",
  walletType: "software",
  privateKey: "test key",
};

let path: string;
beforeEach(() => {
  const dir = mkdtempSync(join(tmpdir(), "hashword-native-"));
  path = join(dir, "vault");
  return () => rmSync(dir, { recursive: true, force: true });
});

test("saves both entry types and lists only IDs, titles and categories", () => {
  const vault = core.VaultHandle.createVault(path, master);
  const loginId = vault.addEntry(login);
  const walletId = vault.addEntry(wallet);
  expect(loginId).not.toBe(walletId);
  vault.saveVault();
  vault.lockVault();

  expect(() => core.VaultHandle.unlockVault(path, "wrong password")).toThrow();
  const reopened = core.VaultHandle.unlockVault(path, master);
  expect(reopened.listEntries()).toEqual([
    { id: loginId, title: login.title, category: login.category },
    { id: walletId, title: wallet.title, category: wallet.category },
  ]);
  reopened.lockVault();
});

test("updates preserve IDs and removals persist after reopening", () => {
  const vault = core.VaultHandle.createVault(path, master);
  const id = vault.addEntry(login);
  const removed = vault.addEntry(wallet);
  vault.updateEntry(id, { ...login, title: "Renamed" });
  vault.removeEntry(removed);
  expect(() => vault.removeEntry(removed)).toThrow("Entry not found");
  expect(() => vault.updateEntry(removed, wallet)).toThrow("Entry not found");
  vault.saveVault();
  vault.lockVault();

  const reopened = core.VaultHandle.unlockVault(path, master);
  expect(reopened.listEntries()).toEqual([{ id, title: "Renamed", category: login.category }]);
  reopened.lockVault();
});

test("invalid input leaves the vault unchanged", () => {
  const vault = core.VaultHandle.createVault(path, master);
  const id = vault.addEntry(login);
  expect(() => vault.addEntry({ ...wallet, network: "" })).toThrow("network");
  expect(() => vault.updateEntry(id, { ...login, title: " " })).toThrow("title");
  expect(() => vault.updateEntry("bad", login)).toThrow("Invalid UUID");
  expect(() => vault.removeEntry("bad")).toThrow("Invalid UUID");
  expect(vault.listEntries()).toEqual([{ id, title: login.title, category: login.category }]);
  vault.lockVault();
});

test("locking twice is safe and the handle rejects subsequent operations", () => {
  const vault = core.VaultHandle.createVault(path, master);
  const id = vault.addEntry(login);
  vault.lockVault();
  vault.lockVault();
  expect(() => vault.saveVault()).toThrow("Vault is locked");
  expect(() => vault.listEntries()).toThrow("Vault is locked");
  expect(() => vault.addEntry(login)).toThrow("Vault is locked");
  expect(() => vault.updateEntry(id, login)).toThrow("Vault is locked");
  expect(() => vault.removeEntry(id)).toThrow("Vault is locked");
});
