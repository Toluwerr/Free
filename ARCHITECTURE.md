# Architecture

## Source modules

| Module | Responsibility | Allowed internal dependencies |
| --- | --- | --- |
| core | Element contracts, composition, property updates and lifecycle | utils |
| theme | Fixed design tokens and scoped inheritance | core, utils |
| layout | Containers, sizing, alignment and positioning | core, utils |
| motion | Animation scheduling and transitions | core, utils |
| interaction | Input events, focus and accessibility primitives | core, utils |
| components | Composable public UI elements | core, theme, layout, motion, interaction, utils |
| utils | Shared internal functions | None |

## Runtime boundary

The library depends on standard JavaScript, DOM and CSS capabilities rather than host-specific application or loading APIs. Distribution loading is independent of mounting and component ownership. Host-specific adapters are not part of the core architecture. Component-specific native API requirements are documented separately.

## Module boundaries

- Each public module owns its entry point and exports only its supported interface.
- The root entry point aggregates public modules. Internal modules must not import from the root.
- Cross-module imports use the target module's entry point. Private implementation files remain local to their owning module.
- Dependencies follow the table. Circular imports are prohibited.
- Shared utilities must not depend on public modules or maintain application state.
- Importing a module must not mount elements, attach global listeners, inject styles or modify the host document.
- Instances own their state and resources. No shared mutable application singleton is required.
- Prefer native DOM and CSS primitives. Add abstractions only when they serve a defined requirement.

## Public entry points

The source root is `src/index.ts`. Public module entry points are `src/core/index.ts`, `src/theme/index.ts`, `src/layout/index.ts`, `src/motion/index.ts`, `src/interaction/index.ts` and `src/components/index.ts`.

The build will expose the root and corresponding package subpaths. Internal utilities are not public exports. The standalone browser bundle will expose the root interface. Package export mappings and bundle generation are configured in package.json and scripts/build.mjs.

The core module exports managed element creation, explicit native HTML element adoption, root creation and associated types. One active managed handle per native element is enforced within a library instance. Adoption preserves DOM identity and transfers ownership explicitly. The theme module exports immutable fixed design tokens, their type contract and scoped theme application. No consumer theme overrides or theme switching are supported. The layout module exports managed flex and grid containers and sizing operations. The interaction module exports pointer capture, local keyboard actions, focus restoration and managed non-modal overlays. Open overlays and modal dialogs share a document-scoped dismissal stack with listeners released when the stack empties. The interaction subpath exposes registerOverlay for component authors coordinating custom top-layer resources. The motion module exports a reversible transition primitive backed by native browser animations. The components module exports the shared component contract. Components extend existing managed handles rather than creating a second ownership tree. Individual component factories are added incrementally. Replace provisional wildcard re-exports with explicit named exports as public symbols are introduced.

## Scoped component styles

The core provides a low-level registerElementStyle helper for component authors. It retains one stylesheet per identical CSS string in each document or shadow root, tracks managed subtree transfers during append and detach, and releases the stylesheet when its last owner is disposed or transferred. It does not monitor arbitrary native DOM transfers. Fixed component selectors avoid styling unrelated host elements. Component factories do not expose style overrides; the helper does not define a theme API. Importing modules installs no styles.

## Bundled icon assets

Lucide static SVG assets are pinned as a build-time development dependency. The generator includes every upstream SVG filename and validates canonical coverage, deduplicates geometry and emits local TypeScript data. No icon package is needed at runtime. Distribution retains the upstream license separately.

## API naming

- `create` constructs an object or resource; `createRoot` creates and attaches an independent interface root.
- `append` adds a child and transfers managed ownership.
- `update` changes existing properties.
- `detach` removes an element without disposing it.
- `dispose` permanently releases managed resources.
- Use descriptive verbs and consistent type names. Avoid aliases for pre-release names unless compatibility requires them.

## Verification

The scaffold must pass strict TypeScript checking. Dependency rules are reviewed as modules gain implementation; automated enforcement is not yet configured.
