# Folder architecture

One page and one feature today, room for more later. So this uses feature folders (the
[Bulletproof React](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md)
layout), adapted to the Next.js App Router. Feature-Sliced Design was the other option: its extra
layers pay off with many features or teams, not here.

```
src/
  app/                        routes, layout and global CSS only
  components/ui/              small building blocks with no product knowledge (button, stepper, price)
  features/bundle-builder/
    components/               pieces of this feature, each with its own .module.css
    data/bundle.json          everything the page renders
    hooks/                    connects the model to React
    model/                    plain TypeScript: types, reducer, selectors, saving; no React
  lib/                        helpers used anywhere
  styles/tokens.css           colours, type, spacing and radii from Figma
```

Rules:

- Imports go one way: `components/ui` and `lib` -> `features` -> `app`. ESLint enforces it.
- No `index.ts` files that only re-export. Import the file you need.
- Tailwind utilities for layout and spacing. A CSS Module next to the component for states and
  anything only that component needs. Both read the same tokens.
- Totals, counters and review lines are calculated from quantities, never stored.
