/** Whole screens without a recipe: the pattern in `design-guidelines.md` and the components for it. */
export type Screen = {
  /** Name of the paragraph under "Page patterns". */
  title: string;
  description: string;
  /** What people call it; see `COMPONENT_WORDS`. */
  asks: string;
  components: string[];
};

export const SCREENS: readonly Screen[] = [
  {
    title: "List page",
    description: "All records of one kind, with search, filters and row actions.",
    asks: "list page, overview of all, manage users, manage products, all customers, all orders, customers page, orders page, products page, users page, invoices page, users screen, orders screen, customers screen, search and filter, crud, admin table, inventory, search results, directory, all bookings, page with all, list of all, table with search, employees",
    components: ["table", "input", "chip-group", "dropdown", "pagination", "empty-state"],
  },
  {
    title: "Detail page",
    description: "One record with its state, actions and facts.",
    asks: "detail page, details page, customer details, order details, customer profile, profile page, user profile, product page, record page, single order, single customer, with all their orders, invoice page, page for one, one product, one customer, one order",
    components: ["breadcrumb", "chip", "button", "card", "table", "tab"],
  },
  {
    title: "Schedule page",
    description: "Appointments, shifts or bookings of a day or a week, to look at and to move.",
    asks: "schedule page, schedule screen, appointment schedule, schedule appointments, appointment book, booking calendar, calendar page, calendar app, front desk, reception desk, staff schedule, shift plan, duty roster, timetable, week planner",
    components: ["scheduler", "button", "dialog", "form", "date-picker"],
  },
  {
    title: "Form page",
    description: "Fields to fill in, in sections or steps.",
    asks: "form page, checkout, checkout page, application form, registration form, new customer form, create page, edit page, onboarding form, survey, questionnaire, booking form, contact page, contact form, multi step form, job application, application, intake form, sign up form, change password",
    components: ["form", "fieldset", "input", "combobox", "button", "steps"],
  },
  {
    title: "Landing page",
    description: "One message, one primary button and a picture of the product.",
    asks: "landing page, homepage, home page, website, marketing page, startup page, hero, hero section, product launch, promo page, campaign page, one page site, site for event, coming soon",
    components: ["navbar", "button", "image", "card", "accordion", "link"],
  },
];
