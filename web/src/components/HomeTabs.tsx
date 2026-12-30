"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const sections = {
  demo: "/",
  readme: "/readme/",
  documentation: "/docs/",
  roadmap: "/roadmap/",
};

export default function HomeTabs() {
  const pathname = usePathname();
  const active = pathname.startsWith("/docs/")
    ? sections.documentation
    : pathname;
  return (
    <header className="flex w-full flex-wrap items-center gap-x-6 gap-y-4 border-b border-neutral-800 px-5 py-4 sm:px-8">
      <nav
        aria-label="Main navigation"
        className="flex flex-wrap gap-x-4 gap-y-2 sm:gap-x-7"
      >
        {Object.entries(sections).map(([section, href]) => (
          <Link
            key={section}
            href={href}
            aria-current={active === href ? "page" : undefined}
            className={`cursor-pointer underline-offset-4 hover:text-terminal-accent focus-visible:outline focus-visible:outline-offset-4 ${active === href ? "text-terminal-accent underline" : "text-neutral-400"}`}
          >
            {section}
          </Link>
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
  );
}
