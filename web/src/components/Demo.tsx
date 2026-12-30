"use client";

import { useState, type SubmitEvent } from "react";
import { demoPassword } from "@/lib/demo";
import Vault from "./Vault";

const banner = String.raw`▄▄   ▄▄      ▄▄                                 ▄▄             ▄▄▄  ▄▄▄
██   ██      ██                                 ██            █▀██  ██               █▄                           █▄
██   ██▄███▄ ██  ▄███▄ ▄███▄ ██▄██▄█▄ ▄███▄    ████▄▄███▄       ██  ██               ██                   ▄       ██
██▄█▄████▄▄█ ██  ██    ██ ██ ██ ██ ██ ██▄▄█     ██  ██ ██       ██████   ▄▀▀█▄ ▄██▀█ ████▄▀█▄ █▄ ██▀▄███▄ ████▄▄████
██▀█▀████    ██  ██    ██ ██ ██ ██ ██ ██        ██  ██ ██       ██  ██   ▄█▀██ ▀███▄ ██ ██ ██▄██▄██ ██ ██ ██   ██ ██
▀█   █▀▀███▀ ▀██▄▀███▀ ▀███▀ ██ ██ ██ ▀███▀     ▀██▄▀███▀     ▀██▀  ▀██▄▄▀█▄███▄▄██▀▄██ ██  ▀██▀██▀▄▀███▀▄█▀  ▄█▀███`;

export default function Demo() {
  const [unlocked, setUnlocked] = useState(false);
  const [invalid, setInvalid] = useState(false);

  function unlock(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = event.currentTarget.elements.namedItem("demo-password");
    if (!(input instanceof HTMLInputElement)) return;
    const matches = input.value === demoPassword;
    input.value = "";
    setInvalid(!matches);
    if (matches) setUnlocked(true);
    else input.focus();
  }

  if (unlocked) return <Vault onLock={() => setUnlocked(false)} />;

  return (
    <div className="demo-terminal">
      <p>$ echo &quot;Hello from Neil Martini&quot;</p>
      <p>Hello from Neil Martini</p>
      <p className="flex items-center gap-[1ch]" aria-label="Run hashword">
        <span aria-hidden="true">$</span>
        <span className="demo-command" aria-hidden="true">hashword</span>
      </p>
      <div className="demo-output">
        <pre aria-hidden="true" className="my-5 whitespace-pre font-mono text-[clamp(3px,0.85vw,14px)] leading-[1.2]">{banner}</pre>
        <h1 className="sr-only">Hashword demo</h1>
        <form onSubmit={unlock} autoComplete="off" className="max-w-sm space-y-4">
          <p>$ unlock demo</p>
          <label className="block">
            Password
            <input
              id="demo-password"
              type="password"
              required
              autoComplete="off"
              aria-describedby="demo-hint"
              aria-invalid={invalid}
              onChange={() => setInvalid(false)}
              className="terminal-input w-full border-b border-neutral-700 bg-transparent px-1 py-1 text-terminal-accent outline-none focus:border-terminal-accent"
            />
          </label>
          <p id="demo-hint" className="text-xs text-neutral-400">
            Enter <code className="select-all text-terminal-accent">{demoPassword}</code> in the password field to unlock the demo.
            Never enter a real password.
          </p>
          {invalid && <p role="alert" className="text-neutral-400"># Incorrect demo password. Try again.</p>}
          <button type="submit" className="cursor-pointer underline underline-offset-4 focus-visible:outline focus-visible:outline-offset-4">
            Unlock demo
          </button>
        </form>
      </div>
    </div>
  );
}
