# Theme

## Design tokens

The theme module exports `defaultTokens` and `ThemeTokens`. The fixed design tokens are immutable CSS values grouped by purpose. They are reference values, not a theme configuration interface. Importing them has no effect on the document.

| Group | Responsibility |
| --- | --- |
| color | Surfaces, text, boundaries, accent and error colors |
| state | Interactive surface, text, border and focus values |
| typography | Font family, text sizes, weights and line heights |
| space | Padding, gaps and margins |
| size | Control heights and icon sizes |
| radius | Shape and corner geometry |
| elevation | Shadows for elevated surfaces |

The default palette uses cream surfaces and muted orange. The original orange reference is retained as a design reference; the functional accent is darker to provide stronger contrast with light text. Use accentText for orange text on the standard light surfaces. The regular border is decorative; use borderStrong where a visible control boundary is required. Transparent surfaces inherit the surrounding background and must be checked in context.

DM Sans is the preferred font, with a system fallback. Font delivery will be defined separately; the token does not load a remote font.

## Geometry

Use smaller radii for smaller controls and larger radii for larger containers. Where concentric rounded surfaces are appropriate, the inner radius is the outer radius minus the inset, clamped at zero. This is guidance for later components, not a mandatory layout or a runtime constraint. Full rounding is reserved for elements whose shape requires it.

Shared, individual, nested and transparent surfaces are equally supported. Shadows express elevation, not mandatory decoration. Control heights are visual defaults, not maximum touch target sizes; interactive components must provide adequate hit areas.

## Interaction states

| State | Treatment |
| --- | --- |
| Hover | Subtle tonal change on neutral surfaces; darker fill on accent controls |
| Pressed | Stronger tonal change while an action is being activated |
| Selected | Warm tinted surface and accent text; a persistent state rather than a pressed effect |
| Focus | Visible outline using focusRing, focusWidth and focusOffset |
| Disabled | Muted surface and text without hover or pressed feedback |
| Invalid | Error border and text; tinted surface where useful |

Prefer native `:hover`, `:active` and `:focus-visible` selectors. Apply hover feedback only where the input device supports hover. Use native disabled behavior when available; custom controls must implement equivalent keyboard and pointer behavior. Represent selection and validation through the appropriate native state or ARIA attributes as well as visual styling.

Focus remains visible when combined with selection or invalid states. Selection and invalid states persist after pointer release. Disabled controls suppress activation and transient feedback. Invalid and selected states must not rely on color alone. Components may combine states according to their semantics; a universal state machine is not required.

The state tokens define appearance, not event handling. Components consume them through scoped CSS selectors without a separate JavaScript hover tracker. Managed composition transfers the stylesheet with the component and releases unused styles on disposal. Animation timing and interruption behavior belong to the motion module.

## Theme application

`applyTheme(root)` applies the library's fixed text color and typography to an existing managed root. Descendants inherit these values through the DOM. Apply it after creating a root; it does not affect the host document or other roots.

```ts
import { createRoot, applyTheme } from "ui-library";

const root = createRoot(document.body, { isolate: true });
applyTheme(root);
```

There are no theme options, token overrides, custom palettes or theme switching APIs. Components consume the fixed token values directly rather than exposing CSS custom properties as customization hooks. Layout and composition remain independent of theme application. Applying the theme does not force an opaque background or a specific layout. Native DOM and CSS can still be modified by their owner; this is an API restriction, not a browser security boundary. Native form controls will receive explicit typography rules when components are implemented.

## Contrast

Target WCAG AA: 4.5:1 for normal text, 3:1 for large text and necessary control boundaries or focus indicators against adjacent surfaces. Decorative separators and disabled controls are not required to satisfy these thresholds. Check transparent surfaces and combined states in context. Regression checks cover primary, secondary and accent text on neutral and interactive surfaces, accent button foregrounds, selected and invalid text, strong control boundaries and focus rings. The strong boundary token is darkened slightly to maintain at least 3:1 against the pressed neutral surface. Transparent backgrounds, inherited colors and actual component composition still require contextual review. These checks do not constitute a complete accessibility conformance audit.

## Scope

Components now consume the fixed tokens. Font delivery remains separate. Design tokens may be revised by library maintainers during visual review, not by consumer theme overrides.
