# Security / Privacy

PDF Pipeline Builder processes source PDFs and generated PDFs locally in the browser.

- Imported Pipeline JSON metadata is untrusted. The PDF Input Inspector creates text nodes rather than parsing metadata as HTML. Page-count metadata must be a nonnegative safe integer number; other values display as unknown. Numeric strings are not accepted as counts. After selecting a PDF, its loaded page count is authoritative.
- Runtime CSP includes `connect-src 'none'`.
- Source PDF bytes and generated PDF bytes are not stored in Pipeline JSON or Recipes.
- Duplicating a PDF Input shares its accepted PDF in memory. A deleted input's PDF remains available for Undo or Redo while the corresponding history entry exists. Replacing the graph or leaving the page discards these history references. Imported IDs and filenames cannot restore files.
- Recipes use browser-local `localStorage` and strip PDF Input filename/page-count metadata before storage.
- No account, analytics, telemetry, upload API, or runtime CDN is required.
- Generated PDF bytes stay in browser memory until the user explicitly saves them.
- `@cantoo/pdf-lib` and `pdfjs-dist` are embedded in the standalone HTML at build time.

Please use GitHub private vulnerability reporting for security issues once the repository is public.
