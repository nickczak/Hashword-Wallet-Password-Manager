"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Page = {
  section: string;
  title: string;
  topics: { id: string; title: string; text: string }[];
};

export function ReferenceNav({ pages }: { pages: Page[] }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState("quickstart");
  const search = useRef<HTMLInputElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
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
    const headings = Array.from(
      document.querySelectorAll(".reference article :is(h1, h2)"),
    );
    function track() {
      const threshold = parseFloat(getComputedStyle(headings[0]).scrollMarginTop) + 4;
      const passed = headings.filter(
        (heading) => heading.getBoundingClientRect().top <= threshold,
      );
      const atEnd =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 1;
      setActive((atEnd ? headings : passed).at(-1)?.id ?? "quickstart");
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
  }, []);

  function closeMenu() {
    setQuery("");
    if (menu.current && window.matchMedia("(max-width: 760px)").matches)
      menu.current.open = false;
  }

  return (
    <aside>
      <details open ref={menu}>
        <summary>Browse documentation</summary>
        <div className="ref-search">
          <input
            type="search"
            ref={search}
            placeholder="search docs"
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
              <a
                href={`#${page.section}`}
                onClick={closeMenu}
                aria-current={page.section === active ? "location" : undefined}
              >
                {page.title}
              </a>
              {page.topics.map((topic) => (
                <a
                  key={topic.id}
                  href={`#${topic.id}`}
                  onClick={closeMenu}
                  aria-current={active === topic.id ? "location" : undefined}
                >
                  {topic.title}
                </a>
              ))}
            </div>
          ))}
          {!results.length && <p role="status">No matching topics.</p>}
        </nav>
      </details>
    </aside>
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
