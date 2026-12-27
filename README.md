# Vision to Reality: website

A scroll-told site for Vision to Reality, built with Next.js 16 (App Router), Tailwind CSS v4, GSAP (ScrollTrigger, SplitText) and Lenis.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start   # production
```

Requires Node 20+.

## Editing copy

All text lives in [`src/lib/content.ts`](src/lib/content.ts): headlines, journey steps, platform pillars, audiences, the comparison rows, vision and purpose. Components read from it, so most copy edits never touch a component.

The hero prompt's "moods" (scene names, colours, keywords) are in [`src/lib/moods.ts`](src/lib/moods.ts). The matcher is a keyword lookup that runs in the browser. Swap `matchMood()` for a real model call when the product API exists.

## Setting up on Vercel

1. **Import** the GitHub repository at <https://vercel.com/new>.
2. **Add the database.** In the project, open **Storage**, create a **Neon** Postgres database and connect it. That sets `DATABASE_URL`. The tables are created the first time they're needed.
3. **Add the owner's sign-in.** Under **Settings → Environment Variables**, add `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12 characters or more).
4. **Redeploy**, so the new settings take effect. Until then, `/admin` shows a "Finish setting up" list of whatever is missing instead of the sign-in form.
5. Open `/admin` and sign in. If something is still missing, the page says what.
6. **Connect the visitor numbers.** Turn on **Analytics** in the project. Then create a [Vercel access token](https://vercel.com/account/tokens) whose scope is this project only, add it as `ANALYTICS_TOKEN` (marked as sensitive), and redeploy.

**Supabase instead of Neon?** Create it from the same **Storage** tab. It sets `POSTGRES_URL`, which the site also reads. If you paste an address by hand, use the one called "Transaction pooler": the direct one doesn't work from Vercel. Then change "Neon" to "Supabase" in the privacy policy, in `src/lib/content.ts`.

To run the site on your own computer with the same database, use `npx vercel link`, then `npx vercel env pull .env.local`. Sign-ups you make there go on the real list.

## Waitlist

The form asks for a full name, an email address and a phone number with its country code. It sends them to `/api/waitlist` ([`route.ts`](src/app/api/waitlist/route.ts)), which checks all three, including whether the number is valid for that country, then saves the sign-up to the database. Visitors only see "You're on the list" once it has been saved. The same email and number twice is kept once.

The rules are in [`src/lib/waitlist.ts`](src/lib/waitlist.ts), the saving is in [`src/lib/waitlist-server.ts`](src/lib/waitlist-server.ts), and the tables are in [`src/lib/db.ts`](src/lib/db.ts).

## Admin

`/admin` is for the team. It isn't linked from the site and is kept out of search.

| Page | What it does |
| --- | --- |
| Overview | Totals, how far people have got, sign-ups and website visitors by day, week or month, and where they're joining from |
| Analytics | Visitors, page views, the share of visitors who join, and the top pages, sources, countries, devices and browsers |
| Sign-ups | Search, filter and sort. Open someone to contact them, change their stage, keep notes or delete them. Tick several to do it in bulk, copy their emails or download them |
| Activity | Who changed, downloaded or deleted what, and when |
| Team | The owner adds people as managers or viewers, resets their passwords and removes them |
| Account | Change your password, and sign out other devices |

| Role | Can |
| --- | --- |
| Owner | Everything. Set by `ADMIN_EMAIL` and `ADMIN_PASSWORD`, so there's always a way in |
| Manager | Update, download and delete sign-ups |
| Viewer | Look, but not change or download |

Every page, action and download checks who is asking in [`src/lib/admin/session.ts`](src/lib/admin/session.ts). Team passwords are stored hashed, sessions last seven days and can be ended from the Account page, and repeated wrong passwords are blocked for 15 minutes. Deleting someone erases them from the database, and the activity log never holds their details.

### Visitor numbers

Vercel Web Analytics counts visits to the public site, without cookies. It isn't loaded in the admin, so the team's work there isn't counted. The admin reads the totals back through [Vercel's API](https://vercel.com/docs/analytics/web-analytics-api) in [`src/lib/admin/analytics.ts`](src/lib/admin/analytics.ts), and reuses each answer for five minutes. If `ANALYTICS_TOKEN` is missing or has expired, the Analytics page explains what to do and the rest of the admin carries on. How far back it can look depends on the Vercel plan: one month on the free one.

## Pages

The home page carries one idea per section. Detail belongs on the other pages.

| Page | What's on it |
| --- | --- |
| `/` | The story: hero, gallery, the gap, how it works, step inside, the platform by name, why us, waitlist |
| `/platform` | The five disciplines described, and who it's for, by audience (`/platform#education` opens that tab) |
| `/about` | Vision, purpose, philosophy, what V2R helps with, where it works, photo credits |
| `/privacy` | Privacy policy: what the site and V2R accounts collect, and why. Keep it true to what they do |
| `/terms` | Terms of use |
| `/delete-account` | How to have a V2R account deleted. This is the address to give the app stores |
| `/brand` | Brand kit with downloads. Not linked from the site, and kept out of search |

Every public page except `/brand` sits inside `components/Shell.tsx` (navigation, footer, scroll behaviour). The public pages are in `src/app/(site)` and the admin is in `src/app/(admin)`, each with its own layout. The privacy, terms and account deletion pages share `components/LegalPage.tsx`, and their text is in `content.ts`. Use `PageLink` for internal links: it scrolls smoothly within a page and navigates between pages.

### Home page sections

| Section | File | What it does |
| --- | --- | --- |
| Intro | `components/Intro.tsx` | The logo assembles itself (about 2s), then the curtain lifts. Once per browser session. |
| Hero | `sections/Hero.tsx`, `hero/*` | An engraved 3D figure in a visor, drawn live in WebGL. It follows the cursor, the world in its lens keeps moving, and a vision typed into the prompt recolours that world and generates a scene card. The headline's accent word changes every few seconds. |
| Faster | `sections/Future.tsx` | Pinned horizontal gallery of four photos with one-line captions. |
| The gap | `sections/Problem.tsx` | Pinned. The statement comes into focus word by word. |
| Journey | `sections/Journey.tsx`, `journey/shapes.ts` | Pinned. About 1,600 canvas particles morph thought → seed → world → doorway → alignment → streak. The cursor pushes particles away. |
| Step inside | `sections/Portal.tsx` | Pinned. A lens grows into a full parallax world, tinted by the visitor's vision. |
| Platform | `sections/Platform.tsx`, `PillarList.tsx` | The five disciplines by name, with the description on a card that follows the cursor. Below, five audience tiles step down the palette. |
| Why us | `sections/Difference.tsx` | Drag-to-compare "information vs transformation" (also works with arrow keys). |
| Waitlist | `sections/Waitlist.tsx` | Form: full name, email, and phone with country code. Guesses the visitor's country from their time zone. |

Global pieces: `SmoothScroll` (Lenis + ScrollTrigger, and where to land on a new page), `ScrollDirector` (shifts the page's soft light by section and drifts the line-drawn decoration), `SectionHeader`, `PageHero` and `Closing` (the top and bottom of the inner pages), `Engraved` (line-drawn spheres, rings, contour fields and the fixed light field), `Icon` (the V2R icon family), `Logo`, `Cursor`, `Magnetic`, and the paper grain in `globals.css`.

## Theme

White first, then ten blues from light to dark. The tokens are at the top of [`src/app/globals.css`](src/app/globals.css), and the same values are in `BLUES` in [`src/lib/brand.ts`](src/lib/brand.ts). Change both together.

| Token | Hex | Use |
| --- | --- | --- |
| `ice` | `#E3EBFD` | Soft panels |
| `powder` | `#C8D9FA` | Text on deep blue |
| `sky` | `#97BBF7` | Accents on deep blue |
| `azure` | `#4F8DF2` | Illustration |
| `cornflower` | `#1B5EE6` | Accent words, icons, line work |
| `cobalt` | `#0a41c9` | Buttons and links |
| `sapphire` | `#04278f` | The logo, deep panels, button hover |
| `royal` | `#031A66` | Shadow in illustration |
| `navy` | `#040F3B` | The footer |
| `midnight` | `#080E22` | Text |

`mist` (`#F4F7FF`) is a half-strength ice for large quiet areas. Small text is midnight on anything from white to azure, and white on anything from cornflower down.

Deep panels (the portal world, the transformation side of the comparison, the cards that follow the cursor, the footer) carry `.theme-dark`, which flips their text and surfaces to white. Reusable classes: `.glass` (white card with a fine edge), `.glass-blur` (adds backdrop blur, for cards over imagery), `.grain-panel` (white speckle for deep panels), `.photo-grade` (pulls a photo into the palette until it's hovered), `.btn-primary` (solid cobalt, no glow), `.btn-glass`, `.chip`, `.eyebrow`, `.text-gradient` and `.text-vision` (follows the visitor's vision colours). Type is Geist (bold, tight headings) with Geist Mono for labels.

## Brand

The logo is the original Vision to Reality mark (a head in a VR visor), redrawn as vector outlines in [`src/lib/brand.ts`](src/lib/brand.ts). The site, the favicon and every exported file use those paths.

| What | Where |
| --- | --- |
| Guidelines | [`public/brand/v2r-brand-guidelines.pdf`](public/brand/v2r-brand-guidelines.pdf) |
| Logos (SVG, PNG) | `public/brand/logo/` |
| Social posts, banners, story, billboard, presentation cover | `public/brand/social/` |
| Poster, business card, letterhead (PNG, PDF at real size) | `public/brand/print/` |
| Everything on one page | `/brand` (not linked from the site, and kept out of search) |

To change a piece, edit `brand/templates/materials.html` or `guidelines.html`, then export again:

```bash
node brand/export-logos.ts                                   # logo SVGs, from brand.ts
npm i --no-save puppeteer-core && node brand/render.mjs      # PNGs and PDFs, needs Google Chrome
```

The figures in `brand/templates/art/` are stills of the hero scene.

## Photos

The photos are in `src/assets/future/`, with captions in the `future` and `pagePhotos` blocks of `content.ts`. Four are in the home gallery and one opens each of the Platform and About pages. All six are from Unsplash, free under the [Unsplash License](https://unsplash.com/license): commercial use is allowed and credit isn't required, but the photographers are credited at the foot of the About page anyway.

The people are stock models, not customers, so the captions describe what V2R makes possible rather than quoting anyone. To swap a photo, drop the file into `src/assets/future/`, update its import and entry in `content.ts`, and set `focus` (the crop position, e.g. `"60% 40%"`).

## Performance and accessibility

- The home page's only images are four gallery photos. They load lazily with blur placeholders and are served as resized AVIF/WebP.
- The hero is hand-written WebGL2 (`components/hero/scene/`), with no 3D library or model file. It lowers its resolution if frames run slow. The hero and the journey particles both pause when off-screen or when the tab is hidden.
- First load is about 360 KB in total.
- `prefers-reduced-motion` turns off smooth scrolling, the intro and the custom cursor, and shows the hero figure as a still.
- Touch devices get native scrolling and no custom cursor.
