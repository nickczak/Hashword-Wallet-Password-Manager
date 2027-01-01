import { readFileSync } from "node:fs";
import { useApp, useInput } from "ink";
import UnlockPage from "./UnlockPage.js";
import Vault from "./Vault.js";
import type { EntrySummary } from "../core.js";

const banner = readFileSync(
  new URL("../../public/assets/banner.txt", import.meta.url),
  "utf8",
).trimEnd();

interface AppProps {
  screen?: "create" | "unlock" | "vault";
  entries: EntrySummary[];
  onSubmit?: (password: string) => Promise<void>;
  onLock?: () => void;
}

export default function App({
  screen = "unlock",
  entries,
  onSubmit,
  onLock
}: AppProps) {
  const { exit } = useApp();

  useInput((input, key) => {
    if (key.ctrl && input === "q") exit();
    if (key.ctrl && input === "l" && screen === "vault") onLock?.();
  });

  if (screen === "vault") return <Vault entries={entries} />;
  return (
    <UnlockPage
      banner={banner}
      creating={screen === "create"}
      onSubmit={onSubmit}
    />
  );
}
