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

The build produces ES modules and declaration files in `dist/`, with shared chunks to preserve module identity across entry points. The standalone, minified `dist/browser.js` exposes the provisional `UI` global. It does not require a module loader. The package remains private until its name and release policy are settled.

The root and public module subpaths are available through package exports. Internal utilities are not exported. Generated files are not committed.

## Testing

Use unit tests for isolated logic with meaningful edge cases. Unit tests are optional until such logic exists. Browser tests exercise DOM behavior using the actual standalone bundle and load both distribution formats from HTTP-served HTML documents. Console-style loading is exercised through Chromium DevTools Protocol runtime evaluation. See [HTML integration](integration.md). The build smoke check verifies package exports, declaration files, module identity and the browser global. Avoid redundant tests for trivial wrappers or naming changes.

GitHub Actions runs typechecking, build verification and browser tests.
