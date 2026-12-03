# Cypress marketing site

The marketing site for Cypress, built with Vite and TypeScript. The main page is `dark-grid.html`. It builds to a single self-contained HTML file.

## What Cypress does

Cypress helps food and consumer-goods (CPG) brands get back money that big retailers wrongly hold back, then makes that money earn more.

When a retailer pays a brand, it keeps part back as deductions: promotion fees, shortages, compliance fines, pricing gaps, spoils. Many are mistakes. Recovering them means logging into each retailer portal, finding the proof and filing disputes, so small brands often just lose the money.

1. **Connect:** the brand links its accounting software, EDI and retailer portals.
2. **Recover:** AI agents pull the documents, match them, file the disputes and follow them until they're paid.
3. **Approve:** the brand only approves.
4. **Put the cash to work:** recovered cash goes into treasury products, so it earns a return.

The site's copy, figures and animations should map to these steps. All amounts, PO numbers and cases on the site are made up.

## Run and build

```sh
npm install
npm run dev            # dev server; open /dark-grid.html

# full site build
node scripts/gen-solutions-wire.mjs
node scripts/gen-industries-wire.mjs
npx tsc --noEmit -p .
npm run build:site     # writes dist-site/dark-grid.html, one self-contained file
```

These build modes produce other pages:

| Command | Page |
| --- | --- |
| `npm run build:soon` | Coming soon |
| `npm run build:footer` | Footer only |
| `npm run build:html` | Other single-file page builds |

## The page, top to bottom (`dark-grid.html`)

| Section | What it is | Code |
| --- | --- | --- |
| Hero | The nav (it appears only here), headline, lede, stats and side lamps. | `src/hero-lamps.ts` |
| Proof | A strip of customer and investor logos. | |
| How it works | Connect, Recover, Grow: three photos, each with a Cypress app screen (`.lx`) rising from it. | |
| Solutions | Isometric wireframe panels on a dark background. | `scripts/gen-solutions-wire.mjs`, `src/sol-stories.ts`, `src/wire-objects.ts` |
| Use cases | "Every deduction, worked." The open case's title, copy and step timer, the list of cases, and a Cypress screen centred on one photo. | `src/use-cases.ts` |
| Agents that learn | Two chat threads that play like live chats, inside a window frame with a draggable tab. | `src/learn-story.ts`, `src/win-tab.ts` |
| Industries | A bento of light isometric line drawings: Cash back (coins along a dotted route into a wallet), Ask, Portals and Matched, plus the Disputes list. | `scripts/gen-industries-wire.mjs`, `src/bento-stories.ts` |
| Footer | Link columns, with a storefront street along the bottom. | |

`scripts/wire-scene.mjs` is the shared isometric drawing kit: boxes, plates, hexes, stores, trucks, coins, routes and the wallet panel. The two `gen-*` scripts use it to rewrite their blocks inside `dark-grid.html`, so edit those scripts rather than the generated markup.

Styles live in:

- `src/styles.css`: the tokens.
- `src/dark-grid.css`: the hero and grid.
- `src/sections.css`: everything below the hero.

## Design rules

- **Fonts:**
  - Headlines use Source Serif 4 in semibold (600).
  - All UI and body text uses Geist (`--font-sans`).
  - There are no monospace fonts.
- **Colours:**
  - Ink is `#141414`, paper is `#f3f2ef`, vermilion is `#e2461f`.
  - Vermilion only marks what is live, or the money.
  - Don't change the site's colours without asking.
- **Corners:** square everywhere, with 0px rounding.
- **Headlines:** two lines at most.
- **Motion:** calm, with no extra effects. Every animation respects `prefers-reduced-motion`.
- **Illustrations:** crisp vectors with non-scaling, solid-colour strokes.
- **Old versions:** archive them in `archive/` and never delete them. Each section's comment in `dark-grid.html` names its earlier versions.
