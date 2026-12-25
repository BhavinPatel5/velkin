import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, test } from "vitest";
import { loadVelkinComponentsCached } from "../src/catalog.js";
import { RECIPES } from "../src/recipes.js";
import { SCREENS } from "../src/screens.js";
import { COMPONENT_WORDS } from "../src/search-words.js";
import { searchCatalog } from "../src/search.js";
import { createVelkinMcpServer } from "../src/server.js";
import { handleSuggestComponent, type SuggestRequest } from "../src/suggest-tool.js";

const slugs = loadVelkinComponentsCached().map((component) => component.slug);
const suggest = (description: string, more?: Partial<SuggestRequest>) =>
  JSON.parse(handleSuggestComponent({ description, ...more }).content[0]!.text);

/**
 * A request in plain words, and what an answer needs: one of these among the first three components,
 * or (`from …`) as the page or recipe to start from.
 */
const REQUESTS: Array<[string, string[]]> = [
  ["billing dashboard", ["from dashboard"]],
  ["I need an admin overview with KPIs and recent orders", ["from dashboard"]],
  ["account settings page", ["from settings"]],
  ["user preferences screen with notification toggles", ["from settings"]],
  ["pricing page with three plans", ["from pricing"]],
  ["login form", ["from auth-form"]],
  ["let the user pick one country from a long list", ["combobox"]],
  ["confirm before deleting a project", ["dialog"]],
  ["show a message that saving worked", ["notification", "notification-provider"]],
  ["error message when the form cannot be saved", ["alert"]],
  ["upload files with drag and drop", ["file-picker"]],
  ["sortable list of invoices", ["table"]],
  ["revenue over time", ["line-chart"]],
  [
    "side menu that collapses on mobile",
    ["nav-panel", "app-layout", "from dashboard-shell", "from drawer-nav"],
  ],
  ["chat with an AI assistant", ["ai-chat"]],
  ["on/off toggle", ["switch"]],
  ["loading placeholder while data loads", ["skeleton", "skeleton-loader"]],
  ["date range filter", ["date-picker"]],
  ["kanban board for tasks", ["kanban"]],
  ["star rating", ["rating"]],
  ["show more info on hover", ["tooltip", "hover-card"]],
  ["wizard with several steps", ["steps"]],
  ["nothing here yet message", ["empty-state"]],
  ["image gallery slider", ["carousel"]],
  ["calendar with appointments", ["scheduler"]],
  ["one-time code from SMS", ["otp"]],
  ["FAQ section", ["accordion"]],
  ["org chart", ["tree-chart"]],
  ["code editor", ["code-editor"]],
  ["profile picture of the user", ["avatar"]],
  ["three dots menu for each row", ["dropdown"]],
  ["small colored label for the order state", ["chip"]],
  ["red dot with number on the bell icon", ["badge"]],
  ["popup window", ["dialog"]],
  ["panel that slides in from the right with order details", ["drawer"]],
  ["choose between small, medium and large", ["radio-group", "radio", "button-group", "tab"]],
  ["accept the terms and conditions", ["checkbox"]],
  ["price filter from 10 to 500 dollars", ["range"]],
  ["volume control", ["slider"]],
  ["quantity with plus and minus buttons", ["counter"]],
  ["phone number with country code", ["phone-input"]],
  ["customers page where I can search and filter", ["from List page"]],
  ["sales analytics for the management", ["from dashboard"]],
  ["share of sales per country", ["pie-chart", "bar-chart"]],
  ["compare sales of our five stores", ["bar-chart"]],
  ["go to the next page of results", ["pagination"]],
  ["where am I in the site", ["breadcrumb"]],
  ["search for commands with ctrl k", ["command-palette"]],
  ["guided tour for new users", ["tutorial"]],
  ["write a blog post with bold and links", ["rich-text-editor"]],
  ["dark mode switch", ["theme-switcher"]],
  ["how far is the upload", ["progress"]],
  ["storage used 80 percent of limit", ["meter"]],
  ["homepage for our startup", ["from Landing page"]],
  ["checkout", ["from Form page"]],
  ["subscription tiers", ["from pricing"]],
  ["customer profile with all their orders", ["from Detail page"]],
  ["page header with logo and user menu", ["appbar", "navbar", "from dashboard-shell"]],
  ["pick a birthday", ["date-picker", "date-field"]],
  ["show store locations", ["map"]],
  ["history of what happened to an order", ["timeline"]],
  ["folder structure", ["tree"]],
  ["right click menu", ["context-menu"]],
  ["pick a brand color", ["color-picker"]],
  ["preview a pdf", ["file-viewer"]],
  ["resizable two column layout", ["split-pane", "app-layout"]],
  ["license key field", ["serial"]],
  ["spinner on the save button", ["button", "spinner"]],
  ["workflow builder with connected nodes", ["flow"]],
  ["change password", ["from settings", "from Form page", "input"]],
  ["back office home with numbers and charts", ["from dashboard"]],
  ["screen where people update their name and email", ["from settings"]],
  ["compare our three packages", ["from pricing"]],
  ["let people log in", ["from auth-form"]],
  ["table of employees with search", ["from List page", "table"]],
  ["show one product with photos and reviews", ["from Detail page", "carousel", "image"]],
  ["job application", ["from Form page", "form"]],
  ["website for a restaurant", ["from Landing page"]],
  ["ask the user if they really want to leave", ["dialog"]],
  ["tell the user the link was copied", ["notification-provider"]],
  ["warn that the trial ends soon", ["alert"]],
  ["select several countries", ["combobox"]],
  ["pick exactly one delivery option", ["radio-group", "radio"]],
  ["turn notifications on or off", ["switch"]],
  ["choose a date and a time", ["date-picker"]],
  ["enter an amount of money", ["input", "counter", "number-pad"]],
  ["show price in euros", ["number-value"]],
  ["let customers attach a photo", ["file-picker"]],
  ["enter the 6 digit code", ["otp"]],
  ["give feedback with stars", ["rating"]],
  ["set the brightness", ["slider"]],
  ["long text with formatting", ["rich-text-editor"]],
  ["show how many unread messages there are", ["badge"]],
  ["mark an order as paid or late", ["chip"]],
  ["faces of the team members", ["avatar-group", "avatar"]],
  ["what to show when the search finds nothing", ["empty-state"]],
  ["gray boxes while content loads", ["skeleton", "skeleton-loader"]],
  ["waiting indicator", ["spinner"]],
  ["percentage finished", ["progress"]],
  ["steps of a delivery with time stamps", ["timeline", "steps"]],
  ["menu when I click on the avatar", ["dropdown"]],
  ["actions for selected rows", ["action-bar"]],
  ["explain what a button does on mouse over", ["tooltip"]],
  ["bottom sheet on mobile", ["drawer"]],
  ["questions and answers that open", ["accordion"]],
  ["switch between monthly and yearly", ["tab", "button-group", "switch"]],
  ["left navigation with icons", ["nav-panel", "app-layout"]],
  ["top bar with search and profile", ["appbar", "navbar"]],
  ["visitors per day as a graph", ["line-chart", "bar-chart"]],
  ["biggest expense categories", ["pie-chart", "bar-chart", "treemap-chart"]],
  ["conversion from visit to purchase", ["funnel-chart"]],
  ["nested categories with expand and collapse", ["tree", "accordion"]],
  ["plan meetings in a week", ["scheduler"]],
  ["drag tasks between columns", ["kanban"]],
  ["huge grid with inline editing", ["data-table"]],
  ["play a podcast episode", ["audio-player"]],
  ["show source code in the docs", ["code-block"]],
  ["support chat window", ["chat", "ai-chat"]],
  ["assistant that answers questions about my data", ["ai-chat"]],
  ["print shipping labels with barcodes", ["draw"]],
  ["owner wants to see how the shop is doing", ["from dashboard"]],
  ["page to manage my profile and password", ["from settings"]],
  ["what does it cost page", ["from pricing"]],
  ["create an account", ["from auth-form"]],
  ["page with all bookings", ["from List page"]],
  ["page for one invoice", ["from Detail page"]],
  ["patient intake form", ["from Form page", "form"]],
  ["promo page for a new app", ["from Landing page"]],
  ["warn before throwing away unsaved changes", ["dialog"]],
  ["short confirmation that the email was sent", ["notification-provider"]],
  ["pick a city while typing", ["combobox"]],
  ["let the user turn off emails", ["switch"]],
  ["choose arrival and departure", ["date-picker"]],
  ["how many guests", ["counter"]],
  ["upload a CSV", ["file-picker"]],
  ["pin entry", ["number-pad", "otp"]],
  ["see bigger photo when clicked", ["dialog", "image", "overlay"]],
  ["show that a customer is active or blocked", ["chip"]],
  ["first time screen without any projects", ["empty-state"]],
  ["loading state for a list", ["skeleton", "skeleton-loader", "spinner"]],
  ["order tracking", ["timeline", "steps"]],
  ["edit and delete options per row", ["dropdown"]],
  ["icon meaning on hover", ["tooltip"]],
  ["filters in a panel on the side", ["drawer"]],
  ["tabs for overview, orders and notes", ["tab"]],
  ["sidebar with links", ["nav-panel", "app-layout", "from dashboard-shell"]],
  ["monthly income chart", ["line-chart", "bar-chart"]],
  ["percentage of customers by age group", ["pie-chart", "bar-chart"]],
  ["room reservations calendar", ["scheduler"]],
  ["list of files and folders", ["tree"]],
  ["ask questions to an ai", ["ai-chat"]],
  ["customer reviews with stars", ["rating"]],
  ["copyable code sample", ["code-block"]],
  ["show where our drivers are", ["map"]],
  ["type a message and send it", ["chat-composer", "chat"]],
  ["start screen for managers with the main figures", ["from dashboard"]],
  ["let users change their language and time zone", ["from settings", "combobox"]],
  ["show what each plan includes", ["from pricing"]],
  ["password reset screen", ["from auth-form", "from settings", "from Form page"]],
  ["overview of all suppliers", ["from List page", "table"]],
  ["patient record page", ["from Detail page"]],
  ["feedback form", ["from Form page", "form"]],
  ["one page site for an event", ["from Landing page"]],
  ["ask before emptying the cart", ["dialog"]],
  ["message that disappears by itself", ["notification-provider", "notification"]],
  ["notice about planned maintenance", ["alert"]],
  ["tag input for skills", ["combobox", "chip-group"]],
  ["yes or no question in a form", ["checkbox", "radio-group", "switch"]],
  ["set an alarm time", ["date-picker", "wheel-picker"]],
  ["credit card number field", ["input"]],
  ["drop a picture here", ["file-picker"]],
  ["user initials in a circle", ["avatar"]],
  ["number of items in the cart icon", ["badge"]],
  ["project is done or in progress label", ["chip"]],
  ["table with thousands of rows", ["data-table"]],
  ["cards with products", ["card", "data-iterator"]],
  ["load more pages", ["pagination", "data-iterator"]],
  ["temperature gauge", ["gauge-chart"]],
  ["stock prices", ["candlestick-chart", "line-chart"]],
  ["website visits by hour and weekday", ["heatmap-chart"]],
  ["floating plus button", ["speeddial"]],
  ["keyboard shortcuts help", ["kbd"]],
  ["watch a tutorial movie", ["video"]],
  ["family tree", ["tree-chart"]],
  ["split screen with code and preview", ["split-pane"]],
  ["write a comment", ["input"]],
  ["collapse long text", ["accordion"]],
  ["copy a code snippet", ["code-block"]],
  ["record a voice message", ["voice-input"]],
  ["bot that helps customers", ["ai-chat"]],
];

