# Bundle Builder

A four-step builder for a home security system, with a live review of the bundle.
Built from the EcomExperts take-home brief and Figma file.

## Run it

Needs Node 22.18 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

That is enough for the page: without the backend it reads `shared/data/bundle.json` and saves in the
browser. For a production build use `npm run build && npm start`.

### With the backend

```bash
cd backend
npx create-db@latest create --env .env   # free Prisma Postgres, no account needed
npm run db:migrate                       # creates the tables
npm run db:seed                          # loads bundle.json into them
cd .. && npm run backend                 # http://localhost:4000, Swagger at /api-doc
```

The free database is deleted after a few days unless you claim it with the `CLAIM_URL` in `backend/.env`.
Any other Postgres works too: put its address in `DATABASE_URL`, see `backend/.env.example`.

### With Docker

```bash
docker compose up --build   # page on http://localhost:3000, API on http://localhost:4000
```

This starts Postgres, creates the tables, loads the catalog, then starts the API and the page. Saved data
stays between runs. `docker compose down -v` deletes it. `WEB_PORT` and `API_PORT` change the ports.

To deploy, build the two images from the repository root and set their addresses when they start:

| Image | Build | Set |
| --- | --- | --- |
| Page | `docker build -t bundle-builder-web .` | `API_URL` |
| API | `docker build -f backend/Dockerfile -t bundle-builder-api .` | `DATABASE_URL` |

Before the first start, and after a new migration, run the API image once with
`sh -c "node dist/migrate && node dist/seed"`. Both images run as a non-root user, have a health check and
hold no source code or development packages.

### Checks

`npm test`, `npm run lint` and `npm run typecheck` check the page. Add `-w backend` for the API. Its
tests run on an in-memory Postgres, so they need no database. After editing `shared/src`, run
`npm run build -w shared` so both sides see the change.

## How it is built

- **Page** (`src/`): Next.js, React and TypeScript. Tailwind holds the design tokens, CSS Modules hold
  component styles. One reducer stores quantities per colour; counters, review lines and totals are
  calculated from it.
- **API** (`backend/`): NestJS 12, Drizzle and Prisma Postgres.
- **Shared** (`shared/`): an npm package both sides install. It has the zod schemas, the types that come
  from them, and the price calculation. Zod follows Standard Schema, so Nest uses the same schemas to
  check requests, shape responses and write the Swagger page. The page uses them to check answers.
- `shared/data/bundle.json` holds the steps, products, prices and starting bundle. Adding a product means
  adding data, not markup.

The folder rules of both sides are in [docs/architecture.md](docs/architecture.md), and lint enforces them.

## Decisions

- **Font.** The design uses Gilroy (and TT Norms Pro on one button), which are paid fonts. The page
  uses Urbanist, a free font scaled and spaced to sit where the design's text sits. The letter shapes
  still differ. To use Gilroy, add its files in `src/styles/fonts.ts` and set the `--fit-*` values in
  `src/styles/tokens.css` to 0.
- **Match with the design.** Cards, buttons, images and lines were compared with the Figma frame at 1440px.
  Outside the text, 0.03% of the pixels differ visibly, all on the edges of images, icons and lines. The text
  cannot match exactly without Gilroy: most lines are within 2px of the design's width, a few are 3 to 6px off.
- **Two prices for Cam Pan v3.** The card says $34.98 but the review charges $47.98 for two. Both are
  kept, as `price` and `bundlePrice`, so the page matches the design and the total is $187.89.
- **Card spacing.** A few cards differ by some pixels in the design. Those values are in the data
  (`cardLayout`), so one card component covers all of them.
- **Phone.** The phone frame shows every step closed. Step 1 still starts open, as the brief asks.
  That frame also points the arrows of closed steps 2 and 4 up. Here an arrow points up only when open.
- **Next button.** The desktop frame says "Choose your plan" and the tablet frame says "Choose your
  sensors". It always names the real next step.
- **Tablet.** The five-in-a-row frame is a suggested tablet layout, so it is used below 1240px.
- **Steps 2 to 4** have no open design. They use the same card.
- **Saving** writes to `localStorage` first, and a reload always shows that copy, so it works offline. With
  the backend on, the bundle is also saved there. The page reads it only if the browser's copy is unreadable.
- **Colour names in the review.** The design writes "Wyze Cam v4" with no colour, so the first colour alone
  shows no name. The colour is named when it is another one, or when several are chosen.
- **Checkout** is priced again by the server. Prices in the request are ignored.
- **Shipping** is free and is not counted in the savings, as in the design.
- **Financing** keeps the design's ratio to the total ($19.19 a month for $187.89).

## Not finished

- Without the backend, saving and checkout still work, but the browser console shows their failed API calls.
- The tests cover the state, prices and saving, not the React components. Those were checked
  with a browser script that is not in the repository.
- Checkout stores an order and shows its number. There is no payment.
- There are no user accounts. Whoever has the id of a saved bundle can open it.
- "Learn More" opens wyze.com, because the design gives no product links.
