import Command from "@/components/Command";
import Content from "@/content/readme.md";

export const metadata = { title: "readme | Hashword" };

export default function Page() {
  return (
    <div className="demo-terminal">
      <Command animate>cat README.md</Command>
      <article className="terminal-readme demo-output">
        <Content
          components={{
            a: ({ children, ...props }) => (
              <a {...props}>
                {children}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M8 2H2v16h16v-6M7 13 18 2m-6 0h6v6" />
                </svg>
              </a>
            ),
          }}
        />
      </article>
    </div>
  );
}
