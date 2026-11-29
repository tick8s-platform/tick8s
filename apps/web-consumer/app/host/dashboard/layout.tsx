import type { ReactNode } from "react";
import { HostDashboardProvider } from "@/components/host-dashboard/host-dashboard-context";
import { HostOsModulesProvider } from "@/components/host-dashboard/host-os-modules-context";
import {
  DashboardSidebar,
  MobileHostBottomBar,
} from "@/components/host-dashboard/dashboard-sidebar";
import { DashboardHeader } from "@/components/host-dashboard/dashboard-header";
import { CompTicketModal } from "@/components/host-dashboard/comp-ticket-modal";
import { QuickHandshakeModal } from "@/components/host-dashboard/quick-handshake-modal";
import { NocGeneratorModal } from "@/components/host-dashboard/noc-generator-modal";
import { HostCommandPalette } from "@/components/host-dashboard/host-command-palette";
import { HostDashboardShell } from "@/components/host-dashboard/host-ui";

export default function HostDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <HostDashboardProvider>
      <HostOsModulesProvider>
        <HostDashboardShell>
          <a href="#host-main-content" className="t8-skip-link">
            Skip to dashboard content
          </a>
          <DashboardSidebar />
          <div className="flex min-w-0 flex-1 flex-col gap-2.5 sm:gap-[14px] lg:min-h-0">
            <DashboardHeader />
            <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[22px] border border-[var(--host-border-card)] bg-[var(--host-bg-canvas)] sm:rounded-[26px] lg:min-h-0 transition-colors duration-200">
              <main
                id="host-main-content"
                className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-28 pt-5 sm:px-6 lg:my-3 lg:mr-1.5 lg:py-2 lg:pl-6 lg:pr-4"
              >
                {children}
              </main>
            </div>
          </div>
          <MobileHostBottomBar />
          <CompTicketModal />
          <QuickHandshakeModal />
          <NocGeneratorModal />
          <HostCommandPalette />
        </HostDashboardShell>
      </HostOsModulesProvider>
    </HostDashboardProvider>
  );
}