test.each(REQUESTS)("finds “%s”", (request, wanted) => {
  const { startFrom, suggestions } = suggest(request);
  const found = [
    ...startFrom.map(
      (point: { recipe?: string; guide?: string }) => `from ${point.recipe ?? point.guide}`,
    ),
    ...suggestions.slice(0, 3).map((hit: { slug: string }) => hit.slug),
  ];
  expect(
    found.some((name) => wanted.includes(name)),
    found.join(", "),
  ).toBe(true);
});

/**
 * Requests as AI agents write them: the page, then its parts. The page to start from, and what has to
 * be among the first ten components.
 */
const LONG_REQUESTS: Array<[string, string, string[]]> = [
  [
    "ecommerce checkout page: address form, delivery option radio cards, payment method, cart summary with quantity steppers",
    "Form page",
    ["form", "radio-group", "counter"],
  ],
  [
    "CRM customers list page: search customers, filter by active or blocked status, open details in a side panel, delete with confirmation",
    "List page",
    ["chip", "drawer", "dialog"],
  ],
  [
    "front desk of a dental practice: today and week appointment schedule, move appointments, add new appointment",
    "Schedule page",
    ["scheduler"],
  ],
  [
    "marketing landing page for a SaaS with hero, free trial signup, features, pricing, FAQ, footer",
    "Landing page",
    ["accordion"],
  ],
  [
    "order detail page for support staff: order items, shipment tracking, activity timeline, internal notes, refund",
    "Detail page",
    ["timeline", "table"],
  ],
  [
    "back office start page for online shop: sales KPIs, sales chart, orders needing attention table with actions",
    "dashboard",
    ["stat", "line-chart", "table"],
  ],
  [
    "analytics overview for a newsletter: subscribers over time, open rate, top articles, unsubscribe reasons breakdown",
    "dashboard",
    ["line-chart", "pie-chart"],
  ],
  [
    "team settings: member list with roles, invite by email, remove member with confirmation, pending invitations",
    "settings",
    ["input", "dialog", "chip"],
  ],
  [
    "restaurant website: opening hours, menu with prices, photo gallery, map with location, reservation form",
    "Landing page",
    ["carousel", "map", "form"],
  ],
];

