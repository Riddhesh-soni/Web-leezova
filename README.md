# leezova.com

React + Vite site for Leezova Technologies — "software, conjured". A dusk-and-starlight theme where every page tells its
story as you scroll, animated with anime.js (and Three.js on Home and Products).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs dist/
```

## The stories

| Page | Story | Code |
| --- | --- | --- |
| Home | **The Summoning** — a magic circle draws itself around a glowing orb. The tech stack orbits it, each tile dives in and lights its rune, the orb charges up, then releases a stream of light that builds a website and a phone app. | `src/stories/summonScene.js`, `SummonStory.jsx` |
| About | **Written in the Stars** — each chapter of the company's story ignites a star and joins it to the last. The finished constellation is the Leezova mark. | `ConstellationStory.jsx`, `constellation.css` |
| Solutions | **The Grimoire** — a CSS 3D spellbook opens and turns its own pages. Every domain is a spell: its sigil draws itself on the left page, the incantation writes itself on the right. | `GrimoireStory.jsx`, `grimoire.css` |
| Products | **The Hive** — scattered tools (spreadsheets, paper registers, WhatsApp approvals) flip into ERP modules, snap into a honeycomb, light up their connections and go live. | `hiveScene.js`, `HiveStory.jsx` |
| Work | **The Reading** — a tarot deck is shuffled and fanned. Each client's card is drawn, turned over (its gold line art draws itself) and read, then laid back face up. The seventh card, in the middle, is the visitor's own: The Star. | `TarotStory.jsx`, `arcana.jsx`, `tarot.css` |

Every story is a tall section with a sticky stage (`story.css`) and one anime.js timeline synced to scroll with
`onScroll`. The timelines tween plain numbers or DOM properties; Three.js scenes and the tarot cards read those numbers
in a render step. To retime a chapter, change the times passed to `tl.add(…)`; captions enter and leave through
`captionIn` / `captionOut` in `captions.js`.

## The magic layer

Shared across every page (`src/components/Magic.jsx`, `src/components/Footer.jsx`):

- a twinkling starfield with shooting stars and scroll parallax, behind everything; stars near the pointer brighten
- a cursor ring that trails the pointer and swells over anything clickable; buttons, links, chips and pills lean toward
  it and wobble back elastically when it leaves
- buttons press in slightly, with a soft light spreading from the press point
- a pointer spotlight on cards (`.card`, `.spot`)
- page changes fade the new page up from the dark while a hairline of light crosses the top
- story moments (a tarot card turning, the contact circle completing) release a few gold embers via `burst(x, y)` in
  `src/lib/anim.js`
- the **Nightfall** footer: a hand-lettered Fraunces wordmark that draws itself, a lantern that follows the pointer
  across it, letters that hop when touched, and a crescent moon that rises as you reach the bottom
- the contact page's **form sigil**: each field charges an arc of a summoning circle; the star lights when the form is
  ready, and the circle is cast when the message sends

Headline words wrapped in `<span className="magic">` get the glowing Fraunces italic.

Everything respects `prefers-reduced-motion` (no autoplaying intros, no cursor ring or embers; scroll stories still
follow the scroll), redraws canvas text once web fonts load, and the WebGL stories fall back to plain readable content.

## Content

All copy lives in `src/content.js`: services, the seven domains (with their spells), industries, clients (with their
tarot card), the tech stack that gets summoned, ERP modules, the company story and contact details. `ERP_NAME` is the
product name used everywhere.

## Contact form

Copy `.env.example` to `.env` and fill in the EmailJS IDs. The form sends the same template variables the old site used
(`from_name`, `from_email`, `phone`, `description`, `subject`). Without the IDs, the form opens the visitor's email app
with the message prefilled instead of failing.

## Deploying

`firebase.json` is set up for Firebase Hosting (SPA rewrite, immutable caching for hashed assets, basic security
headers). `public/sitemap.xml` and `public/robots.txt` cover the routes, which keep the old URLs (`/aboutUs`,
`/trustedBy`, …).
