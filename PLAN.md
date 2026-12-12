# Development Plan

## Scope

Develop a general-purpose, framework-independent JavaScript UI library for environments that provide the required DOM, JavaScript and CSS capabilities. Support standalone elements, composed interfaces and complete applications without imposing a layout or application structure.

## Design direction

- Quiet, understated appearance with predominantly opaque surfaces.
- Cream surfaces, muted orange accents and deep brown text. Initial palette: `#F5EFE4`, `#EAE1D3`, `#DED5C7`, `#CA7438`, `#362D24`. Refine for contrast and interaction states.
- DM Sans with a system font fallback.
- Adaptive corner radii based on element size and nesting.
- Equal support for shared, individual, nested and transparent surfaces.
- One fixed visual system with no consumer theme overrides or theme switching. Preserve flexible composition, sizing and behavior.

## Technical approach

Use modular TypeScript source and native CSS. Use esbuild for distribution, Vitest for unit tests and Playwright for browser tests. Development tools must not become runtime dependencies. Produce standalone browser and ES module builds with TypeScript declarations. Keep the package private until its name and release policy are settled.

## Implementation

### 1. Project foundation
- [x] 1.1 Initialize the package, TypeScript configuration and development dependencies. Verify the local toolchain.
- [x] 1.2 Define module boundaries, public exports and internal dependency rules.
- [x] 1.3 Implement the core element, composition, update and lifecycle contracts.
- [x] 1.4 Implement independent mounting and optional style isolation.
- [x] 1.5 Configure bundling, declaration generation and test execution.
- [x] 1.6 Verify the core in a real document. Defer full distribution and integration verification to Stage 5.

### 2. Visual foundation
- [x] 2.1 Define semantic color, typography, spacing, sizing, radius and elevation tokens.
- [x] 2.2 Define hover, focus, pressed, selected, disabled and invalid states.
- [x] 2.3 Establish fixed theme application, scoped inheritance and contrast requirements.
- [x] 2.4 Create a browser-based design preview for review.

### 3. Layout and interaction
- [x] 3.1 Implement composable containers, alignment, spacing, sizing and responsive behavior.
- [x] 3.2 Establish pointer, keyboard, touch and focus handling.
- [x] 3.3 Implement interruptible transitions, reversible animations and motion preferences.
- [x] 3.4 Establish overlay positioning, stacking and dismissal.

### 4. Component system
- [x] 4.1 Define the shared component contract and initial inventory.
- [x] 4.2 Implement surfaces: Surface, Card, Section, Panel.
  - [x] 4.2.1 Surface
  - [x] 4.2.2 Card
  - [x] 4.2.3 Section
  - [x] 4.2.4 Panel
- [x] 4.3 Implement structures: Toolbar, Sidebar, Split View, Accordion, Scroll Area.
  - [x] 4.3.1 Toolbar
  - [x] 4.3.2 Sidebar
  - [x] 4.3.3 Split View
  - [x] 4.3.4 Accordion
  - [x] 4.3.5 Scroll Area
- [x] 4.4 Implement content: Text, Icon, Image, List, Table, Tree View, Divider.
  - [x] 4.4.1 Text
  - [x] 4.4.2 Icon
  - [x] 4.4.3 Image
  - [x] 4.4.4 List
  - [x] 4.4.5 Table
  - [x] 4.4.6 Tree View
  - [x] 4.4.7 Divider
- [x] 4.5 Implement controls: Button, Icon Button, Input, Textarea, Toggle, Checkbox, Radio Group, Slider, Select, Combobox.
  - [x] 4.5.1 Button
  - [x] 4.5.2 Icon Button
  - [x] 4.5.3 Input
  - [x] 4.5.4 Textarea
  - [x] 4.5.5 Toggle
  - [x] 4.5.6 Checkbox
  - [x] 4.5.7 Radio Group
  - [x] 4.5.8 Slider
  - [x] 4.5.9 Select
  - [x] 4.5.10 Combobox
- [x] 4.6 Implement navigation: Tabs, Segmented Control, Breadcrumb, Pagination.
  - [x] 4.6.1 Tabs
  - [x] 4.6.2 Segmented Control
  - [x] 4.6.3 Breadcrumb
  - [x] 4.6.4 Pagination
