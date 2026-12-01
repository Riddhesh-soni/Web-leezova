# Leezova website: redesign of About, Solutions and Work pages

## Context

Live site: https://leezova-web.vercel.app
Routes in scope: `/aboutUs`, `/solutions`, `/trustedBy` (the "Work" page)

The current inner pages use a dark "witchcraft" theme: a constellation About page, a grimoire/spellbook Solutions page and a tarot-card Work page. They feel gimmicky and unprofessional, and the scroll-locked storytelling makes people work too hard to find basic info. We're replacing them with a **light theme** and a new concept called **"The Workbench"**.

### Do not touch
- **Home page (`/`)**: keep it exactly as is (layout, content, animations).
- **Products (`/products`)** and **Contact (`/contact`)**: out of scope for now.
- Routes, the navbar links and footer content stay the same. The navbar and footer only get a light-theme variant (see below).

### Before writing code
1. Inspect the repo and figure out the framework (Next.js App Router, Pages Router, or Vite + React) and the styling approach (Tailwind, CSS modules, etc.). Follow the existing conventions.
2. Check which of `three`, `animejs` and `lenis` are already installed and which versions. Use the API of the **installed** version. anime.js v4 changed its API a lot (`animate`, `createTimeline`, `stagger`, `onScroll`, `svg.createDrawable`) compared with v3 (`anime({...})`). If it's not installed, install the latest v4.
3. If the project uses React and doesn't already use React Three Fiber, use **plain three.js** inside a component with a ref and a cleanup on unmount. Don't add R3F just for this.
4. Reuse all existing copy and data from the current pages (story chapters, values, solutions, industries, client list, stats). Don't invent new claims.

---

## The concept: "The Workbench"

An engineering drawing / blueprint feel: warm paper-white background, a faint graph-paper grid, thin ink lines, small monospace annotation labels and measurement marks (like `↔ 12 weeks` or `fig. 2`). It should say "we build things precisely." Think of a technical drawing crossed with a clean product page: calm, lots of whitespace, content first.

**Rule for every animation:** it has to show something real (the product, the process, the timeline) or help the visitor decide faster. If an effect is only decorative, cut it. Each page gets **one** three.js moment. anime.js handles small UI motion. Lenis handles scroll.

---

## Design system (light theme, inner pages only)

Add these as CSS variables (or Tailwind theme tokens) scoped to the inner pages, e.g. through a `data-theme="light"` wrapper or a layout for these routes.

- **Graph-paper background:** two layers of thin lines, a 24px minor grid and a 120px major grid, on `--paper`. Keep it very subtle. It should read as texture, not pattern.
- **Type:** keep the **same bold heading font** as the home page so the site feels like one brand. Body text 17–18px with line-height around 1.65. Use a monospace font for annotation labels only (small, uppercase-free, slightly tracked).
- **Accent word:** a heading may keep one italic serif accent word, like on the home page, but only in each page's hero heading, not in every section. On light backgrounds use the solid `--accent` color or a subtle violet-to-teal gradient, with no glow.
- **Cards:** white, 1px `--line` border, radius 14–16px, no heavy shadows (a very soft one on hover is fine).
- **Buttons:** primary is an `--ink` fill with white text; secondary is outlined with `--line-strong`. Pill shape, matching the home page.
- **Navbar and footer:** same structure and links as now, with a light variant (white or translucent paper background, `--ink` text, active item gets an `--accent-soft` pill). The footer can stay dark as a "closing" band if that looks better; check both and pick the one that feels more consistent.
- **Annotation style:** mono labels like `fig. 1 — your project`, numbered pins (a small `--accent` circle with a white number), dashed dimension lines with `↔` labels. Reuse these components across all three pages.

---

## Global animation setup

