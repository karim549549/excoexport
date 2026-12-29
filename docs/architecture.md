# Architecture

Two apps and one package, in one repository (npm workspaces).

```
src/        the page
backend/    the API
shared/     schemas, types and prices both use
```

## Page

Feature folders (the [Bulletproof React](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md)
structure).

```
src/
  app/                        routes, layout and global CSS only
  components/ui/              small building blocks with no product knowledge (button, stepper, price)
  features/bundle-builder/
    api/                      calls to the backend
    components/               pieces of this feature, each with its own .module.css
    hooks/                    connects the model to React
    model/                    plain TypeScript: reducer, active colour, saving; no React
  lib/                        helpers used anywhere
  styles/tokens.css           colours, type, spacing and radii from Figma
```

- Imports go one way: `components/ui` and `lib` -> `features` -> `app`. ESLint enforces it.
- No `index.ts` files that only re-export. Import the file you need.
- Tailwind utilities for layout and spacing. A CSS Module next to the component for states and
  anything only that component needs. Both read the same tokens.
- Totals, counters and review lines are calculated from quantities, never stored.

## API

```
backend/src/
  common/                     technical pieces with no product knowledge: handler bases, error filter,
                              validation pipe, TransactionManager, Swagger decorators
  config/  database/  swagger/
  catalog/  saved-bundles/  orders/  health/
    <module>.controller.ts    routes and schemas, forwards to the service
    <module>.service.ts       the module's only public class
    orchestration/            one flow with several steps: checkout
    handlers/                 *-query.handler.ts (database), *-validation.handler.ts (business rules)
    policies/                 product rules with no I/O, such as pricing
```

A checkout goes: controller -> service -> orchestrator -> catalog service (validates) -> pricing policy ->
one transaction that writes the order and its lines through the query handler.

- A module is used through its service only. It exports nothing else.
- Only query handlers touch the database, and only `TransactionManager` opens a transaction.
- A query handler never decides that something is an error. A validation handler never reads data.
- An orchestrator has one method, `execute`, with the whole flow in it.
- Every request and response has a schema. Every error has the same body.

`backend/lint/architecture.mjs` turns these into lint errors that say what to do instead, and
`architecture.spec.mjs` breaks each rule on purpose to prove lint catches it.
