import type { Metadata, Viewport } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { HostThemeProvider } from "@tick8s/ui";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tick8's Ops — Department Portals",
  description:
    "Offline-first Event Management Operating System for Tick8's 15 specialized venue departments.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f5f6f5",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        className={`${plusJakarta.variable} ${jetbrainsMono.variable} ${inter.variable}`}
        suppressHydrationWarning
      >
        <body className="min-h-dvh antialiased">
          <HostThemeProvider defaultTheme="light">{children}</HostThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
