# Cypress site: notes for agents

The marketing site for Cypress, as plain files with no build step:

| File | What it is |
| --- | --- |
| `index.html` | The page, every section in order, with the illustrations drawn inline as SVG. |
| `style.css` | All the styles: the tokens first, then the hero and grid, then the sections below it. |
| `script.js` | All the behaviour, one plain script. Each part starts with a comment naming the module it came from, such as `// src/hero-field.ts`. |
| `assets/` | Images and fonts. |

Open `index.html` by double-click, or serve the folder with any static server (for example `npx serve .`). There is nothing to install or build.

## What Cypress does

Cypress helps food and consumer-goods (CPG) brands get back money that big retailers wrongly hold back, then makes that money earn more.

When a retailer pays a brand, it keeps part back as deductions: promotion fees, shortages, compliance fines, pricing gaps, spoils. Many are mistakes. Recovering them means logging into each retailer portal, finding the proof and filing disputes, so small brands often just lose the money.

1. **Connect:** the brand links its accounting software, EDI and retailer portals.
2. **Recover:** AI agents pull the documents, match them, file the disputes and follow them until they're paid.
3. **Approve:** the brand only approves.
4. **Put the cash to work:** recovered cash goes into treasury products, so it earns a return.

The copy, figures and animations map to these steps. All amounts, PO numbers and retailer cases are made up; keep them believable.

## The page, top to bottom

| Section | What it is |
| --- | --- |
| Hero | The nav (it appears only here), headline, buttons, lede and stats, over one abstract drawing along the bottom edge: a field of banded bundles of cash with gaps on the left (deductions held back) and stacks climbing to the right (the cash put to work). It stands still until the pointer is on it: the stacks lift under it, and as it comes onto a place, some of the time, vermilion money falls there, then lifts away after a few seconds (`// src/hero-field.ts` in `script.js`). |
| Proof | A strip of customer and investor logos. |
| How it works | Connect, Recover, Grow: three photos, each with a Cypress app screen (`.lx`) rising from it. |
| Solutions | Isometric wireframe panels on a dark background. |
| Use cases | "Every deduction, worked." The open case's title, copy and step timer, the list of cases, and a Cypress screen centred on one photo. |
| Agents that learn | Two chat threads that play like live chats, inside a window frame with a draggable tab. |
| Industries | A bento of light isometric line drawings: Cash back, Ask, Portals and Matched, plus the Disputes list. |
| Footer | Link columns, with a storefront street along the bottom. |

## Working agreements

- Work only in `index.html`, `style.css`, `script.js` and `assets/`. Keep the repository to these files plus this one; don't add build tools, config files or folders.
- The wireframe illustrations are inline SVG in `index.html`, drawn on a fixed projection. Change them by editing that markup, keeping each drawing's classes (`w-l`, `w-r`, `w-t`, `w-hot`, `w-dash` and so on) and `data-*` attributes, which `style.css` and `script.js` rely on.
- Check every visual change in a browser at desktop and phone widths before calling it done, and with reduced motion on.
- Commit or push only when asked.
- The source this was built from (Vite, TypeScript, the scripts that drew the illustrations, and an archive of earlier versions) is in the git history, tagged `source/spider`. Restore it from there only if a change can't reasonably be made in the plain files, such as redrawing an illustration from scratch.

## Design rules

- **Fonts:** headlines in Source Serif 4, semibold (600); all UI and body text in Geist (`--font-sans`); no monospace fonts.
- **Colours:** ink `#141414`, paper `#f3f2ef`, vermilion `#e2461f`. Vermilion only marks what is live, or the money. Don't change the colours without asking.
- **Corners:** square everywhere, 0px rounding.
- **Headlines:** two lines at most.
- **Motion:** calm, with no extra effects. Every animation respects `prefers-reduced-motion`.
- **Illustrations:** crisp vectors with non-scaling, solid-colour strokes.
- **Nav:** only in the hero.
- **Copy:** short, plain and about retail. Every story maps to Connect, Recover, Approve, then putting the cash to work in treasury products.
