# elias-portfolio

Personal portfolio of Elias Luzwehimana. Next.js 16 (App Router) + TypeScript, plain CSS, no UI library.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Where things live

- `lib/content.ts`: all copy (slides, work, studies, projects, experience, stack). Edit text here.
- `lib/record.ts`: the master record. Which technologies were used where, and the check every company version must pass.
- `app/[id]`: the portfolio, CV and cover letter for one company. The edits live in the `versions` list of /work.
- `scripts/pdf.mjs`: saves a version's CV and cover letter as PDF (`node scripts/pdf.mjs <id>`, or `general`).
- `components/clarity.tsx`: Microsoft Clarity on the main portfolio and on ready versions, without cookies. Never on `/work`, on localhost, or in a browser that has opened `/work`.
- `components/journey.tsx`: the guided path: hero, chapters, scroll-linked transitions, menu and pager
- `components/story.tsx`: the "Read more" room
- `components/logo.tsx`: logo tile with monogram fallback
- `app/globals.css`: theme (lime on near-black, DM Sans + Instrument Serif)
- `public/images`: hero photos (upscaled and cleaned). Replace with originals using the same names.
- `public/logos`: organisation logos. School logos show as monograms until you add `chas.svg`, `kth.svg` and `fhs.svg` (SVG or PNG renamed in `lib/content.ts`).

## Deploy

Push to GitHub and import the repo on Vercel. No env vars needed.
