"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

type Page = {
  section: string;
  href: string;
  group: string;
  title: string;
  topics: { id: string; title: string; text: string }[];
};

export function ReferenceNav({
  pages,
  current,
}: {
  pages: Page[];
  current: string;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const topics = pages.find((page) => page.section === current)?.topics ?? [];
  const term = query.trim().toLowerCase();
  const results = pages
    .map((page) => ({
      ...page,
      topics: page.topics.filter((topic) =>
        [page.title.toLowerCase(), topic.title.toLowerCase(), topic.text].some(
          (value) => value.includes(term),
        ),
      ),
    }))
    .filter((page) => page.topics.length);

  useEffect(() => {
    const headings = Array.from(document.querySelectorAll(".reference h2"));
    function track() {
      const passed = headings.filter(
        (heading) => heading.getBoundingClientRect().top <= 85,
      );
      setActive(passed.at(-1)?.id ?? "");
    }
    function shortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (menu.current) menu.current.open = true;
        search.current?.focus();
        search.current?.select();
      }
    }
    const mobile = window.matchMedia("(max-width: 760px)");
    function syncMenu() {
      if (menu.current) menu.current.open = !mobile.matches;
    }
    syncMenu();
    mobile.addEventListener("change", syncMenu);
    track();
    window.addEventListener("scroll", track, { passive: true });
    window.addEventListener("keydown", shortcut);
    return () => {
      mobile.removeEventListener("change", syncMenu);
      window.removeEventListener("scroll", track);
      window.removeEventListener("keydown", shortcut);
    };
  }, [current]);

  function closeMenu() {
    setQuery("");
    if (menu.current && window.matchMedia("(max-width: 760px)").matches)
      menu.current.open = false;
  }

  return (
    <>
      {" "}
      <aside>
        <details open ref={menu}>
          <summary>Browse documentation</summary>
          <div className="ref-search">
            <input
              type="search"
              ref={search}
              placeholder="Search docs"
              aria-label="Search docs"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setQuery("");
              }}
            />
            {!query && <kbd>Ctrl K</kbd>}
          </div>
          <nav aria-label="Documentation">
            {results.map((page) => (
              <div key={page.section}>
                <strong>{page.group}</strong>
                <Link
                  href={page.href}
                  onClick={closeMenu}
                  aria-current={page.section === current ? "page" : undefined}
                >
                  {page.title}
                </Link>
                {(page.section === current || term) &&
                  page.topics.map((topic) => (
                    <Link
                      className={term ? "" : "ref-inline-topic"}
                      key={topic.id}
                      href={`${page.href}#${topic.id}`}
                      onClick={closeMenu}
                      aria-current={
                        page.section === current && active === topic.id
                          ? "location"
                          : undefined
                      }
                    >
                      {topic.title}
                    </Link>
                  ))}
              </div>
            ))}
            {!results.length && <p role="status">No matching topics.</p>}
          </nav>
        </details>
      </aside>
      <aside className="ref-outline">
        <nav aria-label="On this page">
          <strong>On this page</strong>
          {topics.map((topic) => (
            <a
              key={topic.id}
              href={`#${topic.id}`}
              aria-current={active === topic.id ? "location" : undefined}
            >
              {topic.title}
            </a>
          ))}
        </nav>
      </aside>
    </>
  );
}

export function CodeBlock({
  children,
  language,
}: {
  children: ReactNode;
  language: string;
}) {
  const code = useRef<HTMLPreElement>(null);
  const [status, setStatus] = useState("Copy");
  useEffect(() => {
    if (status === "Copy") return;
    const timer = setTimeout(() => setStatus("Copy"), 2200);
    return () => clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code.current?.textContent ?? "");
      setStatus("Copied");
    } catch {
      setStatus("Select text to copy");
    }
  }

  return (
    <div className="ref-code">
      <div>
        {language}
        <button type="button" onClick={copy} aria-live="polite">
          {status}
        </button>
      </div>
      <pre ref={code}>{children}</pre>
    </div>
  );
}
