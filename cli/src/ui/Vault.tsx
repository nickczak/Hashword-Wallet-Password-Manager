import React from "react";
import { Box, Text, useInput, useWindowSize } from "ink";
import {
  control,
  display,
  initialVault,
  selection,
  shortcuts,
  tabs,
} from "../lib/vault.js";

const green = "#39FF14";
export default function Vault({ lock }: { lock: () => void }) {
  const [s, set] = React.useState(initialVault);
  const { columns, rows } = useWindowSize();
  const { entries, entry, current } = selection(s);
  const list = s.mode === "list";
  const prompt = s.mode === "prompt";
  const editing = s.mode === "edit";
  useInput((input, key) => {
    if (key.ctrl && input === "l") return lock();
    if (key.ctrl || key.meta) return;
    if ((prompt || editing) && !key.return && !key.escape) {
      if (key.backspace || key.delete)
        set((v) => ({
          ...v,
          draft: Array.from(v.draft).slice(0, -1).join(""),
        }));
      else if (input && !/[\x00-\x1f\x7f-\x9f]/.test(input))
        set((v) => ({ ...v, draft: (v.draft + input).slice(0, 256) }));
      return;
    }
    if (input === "l") return lock();
    set((v) =>
      control(
        v,
        key.return
          ? "Enter"
          : key.escape
            ? "Escape"
            : key.upArrow
              ? "k"
              : key.downArrow
                ? "j"
                : input,
      ),
    );
  });
  const narrow = columns < 68;
  const count = Math.max(1, Math.floor((rows - 13) / 3));
  const start = Math.max(0, s.field - count + 1);
  const draft = (current[2] ? "•".repeat(s.draft.length) : s.draft).slice(
    -Math.max(1, Math.floor(columns / 2) - 6),
  );
  return (
    <Box flexDirection="column" height={rows} paddingX={columns < 80 ? 1 : 4}>
      <Box justifyContent="space-between">
        <Text color={green}>hashword</Text>
        <Text color={green}>demo · unlocked</Text>
      </Box>
      <Box
        borderStyle="single"
        borderBottom={false}
        borderLeft={false}
        borderRight={false}
        justifyContent="center"
        gap={1}
        borderColor="gray"
      >
        {tabs.map((name, i) => (
          <Box
            key={name}
            borderStyle="single"
            borderColor={i === s.tab ? green : "gray"}
            paddingX={narrow ? 0 : 1}
          >
            <Text color={i === s.tab ? green : "gray"}>
              {shortcuts[i]} {name.toLowerCase()}
            </Text>
          </Box>
        ))}
      </Box>
      <Text dimColor>Sample data only · edits reset on exit</Text>
      {prompt ? (
        <Box flexGrow={1} alignItems="center" justifyContent="center">
          <Box
            borderStyle="single"
            borderColor={green}
            flexDirection="column"
            padding={1}
          >
            <Text color={green}>Reveal {current[0]}</Text>
            <Text>Enter demo key (demo)</Text>
            <Text>Master key: {"•".repeat(Math.min(20, s.draft.length))}▏</Text>
            <Text color="red">{s.error}</Text>
          </Box>
        </Box>
      ) : (
        <Box flexGrow={1} gap={2}>
          {(!narrow || list) && (
            <Box
              width={narrow ? "100%" : "40%"}
              flexDirection="column"
              borderStyle="single"
              borderColor={list ? green : "gray"}
              paddingX={1}
            >
              <Text color={green}>
                {tabs[s.tab]} ({entries.length})
              </Text>
              <Box
                borderStyle="single"
                borderColor="gray"
                borderLeft={false}
                borderRight={false}
                borderBottom={false}
              />
              {entries.map((e, i) => (
                <Box key={e.title} marginBottom={1}>
                  <Text
                    wrap="truncate"
                    inverse={list && i === s.item}
                    color={i === s.item ? green : "white"}
                  >
                    {i === s.item ? "> " : "  "}
                    {e.title}
                  </Text>
                </Box>
              ))}
            </Box>
          )}
          {(!narrow || !list) && (
            <Box
              flexDirection="column"
              flexGrow={1}
              width={narrow ? "100%" : "57%"}
              borderStyle="single"
              borderColor={list ? "gray" : green}
              paddingX={1}
            >
              <Text wrap="truncate" color={green}>
                {entry.title}
              </Text>
              <Text>
                Field {s.field + 1} of {entry.fields.length}
              </Text>
              <Box
                borderStyle="single"
                borderColor="gray"
                borderLeft={false}
                borderRight={false}
                borderBottom={false}
              />
              {entry.fields.slice(start, start + count).map((f, i) => {
                const active = !list && start + i === s.field;
                return (
                  <Box key={f[0]} flexDirection="column" marginBottom={1}>
                    <Text wrap="truncate" color={active ? green : "gray"}>
                      │ {f[0]}
                      {active && editing && " · editing"}
                    </Text>
                    <Text wrap="truncate" color={active ? green : "white"}>
                      │{" "}
                      {active && editing
                        ? draft + "█"
                        : display(f, active && s.revealed)}
                    </Text>
                  </Box>
                );
              })}
            </Box>
          )}
        </Box>
      )}
      <Box
        borderStyle="single"
        borderColor="gray"
        borderBottom={false}
        borderLeft={false}
        borderRight={false}
      >
        <Text>
          {prompt || editing
            ? "enter " + (prompt ? "confirm" : "save") + " · esc cancel"
            : "j/k ↑/↓ move · enter open/reveal · i edit · esc back"}
          <Text color={green}> ctrl+l</Text> lock{" "}
          <Text color={green}>ctrl+q</Text> quit
        </Text>
      </Box>
    </Box>
  );
}
