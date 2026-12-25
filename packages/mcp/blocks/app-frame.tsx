"use client";

// Experimental, so pin the exact Velkin version. @experimental-ok: vu-app-layout

import { useRef, useState, type ReactNode } from "react";
import { VuAppLayout } from "@velkin/react/app-layout";
import { VuAppbar } from "@velkin/react/appbar";
import { VuAvatar } from "@velkin/react/avatar";
import { VuButton } from "@velkin/react/button";
import { VuDropdown } from "@velkin/react/dropdown";
import { VuDropdownItem } from "@velkin/react/dropdown-item";
import { VuIcon } from "@velkin/react/icon";
import { VuNavPanel, type VuNavPanelItem } from "@velkin/react/nav-panel";
import { VuNotificationProvider } from "@velkin/react/notification";
import { VuThemeSwitcher } from "@velkin/react/theme-switcher";
import type { VuAppLayout as AppLayoutElement } from "@velkin/ui/app-layout";
import "./app-frame.css";

/** The one whose `value` is the current `page` is marked. */
const places: VuNavPanelItem[] = [
  { value: "overview", label: "Overview", icon: "ion:grid-outline", href: "/overview" },
  { value: "invoices", label: "Invoices", icon: "ion:document-text-outline", href: "/invoices" },
  { value: "customers", label: "Customers", icon: "ion:people-outline", href: "/customers" },
  { value: "products", label: "Products", icon: "ion:cube-outline", href: "/products" },
  { value: "settings", label: "Settings", icon: "ion:settings-outline", href: "/settings" },
];

/** Around every page of the app: navigation, header and notifications. */
export function AppFrame({ page, children }: { page: string; children: ReactNode }) {
  const layout = useRef<AppLayoutElement>(null);
  const [navigationOpen, setNavigationOpen] = useState(true);

  return (
    <VuNotificationProvider position="bottom-end">
      <VuAppLayout
        ref={layout}
        sidebarLabel="Navigation"
        onVuPanelChange={({ detail }) => {
          if (detail.panel === "sidebar") setNavigationOpen(detail.open);
        }}
      >
        <div slot="sidebar" className="app-frame-sidebar">
          <a className="app-frame-name" href="/overview">
            Northwind Billing
          </a>
          <VuNavPanel label="Main" items={places} value={page} />
        </div>

        <VuAppbar slot="header">
          <VuButton
            slot="start"
            variant="ghost"
            iconOnly
            label={navigationOpen ? "Hide navigation" : "Show navigation"}
            onClick={() => layout.current?.toggleSidebar()}
          >
            <VuIcon icon="ion:menu-outline" />
          </VuButton>
          <VuThemeSwitcher slot="end" type="button" />
          <VuDropdown slot="end" align="end">
            <VuButton slot="trigger" variant="ghost" iconOnly label="Account of Amara Lindqvist">
              <VuAvatar name="Amara Lindqvist" size="sm" />
            </VuButton>
            <VuDropdownItem href="/settings">Your Settings</VuDropdownItem>
            <VuDropdownItem href="/sign-out">Sign Out</VuDropdownItem>
          </VuDropdown>
        </VuAppbar>

        {children}
      </VuAppLayout>
    </VuNotificationProvider>
  );
}
