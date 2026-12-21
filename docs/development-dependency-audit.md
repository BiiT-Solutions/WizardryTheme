# Development dependency audit

Review of `npm audit` on 21 December 2026 after the scoped updates in this
change: 16 moderate affected package entries, zero high or critical entries.
`npm audit --omit=dev` reports zero findings. Package entries in npm's summary
include parents that inherit a finding, not necessarily distinct advisories.

The following four sets of advisories account for the remaining entries:

| Dependency path | Remaining issue | Disposition |
| --- | --- | --- |
| Compodoc → Cheerio → `cheerio-select` / `css-select`; Storybook → `html-webpack-plugin` → `pretty-error` → `renderkid` → `css-select` | `css-what` 6 is affected by [selector injection](https://github.com/advisories/GHSA-4x64-245j-54h4) and [parser](https://github.com/advisories/GHSA-2xp8-p559-r942) / [serializer](https://github.com/advisories/GHSA-9j36-46c5-8qff) stack exhaustion. | Fixed `css-what` is 8.1.0; these parents require version 6. Do not silently force a major version: update the upstream consumers or verify a compatible replacement. Avoid passing untrusted selectors to development tools. |
| Compodoc → `glob` 13 | [Brace expansion in ignore patterns](https://github.com/advisories/GHSA-qxr8-q827-836c) and [absolute ignore-pattern handling](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g). | The fixed major is `glob` 15; Compodoc declares `^13`. Update Compodoc or validate migration before overriding. Use repository-controlled paths and patterns. |
| `glob` 13, Compodoc → `ts-morph` → `@ts-morph/common`, and Storybook → `fork-ts-checker-webpack-plugin` | `minimatch` 9/10 is affected by [glob expansion DoS](https://github.com/advisories/GHSA-g3hv-75wg-m249) and [escaping mismatch](https://github.com/advisories/GHSA-c859-jr93-m5j4). | The fixed major is `minimatch` 11. Update the parent packages or validate compatibility before overriding. Do not process attacker-controlled glob patterns. |
| Compodoc → `i18next` 25 | [Inherited built-in corruption via deep extension](https://github.com/advisories/GHSA-6jcc-5g8w-32mx). | Fixed in `i18next` 26.3.4; Compodoc pins version 25. Update Compodoc or validate the major upgrade before overriding. Do not feed untrusted translation objects to documentation generation. |

These are build and documentation dependencies. The production-only audit
result is not proof that all runtime risks are absent. Do not expose local
development servers to untrusted networks; run `npm ci --ignore-scripts` and
review new upstream versions and `npm audit` results before releasing.
