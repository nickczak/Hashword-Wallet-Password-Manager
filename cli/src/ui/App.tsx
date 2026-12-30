import { useEffect, useState } from "react";
import { existsSync, readFileSync } from "node:fs";
import { useApp, useInput } from "ink";
import { openVault, vaultPath, type LocalVault } from "../lib/vault.js";
import UnlockPage from "./UnlockPage.js";
import Vault from "./Vault.js";

const banner = readFileSync(
  new URL("../../public/assets/banner.txt", import.meta.url),
  "utf8",
).trimEnd();
export const idleLimit = 5 * 60 * 1000;

export default function App({ path = vaultPath }: { path?: string }) {
  const { exit } = useApp();
  const [session, setSession] = useState<{
    vault: LocalVault;
    created: boolean;
  } | null>(null);
  const vault = session?.vault;
  const creating = !vault && !existsSync(path);

  useEffect(() => () => vault?.lock(), [vault]);
  useInput((input, key) => {
    if (key.ctrl && input === "q") {
      vault?.lock();
      exit();
    }
  });

  if (session)
    return (
      <Vault
        vault={session.vault}
        newlyCreated={session.created}
        lock={() => {
          session.vault.lock();
          setSession(null);
        }}
        idleLimit={idleLimit}
      />
    );
  return (
    <UnlockPage
      banner={banner}
      creating={creating}
      onSubmit={async (password) => {
        const opened = await openVault(path, password, creating);
        setSession({ vault: opened, created: creating });
      }}
    />
  );
}
