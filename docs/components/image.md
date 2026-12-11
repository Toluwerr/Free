# Image

`createImage(options, ownerDocument?)` creates a native managed image element with fixed rounded corners.

```ts
const image = createImage({
  src: "/assets/cover.png",
  alt: "Project cover",
  fit: "cover"
});
setLayoutSize(image, { width: 240, height: 160 });
root.append(image);
image.setProps({ src: "/assets/new-cover.png" });
```

Source and alternative text are required. Use an empty alt string only for decorative images. Sources use native image URLs, including relative, absolute, data and blob URLs. An empty source removes the src attribute. The caller manages any object URLs it creates.

Fit supports contain (default), cover, fill and scale-down. Fit determines how the image is drawn within a sized element; use layout sizing to constrain its dimensions. Without explicit dimensions the image uses its intrinsic size and a maximum width of 100 percent.

Loading defaults to lazy, with eager available for immediately needed images. Decoding is asynchronous. Optional onLoad and onError callbacks receive the native events; changing unrelated properties does not reassign the source. There are no custom fetchers, retry loops, placeholders or fallback images. The browser handles loading and caching.

Property updates preserve the image element. Disposal removes event listeners and the managed node. The component does not guarantee cancellation of an already pending browser image request.
