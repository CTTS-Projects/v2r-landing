# Vision to Reality: website

A single-page, scroll-told site for Vision to Reality, built with Next.js 16 (App Router), Tailwind CSS v4, GSAP (ScrollTrigger, SplitText) and Lenis.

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

## How the page is put together

| Section | File | What it does |
| --- | --- | --- |
| Intro | `components/Intro.tsx` | 1.7s curtain, "Vision" → "Reality". Once per browser session. |
| Hero | `sections/Hero.tsx`, `hero/*` | WebGL orb (raw shader, no 3D library). Cursor moves its light. Typing a vision recolours it and generates a scene card. |
| The gap | `sections/Problem.tsx` | Pinned. The statement comes into focus word by word. |
| Journey | `sections/Journey.tsx`, `journey/shapes.ts` | Pinned. ~1,600 canvas particles morph thought → seed → world → doorway → alignment → streak. The cursor pushes particles away. |
| Step inside | `sections/Portal.tsx` | Pinned. A lens grows into a full parallax world, tinted by the visitor's vision. |
| Platform | `sections/Platform.tsx` | Five pillars, with a cursor-following preview card. |
| Who it's for | `sections/Audiences.tsx` | Keyboard-accessible tabs, plus a marquee that reacts to scroll speed. |
| Why us | `sections/Difference.tsx` | Drag-to-compare "information vs transformation" (also works with arrow keys). |
| Vision | `sections/Manifesto.tsx` | Scroll-inked vision statement, purpose, brand philosophy. |
| Waitlist | `sections/Waitlist.tsx` | Server-action form. Saves the visitor's typed vision with the sign-up. |

Global pieces: `SmoothScroll` (Lenis + ScrollTrigger), `ScrollDirector` (crossfades the page between ink and bone by section, plus the chapter indicator), `Cursor`, `Magnetic`, and the film-grain overlay in `globals.css`.

## Theme

Colour tokens are at the top of [`src/app/globals.css`](src/app/globals.css): ink `#0c0b0a`, bone `#ece5d8`, ember `#e58f5b`, dusk `#7b6ca6`. Type is Instrument Serif (display) with Geist and Geist Mono.

## Performance and accessibility

- No images, video or 3D library. The orb and particles pause when off-screen or when the tab is hidden.
- `prefers-reduced-motion` turns off smooth scrolling, the intro, the custom cursor, the grain animation and the marquees.
- Touch devices get native scrolling and no custom cursor.
