import { readFileSync } from "node:fs";
import { join } from "node:path";
import { mcpPackageRoot } from "./catalog.js";

export type RecipeFile = {
  /** Name in `blocks/`. The files import each other, so they stay in one folder. */
  path: string;
  /** Needs a Pro license; the page works without this file. */
  tier?: "pro";
};

export type Recipe = {
  id: string;
  title: string;
  description: string;
  /** What people call it; see `COMPONENT_WORDS`. */
  asks: string;
  tier: "free" | "pro";
  components: string[];
  toolsToCall: string[];
  agentChecklist: string[];
  /** Packages the files need besides Velkin. */
  install?: string;
  /** A complete page: files to copy. Kept as real files, so they are type-checked. */
  files?: RecipeFile[];
  /** The code, or how to use the files. */
  react: string;
};

const APP_FRAME: RecipeFile[] = [{ path: "app-frame.tsx" }, { path: "app-frame.css" }];
const APP_FRAME_COMPONENTS = [
  "app-layout",
  "appbar",
  "avatar",
  "dropdown",
  "nav-panel",
  "notification-provider",
  "theme-switcher",
];

export const RECIPES: Recipe[] = [
  {
    id: "app-shell",
    title: "App shell with theme",
    description: "Root layout with VuThemeProvider and theme persistence.",
    asks: "dark mode setup, theme setup, set up theme",
    tier: "free",
    components: ["theme-provider", "theme-switcher"],
    toolsToCall: ["get_theme", "get_component_usage", "get_docs"],
    agentChecklist: [
      "Wrap app in VuThemeProvider with persist",
      "Add blocking theme script for Next.js SSR",
      "Import from @velkin/react/theme-provider subpath",
    ],
    react: `import * as React from "react";
import { VuThemeProvider } from "@velkin/react/theme-provider";
import { VuThemeSwitcher } from "@velkin/react/theme-switcher";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <VuThemeProvider persist>
      <header><VuThemeSwitcher type="button" size="sm" /></header>
      {children}
    </VuThemeProvider>
  );
}`,
  },
  {
    id: "form-field",
    title: "Form field",
    description: "Input with label and validation feedback.",
    asks: "field validation, show field error, validate email, required field",
    tier: "free",
    components: ["input", "alert"],
    toolsToCall: ["get_velkin_component_docs", "get_component_usage"],
    agentChecklist: [
      "Use VuInput label + hint props",
      "Wire onVuChange for controlled value",
      "Errors of one field show on that field: required, requiredMessage or validations with showErrors",
      "VuAlert is for a problem of the whole form, such as a failed save",
    ],
    react: `import { VuInput } from "@velkin/react/input";
import { VuAlert } from "@velkin/react/alert";

{saveError ? <VuAlert color="danger" variant="soft" heading="Your email was not saved" message={saveError} /> : null}
<VuInput
  label="Email"
  type="email"
  hint="Receipts go to this address."
  required
  requiredMessage="Enter your email address"
  showErrors
  block
  value={email}
  onVuChange={(e) => setEmail(String(e.detail.value ?? ""))}
/>`,
  },
  {
    id: "confirm-dialog",
    title: "Confirm dialog",
    description: "Asks before something that cannot be undone.",
    asks: "confirm, confirmation, are you sure, before deleting, delete confirmation, ask before delete",
    tier: "free",
    components: ["dialog", "button"],
    toolsToCall: ["get_velkin_component_docs", "get_recipes"],
    agentChecklist: [
      "Control open state in React",
      "Use slot=header|body|footer on VuDialog, and alert for a short question",
      "The header asks the question, the body says what is lost, the button repeats the verb",
      "Cancel comes first; both buttons are variant=ghost, the destructive one color=danger",
      "Handle onVuClose to sync open=false",
    ],
    react: `import { VuDialog } from "@velkin/react/dialog";
import { VuButton } from "@velkin/react/button";

<VuDialog alert open={open} onVuClose={() => setOpen(false)}>
  <div slot="header">Delete this project?</div>
  <div slot="body">Its files and comments are removed for everyone. This cannot be undone.</div>
  <div slot="footer">
    <VuButton variant="ghost" onClick={() => setOpen(false)}>Cancel</VuButton>
    <VuButton variant="ghost" color="danger" onClick={deleteProject}>Delete</VuButton>
  </div>
</VuDialog>`,
  },
  {
    id: "data-table-pro",
    title: "Data table (Pro)",
    description: "Enterprise data grid — requires @velkin/ui-pro.",
    asks: "data grid, datagrid, thousands of rows, large table",
    tier: "pro",
    components: ["data-table"],
    toolsToCall: ["get_velkin_component_docs", "get_docs"],
    agentChecklist: [
      "Verify @velkin/ui-pro license before shipping",
      "Import from @velkin/ui-pro/data-table",
      "Check column defs API via get_velkin_component_docs",
    ],
    react: `// Pro tier — requires @velkin/ui-pro
import "@velkin/ui-pro/data-table";`,
  },
  {
    id: "dashboard",
    title: "Dashboard page",
    description:
      "Complete page: key figures, an optional chart and a table of what needs attention, with loading, empty and error states.",
    asks: "dashboard, admin overview, overview kpis, kpis, analytics, reporting, reports, metrics overview, sales overview, business overview, admin panel, statistics page, control panel, back office, numbers and charts, how the shop is doing, how the business is doing, management overview, main figures, key figures",
    tier: "free",
    components: [
      "stat",
      "table",
      "chip",
      "alert",
      "skeleton",
      "empty-state",
      ...APP_FRAME_COMPONENTS,
    ],
    toolsToCall: ["get_velkin_component_docs", "search_icons", "velkin_lint"],
    agentChecklist: [
      "Four figures at most, each one somebody acts on; `inverted` where a rise is bad",
      "Without `overview` it shows that it loads, with `failed` the error and Try Again",
      "revenue-chart.tsx needs a Pro license: pass chart={<RevenueChart months={exampleMonths} />}, or leave the file out",
      "Table cells are Lit templates: import { html } from lit, and import the component they use",
    ],
    install: "lit",
    files: [
      { path: "dashboard.tsx" },
      { path: "dashboard.css" },
      { path: "revenue-chart.tsx", tier: "pro" },
      ...APP_FRAME,
    ],
    react: `"use client";

import { AppFrame } from "./app-frame";
import { Dashboard, exampleOverview } from "./dashboard";

export function OverviewPage() {
  return (
    <AppFrame page="overview">
      <Dashboard
        overview={exampleOverview}
        onRetry={() => location.reload()}
        onNewInvoice={() => location.assign("/invoices/new")}
        onOpenInvoice={(id) => location.assign("/invoices/" + id)}
      />
    </AppFrame>
  );
}`,
  },
  {
    id: "settings",
    title: "Settings page",
    description:
      "Complete page: a profile form, switches that apply at once and a confirmed delete, with saving and error states.",
    asks: "settings, preferences, account settings, my account, edit profile, change password, notification settings, profile settings, account page, delete account, edit name, edit email, manage profile, manage account, personal data, change language, language time zone",
    tier: "free",
    components: [
      "form",
      "fieldset",
      "input",
      "combobox",
      "switch",
      "dialog",
      "alert",
      "divider",
      ...APP_FRAME_COMPONENTS,
    ],
    toolsToCall: ["get_velkin_component_docs", "search_icons", "velkin_lint"],
    agentChecklist: [
      "Text fields of one section share one Save Changes button; switches apply at once",
      "The functions you pass reject when saving fails: the page then shows it and keeps what was typed",
      "Dangerous actions are last and ask first",
      "More than about five sections: use the recipe settings-tabs around them",
    ],
    files: [{ path: "settings.tsx" }, { path: "settings.css" }, ...APP_FRAME],
    react: `"use client";

import { AppFrame } from "./app-frame";
import { Settings } from "./settings";

async function send(method: string, body?: unknown) {
  const answer = await fetch("/api/account", { method, body: JSON.stringify(body) });
  if (!answer.ok) throw new Error(answer.statusText);
}

export function SettingsPage() {
  return (
    <AppFrame page="settings">
      <Settings
        profile={{ name: "Amara Lindqvist", email: "amara@northwind.example", timeZone: "Europe/Berlin" }}
        alerts={{ paid: true, overdue: true, summary: false }}
        onSaveProfile={(profile) => send("PATCH", { profile })}
        onAlertsChange={(alerts) => send("PATCH", { alerts })}
        onDeleteAccount={() => send("DELETE")}
      />
    </AppFrame>
  );
}`,
  },
  {
    id: "pricing",
    title: "Pricing page",
    description:
      "Complete public page: navigation, plans with monthly and yearly prices, a comparison table and questions.",
    asks: "pricing page, pricing table, pricing section, three plans, compare plans, subscription plans, subscription, tiers, upgrade plan, compare packages, packages and prices, what does it cost, membership, plan includes, plan features",
    tier: "free",
    components: ["navbar", "card", "tab", "chip", "table", "accordion", "link", "button"],
    toolsToCall: ["get_velkin_component_docs", "search_icons", "velkin_lint"],
    agentChecklist: [
      "One plan is recommended, and only its button is the primary one",
      "Every plan button names its plan",
      "The feature lists are short; the comparison table has the details",
      "Table cells are Lit templates: import { html } from lit, and import the component they use",
    ],
    install: "lit",
    files: [{ path: "pricing.tsx" }, { path: "pricing.css" }],
    react: `"use client";

import { Pricing } from "./pricing";

export function PricingPage() {
  return (
    <Pricing
      onChoose={(plan, yearly) =>
        location.assign("/sign-up?plan=" + plan + (yearly ? "&yearly" : ""))
      }
    />
  );
}`,
  },
  {
    id: "dashboard-shell",
    title: "Frame of an app",
    description:
      "Navigation, header, account menu and notifications around every page of an app; the navigation becomes a sheet on phones.",
    asks: "app shell, app frame, sidebar, side menu, admin layout, app layout, main navigation, page header, logo menu, header menu",
    tier: "free",
    components: APP_FRAME_COMPONENTS,
    toolsToCall: ["get_velkin_component_docs", "search_icons", "get_theme"],
    agentChecklist: [
      "VuThemeProvider with persist goes around the whole app, once",
      "The place whose `value` is the `page` you pass is marked",
      "The recipes dashboard and settings already contain these files",
    ],
    files: APP_FRAME,
    react: `import { VuThemeProvider } from "@velkin/react/theme-provider";
import { AppFrame } from "./app-frame";

export function App() {
  return (
    <VuThemeProvider persist>
      <AppFrame page="overview">
        <h1>Overview</h1>
      </AppFrame>
    </VuThemeProvider>
  );
}`,
  },
  {
    id: "auth-form",
    title: "Sign-in form",
    description: "Email/password form with remember-me and error alert.",
    asks: "login, log in, sign in, signin, sign up, signup, register account, registration, authentication, forgot password, create account, sign in with google, password reset, reset password",
    tier: "free",
    components: ["form", "input", "checkbox", "button", "alert"],
    toolsToCall: ["get_velkin_component_docs", "get_component_usage"],
    agentChecklist: [
      "Use VuForm for submit handling",
      "VuInput type=password for password field",
      "VuCheckbox for remember-me (text goes in the label prop)",
      "VuAlert color=danger for auth errors",
    ],
    react: `import * as React from "react";
import { VuForm } from "@velkin/react/form";
import { VuInput } from "@velkin/react/input";
import { VuCheckbox } from "@velkin/react/checkbox";
import { VuButton } from "@velkin/react/button";
import { VuAlert } from "@velkin/react/alert";

export function SignInForm() {
  const [error, setError] = React.useState<string | null>(null);
  return (
    <VuForm onVuSubmit={(e) => { e.preventDefault(); /* sign in */ }}>
      {error ? <VuAlert color="danger" variant="soft" heading="Sign in failed" message={error} /> : null}
      <VuInput label="Email" type="email" name="email" required block />
      <VuInput label="Password" type="password" name="password" required block />
      <VuCheckbox name="remember" label="Remember me" />
      <VuButton type="submit" color="primary">Sign In</VuButton>
    </VuForm>
  );
}`,
  },
  {
    id: "data-table-filter-pro",
    title: "Data table with filter (Pro)",
    description: "Enterprise grid with advanced filter bar — requires @velkin/ui-pro.",
    asks: "filter data table, filter grid, advanced filter table",
    tier: "pro",
    components: ["advanced-filter", "data-table"],
    toolsToCall: ["get_velkin_component_docs", "get_docs"],
    agentChecklist: [
      "Install @velkin/ui-pro and validate license",
      "Wire filter state to table data source",
      "Read column defs + filter API from get_velkin_component_docs",
    ],
    react: `// Pro tier — requires @velkin/ui-pro + license
import "@velkin/ui-pro/advanced-filter";
import "@velkin/ui-pro/data-table";

// Compose filter output → table row filter in your data layer`,
  },
  {
    id: "drawer-nav",
    title: "Mobile drawer navigation",
    description: "Responsive layout with drawer + nav panel for small screens.",
    asks: "mobile menu, hamburger, mobile navigation, menu on phones, side menu mobile",
    tier: "free",
    components: ["drawer", "nav-panel", "button", "navbar"],
    toolsToCall: ["get_velkin_component_docs", "get_component_usage"],
    agentChecklist: [
      "Control drawer open state in React",
      "VuNavbar with menu button opens drawer on mobile",
      "VuNavPanel inside drawer body for route list",
      "Close drawer on nav selection (onVuChange)",
    ],
    react: `import * as React from "react";
import { VuDrawer } from "@velkin/react/drawer";
import { VuNavPanel } from "@velkin/react/nav-panel";
import { VuButton } from "@velkin/react/button";

export function MobileNav({ items, value, onNavigate }: {
  items: { value: string; label: string; icon?: string }[];
  value: string;
  onNavigate: (value: string) => void;
}) {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <VuButton variant="ghost" onClick={() => setOpen(true)} aria-label="Open menu">Menu</VuButton>
      <VuDrawer open={open} onVuClose={() => setOpen(false)} side="left">
        <div slot="header">Navigation</div>
        <VuNavPanel
          slot="body"
          items={items}
          value={value}
          onVuChange={(e) => { onNavigate(String(e.detail.value)); setOpen(false); }}
        />
      </VuDrawer>
    </>
  );
}`,
  },
  {
    id: "settings-tabs",
    title: "Settings with tabs",
    description: "Tabbed settings page with form fields per section.",
    asks: "settings with tabs, tabbed settings",
    tier: "free",
    components: ["tab", "tab-item", "form", "input", "button", "switch"],
    toolsToCall: ["get_velkin_component_docs", "get_recipes"],
    agentChecklist: [
      "VuTab holds the selected value; a VuTabItem holds only its label, never the content",
      "Render the section of the selected tab below VuTab",
      "One VuForm with its own Save Changes button per section",
      "VuSwitch for preferences that apply at once",
    ],
    react: `import * as React from "react";
import { VuTab } from "@velkin/react/tab";
import { VuTabItem } from "@velkin/react/tab-item";
import { VuForm } from "@velkin/react/form";
import { VuInput } from "@velkin/react/input";
import { VuButton } from "@velkin/react/button";
import { VuSwitch } from "@velkin/react/switch";

export function SettingsPage() {
  const [tab, setTab] = React.useState("profile");
  return (
    <div style={{ display: "grid", gap: "var(--vu-space-8)", maxInlineSize: "40rem" }}>
      <VuTab label="Settings" value={tab} onVuChange={(e) => setTab(String(e.detail.value))}>
        <VuTabItem value="profile" label="Profile" />
        <VuTabItem value="notifications" label="Notifications" />
      </VuTab>
      {tab === "profile" ? (
        <VuForm onVuSubmit={(e) => { e.preventDefault(); /* save */ }}>
          <VuInput label="Display name" name="name" block />
          <VuButton type="submit" color="primary">Save Changes</VuButton>
        </VuForm>
      ) : (
        <VuSwitch label="Email alerts" hint="Sent when someone mentions you." />
      )}
    </div>
  );
}`,
  },
  {
    id: "toast-notifications",
    title: "Toast notifications",
    description: "Transient feedback with notify() and one provider at the app root.",
    asks: "toast, snackbar, success message, saved message, message saved, saving worked, undo message",
    tier: "free",
    components: ["notification-provider", "button"],
    toolsToCall: ["get_velkin_component_docs", "get_component_usage"],
    agentChecklist: [
      "Render VuNotificationProvider once, around the app",
      "Call notify.success / primary / warning / danger from action handlers",
      "Use notify.promise for async work",
    ],
    react: `import { VuNotificationProvider } from "@velkin/react/notification";
import { VuButton } from "@velkin/react/button";
import { notify } from "@velkin/ui/notification";

export function SaveExample() {
  return (
    <VuNotificationProvider position="bottom-end">
      <VuButton
        onClick={() => notify.success("Changes saved")}
      >
        Save Changes
      </VuButton>
    </VuNotificationProvider>
  );
}`,
  },
];

export function listRecipes() {
  return RECIPES.map(({ id, title, description, tier, components, files }) => ({
    id,
    title,
    description,
    tier,
    components,
    files: files?.map((file) => file.path),
  }));
}

export function getRecipe(id: string) {
  const recipe = RECIPES.find((r) => r.id === id);
  if (!recipe) return null;
  return {
    ...recipe,
    files: recipe.files?.map((file) => ({
      ...file,
      code: readFileSync(join(mcpPackageRoot(), "blocks", file.path), "utf8"),
    })),
  };
}
