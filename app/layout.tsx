import { Motion } from "@/components/Motion";
import type { Metadata, Viewport } from "next";
import { Baumans, Bebas_Neue, Lexend } from "next/font/google";
import { profile } from "@/content/profile";
import { work } from "@/content/work";
import { JsonLd } from "@/components/JsonLd";
import { CommandPalette } from "@/components/CommandPalette";
import "./globals.css";

const bebas = Bebas_Neue({ weight: "400", subsets: ["latin"], variable: "--font-bebas", display: "swap" });
const baumans = Baumans({ weight: "400", subsets: ["latin"], variable: "--font-baumans", display: "swap" });
const read = Lexend({ subsets: ["latin"], variable: "--font-read", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(profile.site),
  title: { default: `${profile.name} · Software & AI Engineer`, template: `%s · ${profile.name}` },
  description:
    "Software engineer building backend systems and LLM pipelines. Samsung R&D research intern, SpazorLabs tech lead, agentic AI intern at JA Assure.",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: profile.name, url: profile.site },
  twitter: { card: "summary_large_image", site: "@Dinonomous" },
  icons: {
    icon: [
      { url: "/assets/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/assets/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/assets/apple-touch-icon.png",
  },
};

export const viewport: Viewport = { themeColor: "#02020b", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bebas.variable} ${baumans.variable} ${read.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {children}
        <Motion />
        <JsonLd />
        <CommandPalette projects={work.map(({ slug, name }) => ({ slug, name }))} />
      </body>
    </html>
  );
}
