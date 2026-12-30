import { readFileSync } from "node:fs";
import { useApp, useInput } from "ink";
import UnlockPage from "./UnlockPage.js";
import Vault from "./Vault.js";

const banner = readFileSync(
  new URL("../../public/assets/banner.txt", import.meta.url),
  "utf8",
).trimEnd();

interface AppProps {
  screen?: "create" | "unlock" | "vault";
  onSubmit?: (password: string) => Promise<void>;
  onLock?: () => void;
}

export default function App({ screen = "unlock", onSubmit, onLock }: AppProps) {
  const { exit } = useApp();

  useInput((input, key) => {
    if (key.ctrl && input === "q") exit();
    if (key.ctrl && input === "l" && screen === "vault") onLock?.();
  });

  if (screen === "vault") return <Vault />;
  return (
    <UnlockPage
      banner={banner}
      creating={screen === "create"}
      onSubmit={onSubmit}
    />
  );
}
