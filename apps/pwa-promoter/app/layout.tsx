import type { Metadata, Viewport } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { HostThemeProvider } from "@tick8s/ui";
import { Inter, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const fontDisplay = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
  variable: "--font-plus-jakarta",
});

const fontMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
  variable: "--font-jetbrains-mono",
});

const fontBody = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Tick8's Promoter & Sales Hub",
  description:
    "Sell tickets in cash or via UPI QR, track commission earnings, and manage daily cash limits.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#f5f6f5",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        suppressHydrationWarning
        className={`${fontDisplay.variable} ${fontMono.variable} ${fontBody.variable}`}
      >
        <body suppressHydrationWarning className="min-h-dvh antialiased">
          <HostThemeProvider defaultTheme="light">{children}</HostThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