- [x] 4.7 Implement overlays: Popover, Context Menu, Dialog, Tooltip, Drawer.
  - [x] 4.7.1 Popover
  - [x] 4.7.2 Context Menu
  - [x] 4.7.3 Dialog
  - [x] 4.7.4 Tooltip
  - [x] 4.7.5 Drawer
- [x] 4.8 Implement feedback: Progress Bar, Spinner, Notification, Skeleton.
  - [x] 4.8.1 Progress Bar
  - [x] 4.8.2 Spinner
  - [x] 4.8.3 Notification
  - [x] 4.8.4 Skeleton
- [x] 4.9 Review composition across component groups and complete component documentation.

Document public properties, accessibility and behavior during each implementation step. Review individual components incrementally rather than treating a group as a single implementation batch. The initial inventory contains 39 components; avoid redundant wrappers and revisit overlapping contracts during implementation.

### 5. Integration and extensibility
- [x] 5.1 Verify distribution and loading compatibility.
  - [x] 5.1.1 Verify standalone and ES module distribution loading.
  - [x] 5.1.2 Verify initialization in an existing document.
- [x] 5.2 Support existing DOM content and custom components using the fixed visual system.
- [x] 5.3 Document runtime requirements, browser capability limits and applicable security policies.
- [x] 5.4 Verify multiple independent instances, dynamic mounting and complete removal.

### 6. Validation and release
- [x] 6.1 Validate browser compatibility, mobile layouts, keyboard navigation and accessibility.
  - [x] 6.1.1 Run cross-engine regression validation.
  - [x] 6.1.2 Validate responsive layouts and touch interaction.
  - [x] 6.1.3 Review keyboard navigation, accessible semantics and contrast.
  - [x] 6.1.4 Resolve nested modal overlay composition.
- [x] 6.2 Test animation interruption, repeated mounting, cleanup and rendering performance.
- [x] 6.3 Review bundle size, dependencies and distribution formats.
- [x] 6.4 Finalize API documentation, examples and versioned builds.

### 7. Hosted distribution and independent examples
- [x] 7.1 Review existing hosting and establish the distribution URL structure, version policy and deployment ownership.
- [x] 7.2 Publish verified standalone and ES module builds through static HTTPS hosting, preserving complete module chunks and upstream license notices.
- [x] 7.3 Add stable versioned URLs and a latest-build alias. Ensure failed verification cannot replace a working hosted build and avoid overwriting previously published versioned assets.
- [x] 7.4 Update primary HTML examples to reference the hosted distribution. Keep source examples readable and provide separately generated, optional self-contained offline HTML files.
- [x] 7.5 Verify independently downloaded HTML, cross-origin script and module loading, MIME types, error reporting, and offline examples. Test against the actual deployed distribution as well as the build output.
- [x] 7.6 Document hosted integration, version selection, caching behavior, updates and offline usage. Retain the framework-independent API and zero runtime package dependencies.

### 8. Component expansion
- [x] 8.1 Foundational batch: action groups, asynchronous actions, clipboard, history controls, disclosure, numeric stepper, badges, alerts, description lists and text counters.
- [ ] 8.2 Additional straightforward components, consolidated by behavior.
  - [x] 8.2.1 Text entry, download, scroll controls, empty states, avatars, color swatches, checklists and stopwatch.
  - [ ] 8.2.2 File selection and drop, form composition, color selection, circular progress, ratings, selection summaries and countdown.
- [ ] 8.3 Review larger subsystems and module boundaries before implementation.

The expansion target is more than 500 meaningful additions, not a mandatory count of variants. Avoid overlapping APIs, preserve the fixed visual system and implement complete functionality in reviewed batches.

## Development procedure

Do not include code comments in project source, styles, scripts, tests or configuration. Use descriptive names and clear structure. Keep explanations in separate documentation.

Complete and validate each numbered step before advancing. Do not begin the next step until the current step has been reviewed. Maintain this plan as the project reference. Update checked items only after verification, record changes to accepted requirements, and document unresolved decisions before implementation. Do not introduce features or architectural complexity without a defined purpose. Add tests for substantive behavior and regression risks; avoid redundant or trivial test cases.

## Current status