### Lenis
- One Lenis instance for the inner pages (or the whole app if the home page already uses it; don't create a second one).
- Run **one shared rAF loop**: Lenis `raf`, then three.js render, then anything else. No separate loops per library.
- Expose scroll progress (overall and per section) so three.js scenes and anime.js scroll timelines can read it.
- Disable smooth scroll and use native scrolling when `prefers-reduced-motion: reduce` is set.

### three.js
- **Lazy-load** three.js with a dynamic import, only on these pages and only when the 3D section is close to the viewport (IntersectionObserver with roughly a 200px margin).
- **Pause rendering** when the canvas is off screen.
- Cap `devicePixelRatio` at 1.5. Use `antialias: true` on desktop and turn it off on low-end devices if needed.
- Transparent canvas background so the graph paper shows through.
- Visual style: **line-drawn / wireframe** (thin `--ink` and `--accent` lines, `LineSegments`, `EdgesGeometry`, very light flat fills). No realistic lighting, no glossy materials, no bloom or neon.
- Dispose geometries, materials, textures and the renderer on unmount.
- **Fallback:** on `prefers-reduced-motion`, without WebGL, or on small or low-power devices, render a **static SVG blueprint** of the same scene instead of the canvas.

### anime.js
- Small, quick UI motion only: number count-ups, SVG line drawing (stroke dash), staggered fade-ups, panel text swaps, card flips.
- Durations around 400–900ms, ease-out curves, short staggers (40–80ms).
- Scroll-linked anime.js timelines must read scroll from Lenis, not from separate scroll listeners.

---

## Page 1: Solutions (`/solutions`), "Configure your build"

The current spellbook is replaced by an interactive configurator that turns the 7 solution domains into a build sheet for the visitor's own project.

### Sections
1. **Hero**
   - Mono label `fig. 1 — your project`
   - Heading: "Tell us what you're building. *We'll draft it.*" (or similar; keep it short)
   - One-line intro.

2. **Configurator (left) + 3D model (right)**. On mobile, stack them: questions, then model, then build sheet.
   Three questions shown as large selectable tiles (one choice each):
   - **a. What are you making?** Mobile app · Web platform · ERP / internal tool · AI feature
   - **b. Where are you?** Just an idea · Have an MVP · Scaling / rebuilding
   - **c. How do you want us?** Build it for me · Join my team

   Below them, a **build sheet** panel with a dashed border, like a drawing sheet, that updates live:
   - Recommended stack as chips (from the existing "ingredients" per domain)
   - Team shape (e.g. "1 PM · 2 RN devs · 1 backend"; for "Join my team": "2–3 devs in your stand-ups")
   - Phase timeline bar: Discover → Design → Build → Launch, segment widths proportional to weeks, with a total `↔ N weeks` dimension label. For "Join my team", show "Onboard in 1 week, then ship every sprint" instead.
   - Closest matching case study (link to the Work page entry)
   - Primary button **"Send this build sheet →"**, which navigates to `/contact` with the selections passed through (query params or state) and pre-fills the message field with a readable summary.

   Keep the mapping data (stack, team, weeks, case study per combination) in one typed config file so it's easy to edit. Use sensible defaults and mark them clearly as placeholder estimates for the team to adjust.

   **three.js moment: "the build assembles itself"**
   - A line-drawn isometric model of the chosen product type:
     - Mobile app: phone outline + server block + database cylinder, with connection lines between them
     - Web platform: browser window + server + database
     - ERP / internal tool: dashboard panel + 4–6 module blocks around a central database (echoes the home page's ERP hexagons, but as clean line blocks)
     - AI feature: app block + model/brain node + vector-store cylinder + data source
   - When the selection changes, the current pieces **break apart and the new set snaps together** (tween positions and opacity over ~700ms), and the connection lines draw in afterwards.
   - Lenis scroll through this section slowly rotates the model (a few degrees) and increases the **exploded-view** spacing a little, so the layers separate as you scroll.
   - Gentle idle float only; no constant spinning.

   **anime.js**
   - Tiles: quick scale/border transition on select.
   - Build sheet: stack chips stagger in, team text cross-fades, timeline segments grow left to right, the `↔ N weeks` number counts to its new value, and the dimension line draws in.

3. **All capabilities index** (for people who skip the configurator)
   - The 7 domains as a clean list or grid: title, one-line description, stack chips, and a "See related work →" link. Use the existing copy from the current Solutions page (SaaS & Product Engineering, HR & Workforce, AI & Intelligent Systems, On-Demand & Marketplaces, Enterprise Web Apps, Startup MVP & Transformation, Cloud & DevOps).
   - Sticky side nav or anchor chips to jump between domains.

4. **Engagement models**: 3 cards: Fixed-scope project · Dedicated team (staff augmentation) · MVP sprint. Each with who it's for, how billing works (in general terms, no prices), and a typical duration.

5. **Industries**: the 9 existing industries as a simple tile grid (icon, name, one line). **No card flipping.** Reveal with a staggered fade-up.

6. **Tech stack**: a static logo grid grouped by Backend / Frontend & Mobile / Data / Cloud / AI. Replace the infinite marquee.

7. **FAQ**: accordion covering timelines, how estimates work, NDA, code ownership, and post-launch support. Write short honest answers and mark anything uncertain for the team to confirm.

8. Existing footer CTA.

---

## Page 2: Work (`/trustedBy`), "Open the project"

The current tarot deck is replaced by case studies built around the actual product.

### Sections
1. **Hero**
   - Mono label `fig. 2 — selected work`
   - Heading: "Real products, *opened up.*" (or similar)
   - **Client strip** right under it: client names (or logos if available) in a single quiet row.

2. **Filter chips**: All · Built for clients · Team augmentation, plus optional industry filters. Animate the grid reflow with anime.js (fade and slight move, under 400ms).

3. **Featured case study (pinned scroll section)** **three.js moment: "the exploded screen"**
   - A line-drawn phone (or laptop for web-only projects) in 3D, with the **real app screenshot** as the screen texture.
   - As you scroll through the pinned section (driven by Lenis), the screen **explodes into layers along the depth axis**: header, content cards, buttons and bottom nav float apart with thin dashed guide lines connecting them, which shows how the app is built.
   - **Numbered annotation pins** are anchored to specific layers (use `CSS2DRenderer` or project 3D positions to screen space) and follow the model as it moves.
   - Clicking or tapping a pin updates a **side panel**: annotation N of M, title, and a 1–2 sentence explanation of the problem, what was built, and the result. anime.js cross-fades the panel text.
   - Keep scrolling and the layers collapse back, then the device **turns to the next project**, swapping the screenshot texture.
   - For this to work, each screenshot has to be supplied **pre-sliced into layers** (separate transparent PNGs per layer) plus one full screenshot for the fallback. Build the scene so it accepts a config like:
     ```ts
     {
       slug: 'agar-mart',
       device: 'phone' | 'laptop',
       layers: [{ src: '/work/agar-mart/header.png', depth: 0 }, ...],
       fullScreenshot: '/work/agar-mart/full.png',
       pins: [{ layerIndex: 1, x: 0.3, y: 0.4, title: '...', body: '...' }]
     }
     ```
   - Until real assets exist, use clearly labeled placeholder rectangles, like in a wireframe.

4. **Before → after**: under each featured project, a draggable slider comparing the client's old process with the new one (e.g. "Orders over phone and WhatsApp, tracked in a notebook" → "One order flow with automatic WhatsApp status updates"). Text-based cards are fine at first; leave room for images.

5. **All projects grid**: cards with a screenshot inside a simple device frame, client name, industry tag, services tags and a one-line outcome. Use the existing six clients and their existing descriptions:
   - Rock Bottom Pool Villas: luxury resort, website (rockbottom.in)
   - Techila Global Services: IT services, staff augmentation (techilaservices.com)
   - LivePoint Solutions: digital transformation, staff augmentation (livepointsolutions.com)
   - St. Peter H.S. School: education, website + mobile app + school management
   - Vardhaman Computers: printing & flex services, website + mobile app
   - Agar Mart: B2B marketplace, website + mobile app

   Each card links to a case study detail route (`/work/[slug]` or the framework's equivalent).

6. **Case study detail template** (`/work/[slug]`): Challenge → What we built → Stack → Results → Screenshots → Client quote (optional). Data-driven from one content file. The exploded-screen component can be reused at the top of this page.

7. **"Two ways in"**: keep the existing "We build it / We join your team" split, restyled as two light cards.

8. Existing footer CTA.

---

## Page 3: About (`/aboutUs`), "The annotated company"

The current constellation is replaced by a long-form, magazine-style article with margin notes.

### Sections
1. **Hero**
   - Mono label `about leezova`
   - Heading: "Engineers who stay for the *long run.*" (keep the existing heading)
   - Existing intro line.

2. **The drawing table** **three.js moment (keep it light)**
   - A large graph-paper plane seen in perspective, sitting behind or beside the story.
   - Lenis scroll slowly glides the camera along the plane.
   - The 5 existing story milestones (Clear objective → Custom builds → Patterns we couldn't ignore → Our own ERP → Today) are **pinned points on the paper** that rise up with a small label as you reach their part of the article.
   - Very subtle. This is atmosphere for the story, not a show.

3. **The article**: the existing 5 chapters rewritten as flowing article text (not 5 separate screens), with **Tufte-style sidenotes** in a right margin column:
   - small superscript numbers in the text link to margin notes
   - margin notes can be a photo (first office, team), a short quote, or a mini stat
   - **anime.js:** as each paragraph enters view, a thin connector line draws from the superscript to its margin note, and the note fades in.
   - On mobile, sidenotes become inline expandable notes under their paragraph.

4. **"Right now at Leezova"** panel: an honest snapshot with 3–4 metric tiles (projects in progress, apps live on the stores, team size, tech we're exploring this quarter). Data comes from one JSON or config file so it's easy to update. **anime.js** counts the numbers up the first time the panel is in view. Use placeholder values clearly marked for the team to fill in.

5. **Numbers strip**: the existing stats (135+ projects, 8+ years, 97% client satisfaction, 24/7 support). **Important:** render the real numbers in the HTML and only animate them visually. The current site renders "0+" until the counter runs, so search engines and screen readers see zeros.

6. **Values**: the existing six values (Integrity, Innovation, Excellence, Collaboration, Customer focus, Sustainability) as a 3×2 grid with a small line icon, title and one line each. Drop the moon-phase gimmick.

7. **Usual agency vs the Leezova way**: keep this section and its existing content, restyled as a clean two-column comparison.

8. **Team grid**: photo, name and role. On hover or tap, the card flips (anime.js) to show what that person is building right now and their stack. Use placeholder avatars until real photos are provided.

9. Existing footer CTA.

---

## Accessibility and SEO
- Every heading must exist **once** in the page content. The current animated headings put the full sentence *and* each split-up word in the content, so screen readers read them twice. If you split words for animation, mark the split copy `aria-hidden="true"` and keep one accessible text version.
- All real content (text, stats, client names) must be in the server-rendered or pre-rendered HTML, not injected only by JavaScript.
- three.js canvases get `aria-hidden="true"`. Everything they show must also exist as text nearby (pins and milestones have text equivalents).
- The configurator tiles are real radio buttons (or `role="radio"` with keyboard support). The pins are focusable buttons.
- Respect `prefers-reduced-motion` everywhere: no smooth scroll, no 3D, no scroll-linked motion, instant state changes.
- Color contrast at least WCAG AA on the paper background.
- Unique `<title>` and meta description per page; keep the existing ones as a base.

## Performance targets
- Lighthouse performance 85+ on mobile for each page.
- No layout shift from canvases (reserve their size with CSS).
- three.js chunk loaded only on these three pages, after first paint.
- Images in modern formats (WebP/AVIF) with explicit sizes.

## Suggested build order
1. Light theme tokens, graph-paper background, light navbar/footer variant, shared annotation components (mono label, pin, dimension line).
2. Lenis + shared rAF loop + reduced-motion handling.
3. **Work page** with the exploded-screen scene using placeholder layers. This is the showpiece and sets the visual tone.
4. Solutions page with the configurator and assembling model.
5. About page with the article, sidenotes and drawing-table scene.
6. Accessibility, SEO and performance pass on all three.

## Assets needed from the team (use placeholders until provided)
- App screenshots per project, plus **layered slices** for the featured case studies
- Client logos
- Team photos with names and roles
- Office or culture photos for About margin notes
- Real numbers for the "Right now" panel
- Outcome lines and before/after descriptions per project
- Confirmation of the timeline/team estimates in the configurator
