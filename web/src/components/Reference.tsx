import { readFileSync } from "node:fs";
import Quickstart from "@/content/quickstart.md";
import Security from "@/content/security.md";
import Vault from "@/content/api.md";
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
    title: titles[section],
    topics,
  };
}

const pages = [index("quickstart"), index("security"), index("api")];

const articles = { quickstart: Quickstart, security: Security, api: Vault };

export default function Reference() {
  return (
    <div className="reference">
      <ReferenceNav pages={pages} />
      <article>
        {pages.map(({ section }) => {
          const Content = articles[section];
          return (
            <section key={section} aria-labelledby={section}>
              <Content
                components={{
                  h1: ({ children }) => (
                    <h1 id={section}>
                      <a href={`#${section}`}>{children}</a>
                    </h1>
                  ),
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
                      language={
                        section === "quickstart" ? "Shell" : "TypeScript"
                      }
                    >
                      {children}
                    </CodeBlock>
                  ),
                }}
              />
            </section>
          );
        })}
      </article>
    </div>
  );
}
