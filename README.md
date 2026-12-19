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

## Waitlist

The form posts to a server action in [`src/app/actions.ts`](src/app/actions.ts). Set `WAITLIST_WEBHOOK_URL` (see `.env.example`) to forward each sign-up as JSON. Without it, sign-ups are only logged on the server.

## Pages

The home page carries one idea per section. Detail belongs on the other pages.

| Page | What's on it |
| --- | --- |
| `/` | The story: hero, gallery, the gap, how it works, step inside, the platform by name, why us, waitlist |
| `/platform` | The five disciplines described, and who it's for, by audience (`/platform#education` opens that tab) |
| `/about` | Vision, purpose, philosophy, what V2R helps with, where it works, photo credits |
| `/brand` | Brand kit with downloads. Not linked from the site, and kept out of search |

Every page except `/brand` sits inside `components/Shell.tsx` (navigation, footer, scroll behaviour). Use `PageLink` for internal links: it scrolls smoothly within a page and navigates between pages.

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
| Waitlist | `sections/Waitlist.tsx` | Server-action form. Saves the visitor's typed vision with the sign-up. |

Global pieces: `SmoothScroll` (Lenis + ScrollTrigger, and where to land on a new page), `ScrollDirector` (shifts the page's soft light by section and drifts the line-drawn decoration), `SectionHeader`, `PageHero` and `Closing` (the top and bottom of the inner pages), `Engraved` (line-drawn spheres, rings, contour fields and the fixed light field), `Icon` (the V2R icon family), `Logo`, `Cursor`, `Magnetic`, and the paper grain in `globals.css`.

## Theme

White first, then ten blues from light to dark. The tokens are at the top of [`src/app/globals.css`](src/app/globals.css), and the same values are in `BLUES` in [`src/lib/brand.ts`](src/lib/brand.ts). Change both together.

| Token | Hex | Use |
| --- | --- | --- |
| `ice` | `#E0E2ED` | Soft panels |
| `powder` | `#CCD4E2` | Text on deep blue |
| `sky` | `#A5B9CF` | Accents on deep blue |
| `azure` | `#6B8FB3` | Illustration |
| `cornflower` | `#436CA3` | Accent words, icons, line work |
| `cobalt` | `#093680` | Buttons and links |
| `sapphire` | `#032567` | The logo, deep panels, button hover |
| `royal` | `#021C4C` | Shadow in illustration |
| `navy` | `#06162F` | The footer |
| `midnight` | `#0B121C` | Text |

`mist` (`#F4F6FA`) is a half-strength ice for large quiet areas. Small text is midnight on anything from white to azure, and white on anything from cornflower down.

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
