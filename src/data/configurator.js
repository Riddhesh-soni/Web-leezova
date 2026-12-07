/**
 * "Configure your build" on /solutions.
 *
 * Every number below is a PLACEHOLDER ESTIMATE for the team to adjust. Stacks come from the
 * "ingredients" of the domains in src/content.js (CORE_DOMAINS); weeks and team shapes do not
 * come from anywhere yet.
 *
 * @typedef {"mobile" | "web" | "erp" | "ai"} ProductType
 * @typedef {"idea" | "mvp" | "scale"} Stage
 * @typedef {"build" | "team"} Mode
 * @typedef {{ discover: number, design: number, build: number, launch: number }} Phases  weeks per phase
 * @typedef {{ slug: string, label: string } | { href: string, label: string }} CaseLink
 */

/** @type {{ id: ProductType, label: string, hint: string }[]} */
export const PRODUCT_TYPES = [
  { id: "mobile", label: "Mobile app", hint: "iOS and Android" },
  { id: "web", label: "Web platform", hint: "Portals, SaaS, storefronts" },
  { id: "erp", label: "ERP / internal tool", hint: "Ops, HR, dashboards" },
  { id: "ai", label: "AI feature", hint: "Assistants, RAG, predictions" },
];

/** @type {{ id: Stage, label: string, hint: string }[]} */
export const STAGES = [
  { id: "idea", label: "Just an idea", hint: "Nothing built yet" },
  { id: "mvp", label: "Have an MVP", hint: "Something live to build on" },
  { id: "scale", label: "Scaling / rebuilding", hint: "It works, it needs to grow" },
];

/** @type {{ id: Mode, label: string, hint: string }[]} */
export const MODES = [
  { id: "build", label: "Build it for me", hint: "One team, end to end" },
  { id: "team", label: "Join my team", hint: "Developers in your process" },
];

/** What the 3D model and its blueprint show for each product type. */
export const MODEL_PARTS = {
  mobile: ["Phone app", "API server", "Database"],
  web: ["Browser app", "API server", "Database"],
  erp: ["Dashboard", "Six modules", "Central database"],
  ai: ["Your app", "Model", "Vector store", "Data source"],
};

/** Recommended stack per product type (from CORE_DOMAINS ingredients). */
const STACK = {
  mobile: ["React Native", "Node.js", "MongoDB", "Firebase"],
  web: ["React", "Django", "PostgreSQL", "Redis"],
  erp: ["Java", "Spring Boot", "Hibernate", "React", "PostgreSQL"],
  ai: ["Python", "FastAPI", "LangChain", "RAG"],
};
/** Added on top, by stage (from the Startup MVP and Cloud & DevOps domains). */
const STAGE_STACK = {
  idea: ["Figma"],
  mvp: [],
  scale: ["AWS", "Docker", "CI / CD", "Monitoring"],
};

/** Team shape when we build it. PLACEHOLDER. */
const TEAM_BUILD = {
  mobile: { idea: "1 PM · 1 designer · 2 React Native devs · 1 backend", mvp: "1 PM · 2 React Native devs · 1 backend", scale: "1 PM · 3 React Native devs · 2 backend · 1 DevOps" },
  web: { idea: "1 PM · 1 designer · 2 frontend · 1 backend", mvp: "1 PM · 1 frontend · 2 backend", scale: "1 PM · 2 frontend · 2 backend · 1 DevOps" },
  erp: { idea: "1 PM · 1 analyst · 2 Java devs · 1 frontend", mvp: "1 PM · 2 Java devs · 1 frontend", scale: "1 PM · 3 Java devs · 2 frontend · 1 DevOps" },
  ai: { idea: "1 PM · 1 ML engineer · 1 backend", mvp: "1 ML engineer · 1 backend", scale: "1 PM · 2 ML engineers · 1 backend · 1 DevOps" },
};
/** Team shape when we join yours. PLACEHOLDER. */
const TEAM_JOIN = {
  mobile: "2–3 React Native devs in your stand-ups",
  web: "2–3 full-stack devs in your stand-ups",
  erp: "2–3 Java / React devs in your stand-ups",
  ai: "1–2 Python / ML devs in your stand-ups",
};

/** Weeks per phase. PLACEHOLDER ESTIMATES. @type {Record<ProductType, Record<Stage, Phases>>} */
const WEEKS = {
  mobile: { idea: { discover: 2, design: 3, build: 10, launch: 2 }, mvp: { discover: 1, design: 2, build: 8, launch: 2 }, scale: { discover: 2, design: 2, build: 12, launch: 2 } },
  web: { idea: { discover: 2, design: 3, build: 8, launch: 1 }, mvp: { discover: 1, design: 2, build: 6, launch: 1 }, scale: { discover: 2, design: 2, build: 10, launch: 2 } },
  erp: { idea: { discover: 3, design: 3, build: 12, launch: 2 }, mvp: { discover: 2, design: 2, build: 10, launch: 2 }, scale: { discover: 3, design: 3, build: 14, launch: 3 } },
  ai: { idea: { discover: 2, design: 2, build: 6, launch: 1 }, mvp: { discover: 1, design: 1, build: 5, launch: 1 }, scale: { discover: 2, design: 2, build: 8, launch: 2 } },
};

/** Closest case study per product type. @type {Record<ProductType, CaseLink>} */
const CASE = {
  mobile: { slug: "agar-mart", label: "Agar Mart — B2B marketplace, website and mobile app" },
  web: { slug: "rock-bottom", label: "Rock Bottom Pool Villas — resort website" },
  erp: { slug: "st-peter", label: "St. Peter H.S. School — website, app and school management" },
  ai: { href: "/products", label: "No public AI case study yet — see the face recognition in Leezova ERP" },
};

export const PHASES = ["discover", "design", "build", "launch"];
export const PHASE_LABEL = { discover: "Discover", design: "Design", build: "Build", launch: "Launch" };

export const DEFAULT_SELECTION = { type: "mobile", stage: "idea", mode: "build" };

/** Everything the build sheet shows for one combination. */
export function buildSheet({ type, stage, mode }) {
  const weeks = WEEKS[type][stage];
  const total = PHASES.reduce((s, p) => s + weeks[p], 0);
  return {
    stack: [...STACK[type], ...STAGE_STACK[stage]],
    team: mode === "team" ? TEAM_JOIN[type] : TEAM_BUILD[type][stage],
    weeks,
    total,
    joinTeam: mode === "team",
    caseStudy: CASE[type],
  };
}

const label = (list, id) => list.find((x) => x.id === id)?.label ?? id;

export function isValidSelection(s) {
  return PRODUCT_TYPES.some((x) => x.id === s.type) && STAGES.some((x) => x.id === s.stage) && MODES.some((x) => x.id === s.mode);
}

/** A readable summary for the contact form's message field. */
export function buildSheetSummary(sel) {
  const s = buildSheet(sel);
  const lines = [
    "Hi Leezova, here's my build sheet:",
    "",
    `• Building: ${label(PRODUCT_TYPES, sel.type)}`,
    `• Where we are: ${label(STAGES, sel.stage)}`,
    `• How we'd like to work: ${label(MODES, sel.mode)}`,
    `• Suggested stack: ${s.stack.join(", ")}`,
    `• Team: ${s.team}`,
    s.joinTeam ? "• Timeline: onboard in 1 week, then ship every sprint" : `• Rough timeline: about ${s.total} weeks`,
    "",
    "A bit more about the project:",
    "",
  ];
  return lines.join("\n");
}
