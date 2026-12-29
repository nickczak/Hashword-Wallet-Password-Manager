import Vault from "./Vault.js";
import React from "react";
import { readFileSync } from "node:fs";
import { Box, Text, useApp, useInput, useWindowSize } from "ink";
import * as api from "../lib/api.js";
import type { Account } from "../lib/api.js";
import LoginPage, { type LoginField } from "./LoginPage.js";
import UnlockPage from "./UnlockPage.js";

const banner = readFileSync(
  new URL("../../public/assets/banner.txt", import.meta.url),
  "utf8",
).trimEnd();
const green = "#39FF14";

export default function App() {
  const { columns, rows } = useWindowSize();
  const { exit } = useApp();
  const [message, setMessage] = React.useState("");
  const [password, setPassword] = React.useState("");

  const [username, setUsername] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [creating, setCreating] = React.useState(false);
  const [field, setField] = React.useState<LoginField>("username");
  const fields: LoginField[] = creating ? ["username", "email", "password"] : ["username", "password"];
  const [account, setAccount] = React.useState<Account | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [creatingVault, setCreatingVault] = React.useState(false);
  const [unlocked, setUnlocked] = React.useState(false);
  const [demo, setDemo] = React.useState(false);

  // CONFIG
  const isLocal = api.baseURL === "http://localhost:3000";

  // Account creation/sign-in
  async function submit() {
    if (loading) return;
    if (!username.trim() || !password || (creating && !email.trim())) {
      setMessage("Complete all fields before submitting.");
      return;
    }
    if (creating && password.length < 12) {
      setMessage("Use an account password with at least 12 characters.");
      return;
    }

    setLoading(true);
    setMessage(creating ? "Creating account…" : "Signing in…");
    const submittedPassword = password;
    setPassword("");
    try {
      const result = creating
        ? await api.register({ name: username.trim(), username: username.trim(), email: email.trim(), password: submittedPassword })
        : await api.login(username.trim(), submittedPassword);
      setUnlocked(false);
      // Until the API reports vault status, only registration signals first-time setup.
      setCreatingVault(creating);
      setCreating(false);
      setAccount(result);
      setMessage("");
    } catch {
      setMessage(creating ? "Unable to register. Check your details, username availability, and connection." : "Unable to sign in. Check your credentials and connection.");
    } finally { setLoading(false); }
  }

  async function unlockVault(masterPassword: string) {
    const valid = await verifyMasterPassword(masterPassword);

    if (valid) {
      setCreatingVault(false);
      setUnlocked(true);
    } else {
      throw new Error("Incorrect master password.");
    }
  }

  async function signOut() {
    setLoading(true);
    setUnlocked(false);
    setCreatingVault(false);
    setAccount(null);
    setPassword("");
    setMessage("Signing out…");
    try {
      await api.logout();
      setMessage("");
    } catch {
      setMessage("Local session cleared. Server sign-out failed; the session will expire automatically.");
    } finally { setLoading(false); }
  }

  useInput((input, key) => {
    if (key.ctrl && input.toLowerCase() === "q") { exit(); return; }
    if (loading || account || demo) return;

    // Isolate demo
    if (isLocal) {
      if (key.ctrl && input === "d") {
        setPassword("");
        setDemo(true);
        return;
      }
    }

    // Handle every possible input case (given keybinds)
    if (key.ctrl && input.toLowerCase() === "r") {
      setCreating((value) => !value);
      setField("username");
      setPassword("");
      setMessage("");
    } else if (key.tab || key.upArrow || key.downArrow) {
      const direction = key.upArrow || (key.tab && key.shift) ? -1 : 1;
      setField(fields[(fields.indexOf(field) + direction + fields.length) % fields.length]);
    } else if (key.return) {
      if (field !== "password") setField(fields[fields.indexOf(field) + 1]);
      else void submit();
    } else if (key.backspace || key.delete) {
      const update = (value: string) => Array.from(value).slice(0, -1).join("");
      if (field === "username") setUsername(update);
      else if (field === "email") setEmail(update);
      else setPassword(update);
    } else if (!key.ctrl && !key.meta && input && !/[\x00-\x1f\x7f]/.test(input)) {
      if (field === "username") setUsername((value) => value + input);
      else if (field === "email") setEmail((value) => value + input);
      else setPassword((value) => value + input);
    }
  });

  if (isLocal && demo) {
    return <Vault lock={() => setDemo(false)} />;
  }

  if (account && unlocked) {
    return <Vault lock={() => setUnlocked(false)} />;
  }

  if (account) {
    return (
      <UnlockPage
        banner={banner}
        showBanner={columns >= 58 && rows >= 24}
        creating={creatingVault}
        onSubmit={creatingVault ? undefined : unlockVault}
        onSignOut={signOut}
      />
    );
  }

  const padding = columns < 70 ? 2 : 4;
  const contentWidth = Math.max(1, columns - padding * 2);

  return (
    <Box flexDirection="column" width={columns} height={rows} paddingX={padding}>
      <Box justifyContent="space-between">
        <Text bold color={green}>hashword</Text>
        <Text color="gray">locked</Text>
      </Box>
      <Text dimColor>{"─".repeat(contentWidth)}</Text>
      <Box justifyContent="center" gap={1}>
        {["passwords", "wallets", "account"].map((tab) => (
          <Box key={tab} borderStyle="single" borderColor="gray" paddingX={1}>
            <Text color="gray">🔒 {tab}</Text>
          </Box>
        ))}
      </Box>
      <LoginPage
        banner={banner}
        showBanner={contentWidth >= 58 && rows >= (creating ? 29 : 24)}
        enteredPassword={password}
        username={username}
        email={email}
        creating={creating}
        loading={loading}
        field={field}
        message={message}
      />
      <Text dimColor>{"─".repeat(contentWidth)}</Text>
      <Box gap={3}>
        <Text>
          <Text color={green}>enter</Text>
          <Text dimColor> submit / tab fields</Text>
          {isLocal && (
            <Text dimColor> · ctrl+d demo</Text>
          )}
        </Text>
        <Text><Text color={green}>ctrl+q</Text><Text dimColor> quit</Text></Text>
      </Box>
    </Box>
  );
}
