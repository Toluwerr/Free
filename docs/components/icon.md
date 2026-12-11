# Icon

`createIcon(options, ownerDocument?)` renders a Lucide icon as a native SVG inside a managed span.

```ts
const icon = createIcon({ name: "panel-left", size: "medium" });
icon.setProps({ name: "panel-right" });
root.append(icon);
```

The entire SVG distribution of lucide-static 1.31.0 is included at build time, including all shipped aliases. The generator checks every canonical name against the packaged SVG files, preserves every filename, deduplicates identical geometry and generates the IconName union for autocomplete. The readonly iconNames array exposes the complete supported catalog.

The name is required. Size accepts small, medium or large, defaulting to medium (16px). Tone accepts default, secondary, accent, danger or inherit. An empty label makes the icon decorative; a nonempty label supplies an accessible image name. Name, size, tone and label are updatable. Unknown icon names are rejected.

The registry is bundled with the ES modules and standalone browser build. No runtime package, remote asset request or CDN is required. The pinned upstream SVG distribution is a development dependency. Run npm run generate:icons to generate the source registry; npm typecheck and build lifecycle scripts generate it automatically. The generated source is not committed. The license supplied with the pinned package is copied into dist/LUCIDE-LICENSE.txt for redistribution alongside the bundles.

Upstream: https://lucide.dev/icons/
