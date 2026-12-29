import Guide from "@/content/readme.md";
import Api from "@/content/api.md";
import Security from "@/content/security.md";
import Roadmap from "@/content/roadmap.md";
import Footer from "@/components/Footer";
import HomeTabs from "@/components/HomeTabs";
import Readme from "@/components/Readme";

export default function Home() {
  return (
    <main className="flex min-h-dvh flex-col bg-black font-mono text-sm leading-relaxed text-terminal-accent">
      <HomeTabs pages={{
        readme: <Readme><Guide /></Readme>,
        api: <Readme><Api /></Readme>,
        security: <Readme><Security /></Readme>,
        roadmap: <Readme><Roadmap /></Readme>,
      }} />
      <Footer />
    </main>
  );
}
