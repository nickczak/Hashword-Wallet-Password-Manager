import { readFileSync } from "node:fs";
import Roadmap from "@/components/Roadmap";

export const metadata = { title: "Roadmap | Hashword" };

export default function Page() {
  const milestones = readFileSync("src/content/roadmap.md", "utf8")
    .split(/^## \d+\. /m)
    .slice(1)
    .map((section) => {
      const [title, ...paragraphs] = section
        .trim()
        .replaceAll("`", "")
        .split(/\n\n/);
      return { title, paragraphs };
    });
  return <Roadmap milestones={milestones} />;
}
