import { useState } from "react";
import { Box, Text, useInput, useWindowSize } from "ink";

interface UnlockPageProps {
  banner: string;
  creating: boolean;
  onSubmit?: (masterPassword: string) => Promise<void>;
}

const green = "#39FF14";

export default function UnlockPage({
  banner,
  creating,
  onSubmit,
}: UnlockPageProps) {
  const { columns, rows } = useWindowSize();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const padding = columns < 70 ? 2 : 4;
  const contentWidth = Math.max(1, columns - padding * 2);
  const width = Math.min(40, contentWidth);
  const rule = "─".repeat(contentWidth);

  async function submit() {
    if (!onSubmit) {
      setPassword("");
      setMessage("Vault access is not connected.");
      return;
    }

    if (creating && Array.from(password).length < 16) {
      setMessage("Use at least 16 characters.");
      return;
    }

    setLoading(true);
    setMessage("");
    setPassword("");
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
    if (loading || key.ctrl || key.meta) return;
    if (key.return) return void submit();
    setMessage("");
    if (key.escape) setPassword("");
    else if (key.backspace || key.delete)
      setPassword((value) => Array.from(value).slice(0, -1).join(""));
    else if (input && !/[\x00-\x1f\x7f-\x9f]/.test(input))
      setPassword((value) => value + input);
  });

  return (
    <Box
      flexDirection="column"
      width={columns}
      height={rows}
      paddingX={padding}
    >
      <Box justifyContent="space-between">
        <Text bold color={green}>
          hashword
        </Text>
        <Text color="gray">locked</Text>
      </Box>
      <Text dimColor>{rule}</Text>
      <Box justifyContent="center" gap={1}>
        {["passwords", "wallets"].map((tab) => (
          <Box key={tab} borderStyle="single" borderColor="gray" paddingX={1}>
            <Text color="gray">🔒 {tab}</Text>
          </Box>
        ))}
      </Box>
      <Box
        flexGrow={1}
        flexBasis={0}
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
      >
        {contentWidth >= 58 && rows >= 24 && (
          <Box marginBottom={1}>
            <Text color={green}>{banner}</Text>
          </Box>
        )}
        <Text dimColor>wallet &amp; password manager</Text>
        {creating && <Text color={green}>Create vault</Text>}
        <Box
          marginTop={1}
          width={width}
          borderStyle="single"
          borderColor={green}
          paddingX={1}
        >
          <Box width={10} flexShrink={0}>
            <Text color={green}>Password:</Text>
          </Box>
          <Text color={green}>
            {"•".repeat(
              Math.min(Array.from(password).length, Math.max(0, width - 15)),
            )}
          </Text>
          {!loading && (
            <Text color="black" backgroundColor={green}>
              {" "}
            </Text>
          )}
          {!password && (
            <Text dimColor wrap="truncate">
              {loading ? "please wait…" : "master password"}
            </Text>
          )}
        </Box>
        <Box height={1} flexShrink={0}>
          <Text dimColor wrap="truncate">
            {message}
          </Text>
        </Box>
      </Box>
      <Text dimColor>{rule}</Text>
      <Box gap={3}>
        <Text>
          <Text color={green}>enter</Text>
          <Text dimColor> {creating ? "create" : "unlock"}</Text>
        </Text>
        <Text>
          <Text color={green}>ctrl+q</Text>
          <Text dimColor> quit</Text>
        </Text>
      </Box>
    </Box>
  );
}
