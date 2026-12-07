/** Content for /solutions that isn't already in src/content.js. Items marked `confirm` need a check by the team. */

export const ENGAGEMENTS = [
  {
    title: "Fixed-scope project",
    who: "For a product with a clear brief: a website, an app, an internal tool.",
    billing: "Agreed scope and price up front, paid in milestones.",
    duration: "Typically 8–20 weeks",
    confirm: true,
  },
  {
    title: "Dedicated team",
    who: "For teams that need more hands: staff augmentation that joins your stand-ups, tools and sprints.",
    billing: "Monthly, per developer. Scale the team up or down as you need.",
    duration: "Typically 3 months or more",
    confirm: true,
  },
  {
    title: "MVP sprint",
    who: "For founders with an idea to test: the smallest product that real users can try.",
    billing: "A short fixed engagement, with a demo at the end of every sprint.",
    duration: "Typically 6–10 weeks",
    confirm: true,
  },
];

export const FAQ = [
  {
    q: "How long does a project take?",
    a: "Most first releases take somewhere between 6 and 20 weeks, depending on scope. You'll get a phase-by-phase estimate after a discovery call, and you'll see working software every two weeks.",
    confirm: true,
  },
  {
    q: "How do your estimates work?",
    a: "We break the work into phases (discover, design, build, launch) and estimate each one from what we've built before. When something is uncertain we say so and give a range instead of a single number.",
  },
  {
    q: "Will you sign an NDA?",
    a: "Yes. We're happy to sign your NDA, or send ours, before you share any details.",
    confirm: true,
  },
  {
    q: "Who owns the code?",
    a: "You do. The code, designs and accounts are yours, and they're handed over in your repositories.",
    confirm: true,
  },
  {
    q: "What happens after launch?",
    a: "We stay on for maintenance, upgrades and new features, with support around the clock if you need it.",
  },
];

/** The tech stack, grouped. Names match STACK entries in src/content.js where an icon exists. */
export const STACK_GROUPS = [
  { title: "Backend", items: ["Python", "Django", "FastAPI", "Flask", "Java", "Spring Boot", "Hibernate", "Node.js"] },
  { title: "Frontend & Mobile", items: ["React", "React Native", "TypeScript", "JavaScript"] },
  { title: "Data", items: ["PostgreSQL", "MongoDB", "Redis"] },
  { title: "Cloud", items: ["AWS", "Docker", "Firebase"] },
  { title: "AI", items: ["LangChain", "RAG", "Pandas"] },
];

/** Small line icons (24×24, stroke) for the nine industries, keyed by name. */
export const INDUSTRY_ICONS = {
  Healthcare: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10zM9 11h2V9h2v2h2v2h-2v2h-2v-2H9z",
  "Finance & Banking": "M3 10l9-5 9 5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18",
  "E-commerce & Retail": "M4 5h2l2 10h10l2-7H7M9 19.5a1 1 0 1 0 0 .01M17 19.5a1 1 0 1 0 0 .01",
  Manufacturing: "M3 20V10l5 3V10l5 3V6h3l1 4h4v10zM7 17h2M12 17h2M17 17h1",
  Education: "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v6",
  "Real Estate": "M3 11l9-7 9 7M5 9.5V20h14V9.5M10 20v-5h4v5",
  Logistics: "M2 7h11v9H2zM13 10h4l3 3v3h-7M6 18.5a1.5 1.5 0 1 0 0 .01M17 18.5a1.5 1.5 0 1 0 0 .01",
  Hospitality: "M3 18h18M5 18v-3a7 7 0 0 1 14 0v3M12 8V6M10 6h4",
  "Energy & Utilities": "M13 2L5 14h6l-1 8 8-12h-6z",
};
