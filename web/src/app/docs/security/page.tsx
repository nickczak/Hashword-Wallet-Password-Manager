import Content from "@/content/security.md";
import Reference from "@/components/Reference";

export const metadata = { title: "Security | Hashword" };

export default function Page() {
  return <Reference section="security" content={Content} />;
}
