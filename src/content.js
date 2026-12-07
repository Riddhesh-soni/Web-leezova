import {
  siPython, siDjango, siFastapi, siFlask, siOpenjdk, siSpringboot, siHibernate,
  siJavascript, siTypescript, siReact, siNodedotjs, siPostgresql, siMongodb,
  siRedis, siDocker, siFirebase, siLangchain,
} from "simple-icons";

export const CONTACT = {
  email: "contact@leezova.com",
  phone: "+91 92021 55929",
  phoneHref: "tel:+919202155929",
  whatsapp: "https://wa.me/919202155929",
  city: "Indore, Madhya Pradesh, India",
  map: "https://maps.app.goo.gl/37RbpNWksCGvYKKX9",
  social: [
    { label: "LinkedIn", href: "https://www.linkedin.com/company/leezova-technologies-pvt-ltd" },
    { label: "Instagram", href: "https://www.instagram.com/leezova_technologies/" },
    { label: "X", href: "https://x.com/Leezova_Tech" },
  ],
};

// The stack that gets summoned on the home page.
// `color` tints the tile, its rune on the circle and the shockwave it makes.
export const STACK = [
  { name: "Python", icon: siPython, color: "#3776AB", group: "Python" },
  { name: "Django", icon: siDjango, color: "#2BA977", group: "Python" },
  { name: "FastAPI", icon: siFastapi, color: "#009688", group: "Python" },
  { name: "Flask", icon: siFlask, color: "#3BABC3", group: "Python" },
  { name: "Java", icon: siOpenjdk, color: "#E76F00", group: "Java" },
  { name: "Spring Boot", icon: siSpringboot, color: "#6DB33F", group: "Java" },
  { name: "Hibernate", icon: siHibernate, color: "#8E6BBF", group: "Java" },
  { name: "React", icon: siReact, color: "#22B5DA", group: "Frontend" },
  { name: "React Native", icon: siReact, color: "#7A6CF5", group: "Mobile" },
  { name: "TypeScript", icon: siTypescript, color: "#3178C6", group: "Frontend" },
  { name: "JavaScript", icon: siJavascript, color: "#E2B714", group: "Frontend" },
  { name: "Node.js", icon: siNodedotjs, color: "#5FA04E", group: "Backend" },
  { name: "PostgreSQL", icon: siPostgresql, color: "#4169E1", group: "Data" },
  { name: "MongoDB", icon: siMongodb, color: "#47A248", group: "Data" },
  { name: "Redis", icon: siRedis, color: "#FF4438", group: "Data" },
  { name: "Docker", icon: siDocker, color: "#2496ED", group: "Cloud" },
  { name: "AWS", text: "aws", color: "#FF9900", group: "Cloud" },
  { name: "Firebase", icon: siFirebase, color: "#F5820D", group: "Cloud" },
  { name: "LangChain", icon: siLangchain, color: "#1C9C8C", group: "AI" },
];

export const STATS = [
  { value: 135, suffix: "+", label: "Projects delivered across industries" },
  { value: 8, suffix: "+ yrs", label: "Building software for growing teams" },
  { value: 97, suffix: "%", label: "Client satisfaction, built on trust" },
  { value: 24, suffix: "/7", label: "Support, maintenance and upgrades" },
];

export const SERVICES = [
  {
    key: "staff",
    title: "IT Staff Augmentation",
    text: "Skilled developers who plug into your team in days, not months — and stay as long as you need them.",
    tint: "teal",
  },
  {
    key: "custom",
    title: "Custom Software",
    text: "Platforms shaped around how your business actually runs, from the data model to the last button.",
    tint: "violet",
  },
  {
    key: "apps",
    title: "Web & Mobile Apps",
    text: "React and React Native products that feel effortless on every screen and hold up in production.",
    tint: "sky",
  },
  {
    key: "ai",
    title: "AI Solutions",
    text: "RAG pipelines, assistants and predictive dashboards that automate the work nobody wants to do.",
    tint: "coral",
  },
  {
    key: "cloud",
    title: "Cloud & DevOps",
    text: "Infrastructure, CI/CD and monitoring so releases are boring and uptime isn't a worry.",
    tint: "sun",
  },
  {
    key: "erp",
    title: "ERP & Business Systems",
    text: "Attendance, payroll, leave and reporting in one connected system — built and battle-tested in-house.",
    tint: "mint",
  },
];

