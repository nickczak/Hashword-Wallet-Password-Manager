"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const sections = {
  terminal: "/",
  readme: "/readme/",
  documentation: "/docs/",
  roadmap: "/roadmap/",
};

const projectLinks = {
  repo: "https://github.com/nickczak/Hashword-Wallet-Password-Manager",
  github: "https://github.com/nickczak",
  linkedin: "https://www.linkedin.com/in/nicholas-sobchak/",
};

export default function HomeTabs() {
  const pathname = usePathname();
  const active = pathname.startsWith("/docs/")
    ? sections.documentation
    : pathname;
  return (
    <header className="sticky top-0 z-50 bg-black flex w-full text-sm leading-relaxed flex-wrap items-center gap-x-6 gap-y-4 border-b border-neutral-800 px-5 py-4 sm:px-8">
      <nav
        aria-label="Main navigation"
        className="flex flex-wrap gap-x-3 gap-y-2 sm:gap-x-7"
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
        className="ml-auto flex min-h-[26px] items-center gap-4"
      >
        {Object.entries(projectLinks).map(([label, href]) => (
          <a
            key={label}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap text-neutral-400 hover:text-terminal-accent focus-visible:outline focus-visible:outline-offset-4"
          >
            {label} <span aria-hidden="true">↗</span>
          </a>
        ))}
      </nav>
    </header>
  );
}
