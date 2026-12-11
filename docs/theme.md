# Theme

## Design tokens

The theme module exports `defaultTokens` and `ThemeTokens`. The defaults are immutable CSS values grouped by purpose. Importing them has no effect on the document.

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

The state tokens define appearance, not event handling. Components will consume them without a separate JavaScript hover tracker. Animation timing and interruption behavior belong to the motion module.

## Scope

CSS variable generation, theme inheritance, scoped overrides, runtime component behavior and font delivery are not implemented in this step. Token values may be refined during visual review.
