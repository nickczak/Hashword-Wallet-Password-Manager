import { useEffect, useRef, useState } from "react";
import { Box, Text, useInput, useWindowSize } from "ink";
import {
  fields,
  sensitive,
  type Category,
  type Entry,
  type LocalVault,
} from "../lib/vault.js";

const green = "#39FF14";
type Mode = "list" | "detail" | "new" | "edit" | "delete";

interface Props {
  vault: LocalVault;
  newlyCreated: boolean;
  lock: () => void;
  idleLimit: number;
}

export default function Vault({ vault, newlyCreated, lock, idleLimit }: Props) {
  const { columns, rows } = useWindowSize();
  const [showNotice, setShowNotice] = useState(newlyCreated);
  const [category, setCategory] = useState<Category>("Passwords");
  const [item, setItem] = useState(0);
  const [field, setField] = useState(0);
  const [mode, setMode] = useState<Mode>("list");
  const [draft, setDraft] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [page, setPage] = useState(0);
  useEffect(() => {
    if (!revealed) return;
    const hide = setTimeout(() => setRevealed(false), 15000);
    return () => clearTimeout(hide);
  }, [revealed]);
  const [message, setMessage] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const deadline = useRef(0);
  useEffect(() => {
    deadline.current = Date.now() + idleLimit;
    timer.current = setTimeout(lock, idleLimit);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [idleLimit, lock]);

  const entries = vault.entries.filter((e) => e.category === category);
  const entry = entries[item];
  const labels = fields[category];
  const label = labels[field];
  // Leave room for double-width terminal characters.
  const pageSize =
    Math.max(1, Math.floor((columns - 14) / 2)) * Math.max(1, rows - 13);
  const secret = revealed && entry ? Array.from(entry.values[field]) : [];
  const lastPage = Math.max(0, Math.ceil(secret.length / pageSize) - 1);
  const activePage = Math.min(page, lastPage);
  const list = mode === "list";
  const dialog = !list && mode !== "detail";

  function save(next: Entry[], nextItem: number, nextMode: Mode) {
    try {
      vault.save(next);
      setItem(nextItem);
      setMode(nextMode);
      setDraft("");
      setMessage("Saved locally");
    } catch {
      setMessage("Save failed. Check permissions and other open copies.");
    }
  }

  useInput((input, key) => {
    if (Date.now() >= deadline.current || (key.ctrl && input === "l"))
      return lock();
    deadline.current = Date.now() + idleLimit;
    timer.current?.refresh();
    if (key.ctrl && input === "p") {
      setRevealed(false);
      setShowNotice(true);
      return;
    }
    if (showNotice) {
      if (key.return) setShowNotice(false);
      return;
    }
    if (key.ctrl || key.meta) return;
    setMessage("");
    if (revealed && (key.leftArrow || key.rightArrow)) {
      setPage(
        Math.max(0, Math.min(lastPage, activePage + (key.rightArrow ? 1 : -1))),
      );
      return;
    }
    setRevealed(false);
    if (key.escape) {
      setDraft("");
      if (dialog)
        setMode(mode === "new" || mode === "delete" ? "list" : "detail");
      else if (!revealed) setMode("list");
      return;
    }
    if (dialog) {
      if (mode === "delete") {
        if (input === "y") {
          save(
            vault.entries.filter((e) => e !== entry),
            Math.max(0, item - 1),
            "list",
          );
          setField(0);
        } else setMode("list");
        return;
      }
      if (key.backspace || key.delete) {
        setDraft((value) => Array.from(value).slice(0, -1).join(""));
      } else if (key.return) {
        if ((mode === "new" || field === 0) && !draft.trim())
          return setMessage("Enter a title.");
        if (mode === "new") {
          const values = labels.map((_, i) => (i === 0 ? draft.trim() : ""));
          save(
            [...vault.entries, { category, values }],
            entries.length,
            "detail",
          );
        } else {
          const values = entry.values.slice();
          values[field] = draft;
          save(
            vault.entries.map((e) => (e === entry ? { category, values } : e)),
            item,
            "detail",
          );
        }
      } else if (input && !/[\x00-\x1f\x7f-\x9f]/.test(input)) {
        setDraft((value) => value + input);
      }
      return;
    }
    if (input === "p" || input === "w" || key.tab) {
      setCategory(
        key.tab
          ? category === "Passwords"
            ? "Wallets"
            : "Passwords"
          : input === "p"
            ? "Passwords"
            : "Wallets",
      );
      setItem(0);
      setField(0);
      setMode("list");
      return;
    }
    if (input === "n") {
      setField(0);
      setMode("new");
      return;
    }
    if (!entry) return;
    const step =
      key.upArrow || input === "k"
        ? -1
        : key.downArrow || input === "j"
          ? 1
          : 0;
    if (step) {
      if (list) {
        setItem((item + entries.length + step) % entries.length);
        setField(0);
      } else setField((field + labels.length + step) % labels.length);
    } else if (list && input === "d") setMode("delete");
    else if (key.return && list) setMode("detail");
    else if (!list && input === "i") {
      setDraft(entry.values[field]);
      setMode("edit");
    } else if (
      key.return &&
      sensitive.has(label) &&
      entry.values[field] &&
      !revealed
    ) {
      setPage(0);
      setRevealed(true);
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
            <Text bold color="black" backgroundColor={green}>{"   OK   "}</Text>
          </Box>
        </Box>
      </Box>
    );
  }

  const narrow = columns < 68;
  const capacity = Math.max(1, Math.floor((rows - 13) / 3));
  const start = Math.max(0, field - capacity + 1);
  const listSize = Math.max(1, Math.floor((rows - 12) / 2));
  const offset = Math.max(0, item - listSize + 1);
  const masked = mode === "edit" && sensitive.has(label);
  const visibleDraft = masked ? "•".repeat(Math.min(40, draft.length)) : draft;
  const inlineWidth = Math.max(
    1,
    (narrow ? columns : Math.floor((columns - 8) * 0.57)) - 9,
  );
  const longReveal = revealed && secret.length * 2 > inlineWidth;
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
      <Text dimColor>
        {message ||
          "Local vault · locks after 5m idle · ctrl+p recovery notice"}
      </Text>
      {longReveal ? (
        <Box flexGrow={1} justifyContent="center" alignItems="center">
          <Box
            flexDirection="column"
            width={Math.max(8, columns - 8)}
            borderStyle="single"
            borderColor={green}
            paddingX={1}
          >
            <Text color={green}>
              {label} · {activePage + 1}/{lastPage + 1}
            </Text>
            <Text>
              {secret
                .slice(activePage * pageSize, (activePage + 1) * pageSize)
                .join("")}
            </Text>
          </Box>
        </Box>
      ) : mode === "new" || mode === "delete" ? (
        <Box flexGrow={1} justifyContent="center" alignItems="center">
          <Box
            flexDirection="column"
            borderStyle="single"
            borderColor={green}
            padding={1}
            width={Math.min(62, columns - 4)}
          >
            <Text color={green} wrap="truncate">
              {mode === "new"
                ? "New entry · title"
                : "Delete " + entry.values[0] + "?"}
            </Text>
            {mode !== "delete" && (
              <Text>
                {visibleDraft.slice(-Math.max(1, Math.min(54, columns - 12)))}█
              </Text>
            )}
          </Box>
        </Box>
      ) : (
        <Box flexGrow={1} gap={2}>
          {(!narrow || list) && (
            <Box
              flexDirection="column"
              width={narrow ? "100%" : "40%"}
              borderStyle="single"
              borderColor={list ? green : "gray"}
              paddingX={1}
            >
              <Text color={green}>
                {category} ({entries.length})
              </Text>
              {separator}
              {!entry && <Text dimColor>Press n to add an entry.</Text>}
              {entries.slice(offset, offset + listSize).map((e, i) => (
                <Box key={offset + i} marginBottom={1}>
                  <Text
                    wrap="truncate"
                    inverse={list && offset + i === item}
                    color={offset + i === item ? green : "white"}
                  >
                    {offset + i === item ? "> " : "  "}
                    {e.values[0]}
                  </Text>
                </Box>
              ))}
            </Box>
          )}
          {entry && (!narrow || !list) && (
            <Box
              flexDirection="column"
              width={narrow ? "100%" : "57%"}
              borderStyle="single"
              borderColor={list ? "gray" : green}
              paddingX={1}
            >
              <Text color={green} wrap="truncate">
                {entry.values[0]}
              </Text>
              <Text dimColor>
                Field {field + 1} of {labels.length}
              </Text>
              {separator}
              {labels.slice(start, start + capacity).map((name, i) => {
                const active = !list && field === start + i;
                const value = entry.values[start + i];
                return (
                  <Box key={name} flexDirection="column" marginBottom={1}>
                    <Text color={active ? green : "gray"}>
                      │ {name}
                      {active && mode === "edit" && " · editing"}
                    </Text>
                    <Text wrap="truncate" color={active ? green : "white"}>
                      │{" "}
                      {active && mode === "edit"
                        ? visibleDraft.slice(-inlineWidth) + "█"
                        : !value
                          ? "(empty)"
                          : sensitive.has(name) && !(active && revealed)
                            ? "••••••••"
                            : value}
                    </Text>
                  </Box>
                );
              })}
            </Box>
          )}
        </Box>
      )}
      {separator}
      <Text>
        {revealed
          ? longReveal
            ? "←/→ pages · esc hide · hides after 15s"
            : "esc hide · hides after 15s"
          : dialog
            ? mode === "delete"
              ? "y delete · esc cancel"
              : "enter save · esc cancel"
            : list
              ? "n new · d delete · j/k move · enter open"
              : "j/k move · i edit · enter reveal/hide · esc back"}
        <Text color={green}> ctrl+l</Text> lock{" "}
        <Text color={green}>ctrl+q</Text> quit
      </Text>
    </Box>
  );
}
