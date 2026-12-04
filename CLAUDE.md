# Cypress site: notes for agents

Read `README.md` first. It covers the product, the page structure, the build and the design rules.

## Working agreements

- Work in code. The page is `dark-grid.html`, with its styles and scripts in `src/` and the illustration generators in `scripts/`.
- Before changing a section, copy its current version into `archive/`, and never delete one. Update the section's HTML comment so it names where the earlier version went.
- After any change, run the full build:
  1. `node scripts/gen-hero-wire.mjs`
  2. `node scripts/gen-solutions-wire.mjs`
  3. `node scripts/gen-industries-wire.mjs`
  4. `npx tsc --noEmit -p .`
  5. `npm run build:site`
- Check visual changes by screenshotting the built `dist-site/dark-grid.html`.
- Follow the design rules in the README. In short:
  - Source Serif 4 in semibold, Geist for everything else.
  - The existing colours, with vermilion only for what is live.
  - Square corners.
  - Headlines of two lines at most.
  - Calm motion that respects reduced motion.
  - The nav only in the hero.
- Copy is short, plain and about retail. Every story maps to Connect, Recover, Approve, then put the cash to work in treasury products.
- Treat amounts, PO numbers and retailer cases as made up, and keep them believable.
