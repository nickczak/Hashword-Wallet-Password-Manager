"use client";

import { useState, type SubmitEvent } from "react";
import { demoPassword } from "@/lib/demo";
import Command from "./Command";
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

  function positionCursor(input: HTMLInputElement) {
    input.parentElement?.style.setProperty("--column", String(input.selectionStart ?? 0));
    input.parentElement?.style.setProperty("--offset", input.scrollLeft + "px");
  }

  function unlock(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = event.currentTarget.elements.namedItem("demo-password");
    if (!(input instanceof HTMLInputElement)) return;
    const matches = input.value === demoPassword;
    input.value = "";
    positionCursor(input);
    setInvalid(!matches);
    if (matches) setUnlocked(true);
    else input.focus();
  }

  if (unlocked) return <Vault onLock={() => setUnlocked(false)} />;

  return (
    <div className="demo-terminal terminal-intro">
      <Command animate>echo &quot;Hello from Nicholas Sobchak&quot;</Command>
      <p className="demo-output">Hello from Nicholas Sobchak</p>
      <Command animate>install hashword</Command>
      <p className="demo-output">LINK_TO_REPO_RELEASE</p>
      <Command animate>hashword</Command>
      <div className="demo-output text-terminal-accent">
        <pre aria-hidden="true" className="mt-5 mb-12 whitespace-pre font-mono text-[clamp(3px,1.13vw,16px)] leading-[1.2]">{banner}</pre>
        <h1 className="sr-only">Hashword terminal</h1>
        <form onSubmit={unlock} autoComplete="off" className="max-w-[40ch] space-y-4">
          <label className="demo-prompt">
            <span>Password:</span>
            <span className="demo-entry">
              <input
                id="demo-password"
                type="password"
                required
                autoComplete="off"
                placeholder={`enter ${demoPassword}`}
                aria-invalid={invalid}
                onChange={(event) => {
                  setInvalid(false);
                  positionCursor(event.currentTarget);
                }}
                onSelect={(event) => positionCursor(event.currentTarget)}
                onScroll={(event) => positionCursor(event.currentTarget)}
              />
            </span>
          </label>
          {invalid && <p role="alert" className="text-neutral-400"># Incorrect demo password. Try again.</p>}
          <button type="submit" className="cursor-pointer underline underline-offset-4 focus-visible:outline focus-visible:outline-offset-4">
            submit
          </button>
        </form>
      </div>
    </div>
  );
}
