import type { Metadata, Viewport } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-jakarta",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-mono",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Tick8's Ops — Department Portal",
  description: "Offline-first event department operations, tasks, and cross-team dispatch.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#090D16",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        className={`${jakarta.variable} ${mono.variable} ${inter.variable}`}
      >
        <body className="min-h-[100dvh] bg-[#070a10] text-[#f0f4f8] antialiased selection:bg-[#00FFA3] selection:text-[#070a10]">
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
