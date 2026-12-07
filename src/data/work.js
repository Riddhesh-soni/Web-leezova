/**
 * Case studies for /trustedBy and /work/:slug.
 *
 * Client names, kinds, services and descriptions come from src/content.js (CLIENTS).
 * Anything marked `placeholder: true` (or listed in `placeholders`) is a draft for the team
 * to replace: outcomes, before/after lines, pin results, stacks, quotes and screenshots.
 *
 * Featured projects drive the "exploded screen" scene. Each one takes:
 *   device:          "phone" | "laptop"
 *   layers:          [{ src?, depth, label, rect: [x, y, w, h] }]  — `rect` is the layer's area on
 *                    the screen in 0–1 units (top-left origin). Real assets: give every layer a
 *                    full-screen transparent PNG in `src` (pre-sliced) and keep `rect` as the
 *                    area that holds content (used for the guide lines and the fallback drawing).
 *   fullScreenshot:  one flat screenshot for the static fallback (optional until supplied)
 *   pins:            [{ layerIndex, x, y, title, body }] — x, y in 0–1 screen units
 */
import { CLIENTS } from "../content";

const byName = (name) => CLIENTS.find((c) => c.name === name);

/** @type {Array<any>} */
export const CASE_STUDIES = [
  {
    slug: "agar-mart",
    client: byName("Agar Mart"),
    type: "built",
    industry: "B2B marketplace",
    services: ["Website", "Mobile app"],
    outcome: "Sourcing, orders and supplier updates in one marketplace.",
    challenge:
      "Buyers sourcing agarbatti and raw materials had to know which supplier to call, and orders were tracked by hand.",
    built: CLIENTS.find((c) => c.name === "Agar Mart").text,
    stack: [],
    results: [],
    quote: null,
    before: "Orders over phone and WhatsApp, tracked in a notebook.",
    after: "One order flow with automatic WhatsApp status updates.",
    placeholders: ["outcome", "challenge", "stack", "results", "before", "after", "screenshots"],
    featured: {
      device: "phone",
      fullScreenshot: null,
      layers: [
        { depth: 0, label: "Screen", rect: [0, 0, 1, 1] },
        { depth: 1, label: "Header · search", rect: [0, 0, 1, 0.15] },
        { depth: 2, label: "Supplier product cards", rect: [0.05, 0.19, 0.9, 0.5] },
        { depth: 3, label: "Place order", rect: [0.08, 0.73, 0.84, 0.08] },
        { depth: 4, label: "Bottom nav", rect: [0, 0.88, 1, 0.12] },
      ],
      pins: [
        { layerIndex: 1, x: 0.5, y: 0.08, title: "One search for the supplier network", body: "Instead of knowing who to call, buyers search one connected network of agarbatti and raw-material suppliers." },
        { layerIndex: 2, x: 0.3, y: 0.42, title: "Products from many suppliers, side by side", body: "Each card is a supplier's listing, so sourcing and comparing happen in one place." },
        { layerIndex: 3, x: 0.5, y: 0.77, title: "Order management built in", body: "Orders are placed and tracked in the platform, on the website and in the app." },
        { layerIndex: 4, x: 0.75, y: 0.94, title: "WhatsApp updates", body: "Order status goes out over WhatsApp, where buyers already are." },
      ],
    },
  },
  {
    slug: "st-peter",
    client: byName("St. Peter H.S. School"),
    type: "built",
    industry: "Education",
    services: ["Website", "Mobile app", "School management"],
    outcome: "Admissions, academics, events and daily operations in one website and app.",
    challenge:
      "School information and day-to-day operations needed one place that students, parents and staff could all use.",
    built: byName("St. Peter H.S. School").text,
    stack: [],
    results: [],
    quote: null,
    before: "Admissions, notices and events spread across paper forms and group chats.",
    after: "One website and app for students, parents and staff.",
    placeholders: ["outcome", "challenge", "stack", "results", "before", "after", "screenshots"],
    featured: {
      device: "phone",
      fullScreenshot: null,
      layers: [
        { depth: 0, label: "Screen", rect: [0, 0, 1, 1] },
        { depth: 1, label: "School header · notices", rect: [0, 0, 1, 0.2] },
        { depth: 2, label: "Admissions · academics · events", rect: [0.06, 0.24, 0.88, 0.46] },
        { depth: 3, label: "Role switch: student / parent / staff", rect: [0.08, 0.74, 0.84, 0.09] },
        { depth: 4, label: "Bottom nav", rect: [0, 0.88, 1, 0.12] },
      ],
      pins: [
        { layerIndex: 1, x: 0.5, y: 0.1, title: "School news up front", body: "Notices and events sit at the top of the app, so families see what's happening first." },
        { layerIndex: 2, x: 0.35, y: 0.46, title: "Admissions, academics and events", body: "The website and app cover the whole school year, from admission to the annual day." },
        { layerIndex: 3, x: 0.5, y: 0.78, title: "One app, three audiences", body: "Students, parents and staff use the same system to run day-to-day school operations." },
      ],
    },
  },
  {
    slug: "rock-bottom",
    client: byName("Rock Bottom Pool Villas"),
    type: "built",
    industry: "Luxury resort",
    services: ["Website"],
    outcome: "A booking-ready site that turns visitors into guests.",
    challenge: "A luxury pool-villa resort needed a website that does the property justice and leads straight to a booking.",
    built: byName("Rock Bottom Pool Villas").text,
    stack: [],
    results: [],
    quote: null,
    before: "The property was mostly seen through third-party listings.",
    after: "Its own website that shows off the villas and leads to a booking.",
    placeholders: ["outcome", "challenge", "stack", "results", "before", "after", "screenshots"],
    featured: {
      device: "laptop",
      fullScreenshot: null,
      layers: [
        { depth: 0, label: "Page", rect: [0, 0, 1, 1] },
        { depth: 1, label: "Navigation", rect: [0, 0, 1, 0.1] },
        { depth: 2, label: "Villa hero photo", rect: [0, 0.1, 1, 0.52] },
        { depth: 3, label: "Booking bar", rect: [0.18, 0.55, 0.64, 0.12] },
        { depth: 4, label: "Gallery", rect: [0.06, 0.72, 0.88, 0.24] },
      ],
      pins: [
        { layerIndex: 2, x: 0.3, y: 0.3, title: "The property, shown off", body: "Large photography of the villas carries the page, because the place sells itself." },
        { layerIndex: 3, x: 0.5, y: 0.61, title: "Booking-ready", body: "A booking bar sits right under the hero, so interest turns into an enquiry without hunting." },
        { layerIndex: 4, x: 0.7, y: 0.84, title: "Gallery", body: "Rooms, pools and surroundings, for guests who want to look around first." },
      ],
    },
  },
  {
    slug: "vardhaman",
    client: byName("Vardhaman Computers"),
    type: "built",
    industry: "Printing & flex services",
    services: ["Website", "Mobile app"],
    outcome: "Print orders and customers managed in their own website and app.",
    challenge: "A printing, flex and branding business needed its customers and print orders in one system.",
    built: byName("Vardhaman Computers").text,
    stack: [],
    results: [],
    quote: null,
    before: null,
    after: null,
    placeholders: ["outcome", "challenge", "stack", "results", "screenshots"],
    featured: null,
    device: "phone",
  },
  {
    slug: "techila",
    client: byName("Techila Global Services"),
    type: "augment",
    industry: "IT services",
    services: ["Staff augmentation"],
    outcome: "More delivery capacity for Techila's global clients.",
    challenge: "Techila needed experienced developers to take on more client work without slowing delivery.",
    built: byName("Techila Global Services").text,
    stack: [],
    results: [],
    quote: null,
    before: null,
    after: null,
    placeholders: ["outcome", "challenge", "stack", "results"],
    featured: null,
    device: null,
  },
  {
    slug: "livepoint",
    client: byName("LivePoint Solutions"),
    type: "augment",
    industry: "Digital transformation",
    services: ["Staff augmentation"],
    outcome: "A dedicated team across several transformation programmes.",
    challenge: "LivePoint needed a dependable team to strengthen delivery on several transformation programmes at once.",
    built: byName("LivePoint Solutions").text,
    stack: [],
    results: [],
    quote: null,
    before: null,
    after: null,
    placeholders: ["outcome", "challenge", "stack", "results"],
    featured: null,
    device: null,
  },
];

export const FEATURED = CASE_STUDIES.filter((c) => c.featured);
export const caseBySlug = (slug) => CASE_STUDIES.find((c) => c.slug === slug);
export const isPlaceholder = (cs, field) => cs.placeholders?.includes(field);

/** Filter chips on the work page. */
export const WORK_FILTERS = [
  { id: "all", label: "All" },
  { id: "built", label: "Built for clients" },
  { id: "augment", label: "Team augmentation" },
];

/** Which projects the capability index links to. */
export const DOMAIN_WORK = {
  "SaaS & Product Engineering": "/trustedBy#all-projects",
  "HR & Workforce Management": "/products",
  "AI & Intelligent Systems": "/products",
  "On-Demand & Marketplaces": "/work/agar-mart",
  "Enterprise Web Applications": "/work/st-peter",
  "Startup MVP & Transformation": "/work/livepoint",
  "Cloud & DevOps": "/trustedBy#all-projects",
};
