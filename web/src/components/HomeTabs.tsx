"use client";

import Demo from "./Demo";

import { useState, type ReactNode } from "react";

const sections = ["demo", "readme", "api", "security", "roadmap"] as const;
type Section = (typeof sections)[number];
type Pages = Record<Exclude<Section, "demo">, ReactNode>;

export default function HomeTabs({ pages }: { pages: Pages }) {
  const [activeSection, setActiveSection] = useState<Section>("demo");
  return (
    <>
      <header className="flex w-full flex-wrap items-center gap-x-6 gap-y-4 border-b border-neutral-800 px-5 py-4 sm:px-8">
        <nav aria-label="Main navigation" className="flex flex-wrap gap-x-4 gap-y-2 sm:gap-x-7">
          {sections.map((section) => (
            <button
              key={section}
              type="button"
              aria-pressed={activeSection === section}
              aria-controls="main-content"
              onClick={() => setActiveSection(section)}
              className={`cursor-pointer underline-offset-4 hover:text-terminal-accent focus-visible:outline focus-visible:outline-offset-4 ${activeSection === section ? "text-terminal-accent underline" : "text-neutral-400"}`}
            >
              {section}
            </button>
          ))}
        </nav>
        <nav
          aria-label="Project links"
          className="ml-auto flex items-center gap-2"
        >
          <a
            href="https://github.com/nickczak/Hashword-Wallet-Password-Manager"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-sm border border-terminal-accent/40 bg-terminal-accent/5 px-3 py-1 text-xs text-terminal-accent transition-colors hover:bg-terminal-accent hover:text-black focus-visible:outline focus-visible:outline-offset-4"
            aria-label="Hashword repository on GitHub (opens in a new tab)"
          >
            repo <span aria-hidden="true">↗</span>
          </a>
        </nav>
      </header>

      <section
        id="main-content"
        aria-label={`Hashword ${activeSection}`}
        className={`relative w-full px-5 py-6 sm:px-8 ${activeSection === "demo" ? "" : "mx-auto max-w-6xl"}`}
      >
        {activeSection === "demo" ? <Demo /> : pages[activeSection]}
      </section>
    </>
  );
}
