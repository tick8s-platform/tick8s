import type { Metadata } from "next";
import { AuthShell } from "../../../components/auth/auth-shell";

export const metadata: Metadata = {
  title: "Sign In · tick8's",
  description:
    "Sign in to tick8's to access your 15-second rotating QR passes, squad group discounts, and hyperlocal event bookings.",
};

export default function SignInPage() {
  const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  return <AuthShell initialMode="sign-in" clerkEnabled={clerkEnabled} />;
}