test.each(LONG_REQUESTS)("reads “%s” part by part", (request, page, wanted) => {
  const { startFrom, suggestions, choices } = suggest(request, { limit: 10 });
  expect(startFrom[0].recipe ?? startFrom[0].guide).toBe(page);
  const slugs = suggestions.map((hit: { slug: string }) => hit.slug);
  expect(slugs).toEqual(expect.arrayContaining(wanted));
  expect(choices).toBeUndefined();
});

test("says which part of a long request a component is for", () => {
  const { suggestions } = suggest(LONG_REQUESTS[0]![0], { limit: 10 });
  const counter = suggestions.find((hit: { slug: string }) => hit.slug === "counter");
  expect(counter.rationale).toContain("quantity steppers");
});

describe("suggest_component", () => {
  test("offers the complete page first", () => {
    expect(suggest("billing dashboard").startFrom[0]).toMatchObject({
      recipe: "dashboard",
      completePage: true,
    });
  });

  test("does not offer a page for a single element", () => {
    for (const request of [
      "on/off toggle",
      "sortable list of invoices",
      "star rating",
      "price in euros",
    ]) {
      expect(suggest(request).startFrom, request).toEqual([]);
    }
  });

  test("lets the caller choose when it is unsure", () => {
    const { message, choices } = suggest("flurbish the wotsit");
    expect(message).toContain("Nothing matches");
    expect(choices.recipes).toContain("dashboard");
    expect(JSON.stringify(choices.components)).toContain("combobox");
    expect(JSON.stringify(choices).length).toBeLessThan(5_000);
    expect(suggest("star rating").choices).toBeUndefined();
  });

  test("does not trust a match on one word of many", () => {
    for (const request of ["invoice is late marker", "what changed on this ticket and when"]) {
      expect(suggest(request).choices, request).toBeDefined();
    }
    for (const request of ["billing dashboard", "on/off toggle", "sortable list of invoices"]) {
      expect(suggest(request).choices, request).toBeUndefined();
    }
  });

  test("keeps to the tier", () => {
    const { suggestions, startFrom } = suggest("data grid with a chart over time", {
      tier: "free",
    });
    for (const { tier } of [...suggestions, ...startFrom]) expect(tier).toBe("free");
  });
});

