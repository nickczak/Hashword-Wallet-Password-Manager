export const tabs = ["Passwords", "Wallets", "Account"];
type Field = [label: string, value: string, secret?: boolean];
type Entry = { title: string; fields: Field[] };

function login(title: string, username: string, site: string): Entry {
  return {
    title,
    fields: [
      ["Username", username],
      ["Email", "alex@example.com"],
      ["Password", "example-only", true],
      ["Website", "https://" + site],
      ["One-time password secret", "", true],
      ["Recovery codes", "", true],
      ["Notes", ""],
    ],
  };
}
function wallet(name: string): Entry {
  return {
    title: "Example " + name + " wallet",
    fields: [
      ["Network", "Example network"],
      ["Public address", "0x0000...example"],
      ["Wallet type", "Hardware wallet"],
      ["Private key", "example-key", true],
      ["Recovery phrase", "sample phrase for display only", true],
      ["Passphrase", "", true],
      ["PIN", "1234", true],
      ["Derivation path", ""],
      ["Notes", ""],
    ],
  };
}
export const initialVault = {
  groups: [
    [
      login("Example email account", "alex@example.com", "example.com"),
      login("Example source control login", "alex-demo", "code.example.com"),
      login("Example banking login", "alex", "bank.example.com"),
    ],
    [wallet("primary"), wallet("savings")],
    [
      {
        title: "Account",
        fields: [
          ["Username", "alex-example"],
          ["Password", "example-only", true],
        ],
      } as Entry,
    ],
  ],
  tab: 0,
  item: 0,
  field: 0,
  mode: "list" as "list" | "detail" | "edit" | "prompt",
  draft: "",
  revealed: false,
  error: "",
};
export type VaultState = typeof initialVault;
export function selection(s: VaultState) {
  const entries = s.groups[s.tab];
  const entry = entries[s.item];
  return { entries, entry, current: entry.fields[s.field] };
}
export function display(field: Field, visible: boolean) {
  return !field[1] ? "(empty)" : field[2] && !visible ? "••••••••" : field[1];
}
export const shortcuts = ["p", "w", "a"];
export function control(s: VaultState, key: string): VaultState {
  const { entries, entry, current } = selection(s);
  const clean = { ...s, draft: "", revealed: false, error: "" };
  if (key === "Escape")
    return {
      ...clean,
      mode:
        (s.mode === "detail" && !s.revealed) || s.mode === "list"
          ? "list"
          : "detail",
    };
  if (s.mode === "edit" || s.mode === "prompt") {
    if (key !== "Enter") return s;
    if (s.mode === "prompt")
      return s.draft === "demo"
        ? { ...clean, mode: "detail", revealed: true }
        : { ...clean, error: "Incorrect demo key" };
    const groups = structuredClone(s.groups);
    groups[s.tab][s.item].fields[s.field][1] = s.draft;
    return { ...clean, groups, mode: "detail" };
  }
  const tab = shortcuts.indexOf(key);
  if (tab >= 0) return { ...initialVault, groups: s.groups, tab };
  const step = ["j", "ArrowDown"].includes(key)
    ? 1
    : ["k", "ArrowUp"].includes(key)
      ? -1
      : 0;
  if (step)
    return s.mode === "list"
      ? {
          ...clean,
          item: (s.item + step + entries.length) % entries.length,
          field: 0,
        }
      : {
          ...clean,
          field: (s.field + step + entry.fields.length) % entry.fields.length,
        };
  if (key === "Enter") {
    if (s.mode === "list") return { ...clean, mode: "detail" };
    if (current[2] && current[1] && !s.revealed)
      return { ...clean, mode: "prompt" };
    return clean;
  }
  if (key === "i" && s.mode === "detail")
    return { ...clean, mode: "edit", draft: current[1] };
  return s;
}
