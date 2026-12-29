# Bundle Builder

A four-step builder for a home security system, with a live review of the bundle.
Built from the EcomExperts take-home brief and Figma file.

## Run it

Needs Node 22.12 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

`npm run build && npm start` runs the production build. `npm test`, `npm run lint` and
`npm run typecheck` check the code.

## How it is built

- Next.js, React and TypeScript. Tailwind holds the design tokens, CSS Modules hold component styles.
- Feature folders. See [docs/architecture.md](docs/architecture.md).
- `src/features/bundle-builder/data/bundle.json` holds the steps, products, prices and starting
  bundle. Adding a product means adding data, not markup.
- State is one reducer that stores quantities per colour. Counters, review lines and totals are
  calculated from it. There is no backend; saving uses `localStorage`.

## Decisions

- **Font.** The design uses Gilroy (and TT Norms Pro on one button), which are paid fonts. The page
  uses Gilroy if the computer has it, otherwise Urbanist, a free font scaled to the same text width.
- **Two prices for Cam Pan v3.** The card says $34.98 but the review charges $47.98 for two. Both are
  kept, as `price` and `bundlePrice`, so the page matches the design and the total is $187.89.
- **Card spacing.** A few cards differ by some pixels in the design. Those values are in the data
  (`cardLayout`), so one card component covers all of them.
- **Phone.** The phone frame shows every step closed. Step 1 still starts open, as the brief asks.
- **Next button.** The desktop frame says "Choose your plan" and the tablet frame says "Choose your
  sensors". It always names the real next step.
- **Tablet.** The five-in-a-row frame is a suggested tablet layout, so it is used below 1240px.
- **Steps 2 to 4** have no open design. They use the same card.
- **Shipping** is free and is not counted in the savings, as in the design.
- **Financing** keeps the design's ratio to the total ($19.19 a month for $187.89).

## Not finished

- Checkout shows a confirmation only.
- "Learn More" opens wyze.com, because the design gives no product links.