Stage 1.1 is complete. Local typechecking passed, and GitHub Actions run 48707645324 verified dependency installation and toolchain execution. Stage 1.2 is complete. Module entry points and dependency rules are defined in ARCHITECTURE.md; the scaffold passed strict local TypeScript checking. Stage 1.3 is complete. GitHub Actions run 48708385673 passed strict TypeScript verification and all four core browser tests. Stage 1.4 is complete. GitHub Actions run 48708772524 passed all eight browser tests and strict TypeScript verification. The public mounting factory has been renamed to createRoot. Stage 1.5 is complete. GitHub Actions run 48709358269 passed build, declaration, export and browser verification. Stage 1.6 is complete for HTML: a local Chromium preview using TypeScript-compiled ES modules verified element creation, isolated mounting, input-driven updates, disposal and preservation of host content. Module resources were embedded as data URLs because HTTP navigation is restricted in the local environment. Full distribution and existing-document integration are deferred to Stage 5. The preview is not committed. Stage 2.1 is complete. GitHub Actions run 48710207387 passed build and regression verification. Stage 2.2 is complete. GitHub Actions run 48710542599 passed build and regression verification. Stage 2.3 is complete. GitHub Actions run 48710820600 passed build and browser verification. Consumer theme overrides are excluded. Stage 2.4 is complete and the visual direction is approved. A local Chromium HTML preview using compiled library modules and temporary token-based CSS rendered the visual system; four preview interactions passed. The system font fallback was used because DM Sans is not installed locally. Preview files are not committed. Stage 3.1 is complete. GitHub Actions run 48711574626 passed build and browser verification. Stage 3.2 is complete. GitHub Actions run 48712092072 passed build and browser verification. Stage 3.3 is complete. GitHub Actions run 48712573431 passed build and browser verification. Stage 3.4 is complete. GitHub Actions run 48712887573 passed build and browser verification. Stage 4.1 is complete. GitHub Actions run 48890452150 passed build and browser verification. Stage 4.2.1 is complete. GitHub Actions run 48890734966 passed build and browser verification. Stage 4.2.2 is complete. GitHub Actions run 48890978299 passed build and browser verification. Stage 4.2.3 is complete. GitHub Actions run 48891225736 passed build and browser verification. Stage 4.2 is complete. GitHub Actions run 48891565314 passed Panel build and browser verification. Stage 4.3.1 is complete. GitHub Actions run 48891817669 passed build and browser verification. Stage 4.3.2 is complete. GitHub Actions run 48892079240 passed build and browser verification. Stage 4.3.3 is complete. GitHub Actions run 48892347436 passed build and browser verification. Stage 4.3.4 is complete. GitHub Actions run 48892836472 passed build and browser verification. Stage 4.3 is complete. GitHub Actions run 48893046965 passed Scroll Area build and browser verification. Stage 4.4.1 is complete. GitHub Actions run 48893444418 passed build and browser verification. Stage 4.4.2 is complete. GitHub Actions run 48893962840 passed complete catalog, build and browser verification. Stage 4.4.3 is complete. GitHub Actions run 48894181388 passed build and browser verification. Stage 4.4.4 is complete. GitHub Actions run 48894520965 passed build and browser verification. Stage 4.4.5 is complete. GitHub Actions run 48894763622 passed build and browser verification. Stage 4.4.6 is complete. GitHub Actions run 48895034442 passed build and browser verification. Stage 4.4 is complete. GitHub Actions run 48895257005 passed Divider build and browser regression verification. Stage 4.5.1 is complete. GitHub Actions run 48895858623 passed build and browser verification. Stage 4.5.2 is complete. GitHub Actions run 48896885411 passed build and browser verification. Stage 4.5.3 is complete. GitHub Actions run 48898326252 passed build and corrected browser verification. Stage 4.5.4 is complete. GitHub Actions run 48898560795 passed build and browser verification. Stage 4.5.5 is complete. GitHub Actions run 48898767158 passed build and browser verification. Stage 4.5.6 is complete. GitHub Actions run 48899114947 passed build and browser verification. Stage 4.5.7 is complete. GitHub Actions run 48899566143 passed build and browser verification. Stage 4.5.8 is complete. GitHub Actions run 48899942332 passed build and browser verification. Stage 4.5.9 is complete. GitHub Actions run 48902184470 passed build and browser verification. Stage 4.5 is complete. GitHub Actions run 48903609780 passed Combobox build and browser verification. Stage 4.6.1 is complete. GitHub Actions run 48904767697 passed build and browser verification. Stage 4.6.2 is complete. GitHub Actions run 48905294092 passed build and corrected browser verification. Stage 4.6.3 is complete. GitHub Actions run 48905470663 passed build and browser verification. Stage 4.6 is complete. GitHub Actions run 48906174597 passed Pagination build and browser verification. Stage 4.7.1 is complete. GitHub Actions run 48909035479 passed build and browser verification. Stage 4.7.2 is complete. GitHub Actions run 48909295176 passed build and browser verification. Stage 4.7.3 is complete. GitHub Actions run 48911714313 passed build and browser verification. Stage 4.7.4 is complete. GitHub Actions run 48911907306 passed build and browser verification. Stage 4.7 is complete. GitHub Actions run 48912210322 passed Drawer build and browser verification. Stage 4.8.1 is complete. GitHub Actions run 48912390242 passed build and browser verification. Stage 4.8.2 is complete. GitHub Actions run 48913418303 passed build and browser verification. Stage 4.8.3 is complete. GitHub Actions run 48913740178 passed build and browser verification. Stage 4.8 is complete. GitHub Actions run 48915239682 passed Skeleton build and browser verification, completing all 39 individual components. Stage 4 is complete. GitHub Actions run 48915573895 passed composition regression and distribution verification. Stage 5.1 is complete. GitHub Actions runs 48915885898 and 48916029525 passed distribution loading, existing-document initialization, component interaction and removal verification. Stage 5 is defined by runtime capabilities and integration contracts rather than individual host environments. Stage 5.2 is complete. GitHub Actions run 48916824642 passed native adoption and composition regression verification. Stage 5.3 is complete. GitHub Actions run 48917083513 passed runtime capability and document-context verification. Stage 5 is complete. GitHub Actions run 48917288351 passed independent instance and lifecycle verification. Stage 6.1.1 is in progress. The release-validation matrix runs the existing regression suite across Chromium, Firefox and WebKit, including a portable existing-document initialization test. Initial cross-engine run 48918212896 passed all 63 tests in Chromium and WebKit; Firefox passed 61 of 63, with failures in popover interaction and context menu positioning. Shared overlay sizing now uses explicit intrinsic dimensions and a stable measurement origin before final placement. Existing regression expectations are retained and failure diagnostics are improved. Run 48918595816 reproduced both Firefox failures and confirmed unexpectedly constrained overlay geometry. Viewport measurement now uses the appropriate viewport element for the document compatibility mode, with a window dimension fallback. A focused standards-mode and quirks-mode regression is added. Run 48918966097 passed all 64 tests in each of Chromium, Firefox and WebKit, completing Stage 6.1.1. Stage 6.1.2 is complete. Run 48919729106 passed responsive and touch-enabled regression verification in all three engines. Stage 6.1.3 is in progress. The fixed palette receives a small strong-boundary contrast correction and focused contrast assertions. Composed keyboard coverage checks sequential focus, disabled control exclusion, invalid-state focus visibility and switch activation. Run 48919984250 passed keyboard and contrast verification on all three engines, completing Stage 6.1.3. Full assistive-technology and contextual accessibility review remain outside the verified scope. Stage 6.1.4 is in progress. Anchored overlays participate in the enclosing native modal subtree while retaining managed root ownership, close with their enclosing modal, and avoid cascading backdrop dismissal. Run 48920242930 passed nested interaction and lifecycle verification on all three engines, completing Stage 6.1. Stage 6.2 is in progress. Transition completion semantics are corrected for repeated endpoint requests. A composed rendering benchmark records median mount, update and disposal times across repeated cycles and checks managed resource cleanup. Run 48920649134 passed 69 browser tests per engine and both unit tests. Median mount/update/disposal times for 100 cards were 8.8/1.1/1.7 ms in Chromium, 21/2/2 ms in Firefox and 13/2/2 ms in WebKit. Stage 6.2 is complete. Stage 6.3 is in progress. ES module builds use full minification; distribution reporting measures raw, gzip and Brotli sizes and build verification checks complete public export parity and absence of runtime dependencies. The full icon catalog and existing distribution formats are retained. Run 48920910212 passed all 69 browser tests per engine and distribution verification. The standalone JavaScript is 466348 bytes raw, 110858 gzip and 90850 Brotli; the 13 ES module outputs total 468814 raw, 114103 gzip and 93265 Brotli. Stage 6.3 is complete. Stage 6.4 is in progress. The repository is named Oranges, the initial internal package version is 0.1.0-alpha.1, and the package identifier remains provisional and private. The README indexes the public API reference, documentation reflects the verified scope, and a gated workflow produces a versioned build artifact after all matrix jobs pass. Run 48921190662 passed all browser jobs and produced the initial versioned artifact. Three HTML examples are added with user approval, covering standalone loading, a composed workspace, and a component showcase. Run 48921644035 passed all three browser jobs, example interactions and versioned artifact production. Screenshot artifact 16593941708 and build artifact 16593229553 are available. Stage 6.4 is complete. The user clarified that primary examples must load a reusable externally hosted distribution without embedding it or requiring a local build. Self-contained examples are retained as an optional offline output to be generated separately. Stage 7.1 is complete as a hosting design review. The public repository has GitHub Pages enabled and main is its only existing branch. The proposed HTTPS URL structure, immutable version policy, latest alias, persistent distribution archive and verified Actions deployment ownership are documented in docs/hosting.md. The Pages publishing-source setting and live endpoint availability remain unconfirmed; Stage 7.2 is in progress. The verified build artifact feeds a gated Pages deployment job. The staging script preserves earlier version directories, rejects changed bytes at an existing version, writes the latest copy and a small distribution index. The archive is a separate distribution branch, updated without force pushes. Run 48922704952 completed all verification jobs, archived the initial build and successfully deployed GitHub Pages at https://toluwerr.github.io/Oranges/. Stage 7.2 is complete. The distribution branch contains 82 files in the pinned version and identical latest copies. Stage 7.3 is in progress. The publish workflow now verifies deployed version metadata, JavaScript MIME types and byte equality for all current pinned and latest JavaScript files. The live HTTP verification remains pending. Stage 7.4 implementation has begun with user approval: all primary examples reference the hosted standalone URL, retain visible loading and error states, and use the same component API. The archive generates separate self-contained offline copies with the full icon license and links both example forms from its index. Pre-deployment example regression tests use the current compiled script at the intended hosted request URL. Runs 48923256167 and 48923535104 successfully verified 29 live hosted files, completing Stage 7.3. Run 48923535104 passed the pre-deployment example tests and published all six example pages, completing Stage 7.4. Stage 7.5 is in progress. A separate post-deployment browser matrix downloads the live primary and offline examples to independent directories, exercises their controls, checks offline execution without network requests, and verifies cross-origin pinned ES module loading and shared module identity. Run 48924029108 passed all 21 post-deployment browser tests, including the six downloaded example variants in each engine and cross-origin module loading. Stage 7.5 is complete. Stage 7.6 is complete: the README starts with hosted HTML usage, links live and offline examples, and the hosting and integration references explain version pinning, module identity, caching, loading failures, and release constraints. Stage 7 is complete. The library remains a pre-release; registry publication, stable API policy, project licensing, physical-device and assistive-technology validation remain open.

Stage 8.1 implements ten additional component factories, reuses the button and task-control implementations, consolidates character and word counters, and combines numeric increment controls with a native number field. Version 0.1.0-alpha.2 is prepared. Run 48934940853 passed all build, browser, deployment and hosted verification jobs. Version 0.1.0-alpha.2 is published; Stage 8.1 is complete.

Stage 8.2.1 adds ten independent components with shared field, button, task and avatar implementations. Version 0.1.0-alpha.3 is prepared with 59 total factories. Run 48935590100 passed every verification and deployment job. Version 0.1.0-alpha.3 is published; Stage 8.2.1 is complete.

Stage 8.2.2 adds nine distinct component factories, for 68 total, and prepares version 0.1.0-alpha.4. File operations are consumer-controlled; rating and countdown support native keyboard controls and managed cleanup. Validation and deployment are pending.
