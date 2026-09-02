# Subhajit Mondal — Video Editor & Motion Designer

Next.js 14 (App Router) · TypeScript · Tailwind CSS · Framer Motion

## Getting started

```bash
npm install     # required — the bundled node_modules was Windows-only
npm run dev     # http://localhost:3000
npm run build   # production build
npm run lint
```

## Adding your content

**Everything lives in one file: `src/data/portfolio.ts`.** Search it for
`FILL IN`. Any field left empty (`""`, `[]`, `null`) hides its section or
element instead of showing a placeholder, so you can fill it in gradually.

| What | Where |
|---|---|
| Email + WhatsApp | `contact.email`, `contact.whatsapp` |
| Social links | `contact.socials` |
| Showreel | `showreel.src` + `showreel.poster`, **or** `showreel.youtubeId` |
| Projects | `projects[]` — a worked example is commented out in place |
| Portrait photo | `about.portrait` |
| Software you use | `about.toolkit` |
| Before/after grade | `gradeCompare` (set to `null` to hide) |
| Testimonials | `testimonials[]` |

### Media files

Put media in `public/` and reference it from the root, e.g. `/work/film.jpg`.

- **Posters** — ~1600px on the long edge, JPG or WebP.
- **Hover previews** (`preview`) — 4–8s, **muted, no audio track**, under ~2MB.
  These are teasers. They use `preload="none"` and only attach their source
  once the card nears the viewport, so they cost nothing until hovered.
- **Full videos** (`video`) — or just use `youtubeId` and skip hosting.

### Deploying

Set `NEXT_PUBLIC_SITE_URL` to your live domain (see `.env.example`) so
canonical and Open Graph URLs resolve correctly.

Replace `public/og.png` (1200×630) and `src/app/icon.svg` with your own
artwork when you have it.

## Notes

- `prefers-reduced-motion` is respected throughout: entrance animations,
  the ambient background and hover video previews all switch off.
- Hover previews are gated behind `(hover: hover) and (pointer: fine)`.
  Touch devices get tap-to-open instead.
- Only one preview clip ever plays at a time.
- Desktop cursor interactions: buttons are lightly magnetic (`Magnetic.tsx`)
  and a ring follows the pointer, picking up a label over anything with a
  `data-cursor` attribute (`CursorFollower.tsx`). The native cursor stays
  visible, so hit targets are unchanged. Both are inert on touch and under
  reduced motion.

To give any element a cursor label, add `data-cursor="Watch"`. To make a
control magnetic, wrap it in `<Magnetic>`.
