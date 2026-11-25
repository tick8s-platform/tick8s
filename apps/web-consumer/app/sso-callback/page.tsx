import type { Metadata } from "next";
import { SsoCallbackView } from "../../components/auth/sso-callback-view";

export const metadata: Metadata = {
  title: "Completing Sign In · tick8's",
  description: "Completing your tick8's Google authentication.",
};

export default function SsoCallbackPage() {
  const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  return <SsoCallbackView clerkEnabled={clerkEnabled} />;
}