// The Grimoire on the solutions page: every domain is a spell.
// `spell` is the one-line incantation, `stack` the ingredients, `sigil` picks the drawing.
export const CORE_DOMAINS = [
  {
    name: "SaaS & Product Engineering",
    spell: "Make it once, sell it a thousand times.",
    text: "SaaS platform development, multi-tenant architecture, subscription and billing, admin dashboards, scalable microservices and CI/CD automation.",
    stack: ["Django", "Spring Boot", "React", "PostgreSQL", "Redis"],
    sigil: "saas",
  },
  {
    name: "HR & Workforce Management",
    spell: "Know who's here, and pay them right.",
    text: "Attendance and leave systems, facial recognition authentication, payroll integrations, employee portals and workforce analytics.",
    stack: ["Django", "React Native", "Face ID", "PostgreSQL"],
    sigil: "hr",
  },
  {
    name: "AI & Intelligent Systems",
    spell: "Teach the software to think a little.",
    text: "AI-powered web applications, predictive analytics dashboards, face recognition, AI-driven learning systems and data insight platforms.",
    stack: ["Python", "FastAPI", "LangChain", "RAG", "Pandas"],
    sigil: "ai",
  },
  {
    name: "On-Demand & Marketplaces",
    spell: "Connect the ones who need with the ones who have.",
    text: "On-demand service platforms, marketplace architecture, real-time tracking, payment gateway integrations and vendor dashboards.",
    stack: ["Node.js", "React Native", "MongoDB", "Maps", "Payments"],
    sigil: "market",
  },
  {
    name: "Enterprise Web Applications",
    spell: "Bring order to the many-roomed house.",
    text: "Custom enterprise portals, operations dashboards, workflow automation, role-based access control and high-performance frontends.",
    stack: ["Java", "Spring Boot", "Hibernate", "React", "TypeScript"],
    sigil: "enterprise",
  },
  {
    name: "Startup MVP & Transformation",
    spell: "From napkin sketch to first customer.",
    text: "MVP development, product architecture consulting, UI/UX-led development, legacy modernisation and digital transformation.",
    stack: ["React", "Firebase", "FastAPI", "Figma"],
    sigil: "mvp",
  },
  {
    name: "Cloud & DevOps",
    spell: "Make releases boring and uptime certain.",
    text: "Cloud deployment and infrastructure setup, CI/CD pipelines, performance optimisation, infrastructure scaling, monitoring and logging.",
    stack: ["AWS", "Docker", "CI / CD", "Monitoring"],
    sigil: "cloud",
  },
];

export const INDUSTRIES = [
  { name: "Healthcare", text: "EHR, telemedicine, patient management, medical billing and healthcare analytics." },
  { name: "Finance & Banking", text: "Core banking, payment processing, risk management, financial reporting and loan management." },
  { name: "E-commerce & Retail", text: "Online storefronts, inventory, order processing, CRM and sales analytics." },
  { name: "Manufacturing", text: "Production planning, quality control, supply chain optimisation, equipment monitoring and ERP integration." },
  { name: "Education", text: "Learning management, student information systems, online courses and academic analytics." },
  { name: "Real Estate", text: "Property management, virtual tours, agent CRM and real estate analytics." },
  { name: "Logistics", text: "Fleet management, route optimisation, delivery tracking and logistics analytics." },
  { name: "Hospitality", text: "Hotel management, booking platforms, guest experience apps and revenue dashboards." },
  { name: "Energy & Utilities", text: "Smart grid management, energy monitoring, utility billing and consumption analytics." },
];

// On the work page every client is a tarot card; `arcana` is the card it draws.
export const CLIENTS = [
  {
    name: "Rock Bottom Pool Villas",
    short: "Rock Bottom",
    arcana: { num: "XIX", name: "The Sun", art: "sun", meaning: "Warmth and welcome — a place people want to be." },
    kind: "Luxury resort",
    work: "Website",
    text: "A booking-ready website for a luxury pool-villa resort, built to show off the property and turn visitors into guests.",
    href: "https://rockbottom.in",
    tint: "sky",
  },
  {
    name: "Techila Global Services",
    short: "Techila",
    arcana: { num: "XXI", name: "The World", art: "world", meaning: "Reach that goes beyond borders." },
    kind: "IT services",
    work: "Staff augmentation",
    text: "Experienced developers who expanded Techila's delivery capacity, scalability and project efficiency for their global clients.",
    href: "https://www.techilaservices.com/",
    tint: "violet",
  },
  {
    name: "LivePoint Solutions",
    short: "LivePoint",
    arcana: { num: "VII", name: "The Chariot", art: "chariot", meaning: "Momentum, delivery, forward motion." },
    kind: "Digital transformation",
    work: "Staff augmentation",
    text: "A dedicated development team strengthening LivePoint's delivery and technical execution across several transformation programmes.",
    href: "https://www.livepointsolutions.com/",
    tint: "teal",
  },
  {
    name: "St. Peter H.S. School",
    short: "St. Peter",
    arcana: { num: "V", name: "The Hierophant", art: "hierophant", meaning: "Knowledge, teaching and tradition." },
    kind: "Education",
    work: "Website · Mobile app · School management",
    text: "A website and mobile app covering admissions, academics and events, also used to run day-to-day school operations for students, parents and staff.",
    tint: "sun",
  },
  {
    name: "Vardhaman Computers",
    short: "Vardhaman",
    arcana: { num: "I", name: "The Magician", art: "magician", meaning: "Making things real, with skill." },
    kind: "Printing & flex services",
    work: "Website · Mobile app",
    text: "A website and app for printing, flex and branding services, with customer and print-order management built in.",
    tint: "coral",
  },
  {
    name: "Agar Mart",
    short: "Agar Mart",
    arcana: { num: "X", name: "Wheel of Fortune", art: "wheel", meaning: "Trade, flow and good cycles." },
    kind: "B2B marketplace",
    work: "Website · Mobile app",
    text: "A B2B platform for sourcing and trading agarbatti and raw materials, with a connected supplier network, order management and WhatsApp updates.",
    tint: "mint",
  },
];

