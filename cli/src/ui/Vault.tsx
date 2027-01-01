import { useState } from "react";
import { Box, Text, useInput, useWindowSize } from "ink";
import type { EntrySummary } from "../core.js"

const green = "#39FF14";
type Category = "Passwords" | "Wallets";

interface VaultProps {
  entries: EntrySummary[];
}

export default function Vault({ entries }: VaultProps) {
  const { columns, rows } = useWindowSize();
  const [category, setCategory] = useState<Category>("Passwords");
  const [showNotice, setShowNotice] = useState(false);

  const filteredEntries = entries.filter((entry) => entry.category === category);

  useInput((input, key) => {
    if (showNotice) {
      if (key.return) setShowNotice(false);
      return;
    }
    if (key.ctrl && input === "p") return setShowNotice(true);
    if (key.ctrl || key.meta) return;
    if (key.tab || key.leftArrow || key.rightArrow) {
      setCategory((current) =>
        current === "Passwords" ? "Wallets" : "Passwords",
      );
    } else if (input === "p") {
      setCategory("Passwords");
    } else if (input === "w") {
      setCategory("Wallets");
    }
  });

  if (showNotice) {
    return (
      <Box
        width={columns}
        height={rows}
        alignItems="center"
        justifyContent="center"
      >
        <Box
          width={Math.min(columns, 58)}
          flexDirection="column"
          borderStyle="single"
          borderColor={green}
          paddingX={1}
        >
          <Text bold color={green}>
            Vault recovery
          </Text>
          <Box marginY={1} flexDirection="column">
            <Text>
              Hashword cannot reset your master password. If you forget it, you
              lose access to your vault.
            </Text>
            <Text>
              Keep a secure backup of your encrypted vault file. You still need
              your master password to open it.
            </Text>
          </Box>
          <Box justifyContent="center">
            <Text bold color="black" backgroundColor={green}>
              {"   OK   "}
            </Text>
          </Box>
        </Box>
      </Box>
    );
  }

  const separator = (
    <Box
      borderStyle="single"
      borderColor="gray"
      borderLeft={false}
      borderRight={false}
      borderBottom={false}
    />
  );
  return (
    <Box
      flexDirection="column"
      height={rows}
      width={columns}
      paddingX={columns < 80 ? 1 : 4}
    >
      <Box justifyContent="space-between">
        <Text bold color={green}>
          hashword
        </Text>
        <Text color={green}>unlocked</Text>
      </Box>
      <Box
        borderStyle="single"
        borderColor="gray"
        borderBottom={false}
        borderLeft={false}
        borderRight={false}
        justifyContent="center"
        gap={1}
      >
        {(["Passwords", "Wallets"] as const).map((name) => (
          <Box
            key={name}
            borderStyle="single"
            borderColor={name === category ? green : "gray"}
            paddingX={1}
          >
            <Text color={name === category ? green : "gray"}>
              {name === "Passwords" ? "p passwords" : "w wallets"}
            </Text>
          </Box>
        ))}
      </Box>
      <Text dimColor>Local vault · ctrl+p recovery notice</Text>
      <Box flexGrow={1} gap={2}>
        <Box
          flexDirection="column"
          width={columns < 68 ? "100%" : "40%"}
          borderStyle="single"
          borderColor={green}
          paddingX={1}
        >
          <Text color={green}>
            {category} ({filteredEntries.length})
          </Text>
          {separator}
          {filteredEntries.map((entry) => (
            <Text key={entry.id} wrap="truncate">{entry.title}</Text>
          ))}
        </Box>
      </Box>
      {separator}
      <Text>
        p passwords · w wallets · tab switch
        <Text color={green}> ctrl+l</Text> lock
        <Text color={green}> ctrl+q</Text> quit
      </Text>
    </Box>
  );
}
