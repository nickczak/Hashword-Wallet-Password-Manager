import { readFileSync } from "node:fs";
import type { ComponentType } from "react";
import type { MDXProps } from "mdx/types";
import Link from "next/link";
import { CodeBlock, ReferenceNav } from "./ReferenceControls";
import "./reference.css";

const titles = {
  quickstart: "Quickstart",
  security: "Security",
  api: "Vault reference",
};
type Section = keyof typeof titles;

function slug(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");
}

// Generate the static search index from the same Markdown used for the article.
function index(section: Section) {
  const source = readFileSync(`src/content/${section}.md`, "utf8");
  const parts = source.replace(/```[^]*?```/g, "").split(/^## /m);
  const topics = parts.slice(1).map((part) => {
    const [title, ...body] = part.split("\n");
    return { title, id: slug(title), text: body.join(" ").toLowerCase() };
  });
  return {
    section,
    href: section === "quickstart" ? "/docs/" : `/docs/${section}/`,
    group: {
      quickstart: "Get started",
      security: "Guides",
      api: "Development",
    }[section],
    title: titles[section],
    topics,
  };
}

const pages = [index("quickstart"), index("security"), index("api")];

export default function Reference({
  section,
  content: Content,
}: {
  section: Section;
  content: ComponentType<MDXProps>;
}) {
  const position = pages.findIndex((page) => page.section === section);
  const previous = pages[position - 1];
  const next = pages[position + 1];
  return (
    <div className="reference">
      <ReferenceNav pages={pages} current={section} />
      <article>
        <div className="ref-crumb">
          <Link href="/docs/">Documentation</Link> <span>/</span>{" "}
          {pages[position].group} <span>/</span> {titles[section]}
        </div>
        <Content
          components={{
            h2: ({ children }) => {
              const id = slug(String(children));
              return (
                <h2 id={id}>
                  <a href={`#${id}`}>{children}</a>
                </h2>
              );
            },
            pre: ({ children }) => (
              <CodeBlock
                language={section === "quickstart" ? "Shell" : "TypeScript"}
              >
                {children}
              </CodeBlock>
            ),
          }}
        />
        <div className="ref-next">
          {previous && <Link href={previous.href}>← {previous.title}</Link>}
          {next && (
            <Link className="ml-auto" href={next.href}>
              {next.title} →
            </Link>
          )}
        </div>
      </article>
    </div>
  );
}