// Before → after pairs for the ERP story on the products page.
// `before` is the messy tool each module replaces.
export const ERP_NAME = "Leezova ERP";
export const ERP_MODULES = [
  { name: "Core", before: "Guesswork", stat: "1 source of truth", tint: "#5442d6" },
  { name: "Employees", before: "staff_list_FINAL.xlsx", stat: "248 profiles", tint: "#0b8a7a" },
  { name: "Attendance", before: "Paper register", stat: "96% on time", tint: "#2a7bbf" },
  { name: "Leave", before: "WhatsApp approvals", stat: "12 pending", tint: "#d9573f" },
  { name: "Payroll", before: "Manual PF / ESI maths", stat: "₹ in 4 clicks", tint: "#c98a12" },
  { name: "Face ID", before: "Buddy punching", stat: "Liveness checked", tint: "#1f9a62" },
  { name: "Reports", before: "Month-end panic", stat: "Live, always", tint: "#c2417f" },
];

export const ERP_FEATURES = [
  { title: "Employees", text: "Profiles, documents, departments and reporting lines in one searchable directory." },
  { title: "Attendance & shifts", text: "Geo-tagged check-ins, shift rosters and late-mark rules that run themselves." },
  { title: "Face recognition", text: "Real-time liveness detection tells a live face from a photo, so nobody punches in for a friend." },
  { title: "Leave management", text: "Policies, balances and approvals in the app instead of a chat thread." },
  { title: "Payroll & compliance", text: "PF, ESI and PT calculated automatically, with payslips generated as PDFs on demand." },
  { title: "Roles & security", text: "JWT auth and role-based access so everyone sees exactly what they should." },
];

// The about page draws these as a constellation, one star per chapter.
export const STORY = [
  {
    title: "A clear objective",
    text: "Leezova was founded to be the dependable, flexible technology partner that startups and growing companies kept telling us they couldn't find.",
  },
  {
    title: "Custom builds, skilled people",
    text: "We started with custom development and dedicated developers — web platforms, mobile apps and enterprise systems, shaped around each client's goals.",
  },
  {
    title: "Patterns we couldn't ignore",
    text: "Working that closely with growing teams, we kept seeing the same pain: attendance on paper, payroll in spreadsheets, approvals lost in chat.",
  },
  {
    title: "Our own ERP",
    text: "So we built the system we wished they had. It shows the depth we bring to every project: messy, real-world requirements turned into enterprise-ready software.",
  },
  {
    title: "Today",
    text: "Leezova is a services company at heart — staff augmentation, custom software and solution platforms that support long-term growth.",
  },
];

export const VALUES = [
  { name: "Integrity", text: "Honest estimates, transparent progress and no surprises on the invoice." },
  { name: "Innovation", text: "We adopt new tools when they make your product better — not because they're new." },
  { name: "Excellence", text: "Code reviews, tests and design polish on every project, big or small." },
  { name: "Collaboration", text: "We work as an extension of your team, in your tools and your rhythm." },
  { name: "Customer focus", text: "Your users' success is how we measure ours." },
  { name: "Sustainability", text: "Software built to be maintained for years, not rewritten in months." },
];

export const PROCESS = [
  { step: "Discover", text: "We learn your business, users and constraints before writing a line of code." },
  { step: "Design", text: "Flows, wireframes and a UI your team signs off on — clickable before it's buildable." },
  { step: "Build", text: "Two-week sprints with demos, so you see the product grow instead of waiting for it." },
  { step: "Launch", text: "CI/CD, store releases and monitoring set up so launch day is calm." },
  { step: "Support", text: "Maintenance, upgrades and new features, around the clock if you need it." },
];
