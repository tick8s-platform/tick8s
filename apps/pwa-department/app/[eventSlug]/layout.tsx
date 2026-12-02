import type { ReactNode } from "react";
import { PortalProvider } from "../../lib/portal-store";

export default async function EventPortalLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ eventSlug: string }>;
}) {
  const { eventSlug } = await params;
  return <PortalProvider eventSlug={eventSlug}>{children}</PortalProvider>;
}
