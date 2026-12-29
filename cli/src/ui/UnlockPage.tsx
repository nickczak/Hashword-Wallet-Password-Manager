import { useState } from "react";
import { Box, Text, useInput, useWindowSize } from "ink";

interface UnlockPageProps {
  banner: string;
  showBanner: boolean;
  creating: boolean;
  onSubmit: (masterPassword: string) => Promise<void>;
}

const green = "#39FF14";

export default function UnlockPage({
  banner,
  showBanner,
  creating,
  onSubmit,
}: UnlockPageProps) {
  const { columns } = useWindowSize();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function submit() {
    if (creating && Array.from(password).length < 16) {
      setMessage("Use at least 16 characters.");
      return;
    }
    if (!password || (creating && !confirmation)) {
      setMessage(
        creating ? "Complete both fields." : "Enter your master password.",
      );
      return;
    }
    if (creating && password !== confirmation) {
      setConfirmation("");
      setConfirming(true);
      setMessage("Passwords do not match. Confirm again.");
      return;
    }

    setLoading(true);
    setMessage("");
    setPassword("");
    setConfirmation("");
    setConfirming(false);
    try {
      await onSubmit(password);
    } catch {
      setMessage(
        creating
          ? "Could not create vault. Check permissions or restart."
          : "Incorrect password or unreadable vault.",
      );
    } finally {
      setLoading(false);
    }
  }

  useInput((input, key) => {
    if (loading) return;
    if (key.escape) {
      setPassword("");
      setConfirmation("");
      setMessage("");
      setConfirming(false);
      return;
    }
    if (key.ctrl || key.meta) return;
    if (creating && (key.tab || key.upArrow || key.downArrow)) {
      setConfirming((value) => !value);
    } else if (key.return) {
      if (creating && !confirming && password) setConfirming(true);
      else void submit();
    } else {
      const update = confirming ? setConfirmation : setPassword;
      if (key.backspace || key.delete) {
        update((value) => Array.from(value).slice(0, -1).join(""));
      } else if (input && !/[\x00-\x1f\x7f-\x9f]/.test(input)) {
        update((value) => value + input);
      } else return;
      setMessage("");
    }
  });

  const width = Math.min(48, Math.max(12, columns - 10));

  function passwordField(label: string, value: string, active: boolean) {
    return (
      <Box flexDirection="column" marginTop={1} width={width}>
        <Text color={active ? green : "gray"}>{label}</Text>
        <Box
          borderStyle="single"
          borderColor={active ? green : "gray"}
          paddingX={1}
        >
          <Text color={green}>
            {"•".repeat(Math.min(Array.from(value).length, width - 5))}
          </Text>
          {active && !loading && <Text backgroundColor={green}> </Text>}
        </Box>
      </Box>
    );
  }

  return (
    <Box
      flexGrow={1}
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
    >
      {showBanner && <Text color={green}>{banner}</Text>}
      <Text color={green}>{creating ? "Create vault" : "Unlock vault"}</Text>
      <Text dimColor>Local only · no password recovery</Text>
      {passwordField("Master password", password, !confirming)}
      {creating &&
        passwordField("Confirm master password", confirmation, confirming)}
      {creating && (
        <Text dimColor>Use at least 16 characters. Keep a secure backup.</Text>
      )}
      <Box marginTop={1}>
        <Text dimColor>
          {loading
            ? "Please wait…"
            : creating
              ? "enter next / create · tab switch · ctrl+q quit"
              : "enter unlock · esc clear · ctrl+q quit"}
        </Text>
      </Box>
      {message && <Text color="red">{message}</Text>}
    </Box>
  );
}
