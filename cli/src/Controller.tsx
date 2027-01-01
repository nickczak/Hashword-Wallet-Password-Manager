import { existsSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { useEffect, useRef, useState } from "react";
import { core, type VaultHandle, type EntrySummary } from "./core.js";
import { vaultPath } from "./lib/vaultPath.js";
import App from "./ui/App.js";

export default function Controller() {
  const vault = useRef<VaultHandle | null>(null);
  const [entries, setEntries] = useState<EntrySummary[]>([]);
  const [screen, setScreen] = useState<"create" | "unlock" | "vault">(() =>
    existsSync(vaultPath) ? "unlock" : "create",
  );

  async function handleSubmit(password: string) {
    if (screen === "create") {
      mkdirSync(dirname(vaultPath), { recursive: true, mode: 0o700 });
      vault.current = core.VaultHandle.createVault(vaultPath, password);
    } else {
      vault.current = core.VaultHandle.unlockVault(vaultPath, password);
    }

    setEntries(vault.current.listEntries());
    // A native error rejects the submission before we switch screens.
    setScreen("vault");
  }

  function handleLock() {
    vault.current?.lockVault();
    vault.current = null;
    setEntries([]);
    setScreen("unlock");
  }

  useEffect(() => {
    return () => vault.current?.lockVault();
  }, []);

  return <App
    screen={screen}
    entries={entries}
    onSubmit={handleSubmit}
    onLock={handleLock}
  />;
}
