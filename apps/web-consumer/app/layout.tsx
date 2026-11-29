import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono, Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { SiteChrome } from "../components/site-chrome";
import { PwaRegistration } from "../components/pwa-registration";
import { AgentationProvider } from "../components/agentation-provider";
import { BoneyardProvider } from "../components/boneyard-provider";
import { DistrictProvider } from "../lib/district-context";
import { ClerkSessionProvider } from "../lib/clerk-session-context";
import { PreferencesProvider } from "../lib/preferences-context";
import "./globals.css";

// Zero-FOUT self-hosted fonts (downloaded at build time, swapped in with no layout shift)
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
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://tick8s.in",
  ),
  title: "tick8's · Your district, live",
  description: "Find the next loud thing in Sasaram, Rohtas, and beyond.",
  manifest: "/manifest.json",
  icons: { icon: "/assets/icons/icon-192.png" },
};

export const viewport: Viewport = {
  themeColor: "#090D16",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

function Shell({
  children,
  clerkEnabled,
}: Readonly<{ children: React.ReactNode; clerkEnabled: boolean }>) {
  return (
    <ClerkSessionProvider clerkEnabled={clerkEnabled}>
      <DistrictProvider>
        <PreferencesProvider>
          <BoneyardProvider />
          <PwaRegistration />
          <AgentationProvider />
          <SiteChrome clerkEnabled={clerkEnabled}>{children}</SiteChrome>
        </PreferencesProvider>
      </DistrictProvider>
    </ClerkSessionProvider>
  );
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const publishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;
  const clerkEnabled = Boolean(publishableKey);
  const content = <Shell clerkEnabled={clerkEnabled}>{children}</Shell>;
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`dark ${fontDisplay.variable} ${fontMono.variable} ${fontBody.variable}`}
    >
      <body suppressHydrationWarning>
        {publishableKey ? (
          <ClerkProvider
            publishableKey={publishableKey}
            signInUrl="/sign-in"
            signUpUrl="/sign-up"
            signInFallbackRedirectUrl="/"
            signUpFallbackRedirectUrl="/"
          >
            {content}
          </ClerkProvider>
        ) : (
          content
        )}
      </body>
    </html>
  );
}
