import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

export const core: {
  coreVersion(): string;

  VaultHandle: {
    createVault(path: string, password: string): VaultHandle;
    unlockVault(path: string, password: string): VaultHandle;
  }
} = require("../native/hashword.node");

export interface PasswordEntry {
    category: "Passwords";
    title: string;
    username?: string;
    email?: string;
    password: string;
    website?: string;
    otpSecret?: string;
    recoveryCodes?: string[];
    notes?: string;
}

export interface WalletEntry {
    category: "Wallets";
    title: string;
    network: string;
    publicAddress: string;
    walletType: string;
    privateKey?: string;
    recoveryPhrase?: string;
    passphrase?: string;
    pin?: string;
    notes?: string;
}

export type Entry = PasswordEntry | WalletEntry;

export interface EntrySummary {
    id: string;
    title: string;
    category: "Passwords" | "Wallets";
}

export interface VaultHandle {
    lockVault(): void;
    saveVault(): void;
    listEntries(): EntrySummary[];
    addEntry(entry: Entry): string;
    updateEntry(id: string, entry: Entry): void;
    removeEntry(id: string): void;
}
