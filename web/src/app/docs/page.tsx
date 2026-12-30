import Content from "@/content/quickstart.md";
import Reference from "@/components/Reference";

export const metadata = { title: "Quickstart | Hashword documentation" };

export default function Page() {
  return <Reference section="quickstart" content={Content} />;
}
