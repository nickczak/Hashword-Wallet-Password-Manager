"use client";

import { useEffect, useRef, useState } from "react";
import {
  control,
  demoPassword,
  display,
  initialVault,
  selection,
  shortcuts,
  tabs,
} from "../lib/demo";

export default function Vault({ onLock }: { onLock: () => void }) {
  const [s, set] = useState(initialVault);
  const root = useRef<HTMLDivElement>(null);
  const { entries, entry, current } = selection(s);
  const list = s.mode === "list";
  const prompt = s.mode === "prompt";
  const editing = s.mode === "edit";
  const press = (key: string) => set((v) => control(v, key));
  useEffect(() => {
    if (!editing && !prompt) root.current?.focus({ preventScroll: true });
    root.current
      ?.querySelector("[data-current]")
      ?.scrollIntoView({ block: "nearest" });
  }, [editing, prompt, s.field, s.item, s.tab]);
  const input = (
    <input
      autoFocus
      aria-label={prompt ? "Demo password" : current[0]}
      type={prompt || current[2] ? "password" : "text"}
      autoComplete="off"
      className="terminal-input min-w-0 w-full outline-none text-terminal-accent"
      maxLength={256}
      value={s.draft}
      onChange={(e) => set({ ...s, draft: e.target.value, error: "" })}
    />
  );
  return (
    <div
      ref={root}
      tabIndex={-1}
      className="vault"
      onKeyDown={(e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || e.nativeEvent.isComposing)
          return;
        if (e.key === "Enter" && e.target instanceof HTMLButtonElement) return;
        if (
          ["Enter", "Escape", "ArrowUp", "ArrowDown"].includes(e.key) ||
          (!editing && !prompt && ["j", "k", "i", ...shortcuts].includes(e.key))
        ) {
          e.preventDefault();
          press(e.key);
          if (!editing && !prompt) root.current?.focus({ preventScroll: true });
        }
      }}
    >
      <header className="flex justify-between border-b border-neutral-600 pb-2 text-terminal-accent">
        <strong>hashword</strong>
        <button onClick={onLock} className="underline underline-offset-4">Lock demo</button>
      </header>
      <nav className="my-4 flex justify-center gap-2" aria-label="Vault">
        {tabs.map((name, i) => (
          <button
            key={name}
            disabled={prompt || editing}
            aria-pressed={s.tab === i}
            onClick={() => press(shortcuts[i])}
          >
            {shortcuts[i]} {name.toLowerCase()}
          </button>
        ))}
      </nav>
      <p className="mb-3 text-neutral-400">
        Sample data only · never enter real secrets · edits reset when you leave
      </p>
      {prompt ? (
        <div className="grid min-h-80 place-items-center">
          <section
            role="dialog"
            aria-labelledby="reveal"
            className="w-full max-w-md border border-terminal-accent p-6"
          >
            <h2 id="reveal">Reveal {current[0]}</h2>
            <p>Enter <code className="select-all text-terminal-accent">{demoPassword}</code> to reveal this fictional value.</p>
            <label className="mt-4 flex gap-2 whitespace-nowrap">
              Demo password: {input}
            </label>
            <p role="alert" className="text-red-400">
              {s.error}
            </p>
          </section>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-[2fr_3fr]">
          <section className="pane" data-active={list}>
            <h2>
              {tabs[s.tab]} ({entries.length})
            </h2>
            <hr />
            {entries.map((e, i) => (
              <button
                key={e.title}
                className="entry"
                disabled={editing}
                aria-pressed={i === s.item}
                onClick={() =>
                  set({
                    ...initialVault,
                    groups: s.groups,
                    tab: s.tab,
                    item: i,
                    mode: "detail",
                  })
                }
              >
                {i === s.item ? "> " : "  "}
                {e.title}
              </button>
            ))}
          </section>
          <section
            className="pane md:h-[clamp(22rem,54vh,38rem)] md:overflow-auto"
            data-active={!list}
          >
            <h2>{entry.title}</h2>
            <p>
              Field {s.field + 1} of {entry.fields.length}
            </p>
            <hr />
            {entry.fields.map((f, i) => {
              const active = !list && i === s.field;
              if (active && editing)
                return (
                  <label
                    key={f[0]}
                    className="field text-terminal-accent"
                    data-current=""
                  >
                    {f[0]} · editing{input}
                  </label>
                );
              return (
                <button
                  className="field"
                  key={f[0]}
                  disabled={editing}
                  data-current={active ? "" : undefined}
                  onClick={() => {
                    const next = {
                      ...s,
                      mode: "detail" as const,
                      field: i,
                      revealed: active && s.revealed,
                    };
                    set(f[2] ? control(next, "Enter") : next);
                  }}
                >
                  <span>{f[0]}</span>
                  {display(f, active && s.revealed)}
                </button>
              );
            })}
          </section>
        </div>
      )}
      <footer className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-neutral-600 pt-2">
        {editing || prompt ? (
          <>
            <button onClick={() => press("Enter")}>
              enter {editing ? "save" : "confirm"}
            </button>
            <button onClick={() => press("Escape")}>esc cancel</button>
          </>
        ) : (
          <>
            <span>j/k or ↑/↓ move</span>
            <button
              disabled={!list && !(current[2] && current[1])}
              onClick={() => press("Enter")}
            >
              enter {list ? "open" : s.revealed ? "hide" : "reveal"}
            </button>
            <button disabled={list} onClick={() => press("i")}>
              i edit
            </button>
            <button onClick={() => press("Escape")}>esc back</button>
          </>
        )}
        <button
          className="ml-auto text-terminal-accent"
          onClick={() => set(initialVault)}
        >
          reset demo
        </button>
      </footer>
    </div>
  );
}
