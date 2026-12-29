"use client";

import Image from "next/image";
import { useState, type SubmitEvent } from "react";
import { demoPassword } from "@/lib/demo";
import Vault from "./Vault";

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
    <div className="flex min-h-[65svh] flex-col items-center justify-center py-8">
      <h1>
        <Image src="/hashword_logo.png" alt="Hashword" width={527} height={144}
          className="h-auto w-[min(78vw,26rem)]" priority />
      </h1>
      <p className="text-center text-neutral-300">Offline password &amp; wallet manager</p>
      <form onSubmit={unlock} autoComplete="off" className="mt-9 w-full max-w-md">
        <div className="flex justify-between border-b border-neutral-700 pb-2">
          <h2>Interactive demo</h2>
          <span className="text-neutral-400">locked</span>
        </div>
        <p id="demo-hint" className="my-5 text-neutral-300">
          Enter <code className="select-all font-bold text-terminal-accent">{demoPassword}</code> in the password field to unlock the demo.
        </p>
        <div className="flex flex-wrap gap-2">
          <label className="flex min-w-0 flex-[1_1_15rem] items-center gap-3 border border-neutral-600 px-3 py-2 focus-within:border-terminal-accent">
            Password
            <input id="demo-password" type="password" required autoComplete="off"
              aria-describedby="demo-hint" aria-invalid={invalid}
              onChange={() => setInvalid(false)}
              className="terminal-input min-w-0 flex-1 bg-transparent outline-none" />
          </label>
          <button type="submit" className="flex-auto cursor-pointer bg-terminal-accent px-4 py-2 font-bold text-black hover:bg-white focus-visible:outline-offset-4">Unlock demo</button>
        </div>
        {invalid && <p role="alert" className="mt-2 text-red-400">Incorrect demo password. Check capitalization and punctuation.</p>}
        <p className="mt-4 text-xs text-neutral-400">Fictional data only. Never enter a real password. This page cannot access your local vault.</p>
      </form>
    </div>
  );
}
