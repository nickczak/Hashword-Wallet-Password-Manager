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
  const [vault, setVault] = useState<LocalVault | null>(null);
  const creating = !vault && !existsSync(path);

  useEffect(() => () => vault?.lock(), [vault]);
  useInput((input, key) => {
    if (key.ctrl && input === "q") {
      vault?.lock();
      exit();
    }
  });

  if (vault)
    return (
      <Vault
        vault={vault}
        lock={() => {
          vault.lock();
          setVault(null);
        }}
        idleLimit={idleLimit}
      />
    );
  return (
    <UnlockPage
      banner={banner}
      creating={creating}
      onSubmit={async (password) =>
        setVault(await openVault(path, password, creating))
      }
    />
  );
}
