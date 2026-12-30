import Content from "@/content/api.md";
import Reference from "@/components/Reference";

export const metadata = { title: "Vault reference | Hashword" };

export default function Page() {
  return <Reference section="api" content={Content} />;
}
