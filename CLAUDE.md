# Cypress site: notes for agents

The marketing site for Cypress, as plain files with no build step:

| File | What it is |
| --- | --- |
| `index.html` | The page, every section in order, with the illustrations drawn inline as SVG. |
| `style.css` | All the styles: the tokens first, then the hero and grid, then the sections below it. |
| `script.js` | All the behaviour, one plain script. Each part starts with a comment naming the module it came from, such as `// src/hero-field.ts`. |
| `assets/` | Images and fonts. |
| `index2.html`, `style2.css`, `script2.js` | Index 2: a fresh start that so far has the hero (the nav, headline, lede, buttons and stats of `index.html`, without the field of cash), the partners strip under it, then "See exactly how Cypress gets your cash back": four photo cards two by two (find, paid, approve, earn), each a muted photo from `assets/` under a dark wash, in a hairline bezel, with a small Cypress screen at the bottom. The screens rise in as each card comes into view, the chart draws (its lines then stay still while the end squares and tags bob), the reply types out, and payment notifications keep stacking in over the chart like sales on a phone (`script2.js`); on hover the photo's colour comes back, and nothing changes size. Then the call to action (`#book-a-demo`): "Get back what retailers owe you." in the serif and a Book a demo button, on a vermilion band under fine 45° lines. Last so far, "One system for the cash you're owed." (`#solutions`, copied from `index.html`'s Solutions without its lede): links to each solution and the three isometric wireframe panels, which play on hover. Moving bands (`.band`: two hairlines with a short 45° slash every 100px) drift left between the sections. It shares `assets/`. |
| `index3.html`, `style3.css`, `script3.js` | Index 3: starting again, from the canvas design "Hero Iso 02 Hex Grid". A light page: the nav in a fixed sidebar on the left, from the canvas design "Nav B Section Progress" (the brand book's logo: the six-triangle hexagon logomark traced from the brand book and the cypress logotype, inline SVG, also in the footer; then the pages, with this page's sections under Home, set in a step; a line runs down beside the pages and jogs out on a rounded 45° bend to run beside the sections, then back, with an ink bar on it that marks the section on screen and slides as the page scrolls, and that section's name turns ink (`.side-map`, `.side-line`, drawn by `script3.js` from where the links sit; "Put it to work" points at the twist); then Book a demo and Calculate earnings as plain links at the foot of the sidebar, as far off the bottom as the logo is off the top; a bar with a Menu button on narrow screens), and the hero beside it: "Recover cash. Put it to work." in the serif at 400, a lead line and a quieter one, the two buttons, then an isometric drawing on a fading hex floor (warehouse, crates, store, paperwork and coins, tied by one route through Cypress's vermilion box), inline SVG drawn at 1136×520. Under it: the problem ("Retailers hold back cash.", with a Book a demo button at the foot of the copy, level with the bottom of the drawing, a honeycomb of hex prisms in the plate style, the sand plates each with their own top (checker diamonds, hatching, a dotted inset with corner dots, a ticked rim, plain), each casting a hard shadow on the floor that runs out from its base, longer the taller it is; each plate shows only its amount, in Geist semibold (the figure's aria-label names the types), in a second SVG over the drawing so the shadows stay off the type. The first time it comes into view the prisms rise out of the floor, shortest first, their shadows stretching with them and their figures counting up from $0: each prism is a `.pl-rise` group clipped to its own outline, its shadow keeps `data-base` and `data-fall`, and its label is the `.pl-label` with the same `data-cell`, all driven by `script3.js`), the proof strip from `index.html` (a band of `assets/connect-chapel.jpg` (a brand book photo) under the same ink wash as the call to action, the chips and logo tiles dark panels that softly blur the photo behind them, with a film grain (`--grain`) like the photo's, with the 12px strip of 45° lines above and below it), then the solution ("Agents do the work. You approve the cash.", `#solutions`): an isometric stream of disputes on a hex floor (case, retailer and type, a pointed tag: Filed, In review, or the cash in vermilion, then the PO and the date opened) with one matched deduction raised off it, beside the four steps. From Recover on the stream slides on in an endless loop without stopping (it pauses only out of view): each Filed dispute turns into its cash as it passes in front of the panel, and rows come in at the bottom and leave at the top a part at a time (case, retailer, tag, PO, then date, each fading and drifting a few pixels; `--seen-0` to `--seen-4` set by `script3.js`). The sections on paper (the problem, the twist, the call to action and the footer) have a hairline above them with a 12px strip of fine 45° lines under it. The solution plays once the first time it comes into view (`script3.js` adds `.is-armed`, then `.is-in` on each part): the disputes lay down (Connect), the panel rises and its lines match (Recover), the dispute is filed (Approve), then a solid 3D block of vermilion cash (`.sa-cashbox`, CSS faces; its top is a bill drawn in inline SVG, a lighter panel with notched corners, a $ in a circle and bars and a dot either side, no figure on it; no opacity on the box itself or it flattens) rises onto the panel and keeps bobbing (Earn); the step list lights up as it goes. Without the script or with reduced motion it shows finished. The ledger is a fixed-size HTML stage (`[data-fit]`) that `script3.js` scales to fit. Then the twist (`.twist`, `#put-it-to-work`, from the canvas design "Twist 2 Two Piles"): "Same cash, two places. Only one of them pays.", the same $742,180 left in the operating account at 0.1% (+$742 a year) beside Cypress treasury at 4.1% (+$30,429, in vermilion), each an isometric pile of banded cash in inline SVG with its year's interest on top; one column on phones. Then the final call to action (`.cta`, `#book-a-demo`, from the canvas design "Final CTA 1C Full Photo"): `assets/recover-lavender.jpg` (the brand book's lavender field) across the whole section under the strip, beneath an ink wash, with "Get back what retailers owe you. Then put it to work." in the serif, one line and the two buttons (Book a demo with no arrow; Calculate earnings as the white `.button-card`) centred on it in paper. Last, the footer (`.foot`, beside the sidebar, from the canvas design "Footer F Simple"): the logo and an about line on the left, three link groups on the right (Product, Company, Follow), a hairline row with the copyright and Privacy and Terms, then "cypress" in fine vermilion lines as wide as the footer, bleeding off both sides, cut off at the bottom and fading into the paper toward it (a mask on `.foot-mark`); it is sized in `cqi`, so it crops the same at every width. Below 1200px the links go under the brand; on phones they wrap. It shares `assets/`. New work goes in these three files. |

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

- Work only in `index.html`, `style.css`, `script.js`, `index2.html`, `style2.css`, `script2.js`, `index3.html`, `style3.css`, `script3.js` and `assets/`. Keep the repository to these files plus this one; don't add build tools, config files or folders.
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
