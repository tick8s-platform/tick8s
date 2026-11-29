import type { Metadata } from "next";
import { AuthShell } from "../../../components/auth/auth-shell";

export const metadata: Metadata = {
  title: "Sign Up · tick8's",
  description:
    "Create your tick8's account to book local concerts, fests, and comedy nights with instant UPI checkout and offline passes.",
};

export default function SignUpPage() {
  const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  return <AuthShell initialMode="sign-up" clerkEnabled={clerkEnabled} />;
}
