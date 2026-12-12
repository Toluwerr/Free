# Hosted distribution

The hosted distribution is a reusable build of the library. Consumer HTML does not need a local copy of the source tree, a build tool or an embedded copy of the library.

## URL structure

The deployed public base URL is `https://toluwerr.github.io/Oranges/`. The hosted pre-release has passed HTTP and cross-origin browser verification.

| Path | Purpose |
| --- | --- |
| `latest/oranges.js` | Latest successfully published standalone script |
| `latest/index.js` | Latest ES module entry point |
| `versions/0.1.0-alpha.1/oranges.js` | Initial immutable standalone build |
| `versions/0.1.0-alpha.1/index.js` | Initial immutable ES module entry point |
| `examples/` | Hosted examples |
| `offline/` | Optional self-contained example files |

Each distribution directory retains its complete ES module tree, declarations, shared chunks and upstream license notice. The standalone script exposes the existing `UI` namespace. Hosting does not change the component API, design tokens or runtime dependencies.

Use a pinned version when reproducibility matters. The latest alias can change when a new version is successfully published; it is not an automatic update mechanism for interfaces that are already running. A published version must never be replaced with different bytes. Changes intended for publication require a new package version. The initial version is a pre-release.

## Deployment ownership

GitHub Pages is enabled on the public repository. The first Actions deployment completed successfully. The distribution archive contains identical versioned and latest files.

Use GitHub Actions as the Pages publishing source. The deployment job consumes the versioned artifact produced after the browser matrix passes. It stages standalone and ES module assets from that artifact, preserves immutable versions in the distribution branch and prepares the Pages site from the archived files. Keep generated distribution files outside the main source branch. The dedicated distribution branch preserves published assets across deployments; workflow artifacts alone are temporary and are not a permanent version archive. A rerun must have identical versioned files; changed library output requires a new version. The workflow uses no force pushes.

Serialize deployments to prevent concurrent publishing from losing earlier versions. Limit write permissions to the archive and deployment jobs. Deploy only the default branch and only after the browser matrix and distribution checks succeed. Do not publish the source tree, credentials, development dependencies or unrelated files.

The successful deployment confirms the current publishing configuration. If Pages is reconfigured in the future, select GitHub Actions under Settings, Pages, Build and deployment, Source.

## Validation

Verify the deployed URLs, JavaScript MIME types, complete relative module imports and cross-origin module requests. Open a separately downloaded HTML file in a browser with network access and verify that its controls work without a local build. Test an offline example with network access disabled. A missing or inaccessible hosted script must produce a visible loading error rather than a blank page.

The deployment workflow checks the version manifest and every JavaScript file in both the pinned version and latest directory against the staged bytes, including JavaScript MIME types. Bounded retries account for propagation. Cross-origin and independently downloaded example execution are separate browser checks. Runs 48923256167 and 48923535104 successfully verified 29 hosted files, including all current JavaScript files and the version manifest.

## Examples

The primary example files reference `https://toluwerr.github.io/Oranges/latest/oranges.js` directly. They do not embed the library and do not require the source tree or a local server. The loading status is removed after successful initialization; load and initialization errors remain visible. The staging script publishes the original HTML under `examples/` and generates independent copies under `offline/` with the compiled standalone script and icon license embedded. The deployment index links to both forms. Browser regression tests intercept the hosted script URL with the current verified build to validate example behavior before deployment. A separate post-deployment browser matrix downloads the actual published examples to temporary directories, executes the standalone script from the live host, checks offline copies with networking disabled, and imports the pinned ES module from a distinct origin. Run 48924029108 passed all seven post-deployment tests in each of Chromium, Firefox and WebKit. The tests used actual downloaded files and the deployed library, with no intercepted library requests.

## Standalone use

```html
<script src="https://toluwerr.github.io/Oranges/latest/oranges.js"></script>
<script>
  const root = UI.createRoot(document.body);
  UI.applyTheme(root);
  root.append(UI.createButton({ label: "Ready" }));
</script>
```

Load the script before using `UI` and initialize after the mount target exists. The script can be used independently of the example files. For a fixed release, substitute `https://toluwerr.github.io/Oranges/versions/0.1.0-alpha.1/oranges.js`.

## ES modules

```html
<script type="module">
  import { createRoot, applyTheme, createButton } from "https://toluwerr.github.io/Oranges/versions/0.1.0-alpha.1/index.js";

  const root = createRoot(document.body);
  applyTheme(root);
  root.append(createButton({ label: "Ready" }));
</script>
```

Use one version directory consistently for every entry point in a composition. The hosted version also exposes the core, theme, layout, motion, interaction and components module entry points within that directory. Shared chunks are loaded by relative imports. Do not mix handles from the standalone and ES module builds or separately loaded copies.

## Updates and caching

The latest URL resolves to the current deployed release, subject to browser and hosting cache behavior. A normal page reload can retrieve an updated build once cached responses expire or are revalidated. It does not automatically replace an already running library instance. There is no custom cache-busting loader or forced refresh. A pinned URL avoids unintended API changes; move to a newer version explicitly when ready. The version.json endpoint identifies the current deployed version.

## Independent and offline files

Download the HTML source from the repository or save the original hosted HTML response. Opening the primary file requires network access to the hosted script and compatible DOM, JavaScript and CSS capabilities. The offline links on the [distribution index](https://toluwerr.github.io/Oranges/) provide complete HTML documents with the library embedded. Save the original file rather than a rendered-page snapshot. Offline copies represent the version used when generated and do not update automatically.

If an example fails to initialize, its visible status reports the error. Check connectivity, script loading policies and runtime capabilities. The library does not bypass host restrictions.

The verified browser matrix is not a guarantee for every device, browser version or host configuration. Physical-device and assistive-technology validation remain incomplete.
