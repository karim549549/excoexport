# bundle-builder-shared

What the Bundle Builder page and API both use.

| Import | Holds |
| --- | --- |
| `bundle-builder-shared/catalog` | schemas and types of the catalog and the bundle |
| `bundle-builder-shared/api` | schemas of requests and answers |
| `bundle-builder-shared/bundle` | quantity limits and checking a saved bundle |
| `bundle-builder-shared/pricing` | review lines and totals |
| `bundle-builder-shared/bundle.json` | the catalog data |

Inside this repository npm links the folder, so both apps always use the local copy.
To publish a new version: change `version`, then `npm publish -w shared`.
