/**
 * Content for /aboutUs that isn't already in src/content.js.
 * The article is the existing five STORY chapters, rewritten as running text using only
 * claims already on the site. Sidenotes marked `placeholder` need a real photo or check.
 */

/**
 * The article. In `text`, "{n}" marks where sidenote n is referenced.
 * Sidenote kinds: "photo" (caption, src optional), "quote", "stat", "list", "link".
 */
export const ARTICLE = [
  {
    milestone: "Clear objective",
    title: "A clear objective",
    text: [
      "Leezova started with a brief we wrote for ourselves. Startups and growing companies kept telling us the same thing: they couldn't find a technology partner that was both dependable and flexible.{1} So that became the objective. Be that partner, from a small team of developers, designers and problem-solvers in Indore.",
    ],
    notes: [{ n: 1, kind: "photo", caption: "Where it started: the first office in Indore.", src: null, placeholder: true }],
  },
  {
    milestone: "Custom builds",
    title: "Custom builds, skilled people",
    text: [
      "We began with custom development and dedicated developers: web platforms, mobile apps and enterprise systems, each shaped around one client's goals. Some clients wanted us to build the whole thing. Others wanted experienced developers inside their own team, working in their tools and their rhythm.{2} Both are still how we work.",
    ],
    notes: [{ n: 2, kind: "stat", value: "135+", label: "projects delivered across industries since then" }],
  },
  {
    milestone: "Patterns",
    title: "Patterns we couldn't ignore",
    text: [
      "Working that closely with growing teams, we kept running into the same pain. Attendance on paper. Payroll in spreadsheets. Approvals lost in chat.{3} Different businesses and different industries, with the same three problems underneath.",
    ],
    notes: [{ n: 3, kind: "list", label: "What we kept finding", items: ["staff_list_FINAL.xlsx", "A paper attendance register", "Leave approved on WhatsApp", "Month-end panic"] }],
  },
  {
    milestone: "Our own ERP",
    title: "Our own ERP",
    text: [
      "So we built the system we wished they had.{4} Attendance and shifts, leave, and payroll with PF, ESI and PT worked out automatically, plus face recognition that can tell a live face from a photo. It is also our proof of depth: messy, real-world requirements turned into enterprise-ready software.",
    ],
    notes: [{ n: 4, kind: "link", label: "Leezova ERP", text: "Employees · Attendance · Leave · Payroll · Face ID · Reports", href: "/products" }],
  },
  {
    milestone: "Today",
    title: "Today",
    text: [
      "Leezova is a services company at heart: staff augmentation, custom software and solution platforms that support long-term growth. We still work the way we started.{5} Demos every sprint, maintenance and upgrades built in, and the developers you meet are the ones who build.",
    ],
    notes: [{ n: 5, kind: "photo", caption: "The team today.", src: null, placeholder: true }],
  },
];

/** "Right now at Leezova". PLACEHOLDER values for the team to fill in. */
export const RIGHT_NOW = {
  asOf: "Dec 2026",
  placeholder: true,
  tiles: [
    { value: 6, suffix: "", label: "Projects in progress" },
    { value: 12, suffix: "", label: "Apps live on the stores" },
    { value: 20, suffix: "+", label: "People on the team" },
    { text: "On-device AI", label: "Tech we're exploring this quarter" },
  ],
};

/** The existing "usual agency vs the Leezova way" comparison. */
export const COMPARE = {
  usual: ["Fixed scope, change requests for everything", "You hear about progress at the end", "Hand-off, then you're on your own", "Junior team after the sales call"],
  leezova: ["Flexible engagement that grows with you", "Demos every sprint, in your tools", "Maintenance and upgrades built in", "The developers you meet are the ones who build"],
};

/** Team grid. PLACEHOLDERS until real names, roles and photos arrive. */
export const TEAM = [
  { name: "Team member", role: "Engineering lead", now: "What they're building right now", stack: ["Java", "Spring Boot"] },
  { name: "Team member", role: "Mobile developer", now: "What they're building right now", stack: ["React Native"] },
  { name: "Team member", role: "Backend developer", now: "What they're building right now", stack: ["Python", "Django"] },
  { name: "Team member", role: "Frontend developer", now: "What they're building right now", stack: ["React", "TypeScript"] },
  { name: "Team member", role: "Designer", now: "What they're building right now", stack: ["Figma"] },
  { name: "Team member", role: "AI engineer", now: "What they're building right now", stack: ["FastAPI", "LangChain"] },
].map((m) => ({ ...m, placeholder: true }));
