/**
 * Examples of components that show nothing without data, children or a trigger. The other
 * components get a snippet from `sampleElement` in `gen-docs-snapshot.mjs`.
 *
 * `body` is JSX with the tags of the elements; `usage-snippets.mjs` turns it into React, Lit and Vue.
 * `setup` comes before the component, `state` becomes state of the component (`setOpen` changes
 * `open`), and `imports` lists what is no component.
 */

const MONTHS = `const data = [
  { month: "Jan", revenue: 42000, costs: 31000 },
  { month: "Feb", revenue: 45500, costs: 32500 },
  { month: "Mar", revenue: 51200, costs: 33900 },
  { month: "Apr", revenue: 49800, costs: 34100 },
];
const series = [
  { key: "revenue", label: "Revenue" },
  { key: "costs", label: "Costs" },
];`;

const accordion = {
  body: `<vu-accordion>
  <vu-accordion-item open>
    <span slot="title">When will my order arrive?</span>
    <p slot="body">Orders placed before noon arrive the next working day.</p>
  </vu-accordion-item>
  <vu-accordion-item>
    <span slot="title">Can I return it?</span>
    <p slot="body">Yes, within 30 days and free of charge.</p>
  </vu-accordion-item>
</vu-accordion>`,
};
const avatarGroup = {
  body: `<vu-avatar-group max={3} total={5}>
  <vu-avatar name="Amara Lindqvist" />
  <vu-avatar name="Tomás Rivera" />
  <vu-avatar name="Mei Tanaka" />
</vu-avatar-group>`,
};
const adaptiveBar = {
  body: `<vu-adaptive-bar moreLabel="More actions">
  <vu-adaptive-item>
    <vu-button variant="ghost">Edit</vu-button>
  </vu-adaptive-item>
  <vu-adaptive-item>
    <vu-button variant="ghost">Duplicate</vu-button>
  </vu-adaptive-item>
  <vu-adaptive-item>
    <vu-button variant="ghost">Archive</vu-button>
  </vu-adaptive-item>
</vu-adaptive-bar>`,
};
const chatReactions = {
  body: `<vu-chat-reactions>
  <vu-chat-reaction emoji="👍" label="Thumbs up" count={2} />
  <vu-chat-reaction emoji="🎉" label="Party" count={1} />
</vu-chat-reactions>`,
};
const thoughtChain = {
  body: `<vu-chat-thought-chain>
  <vu-chat-thought-step status="complete" heading="Read the order" />
  <vu-chat-thought-step status="active" heading="Check the stock" />
</vu-chat-thought-chain>`,
};
const statusBar = {
  body: `<vu-status-bar label="Status">
  <vu-status-item icon="ion:git-branch-outline" label="main" />
  <vu-status-item slot="end" label="Saved" />
</vu-status-bar>`,
};
const breadcrumb = {
  body: `<vu-breadcrumb label="Breadcrumb">
  <vu-breadcrumb-item href="/orders">Orders</vu-breadcrumb-item>
  <vu-breadcrumb-item current>Order 1042</vu-breadcrumb-item>
</vu-breadcrumb>`,
};
const carousel = {
  body: `<vu-carousel label="Photos of the apartment">
  <vu-carousel-item label="Living room">
    <vu-image src="/living-room.jpg" alt="Living room with a large window" />
  </vu-carousel-item>
  <vu-carousel-item label="Kitchen">
    <vu-image src="/kitchen.jpg" alt="Kitchen with a wooden table" />
  </vu-carousel-item>
</vu-carousel>`,
};
const dropdown = {
  body: `<vu-dropdown align="end">
  <vu-button slot="trigger" variant="ghost" iconOnly label="Actions for order 1042">
    <vu-icon icon="ion:ellipsis-horizontal" />
  </vu-button>
  <vu-dropdown-item startIcon="ion:create-outline">Edit</vu-dropdown-item>
  <vu-dropdown-item startIcon="ion:trash-outline" color="danger">Delete</vu-dropdown-item>
</vu-dropdown>`,
};
const list = {
  body: `<vu-list ariaLabel="Files">
  <vu-listitem label="Invoice March.pdf" hint="240 KB" />
  <vu-listitem label="Contract.docx" hint="1.2 MB" />
</vu-list>`,
};
const notification = {
  imports: { notify: "@velkin/ui/notification" },
  setup: `const save = () =>
  notify.success("Changes saved", {
    message: "Everyone in the team sees them now.",
    action: { label: "Undo", onPress: () => notify("Changes undone") },
  });`,
  body: `<vu-notification-provider position="bottom-end">
  <vu-button color="primary" onClick={save}>Save Changes</vu-button>
</vu-notification-provider>`,
  note: "One provider at the root of the app. notify() then works everywhere: notify.success / primary / warning / danger(title, options), notify.promise(…), or notify({ title, message, color }).",
};
const steps = {
  body: `<vu-steps
  label="Checkout"
  currentStep={1}
  steps={[{ label: "Cart" }, { label: "Delivery" }, { label: "Payment" }]}
/>`,
};
const tab = {
  state: { view: '"open"' },
  body: `<vu-tab
  label="Orders"
  value={view}
  states={[
    { value: "open", label: "Open" },
    { value: "shipped", label: "Shipped" },
  ]}
  onVuChange={(e) => setView(e.detail.value)}
/>`,
  note: "Show the content of the chosen tab yourself, below it.",
};
const timeline = {
  body: `<vu-timeline label="Shipment">
  <vu-timeline-item status="complete" heading="Packed" time="Mon 09:12" />
  <vu-timeline-item status="active" heading="On its way" time="Tue 07:40" />
  <vu-timeline-item heading="Delivered" />
</vu-timeline>`,
};
const chat = `
  <vu-chat-message from="user">Which orders are late?</vu-chat-message>
  <vu-chat-message from="assistant">Two orders are late: 1042 and 1047.</vu-chat-message>
  <vu-chat-composer slot="composer" placeholder="Ask about your orders…" />
`;
const suggestions = `<vu-chat-suggestion>Show late orders</vu-chat-suggestion>
  <vu-chat-suggestion>Summarize this week</vu-chat-suggestion>`;
