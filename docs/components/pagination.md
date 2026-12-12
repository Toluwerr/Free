# Pagination

`createPagination(options, ownerDocument?)` creates compact, one-based page navigation.

```ts
const pagination = createPagination({
  page: 1,
  pageCount: 24,
  onChange: page => loadPage(page)
});

root.append(pagination);
pagination.setProps({ page: 12, pageCount: 24 });
```

Page count is required and must be a positive safe integer. Page defaults to 1 and must be within the count. Change both properties together when reducing the count below the current page. The navigation label defaults to Pagination. Disabled defaults to false.

Up to seven page or gap positions are displayed between previous and next buttons. Larger counts retain the first and last pages and a nearby range, with noninteractive ellipses indicating omitted pages. The current page has an accessible current-page marker and a distinct selected surface. Arrows use Lucide icons and reverse in right-to-left layouts. Previous and next are disabled at the corresponding boundaries.

Native buttons support keyboard activation. Selection updates the component before onChange runs; selecting the current page does not invoke the callback. Programmatic updates do not invoke it. On page changes, focus stays on an enabled arrow or moves to the selected page if the previous control disappears or becomes disabled. The component rebuilds only the numbered controls when the page, count or disabled state changes.

Pagination manages page selection, not records, network requests, URL routing or page size. It requires a known positive page count and does not include cursor-based pagination, a jump-to-page field or configurable sibling counts. Disposal releases all managed controls and scoped styles.
