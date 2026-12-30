import HomeTabs from "@/components/HomeTabs";
import Footer from "@/components/Footer";
import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import "./globals.css";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Hashword — wallet & password manager",
  description:
    "Try Hashword with fictional data, install the offline CLI and learn how your local vault is protected.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-dvh flex-col font-mono text-sm leading-relaxed text-terminal-accent">
        <HomeTabs />
        <main id="main-content" className="relative w-full px-5 py-6 sm:px-8">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
