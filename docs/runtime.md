# Runtime requirements

The library targets ES2022 and a standards-compatible DOM and CSS implementation. Compatibility depends on the APIs and rendering features available to each selected component, not on a particular host application. There is no runtime dependency, environment adapter, or requirement for a framework.

## Capability contract

| Area | Required capabilities |
| --- | --- |
| Core | HTML elements, DOM insertion and removal, events, attributes, styles, standard JavaScript collections |
| Isolated roots | Open Shadow DOM and scoped styles |
| Layout and surfaces | Modern flexbox, grid, logical properties and CSS sizing |
| Interactive controls | Native form controls, focus, pointer and keyboard events |
| Composite structures | MutationObserver where children or availability are observed |
| Icons | SVG DOM and DOMParser |
| Anchored overlays | Native manual popovers, ResizeObserver, viewport geometry, animation frame scheduling and an active document |
| Modal surfaces | Native HTML dialog and showModal |
| Pointer dragging | Pointer Events and pointer capture |
| Explicit transitions | Web Animations API |
| Loading indicators | CSS animation, native progress semantics where applicable |

Not every capability is needed by every component. Ordinary managed elements do not require popover, dialog or animation APIs. Unsupported capabilities are not automatically polyfilled. Factories that require native popovers, resize observation, modal dialogs, pointer capture or Web Animations reject unavailable functionality rather than emulating it unreliably. CSS feature support still affects visual fidelity.

## Document contexts

Create elements in their intended owner document. Root creation uses its target document; component factories accept an explicit document or derive it from a managed root or target where required. Anchored overlays require a connected anchor and surface in the same active document. Native observers and event target checks use the relevant document context where available.

Keep each composition in a single document and a single library instance. Managed append rejects cross-document transfers. Arbitrary native transfers of managed content across documents or shadow trees are not tracked. Detached documents do not necessarily provide a viewport, event delivery or animation facilities. Do not assume that server-side or simulated DOM implementations support interactive rendering.

## Loading and security

Use the loading mechanism supported by the environment and serve the complete module distribution when using shared chunks. The standalone distribution contains the full public API and bundled icons. Importing the library does not mount elements or install global listeners.

The host must permit execution of the distribution and its dynamically created styles. Content security policies can restrict scripts, style elements and other resources. The library does not bypass those restrictions or request additional permissions. No automatic external font download occurs. Shadow DOM provides style isolation, not a security boundary.

## Verification scope

The release-validation matrix exercises Chromium, Firefox and WebKit using the same regression suite, including compiled distribution loading, existing-document initialization, independent document contexts and component behavior. Run 48918966097 passed 64 tests in each of the three engines. Responsive and touch-enabled composed-interface coverage is included in release validation. Touch emulation does not establish physical-device compatibility. Strict security policy configurations and final supported versions require separate validation. The capability contract does not imply certification of every environment. Exact supported browser versions will be established during release validation.