describe("the words", () => {
  test("belong to components that exist", () => {
    for (const slug of Object.keys(COMPONENT_WORDS)) expect(slugs).toContain(slug);
    for (const { components } of [...SCREENS, ...RECIPES]) {
      for (const slug of components) expect(slugs).toContain(slug);
    }
  });

  test("have no empty or repeated phrase", () => {
    for (const asks of [
      ...Object.values(COMPONENT_WORDS),
      ...[...SCREENS, ...RECIPES].map((x) => x.asks),
    ]) {
      const phrases = asks.split(", ");
      expect(
        phrases.filter((phrase) => !/^[a-z0-9]/.test(phrase)),
        asks,
      ).toEqual([]);
      expect(phrases.filter((phrase, i) => phrases.indexOf(phrase) !== i)).toEqual([]);
    }
  });

  test("name page patterns of the design guide", () => {
    const guide = readFileSync(join(import.meta.dirname, "../docs/design-guidelines.md"), "utf8");
    for (const { title } of SCREENS) expect(guide).toContain(`**${title}.**`);
  });
});

test.each([
  ["button", "button"],
  ["VuDatePicker", "date-picker"],
  ["vu-date-picker", "date-picker"],
  ["@velkin/react/button", "button"],
  ["comb", "combobox"],
  ["modal", "dialog"],
  ["file upload", "file-picker"],
  ["toast", "notification-provider"],
])("the catalog finds “%s”", (query, slug) => {
  expect(
    searchCatalog(query)
      .slice(0, 3)
      .map((hit) => hit.slug),
  ).toContain(slug);
});

describe("velkin_components", () => {
  let client: Client;
  beforeAll(async () => {
    const [here, there] = InMemoryTransport.createLinkedPair();
    client = new Client({ name: "test", version: "1.0.0" });
    await Promise.all([createVelkinMcpServer().connect(there), client.connect(here)]);
  });
  const call = async (args: Record<string, unknown>) => {
    const result = await client.callTool({ name: "velkin_components", arguments: args });
    return (result.content as Array<{ text: string }>)[0]!.text;
  };

  /* An answer fills the context of the caller; the API has a tool of its own. */
  test.each([{ operation: "list" }, { operation: "search", query: "chat" }])(
    "%o is short",
    async (args) => {
      const text = await call(args);
      expect(JSON.parse(text).components ?? JSON.parse(text).results).not.toHaveLength(0);
      expect(text).not.toContain('"api"');
    },
  );

  test("lists no experimental component: all are stable", async () => {
    const { total, components } = JSON.parse(await call({ operation: "list_experimental" }));
    expect({ total, components }).toEqual({ total: 0, components: [] });
  });

  test("filters a search by tier", async () => {
    const { results } = JSON.parse(
      await call({ operation: "search", query: "date", tier: "free" }),
    );
    for (const { tier } of results) expect(tier).toBe("free");
  });
});
