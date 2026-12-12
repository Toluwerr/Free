# Development

Use Node.js 22.12 or newer.

```sh
npm install
npm run typecheck
npm run build
npm run test:build
npx playwright install chromium
npm test
```

The build produces ES modules and declaration files in `dist/`, with shared chunks to preserve module identity across entry points. The standalone, minified `dist/browser.js` exposes the provisional `UI` global. It does not require a module loader. The initial internal version is 0.1.0-alpha.1. The package remains private and its package identifier is provisional.

The root and public module subpaths are available through package exports. Internal utilities are not exported. Generated files are not committed.

## Testing

Use unit tests for isolated logic with meaningful edge cases. Unit tests are optional until such logic exists. Browser tests exercise DOM behavior, both compiled distribution formats, initialization in an existing document and managed removal. See [Integration](integration.md). The build smoke check verifies package exports, declaration files, module identity and the browser global. Avoid redundant tests for trivial wrappers or naming changes.

GitHub Actions runs typechecking, build verification and the browser regression suite independently across Chromium, Firefox and WebKit. To run all three locally, install the corresponding Playwright browsers and use `npm run test:browser:all`. The ordinary browser test command retains the default Chromium run.

Responsive integration coverage uses touch-enabled browser contexts and narrow, wider portrait and landscape viewport sizes. It checks a composed interface rather than forcing an application-wide responsive layout. Emulation is not a substitute for physical-device testing.

The composed rendering benchmark mounts 100 cards with text and interactive buttons, forces a layout measurement, updates all labels through their controls and disposes the root. One warm-up and five measured cycles report median mount, update and disposal durations per engine. The regression checks resource ownership, stylesheet removal and preserved host content after every cycle. Timings are diagnostic rather than machine-independent pass thresholds; they do not measure frame rate, device-wide memory or garbage collection.

## Distribution size

Both ES module and standalone JavaScript outputs are minified. Shared module chunks preserve public export identity; the standalone script contains the full icon catalog and public API. The catalog deduplicates identical SVG geometry without removing aliases. Run `npm run report:size` after building to inspect raw, gzip and Brotli sizes for each script and aggregate sizes by distribution format. Aggregate compressed module sizes represent separate file compression, not the payload of every import. Size reporting runs in verification without a machine-dependent performance threshold. There are no runtime package dependencies.

## Versioned builds

After all browser matrix jobs pass, the workflow builds the current commit and uploads its complete distribution and documentation as a versioned workflow artifact. The artifact name includes the package version and commit SHA. It is not an npm publication or a stable release. Generated distribution files remain outside the source tree. Keep the standalone license notice and all ES module chunks when redistributing the build.

The pre-release version identifies the current API snapshot. A public package name, project licensing and stable release policy require separate decisions.

The HTML examples live in `examples/`. Browser verification loads each example against the compiled distribution and exercises its main interactions. Successful Chromium runs retain rendered example screenshots as a separate workflow artifact. The versioned build includes the example pages.

The hosted distribution and its deployment policy are defined in [Hosted distribution](hosting.md). Hosted publishing is separate from generating a versioned workflow artifact.

After Pages deployment, a separate browser matrix checks downloaded primary examples, offline examples and cross-origin ES module loading against the actual hosted release. HTTP verification compares deployed JavaScript bytes and MIME types with the archived build. The final hosted verification passed in run 48924029108. Increment the package version before publishing changed library bytes; unchanged library versions may be redeployed with updated examples and documentation.
