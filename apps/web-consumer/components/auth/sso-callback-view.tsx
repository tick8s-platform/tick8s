"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HandleSSOCallback } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { sanitizeRedirectUrl } from "./auth-helpers";
import "./auth-screen.css";

function SsoCallbackHandler() {
  const router = useRouter();

  return (
    <HandleSSOCallback
      navigateToApp={({ decorateUrl }) => {
        let saved: string | null = null;
        try {
          saved = sessionStorage.getItem("tick8s:auth_redirect");
          sessionStorage.removeItem("tick8s:auth_redirect");
        } catch {
          saved = null;
        }
        const nextPath = sanitizeRedirectUrl(saved);
        const destination = decorateUrl(nextPath);
        if (destination.startsWith("http")) {
          window.location.href = destination;
          return;
        }
        router.replace(destination);
        router.refresh();
      }}
      navigateToSignIn={() => router.replace("/sign-in")}
      navigateToSignUp={() => router.replace("/sign-up")}
    />
  );
}

export function SsoCallbackView({ clerkEnabled }: { clerkEnabled: boolean }) {
  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        padding: 24,
        background: "var(--void)",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 400,
          padding: 28,
          borderRadius: 12,
          background: "rgba(14, 22, 36, 0.9)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 14,
        }}
      >
        <Image
          src="/assets/brand/logo-teal.svg"
          alt="tick8's"
          width={116}
          height={43}
          priority
        />
        <h1
          className="display"
          style={{ fontSize: 20, fontWeight: 700, margin: 0, color: "var(--ink)" }}
        >
          Completing sign in
        </h1>
        <p style={{ margin: 0, fontSize: 13.5, color: "var(--muted)", lineHeight: 1.5 }}>
          Syncing your Tick8&apos;s session and offline pass vault.
        </p>

        {clerkEnabled ? (
          <>
            <span className="auth-spinner" style={{ color: "var(--mint)" }} aria-hidden="true" />
            <SsoCallbackHandler />
          </>
        ) : (
          <Button variant="default" size="lg" render={<Link href="/sign-in" />}>
            Return to sign in
          </Button>
        )}
      </div>
    </div>
  );
}
