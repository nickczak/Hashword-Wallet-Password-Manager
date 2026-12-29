import { useState } from "react";
import { Box, Text, useInput, useWindowSize } from "ink";

interface UnlockPageProps {
  banner: string;
  showBanner: boolean;
  creating: boolean;
  onSubmit?: (masterPassword: string) => Promise<void>;
  onSignOut: () => void;
}

const green = "#39FF14";

export default function UnlockPage({
  banner,
  showBanner,
  creating,
  onSubmit,
  onSignOut,
}: UnlockPageProps) {
  const { columns } = useWindowSize();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function submit() {
    if (!onSubmit) return;
    if (!password || (creating && !confirmation)) {
      setMessage(creating ? "Complete both fields." : "Enter your master password.");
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
      setMessage(creating ? "Could not create the vault." : "Could not unlock the vault.");
    } finally {
      setLoading(false);
    }
  }

  useInput((input, key) => {
    if (loading) return;
    if (key.escape) {
      setPassword("");
      setConfirmation("");
      onSignOut();
      return;
    }
    if (!onSubmit || key.ctrl || key.meta) return;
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
        <Box borderStyle="single" borderColor={active ? green : "gray"} paddingX={1}>
          <Text color={green}>{"•".repeat(Math.min(Array.from(value).length, width - 5))}</Text>
          {active && !loading && <Text backgroundColor={green}> </Text>}
        </Box>
      </Box>
    );
  }

  return (
    <Box flexGrow={1} flexDirection="column" alignItems="center" justifyContent="center">
      {showBanner && <Text color={green}>{banner}</Text>}
      <Text color={green}>{creating ? "Create vault" : "Unlock vault"}</Text>
      {onSubmit ? (
        passwordField("Master password", password, !confirming)
      ) : (
        <Text dimColor>
          {creating ? "Vault setup is not available yet." : "Vault verification is not available yet."}
        </Text>
      )}
      {onSubmit && creating && passwordField("Confirm master password", confirmation, confirming)}
      <Box marginTop={1}>
        <Text dimColor>
          {!onSubmit ? "esc sign out" : loading ? "Please wait…" : creating
            ? "enter next / create · tab switch · esc sign out"
            : "enter unlock · esc sign out"}
        </Text>
      </Box>
      {message && <Text color="red">{message}</Text>}
    </Box>
  );
}