const agentProgress = {
  body: `<vu-agent-progress heading="Preparing the report" status="running">
  <vu-agent-progress-task status="complete">Read 214 orders</vu-agent-progress-task>
  <vu-agent-progress-task status="active">Compare with last month</vu-agent-progress-task>
</vu-agent-progress>`,
};
const scheduler = {
  setup: `const events: SchedulerEvent[] = [
  {
    id: 1,
    title: "Check-up: Tomás Rivera",
    start: "2026-03-02T09:00:00",
    end: "2026-03-02T09:30:00",
    resource: "lind",
  },
  {
    id: 2,
    title: "Filling: Mei Tanaka",
    start: "2026-03-02T10:00:00",
    end: "2026-03-02T11:00:00",
    resource: "okafor",
  },
];
const resources = [
  { id: "lind", title: "Dr. Lind" },
  { id: "okafor", title: "Dr. Okafor" },
];`,
};

export const EXAMPLES = {
  accordion,
  "accordion-item": accordion,
  "activity-bar": {
    body: `<vu-activity-bar
  label="Views"
  value="files"
  items={[
    { value: "files", label: "Files", icon: "ion:document-outline" },
    { value: "search", label: "Search", icon: "ion:search-outline" },
  ]}
/>`,
  },
  "advanced-filter": {
    setup: `const columns: VuAdvancedFilterColumn[] = [
  { field: "customer", headerName: "Customer" },
  { field: "total", headerName: "Total", type: "numeric" },
  { field: "placed", headerName: "Placed", type: "date" },
];`,
    body: `<vu-advanced-filter label="Filter orders" columns={columns} />`,
  },
  "agent-progress": agentProgress,
  "agent-progress-task": agentProgress,
  "ai-chat": { body: `<vu-ai-chat ariaLabel="Assistant">${chat}</vu-ai-chat>` },
  alert: {
    body: `<vu-alert
  color="warning"
  heading="Your trial ends on Friday"
  message="Choose a plan to keep your projects."
/>`,
  },
  "app-layout": {
    body: `<vu-app-layout sidebarLabel="Navigation">
  <vu-nav-panel
    slot="sidebar"
    label="Main"
    value="orders"
    items={[
      { value: "orders", label: "Orders", icon: "ion:receipt-outline", href: "/orders" },
      { value: "customers", label: "Customers", icon: "ion:people-outline", href: "/customers" },
    ]}
  />
  <vu-appbar slot="header">
    <span slot="start">Northwind</span>
  </vu-appbar>
  <h1>Orders</h1>
</vu-app-layout>`,
    note: "The sidebar gets its own width and becomes a drawer on narrow screens. get_recipes app-frame is a complete one.",
  },
  appbar: {
    body: `<vu-appbar>
  <span slot="start">Northwind</span>
  <vu-button slot="end" variant="ghost">Sign Out</vu-button>
</vu-appbar>`,
  },
  avatar: { body: `<vu-avatar name="Amara Lindqvist" src="/amara.jpg" />` },
  "avatar-group": avatarGroup,
  "bar-chart": {
    setup: MONTHS,
    body: `<vu-bar-chart heading="Revenue and costs" data={data} x="month" series={series} />`,
  },
  breadcrumb,
  "breadcrumb-item": breadcrumb,
  "button-group": {
    body: `<vu-button-group label="Text alignment" selectionMode="single" value="left">
  <vu-button value="left">Left</vu-button>
  <vu-button value="center">Center</vu-button>
  <vu-button value="right">Right</vu-button>
</vu-button-group>`,
  },
  "candlestick-chart": {
    setup: `const data = [
  { day: "2026-03-02", open: 101.2, high: 104.8, low: 100.1, close: 104.1 },
  { day: "2026-03-03", open: 104.1, high: 105.3, low: 102.6, close: 103 },
  { day: "2026-03-04", open: 103, high: 107.9, low: 102.8, close: 107.2 },
];`,
    body: `<vu-candlestick-chart heading="Share price" data={data} x="day" xType="time" />`,
  },
  card: {
    body: `<vu-card>
  <h3 slot="header">Storage</h3>
  <p>You use 42 of 50 GB.</p>
  <vu-button slot="footer" variant="soft">Get More Storage</vu-button>
</vu-card>`,
  },
  carousel,
  "carousel-item": carousel,
  chat: { body: `<vu-chat ariaLabel="Support">${chat}</vu-chat>` },
  "chat-composer": {
    setup: `const send = (e: CustomEvent) => console.log(e.detail);`,
    body: `<vu-chat-composer placeholder="Ask about your orders…" onVuSubmit={send} />`,
  },
  "chat-history": {
    setup: `const items = [
  { id: "a", title: "Late orders this week", updatedAt: Date.parse("2026-03-02T09:00") },
  { id: "b", title: "Refund rules", updatedAt: Date.parse("2026-02-27T15:30") },
];`,
    body: `<vu-chat-history items={items} value="a" />`,
  },
  "chat-markdown": {
    body: `<vu-chat-markdown content={"Two orders are **late**:\\n\\n- 1042\\n- 1047"} />`,
  },
  "chat-prompts": { body: `<vu-chat-prompts>\n  ${suggestions}\n</vu-chat-prompts>` },
  "chat-suggestions": { body: `<vu-chat-suggestions>\n  ${suggestions}\n</vu-chat-suggestions>` },
  "chat-sources": {
    body: `<vu-chat-sources
  sources={[{ title: "Shipping times", url: "https://example.com/shipping" }]}
/>`,
  },
  "checkbox-group": {
    body: `<vu-checkbox-group legend="Notify me about" name="topics" values={["orders"]}>
  <vu-checkbox value="orders" label="New orders" />
  <vu-checkbox value="reviews" label="New reviews" />
</vu-checkbox-group>`,
  },
  "chip-group": {
    body: `<vu-chip-group label="Size" selection="single" value={["m"]}>
  <vu-chip value="s">S</vu-chip>
  <vu-chip value="m">M</vu-chip>
  <vu-chip value="l">L</vu-chip>
</vu-chip-group>`,
  },
  "code-block": {
    body: `<vu-code-block language="bash" code="npm install @velkin/ui @velkin/react" />`,
  },
  "code-diff": {
    body: `<vu-code-diff
  filename="price.ts"
  language="ts"
  original="const tax = 0.19;"
  modified="const tax = 0.07;"
/>`,
  },
  combobox: {
    body: `<vu-combobox
  label="Country"
  name="country"
  placeholder="Choose a country"
  options={[
    { value: "de", label: "Germany" },
    { value: "se", label: "Sweden" },
  ]}
  block
/>`,
  },
  "combo-chart": {
    setup: `const data = [
  { month: "Jan", revenue: 42000, target: 40000 },
  { month: "Feb", revenue: 45500, target: 46000 },
  { month: "Mar", revenue: 51200, target: 48000 },
];
const series: VuComboChartSeries[] = [
  { key: "revenue", label: "Revenue", type: "bar" },
  { key: "target", label: "Target", type: "line" },
];`,
    body: `<vu-combo-chart heading="Revenue and target" data={data} x="month" series={series} />`,
  },
  "command-palette": {
    setup: `const items = [
  { value: "new-order", label: "New Order", group: "Actions", icon: "ion:add" },
  { value: "orders", label: "Orders", group: "Go to", icon: "ion:receipt-outline" },
];
const run = (e: CustomEvent) => console.log(e.detail.value);`,
    body: `<vu-command-palette label="Commands" items={items} onVuSelect={run} />`,
  },
  "context-menu": {
    setup: `const items = [
  { id: "rename", label: "Rename" },
  { id: "delete", label: "Delete", danger: true },
];`,
    body: `<vu-context-menu items={items}>
  <vu-card>Right-click this card.</vu-card>
</vu-context-menu>`,
  },
  "context-meter": {
    setup: `const parts = [
  { label: "Files", value: 42000 },
  { label: "Messages", value: 18000 },
];`,
    body: `<vu-context-meter label="Context" used={60000} limit={200000} parts={parts} />`,
  },
  "data-table": {
    setup: `const columns: TableColumnDef[] = [
  { field: "customer", headerName: "Customer", flex: 1 },
  { field: "status", headerName: "Status", width: 140 },
  { field: "total", headerName: "Total", type: "numeric", width: 120 },
];
const rows = [
  { id: "1042", customer: "Amara Lindqvist", status: "Open", total: 128.5 },
  { id: "1043", customer: "Tomás Rivera", status: "Shipped", total: 64 },
];`,
    body: `<vu-data-table
  label="Orders"
  columns={columns}
  rowData={rows}
  rowKey="id"
  sorting
  filtering
  pagination
/>`,
  },
  "date-picker": { body: `<vu-date-picker label="Delivery date" name="delivery" block />` },
  dialog: {
    state: { open: "false" },
    body: `<vu-button onClick={() => setOpen(true)}>Rename Project</vu-button>
<vu-dialog open={open} closable onVuClose={() => setOpen(false)}>
  <div slot="header">Rename project</div>
  <div slot="body">
    <vu-input label="Name" value="Website" block />
  </div>
  <div slot="footer">
    <vu-button variant="ghost" onClick={() => setOpen(false)}>Cancel</vu-button>
    <vu-button color="primary" onClick={() => setOpen(false)}>Save Name</vu-button>
  </div>
</vu-dialog>`,
  },
  drawer: {
    state: { open: "false" },
    body: `<vu-button onClick={() => setOpen(true)}>Add Customer</vu-button>
<vu-drawer open={open} closable onVuClose={() => setOpen(false)}>
  <div slot="header">Add customer</div>
  <vu-form slot="body" id="customer" onVuSubmit={() => setOpen(false)}>
    <vu-input label="Name" name="name" required block />
  </vu-form>
  <div slot="footer">
    <vu-button color="primary" type="submit" form="customer">Add Customer</vu-button>
  </div>
</vu-drawer>`,
  },
  dropdown,
  "dropdown-item": dropdown,
  "empty-state": {
    body: `<vu-empty-state
  icon="ion:receipt-outline"
  heading="No orders yet"
  description="New orders show up here."
>
  <vu-button slot="actions" color="primary">Create Order</vu-button>
</vu-empty-state>`,
  },
  fieldset: {
    body: `<vu-fieldset legend="Delivery address" columns={2}>
  <vu-input label="Street" name="street" block />
  <vu-input label="City" name="city" block />
</vu-fieldset>`,
  },
  "file-viewer": {
    body: `<vu-file-viewer srcSet={[{ url: "/contract.pdf", name: "Contract.pdf" }]} />`,
  },
  flow: {
    setup: `const nodes = [
  { id: "order", position: { x: 0, y: 0 }, data: { label: "Order placed" } },
  { id: "mail", position: { x: 260, y: 0 }, data: { label: "Send confirmation" } },
];
const edges = [{ id: "order-mail", source: "order", target: "mail" }];`,
    body: `<vu-flow nodes={nodes} edges={edges} showControls />`,
  },
  form: {
    setup: `const save = (e: CustomEvent) => console.log(e.detail.values);`,
    body: `<vu-form onVuSubmit={save}>
  <vu-input label="Name" name="name" required block />
  <vu-input label="Email" name="email" type="email" required block />
  <vu-button type="submit" color="primary">Save Customer</vu-button>
</vu-form>`,
    note: "vu-submit has the values of the fields by their name, after they pass validation.",
  },
  "funnel-chart": {
    setup: `const data = [
  { step: "Visited", people: 4200 },
  { step: "Added to cart", people: 960 },
  { step: "Paid", people: 410 },
];`,
    body: `<vu-funnel-chart heading="From visit to order" data={data} x="step" value="people" />`,
  },
  "gauge-chart": {
    body: `<vu-gauge-chart
  label="Disk usage"
  value={72}
  thresholds={[
    { value: 70, tone: "success" },
    { value: 90, tone: "warning" },
    { value: 100, tone: "danger" },
  ]}
/>`,
  },
  "heatmap-chart": {
    setup: `const data = [
  { day: "Mon", hour: "9:00", orders: 12 },
  { day: "Mon", hour: "10:00", orders: 31 },
  { day: "Tue", hour: "9:00", orders: 8 },
  { day: "Tue", hour: "10:00", orders: 24 },
];`,
    body: `<vu-heatmap-chart heading="Orders by hour" data={data} x="hour" y="day" value="orders" />`,
  },
  "hover-card": {
    body: `<vu-hover-card label="About Amara Lindqvist">
  <vu-link href="/people/amara">Amara Lindqvist</vu-link>
  <p slot="card">Head of Sales, Stockholm</p>
</vu-hover-card>`,
  },
  image: { body: `<vu-image src="/kitchen.jpg" alt="Kitchen with a wooden table" />` },
  kanban: {
    setup: `const columns = [
  { id: "todo", title: "To do" },
  { id: "doing", title: "In progress", wipLimit: 3 },
];
const cards = [
  { id: "1", columnId: "todo", title: "Write release notes", tags: ["docs"] },
  { id: "2", columnId: "doing", title: "Fix sign-in on Safari" },
];`,
    body: `<vu-kanban columns={columns} cards={cards} dragEnabled mutable />`,
  },
  kbd: { body: `<vu-kbd keys="mod+k" />` },
  "line-chart": {
    setup: MONTHS,
    body: `<vu-line-chart heading="Revenue and costs" data={data} x="month" series={series} />`,
  },
  link: { body: `<vu-link href="/orders">All Orders</vu-link>` },
  list,
  listitem: list,
  menubar: {
    setup: `const items = [
  {
    label: "File",
    submenu: [
      { id: "new", label: "New", shortcut: "Ctrl+N" },
      { id: "open", label: "Open…", shortcut: "Ctrl+O" },
    ],
  },
  { label: "Edit", submenu: [{ id: "undo", label: "Undo", shortcut: "Ctrl+Z" }] },
];`,
    body: `<vu-menubar menubarLabel="Document" items={items} />`,
  },
  "message-queue": {
    body: `<vu-message-queue items={[{ id: "1", text: "Then send it to the sales team." }]} />`,
  },
  meter: {
    body: `<vu-meter label="Storage" value={42} max={50} valueText="42 of 50 GB" />`,
  },
  "model-selector": {
    setup: `const models = [
  { value: "fast", label: "Fast", description: "For short questions" },
  { value: "deep", label: "Deep", description: "For long reports" },
];`,
    body: `<vu-model-selector label="Model" models={models} value="fast" />`,
  },
  "nav-panel": {
    setup: `const items: VuNavPanelItem[] = [
  { value: "orders", label: "Orders", icon: "ion:receipt-outline", href: "/orders", badge: "3" },
  { value: "customers", label: "Customers", icon: "ion:people-outline", href: "/customers" },
];`,
    body: `<vu-nav-panel label="Main" items={items} value="orders" />`,
    note: "It is as wide as its container: put it in the sidebar slot of vu-app-layout, or in a column with a fixed width.",
  },
  navbar: {
    setup: `const items = [
  { label: "Products", route: "/products" },
  { label: "Pricing", route: "/pricing" },
  { label: "Help", submenu: [{ label: "Contact", route: "/contact" }] },
];`,
    body: `<vu-navbar items={items} activeRoute="/pricing">
  <strong slot="prepend">Northwind</strong>
  <vu-button slot="append" color="primary">Start Free</vu-button>
</vu-navbar>`,
  },
  notification,
  "notification-provider": notification,
  "number-value": {
    body: `<vu-number-value value={1284.5} format="currency" currency="EUR" />`,
  },
  pagination: {
    state: { page: "1" },
    body: `<vu-pagination
  label="Orders"
  totalPages={12}
  currentPage={page}
  onVuChange={(e) => setPage(e.detail.currentPage)}
/>`,
  },
  "pie-chart": {
    setup: `const data = [
  { channel: "Search", orders: 420 },
  { channel: "Email", orders: 260 },
  { channel: "Social", orders: 130 },
];`,
    body: `<vu-pie-chart heading="Orders by channel" data={data} x="channel" value="orders" />`,
  },
  popover: {
    state: { open: "false" },
    body: `<vu-button id="columns" onClick={() => setOpen(!open)}>Columns</vu-button>
<vu-popover anchor="columns" open={open} onVuClose={() => setOpen(false)}>
  <vu-checkbox label="Status" checked />
  <vu-checkbox label="Total" checked />
</vu-popover>`,
  },
  "radar-chart": {
    setup: `const data = [
  { skill: "Speed", current: 72, target: 80 },
  { skill: "Quality", current: 88, target: 90 },
  { skill: "Price", current: 64, target: 70 },
];
const series = [
  { key: "current", label: "This year" },
  { key: "target", label: "Target" },
];`,
    body: `<vu-radar-chart heading="Supplier rating" data={data} x="skill" series={series} max={100} />`,
  },
  "radial-chart": {
    setup: `const data = [
  { goal: "Sales", reached: 82 },
  { goal: "New customers", reached: 64 },
];`,
    body: `<vu-radial-chart heading="Goals" data={data} x="goal" value="reached" max={100} />`,
  },
  "radio-group": {
    body: `<vu-radio-group legend="Delivery" name="delivery" value="standard" required>
  <vu-radio value="standard" label="Standard" hint="2 to 4 days, free" />
  <vu-radio value="express" label="Express" hint="Tomorrow, 9 €" />
</vu-radio-group>`,
  },
  "sankey-chart": {
    setup: `const links = [
  { source: "Search", target: "Product page", value: 320 },
  { source: "Email", target: "Product page", value: 140 },
  { source: "Product page", target: "Cart", value: 210 },
];`,
    body: `<vu-sankey-chart heading="Where buyers come from" links={links} />`,
  },
  "scatter-chart": {
    setup: `const data = [
  { price: 12, sold: 320 },
  { price: 19, sold: 240 },
  { price: 35, sold: 90 },
];`,
    body: `<vu-scatter-chart
  heading="Price and units sold"
  data={data}
  x="price"
  xLabel="Price"
  series={[{ key: "sold", label: "Units sold" }]}
/>`,
  },
  scheduler: {
    ...scheduler,
    body: `<vu-scheduler
  defaultView="week"
  defaultDate="2026-03-02"
  defaultEvents={events}
  resources={resources}
  onVuChange={(e) => console.log(e.detail.reason, e.detail.events)}
/>`,
    note: "It is 44rem high; set block-size on the element to change that.",
  },
  "scheduler-timeline": {
    ...scheduler,
    body: `<vu-scheduler-timeline
  defaultDate="2026-03-02"
  resourceLabel="Dentist"
  defaultEvents={events}
  resources={resources}
/>`,
  },
  "search-panel": {
    setup: `const results = [
  {
    file: "src/price.ts",
    matches: [{ line: 4, text: "const tax = 0.19;", start: 6, length: 3 }],
  },
];`,
    body: `<vu-search-panel query="tax" results={results} />`,
  },
  sparkline: {
    body: `<vu-sparkline label="Orders in the last 7 days" values={[12, 18, 14, 22, 19, 27, 31]} />`,
  },
  "split-pane": {
    body: `<vu-split-pane label="Width of the list" size={30}>
  <div slot="start">List</div>
  <div slot="end">Details</div>
</vu-split-pane>`,
  },
  stat: {
    body: `<vu-stat label="Revenue" value="51,200 €" change="+12%" trend="up" description="vs. last month" />`,
  },
  "step-item": {
    body: `<vu-steps label="Checkout" currentStep={1}>
  <vu-step-item label="Cart" />
  <vu-step-item label="Delivery" />
  <vu-step-item label="Payment" />
</vu-steps>`,
  },
  steps,
  "sunburst-chart": {
    setup: `const data = [
  { name: "Food", children: [{ name: "Bread", value: 40 }, { name: "Fruit", value: 65 }] },
  { name: "Drinks", children: [{ name: "Coffee", value: 80 }] },
];`,
    body: `<vu-sunburst-chart heading="Sales by category" data={data} />`,
  },
  tab,
  "tab-item": {
    body: `<vu-tab label="Orders" defaultValue="open">
  <vu-tab-item value="open">Open</vu-tab-item>
  <vu-tab-item value="shipped">Shipped</vu-tab-item>
</vu-tab>`,
  },
  table: {
    setup: `const columns: VuTableColumn[] = [
  { key: "customer", header: "Customer", rowHeader: true, sortable: true },
  { key: "status", header: "Status" },
  { key: "total", header: "Total", align: "end", format: (total) => \`\${total} €\` },
];
const rows = [
  { id: "1042", customer: "Amara Lindqvist", status: "Open", total: 128 },
  { id: "1043", customer: "Tomás Rivera", status: "Shipped", total: 64 },
];`,
    body: `<vu-table label="Orders" columns={columns} rows={rows} stacked />`,
  },
  timeline,
  "timeline-item": timeline,
  toc: {
    body: `<vu-toc
  label="On this page"
  items={[
    { id: "install", label: "Install" },
    { id: "theme", label: "Theme", level: 2 },
  ]}
/>`,
  },
  tooltip: {
    body: `<vu-tooltip label="Delete order 1042">
  <vu-button variant="ghost" iconOnly label="Delete order 1042">
    <vu-icon icon="ion:trash-outline" />
  </vu-button>
</vu-tooltip>`,
  },
  tree: {
    setup: `const items: VuTreeItem[] = [
  {
    id: "src",
    label: "src",
    kind: "folder",
    expanded: true,
    children: [{ id: "app", label: "App.tsx", kind: "file" }],
  },
  { id: "readme", label: "README.md", kind: "file" },
];`,
    body: `<vu-tree label="Files" items={items} />`,
  },
  "tree-chart": {
    setup: `const data = [
  { name: "Amara Lindqvist", children: [{ name: "Tomás Rivera" }, { name: "Mei Tanaka" }] },
];`,
    body: `<vu-tree-chart heading="Sales team" data={data} />`,
  },
  "treemap-chart": {
    setup: `const data = [
  { name: "Food", children: [{ name: "Bread", value: 40 }, { name: "Fruit", value: 65 }] },
  { name: "Drinks", value: 80 },
];`,
    body: `<vu-treemap-chart heading="Sales by category" data={data} />`,
  },
  tutorial: {
    state: { open: "true" },
    setup: `const steps = [
  { id: "new", target: "#new-order", title: "Create your first order here" },
  { id: "search", target: "#search", title: "Find any order by its number" },
];`,
    body: `<vu-tutorial steps={steps} open={open} onVuClose={() => setOpen(false)} />`,
  },
  "usage-chart": {
    body: `<vu-usage-chart
  heading="Tokens"
  data={[
    { label: "Mon", value: 12000 },
    { label: "Tue", value: 18500 },
  ]}
/>`,
  },
  "agent-sessions": {
    setup: `const sessions: VuAgentSession[] = [
  { id: "1", title: "Fix the tax rounding", status: "running", detail: "Runs the tests" },
  { id: "2", title: "Write release notes", status: "complete" },
];`,
    body: `<vu-agent-sessions label="Sessions" sessions={sessions} value="1" />`,
  },
  "boxplot-chart": {
    setup: `const data = [
  { team: "Support", min: 2, q1: 5, median: 8, q3: 14, max: 30 },
  { team: "Sales", min: 1, q1: 3, median: 6, q3: 9, max: 22 },
];`,
    body: `<vu-boxplot-chart heading="Hours until the first reply" data={data} x="team" />`,
  },
  "chat-message": { body: `<vu-chat ariaLabel="Support">${chat}</vu-chat>` },
  "chat-question": {
    body: `<vu-chat-question
  question="Which currency should the report use?"
  options={[
    { value: "eur", label: "Euro" },
    { value: "usd", label: "US dollar" },
  ]}
/>`,
  },
  citation: {
    body: `<p>
  Parcels take two days.
  <vu-citation
    index={1}
    sources={[{ title: "Shipping times", url: "https://example.com/shipping" }]}
  />
</p>`,
  },
  "composer-menu": {
    setup: `const actions = [
  { value: "file", label: "Attach File", icon: "ion:attach" },
  { value: "photo", label: "Take Photo", icon: "ion:camera-outline" },
];`,
    body: `<vu-composer-menu label="Add to message" actions={actions} />`,
  },
  "document-tabs": {
    setup: `const tabs = [
  { value: "price", label: "price.ts", closable: true },
  { value: "tax", label: "tax.ts", dirty: true, closable: true },
];`,
    body: `<vu-document-tabs label="Open files" tabs={tabs} value="price" />`,
  },
  "file-changes": {
    setup: `const files: VuFileChange[] = [
  { path: "src/price.ts", kind: "modified", added: 12, removed: 4 },
  { path: "src/tax.ts", kind: "added", added: 30 },
];`,
    body: `<vu-file-changes files={files} reviewable />`,
  },
  "integration-list": {
    setup: `const items: VuIntegration[] = [
  { id: "drive", name: "Drive", description: "Read files", status: "connected", enabled: true },
  { id: "mail", name: "Mail", description: "Send mail", status: "needs-auth", enabled: false },
];`,
    body: `<vu-integration-list heading="Connected apps" items={items} />`,
  },
  map: {
    setup: `const markers: VuMapMarker[] = [
  { id: "store", lng: 18.0686, lat: 59.3293, label: "Stockholm store", icon: "ion:storefront-outline" },
];`,
    body: `<vu-map label="Our stores" center={[18.0686, 59.3293]} zoom={11} markers={markers} />`,
  },
  "mode-picker": {
    setup: `const modes = [
  { value: "ask", label: "Ask", description: "Answers questions" },
  { value: "edit", label: "Edit", description: "Changes files" },
];`,
    body: `<vu-mode-picker label="Mode" modes={modes} value="ask" />`,
  },
  "plan-review": {
    setup: `const steps = [
  { title: "Read the current tax rules" },
  { title: "Change the rounding", detail: "Only for orders in the EU" },
];`,
    body: `<vu-plan-review heading="Plan" steps={steps} />`,
  },
  "problems-list": {
    setup: `const problems: VuProblem[] = [
  { file: "src/tax.ts", line: 12, message: "'rate' is never used", severity: "warning" },
];`,
    body: `<vu-problems-list problems={problems} />`,
  },
  "prompt-navigator": {
    body: `<vu-prompt-navigator prompts={[{ id: "1", text: "Which orders are late?" }]} />`,
  },
  "source-control": {
    setup: `const changes: VuScmFile[] = [
  { path: "src/price.ts", kind: "modified", added: 12, removed: 4 },
];`,
    body: `<vu-source-control branch="main" changes={changes} />`,
  },
  "terminal-panel": {
    setup: `const sessions: VuTerminalSession[] = [
  { id: "1", title: "Build", output: "Built in 1.2 s", status: "exited", exitCode: 0 },
];`,
    body: `<vu-terminal-panel sessions={sessions} value="1" />`,
  },
  /* Would show without an example, but not what it is for. */
  "action-bar": {
    body: `<vu-action-bar count={3} onVuClear={() => console.log("nothing selected")}>
  <vu-button size="sm" variant="ghost">Archive</vu-button>
  <vu-button size="sm" variant="ghost" color="danger">Delete</vu-button>
</vu-action-bar>`,
  },
  "adaptive-bar": adaptiveBar,
  "adaptive-item": adaptiveBar,
  "artifact-panel": {
    setup: `const versions: VuArtifactVersion[] = [
  { id: "1", note: "First draft", code: "<h1>Offer</h1>", language: "html" },
  { id: "2", note: "Added the price", code: "<h1>Offer</h1><p>€128.50</p>", language: "html" },
];`,
    body: `<vu-artifact-panel heading="Offer" versions={versions}>
  <p>The preview of the shown version goes here.</p>
</vu-artifact-panel>`,
  },
  "audio-player": {
    body: `<vu-audio-player heading="Episode 12: Pricing" src="/episode-12.mp3" />`,
  },
  badge: {
    body: `<vu-badge value="3" label="3 new messages">
  <vu-button iconOnly variant="ghost" label="Messages">
    <vu-icon icon="ion:mail-outline" />
  </vu-button>
</vu-badge>`,
  },
  button: {
    body: `<vu-button color="primary" onClick={() => console.log("saved")}>Save Changes</vu-button>`,
  },
  "chat-attachment": { body: `<vu-chat-attachment name="invoice-1042.pdf" sizeLabel="84 KB" />` },
  "chat-message-actions": {
    body: `<vu-chat-message-actions
  copyValue="Order 1042 ships today."
  onVuFeedback={(e) => console.log(e.detail.kind)}
/>`,
  },
  "chat-reaction": chatReactions,
  "chat-reactions": chatReactions,
  "chat-thought-chain": thoughtChain,
  "chat-thought-step": thoughtChain,
  "chat-tool": {
    body: `<vu-chat-tool
  name="search_orders"
  status="complete"
  input={{ status: "late" }}
  output="3 orders are late"
  open
/>`,
  },
  "code-editor": {
    body: `<vu-code-editor label="Settings" language="json" value='{ "currency": "EUR" }' />`,
  },
  "color-swatch-picker": {
    body: `<vu-color-swatch-picker
  label="Label color"
  colors={["tomato", "orange", "seagreen", "royalblue"]}
  value="seagreen"
/>`,
  },
  "data-iterator": {
    setup: `const columns = [{ key: "name", label: "Name", searchable: true, sortable: true }];
const customers = [
  { id: "1", name: "Amara Lindqvist" },
  { id: "2", name: "Tomás Rivera" },
];
const draw = (item: IteratorItem) => (item.kind === "data" ? html\`<b>\${item.row.name}</b>\` : "");`,
    imports: { html: "lit" },
    note: "itemRenderer returns a Lit template, in every framework.",
    body: `<vu-data-iterator
  data={customers}
  columns={columns}
  itemRenderer={draw}
  rowKey="id"
  height="20rem"
/>`,
  },
  "file-picker": {
    body: `<vu-file-picker
  droppable
  accept=".pdf,image/*"
  maxSize={10}
  onVuChange={(e) => console.log(e.detail)}
/>`,
  },
  "image-markup": { body: `<vu-image-markup src="/screenshot.png" alt="Checkout page" />` },
  input: {
    body: `<vu-input label="Email" name="email" type="email" autocomplete="email" required />`,
  },
  "model-viewer": {
    body: `<vu-model-viewer src="/chair.glb" alt="Wooden chair" cameraControls />`,
  },
  overlay: {
    state: { open: "false" },
    body: `<vu-button onClick={() => setOpen(true)}>Show Photo</vu-button>
<vu-overlay open={open} ariaLabel="Photo of the living room" onVuClose={() => setOpen(false)}>
  <vu-image src="/living-room.jpg" alt="Living room with a large window" />
</vu-overlay>`,
  },
  "preview-panel": { body: `<vu-preview-panel src="/preview" label="Preview of the page" />` },
  progress: { body: `<vu-progress label="Uploading photos" value={60} />` },
  "rich-text-editor": {
    body: `<vu-rich-text-editor label="Description" value="<p>Solid oak, 80 cm wide.</p>" />`,
    note: "Needs: npm install @tiptap/core @tiptap/pm @tiptap/starter-kit @tiptap/extensions",
  },
  "scroll-shadow": {
    body: `<vu-scroll-shadow label="Release notes">
  <p>Long content goes here. The edge fades where more of it is hidden.</p>
</vu-scroll-shadow>`,
    note: "Set max-block-size on the element, or nothing scrolls.",
  },
  "session-status": {
    body: `<vu-session-status status="running" label="Running the tests" />`,
  },
  "skeleton-loader": {
    body: `<vu-skeleton-loader loading>
  <vu-skeleton slot="placeholder" />
  <p>Amara Lindqvist</p>
</vu-skeleton-loader>`,
  },
  speeddial: {
    body: `<vu-speeddial label="Create">
  <vu-button iconOnly label="New order">
    <vu-icon icon="ion:receipt-outline" />
  </vu-button>
  <vu-button iconOnly label="New customer">
    <vu-icon icon="ion:person-add-outline" />
  </vu-button>
</vu-speeddial>`,
  },
  "status-bar": statusBar,
  "status-item": statusBar,
  "terminal-output": {
    body: `<vu-terminal-output command="npm test" output="42 tests passed" status="complete" />`,
  },
  toolbar: {
    body: `<vu-toolbar label="Text formatting">
  <vu-button iconOnly variant="ghost" label="Bold">
    <vu-icon icon="lucide:bold" />
  </vu-button>
  <vu-button iconOnly variant="ghost" label="Italic">
    <vu-icon icon="lucide:italic" />
  </vu-button>
  <vu-divider orientation="vertical" />
  <vu-button iconOnly variant="ghost" label="Link">
    <vu-icon icon="lucide:link" />
  </vu-button>
</vu-toolbar>`,
  },
  video: { body: `<vu-video label="Product tour" src="/tour.mp4" poster="/tour.jpg" />` },
  "wheel-picker": {
    body: `<vu-wheel-picker label="Minutes" options={[0, 15, 30, 45]} value="15" />`,
  },
};
