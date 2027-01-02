# PDF Pipeline Builder v1.1.11 — Application Specification

## Current PDF runtimes

The standalone writer is @cantoo/pdf-lib 2.11.1. PDF.js 6.5.438 renders previews with the matching worker and embedded Japanese CMaps. Protected inputs (including owner-only protection) remain unsupported; the app does not prompt for a password. Extracting pages is not redaction. Forms and hidden layers may look different in the output; check the saved PDF before sharing it.

## Editing unfinished pipelines

- Open saved Pipeline JSON and Recipes for editing when required ports are unconnected, including a Split with neither output connected. Reject other validation failures before replacing the canvas. Run and Quick Recipe execution still require at least one connected Split output.
- Duplicating a PDF Input in the editor reuses its accepted PDF in memory. Each input can then be changed or cleared independently. Undoing deletion restores the accepted PDF along with the node, and Redo removes it again. Never resume a pending read, restore a stale output, or attach a file based on a saved ID or filename.
- Keep deleted files only for the life of the corresponding editor history entry. Discard these references on graph replacement and page exit. Pipeline JSON and Recipe storage remain unchanged.
- Explain validation failures and rejected connections in the selected language for keyboard, tap and drag. Dropping a connection on empty space still cancels silently. Show missing preview prerequisites as instructions. Keep real preview errors distinct. A selected connection has a localized heading and one node name per endpoint.
- Honor reduced motion for panels, feedback and the editor. Verify desktop and touch interactions, including keyboard duplication, Undo/Redo, language switching and reopening drafts.

## v1.1.6 — Connect steps and trace results

- Selecting a connection exposes Insert step. Only operations with one page input and one page output can be inserted. The original target port, edge data, graph state outside that connection and existing files stay intact. A single history entry changes both ends. Cancel, stale edge and invalid selection leave the graph unchanged.
- Page references use the accepted input's filename and 1-based page ordinal. Reorder, select, duplicate, split, merge and page decoration preserve that reference. Inserted blanks and unknown references are labeled separately. The result inspector, expanded result and Quick Recipe preview show the references; export and graph/Recipe formats stay unchanged.
- Direct input and Quick Recipe distinguish wrong type, empty input, known parse failure, protected PDF, read failure, no pages and other open failures. No raw parser details in reader-facing messages; failed replacement keeps the last accepted file.
- Automatic release is scoped to a verified main push and matching release request. Build receipt, loader and assets verify before publication. Existing tags are never moved. Incomplete owned drafts can resume; foreign drafts and tag conflicts stop publication.

## v1.1.4 — Responsive dialogs and keyboard focus

- Native Help, Recipe, confirmation, and preview dialogs keep their header and close control visible while their content scrolls in short viewports; background page scrolling is paused.
- Mobile Add, Settings, More, and Result sheets move focus to their first available control, contain Tab / Shift+Tab, close with Escape, and return focus to their opener. A native dialog above a sheet owns its own keyboard cycle.
- Long unbroken filenames wrap within node summaries without changing graph layout or processing semantics.
- Preserve the existing canonical shield/check local-processing badge, app artwork, Node Editor Core, and dependency payloads.
- Acceptance includes empty/disabled sheet states, native close/backdrop/reopen, nested dialog focus, short/narrow viewport geometry, input→operation→PDF save, and generated release checks. Real phone keyboard/orientation are separately reported when not available.

## v1.1.3 — Icon normalization

- Canonical background and matching artwork green: `#16624f`; background x/y radii exactly 25% of their respective dimensions.
- Preserve artwork, padding, app behavior, and synchronized header/favicon/download/loader representations.

## Accessible language labels

- Help, desktop/mobile zoom, dialog close controls, preview navigation, and labeled regions use the selected Japanese or English language from initial load and after every switch. Icon-control tooltips match their accessible names. Hidden dialogs are localized before they open.
- Existing state-dependent canvas toolbar labels remain synchronized with their current action. Pipeline processing, persistence, Core, and export behavior are unchanged.
- Regression tests run against source, readable release, catalog HTML, and restored self-extract payload.

## Step bypass and asynchronous ownership

- The Inspector offers localized **Skip this step** / **Enable this step** for Select / Reorder, Delete Pages, Duplicate Pages, Insert Blank Page, Rotate, Reverse Pages, Page Numbers, Watermark, and Text Stamp. Skipped status is visible in both the Inspector and node summary. Input, Output, Split, and Merge have no skip control.
- A skipped unary node passes its incoming page references through unchanged. Its unused settings are not validated, but all required connections remain enforced. Re-enabling restores normal validation and processing.
- Toggling changes only the existing Core `disabled` flag; settings, node/edge IDs, connections, selection, Undo/Redo, Pipeline JSON, and Recipe persistence are preserved. No schema or Core change is needed.
- Every output execution owns a request and an immutable graph/file-map snapshot. Processing edits, Undo/Redo, source selection/detach/deletion, accepted graph replacement, a newer execution, or page exit invalidate the previous output. View-only pan/zoom/Fit and node movement preserve an active output request. Late success, errors, progress, runtime status, and cleanup cannot revive Save or disturb newer work.
- PDF Input loading is latest-request-wins per input within a graph generation. Late bytes, metadata, errors, and filename suggestions are ignored after supersession. A failed current replacement retains the previously accepted file and metadata. Run remains unavailable while a Canvas PDF load is pending.
- Recipe and JSON replacement cancellation preserve the current graph, runtime files, and output. Accepted replacements cancel pending file work, including when node IDs are reused. Newer replacement requests supersede older asynchronous reads and confirmations.
- Editing the staged sources of a running or completed Quick Recipe invalidates that Recipe output, while unrelated Recipe source changes preserve a Canvas result.
- Closing (including Escape) or replacing an output preview rejects late PDF.js results and destroys obsolete loading tasks. Source bytes and generated output remain runtime-only.
- Acceptance: source and canonical readable/root/restored-wrapper behavior tests cover all eligible/excluded node types, invalid unused settings, required connections, preserved page references and overlays, history/persistence, the two confirmed Run/file-load races, stale failures and cleanup, replacement cancellation/supersession, and a user-edited output filename. Browser/device rendering and native real-file interaction require separate manual verification.

## 1.0.0 Stable release

- v1.0.0 promotes the validated v0.9.0 release candidate to the first stable release without introducing a new processing model.
- Quick Recipe, Pipeline JSON, Preview / Result, node editing, document processing, Split / Merge, mobile behavior, and local-only execution are treated as the stable baseline.
- Opening Pipeline JSON over unsaved Canvas edits continues to require the reusable in-app confirmation and cancellation preserves runtime PDF selections.
- Quick Recipe `Apply to Canvas` remains the explicit editing path; `Use this Recipe` remains isolated from the current Canvas and opens a local output preview before any download.
- PDF Output continues to use final `Result` semantics in the Inspector.
- Browser-native `confirm()`, `alert()`, and `prompt()` remain unused.
- No runtime network dependency is introduced; Node Editor Core stays at 1.0.0 and pdf-lib stays at 1.17.1.

## 0.9.0 Release Candidate / regression hardening

- v0.9.0 is the release candidate for the first stable release; it intentionally avoids broad new feature work.
- Opening Pipeline JSON while the current Canvas has unsaved graph edits requires the same reusable in-app confirmation UI used by other destructive replacement actions.
- Cancelling that confirmation preserves the current graph, runtime PDF files, selection, viewport, and undo/redo history.
- Pipeline JSON is deserialized and app-id checked before replacement; invalid JSON never clears the current Canvas.
- Quick Recipe isolated execution, explicit output preview before save, PDF Output `Result` semantics, Recipe persistence, mobile layout, and local-only processing remain unchanged and are included in the release-candidate regression matrix.
- The finished product continues to avoid browser-native `confirm()`, `alert()`, and `prompt()` calls.
- No runtime network dependency is introduced; Node Editor Core stays at 1.0.0.

## 0.8.3 Quick Recipe actions and confirmation UI

- Quick Recipe cards use a conventional right-pointing disclosure chevron when closed and rotate it downward when open.
- `Apply to Canvas` loads the Recipe into the editor and carries over any PDF files already staged in that Quick Recipe card.
- `Use this Recipe` remains the isolated execution path and does not replace the current Canvas.
- Overwrite, update, delete, clear-file, merge-input reduction, Recipe replacement, and preset replacement confirmations use one reusable in-app modal dialog.
- The finished product does not call browser-native `window.confirm()`, `window.alert()`, or `window.prompt()`.

## 0.8.2 Quick Recipe execution

- Saved Recipe cards above the editor are collapsed by default and open independently.
- Quick Recipe file selection is runtime-only and is not written to Recipe storage.
- `Use this Recipe` deserializes the saved Recipe into a temporary graph, evaluates it with temporary PDF bytes, materializes the PDF, and outputs it without calling `canvas.setGraph()`.
- The current Canvas graph, selection, fileStore, viewport, and undo/redo history are not replaced by Quick Recipe execution.
- Recipe library `Use` remains the explicit editing path that loads a Recipe into the Canvas.
- Quick Recipe execution uses the same page evaluator and materializer as normal Pipeline execution.
## 1. Positioning

PDF Pipeline Builder is a Browser Kitty application for composing reusable PDF-processing workflows as a node Pipeline.

v1.0.0 establishes the validated feature set as the first stable release. Quick Recipes, previews, PDF processing, persistence, mobile behavior, and local-only execution are part of the stable baseline. All PDF semantics remain in the app layer and Node Editor Core stays at 1.0.0.

Principles:

- browser-only
- no account / installation
- fully local PDF processing
- single-HTML distribution
- PDF bytes remain runtime-only
- Node Editor Core remains PDF-agnostic
- saved Pipelines remain reusable against other PDFs
- Recipes act as local processing templates rather than snapshots of source files
- graph order must have deterministic processing semantics
- existing persisted node types stay compatible where practical

## 2. Current user workflow

1. Load one or more PDFs through PDF Input nodes.
2. Connect page-processing nodes.
3. Select/reorder, delete, duplicate, insert blank pages, rotate, reverse, or split a stream.
4. Process Split branches independently and Merge 2–6 streams when needed.
5. Add Page Numbers, Watermark, and/or Text Stamp nodes at the exact point where visible document decoration should occur.
6. Select any node to inspect the page stream at that point before final execution.
7. Connect one final stream to PDF Output.
8. Run and explicitly save the generated PDF.
9. Optionally save portable Pipeline JSON for transfer/backup.
10. Or register the current graph as a named Recipe in this browser. Saved Recipes appear above the editor and can accept their PDF Inputs before the graph is loaded.

## 3. Current nodes

### PDF Input

- no input
- one required `pages` output
- local PDF picker / drag-and-drop
- only filename/page-count metadata persists
- imported display metadata is untrusted: the Inspector renders all metadata as text; page counts must be nonnegative safe-integer numbers (other values, including numeric strings, display as unknown); loaded PDF metadata takes precedence
- PDF bytes stay in runtime memory

### Select / Reorder

- required `pages` input/output
- persisted type remains `select-pages`
- supports `all`, `odd`, `even`, `last`, numeric or `last` range endpoints, comma combinations, descending ranges, and arbitrary order such as `3,1,2`

### Shared page-expression contract

- Select / Reorder, Delete Pages, Duplicate Pages, and Split use one parser against the current node input stream, with 1-based positions independent of persisted input metadata.
- `all`, `odd`, `even`, and `last` are case-insensitive. Leading/trailing token whitespace and whitespace around range hyphens are accepted. Empty input retains the existing `all` fallback.
- Comma tokens concatenate in expression order. `2-last` selects through the final input position. `last-1` selects every input position in descending order; it is not subtraction.
- Select / Reorder and Split Selected preserve repeated positions. Delete and Duplicate use unique target positions; Duplicate adds the configured copies after each original. Split Rest and Delete preserve input order for unselected positions.
- Valid parity selectors may be empty (`even` with one page; `odd`/`even` with no pages). `last` requires at least one page. The existing final-output empty-stream error remains in force.
- Invalid tokens, malformed ranges, and empty comma tokens report syntax errors. Numeric endpoints outside 1…input length report bounds errors before a range expands.
- Reusing a saved Pipeline or Quick Recipe resolves symbolic selectors afresh for the new PDF and each node input length. Graph and Recipe schemas, Node Editor Core, and runtime dependencies remain unchanged.
- Acceptance: test one-page and odd/even-length inputs, mixed/repeated tokens, descending ranges, malformed/out-of-range expressions, all affected operations after upstream reorder, complement order, and serialized Recipe reruns with different PDF lengths.

### Delete Pages

- required `pages` input/output
- removes selected positions from the current page stream

### Duplicate Pages

- required `pages` input/output
- duplicates selected current pages immediately after each original
- 1–20 copies

### Insert Blank Page

- required `pages` input/output
- start / end / before / after
- matches a nearby page size/orientation when available
- A4 fallback when no page is available

### Rotate

- required `pages` input/output
- 0 / 90 / 180 / 270 degrees

### Reverse Pages

- required `pages` input/output
- reverses the current stream

### Split Pages

- one required `pages` input
- two optional outputs: `selected` and `rest`
- at least one output must be connected to run the pipeline
- uses the standard page-expression syntax
- `selected` follows expression order
- `rest` preserves original order for all unselected pages
- both outputs may feed independent downstream branches

### Merge Pages

- persisted type remains `merge-pages`
- configurable 2–6 required input Ports (`a` through `f`)
- one required `out` Port
- concatenates streams in A → B → C → D → E → F order
- existing saved Merge nodes without `inputCount` default to 2 inputs
- reducing input count requires confirmation when removed Ports have Edges

### Page Numbers

- required `pages` input/output
- formats: number only, `n / total`, `Page n`, `Page n / total`
- configurable start number, six edge positions, font size, and margin
- text is resolved when this node evaluates, so later reorder operations move the assigned number with the page

### Watermark

- required `pages` input/output
- custom text, font size, opacity, and angle
- centered on each page at the node's current visual orientation
- custom text accepts 1–60 ASCII characters only; custom font embedding is not included

### Text Stamp

- required `pages` input/output
- preset text: DRAFT / CONFIDENTIAL / COPY / INTERNAL / SAMPLE / APPROVED
- configurable six edge positions, font size, margin, and opacity
- rendered with a visible stamp border

### PDF Output

- one required `pages` input
- output filename setting
- exactly one PDF Output is required for execution
- execution fails clearly when the final stream is empty

## 4. Execution model

Evaluation is endpoint-aware because Split has multiple output Ports. Source PDF bytes live only in runtime memory. Evaluation walks upstream from the selected endpoint and returns page-reference arrays.

A source page reference keeps:

- `sourceNodeId`
- source page index
- original PDF page rotation (`baseRotation`)
- accumulated downstream rotation
- ordered document-overlay descriptors

Inserted blank-page descriptors keep width, height, accumulated rotation, and ordered overlays with `baseRotation: 0`.

Each document-processing node appends an immutable overlay descriptor at evaluation time. The descriptor stores the current visual orientation. This makes graph order meaningful:

- decoration added before Rotate rotates with the page later
- decoration added after Rotate is positioned in the already-rotated visual coordinate system
- page-number text is resolved before later Reorder/Reverse operations if Page Numbers appears upstream

The final sequence is materialized with embedded `@cantoo/pdf-lib` 2.11.1. Standard Helvetica / Helvetica Bold are embedded only in generated output; no runtime font fetch occurs. Generated bytes remain in memory until explicit save.

## 5. Intermediate Preview

Selecting a node adds an Intermediate Preview section to the Inspector. Preview evaluates only the upstream path required by that node, so unrelated branches do not need runtime files merely to inspect the selected path.

Endpoint rules:

- PDF Input previews its `pages` output
- normal transform, Merge, and document-processing nodes preview `out`
- Split exposes a local `Selected / Rest` switch and previews the chosen output Port
- PDF Output previews its `in` endpoint

Preview pages are materialized from the same page-reference model and `pdf-lib` materializer used by final execution, including Page Numbers, Watermark, and Text Stamp overlays. Six pages are displayed at a time with Previous / Next navigation.

Each visible page is materialized as a one-page PDF and rendered to a local canvas by embedded PDF.js 6.5.438. Enlarged previews use those same PDF bytes; output preview provides local page navigation. Preview bytes never enter Pipeline JSON.

PDF.js and its worker module are loaded from embedded assets. The embedded binary-resource factory serves only the two bundled Japanese CMaps and rejects unsupported resources without fetching. PDF scripting/eval and worker fetch are disabled. CSP retains `connect-src 'none'`; the existing `frame-src blob:` permission remains for compatibility.

## 6. File management

- Input / Output status bar below Canvas
- loaded / missing / re-selection-required / load-error states
- click-to-focus file chips
- file picker and PDF drag-and-drop
- filename / page count / byte size
- explicit file detach
- output filename suggestion
- completion feedback with filename / page count / generated size

## 7. Persistence / Recipe / compatibility

Pipeline JSON stores graph structure, node settings, positions, edges, viewport, and source display metadata. It never stores source/generated PDF bytes.

The Recipe library is browser-local and uses `localStorage` under `browser-kitty.pdf-pipeline-builder.recipes.v1`. A Recipe stores a serialized graph plus Recipe metadata (`id`, `name`, timestamps, Recipe schema version). Before storage, every PDF Input has `filename` cleared and `pageCount` reset to 0. Source/generated PDF bytes are never stored.

Recipe behavior:

- saved Recipes are surfaced above the node editor as quick-use cards
- each quick card exposes one local file picker / drop target per `pdf-input` node
- staged File objects stay only in runtime memory and are attached only when the Recipe is loaded
- maximum 30 entries
- names are trimmed and limited to 60 characters
- same-name registration asks before overwrite
- existing Recipe can be updated from the current graph
- delete requires confirmation
- loading a Recipe asks before replacing a dirty graph
- loading clears runtime PDF files, input errors, output bytes, and runtime status
- Recipe load marks the restored graph as the new saved baseline
- if browser persistent storage is unavailable, the app falls back to an in-memory session list and tells the user persistence may be lost
- Pipeline JSON remains the portable format for backup/transfer

Compatibility rules:

- `select-pages` type is unchanged
- `merge-pages` type is unchanged; old Merge nodes without `inputCount` resolve to 2 inputs
- `split-pages` remains unchanged
- v0.6.0 adds `page-numbers`, `watermark-text`, and `text-stamp`
- v0.7.0 does not change graph/node schema; Recipe is an app-level persistence wrapper around the existing serialized graph
- v0.8.0 also leaves graph/node schema unchanged; palette drag/collapse, expanded layout, and quick Recipe inputs are app-level UX only
- source PDFs must be re-selected after reopening a Pipeline

## 8. Node Editor Core boundary

Node Editor Core v1.0.0 continues to provide graph editing, typed Ports, required-Port validation, Edge editing/reconnect, Undo / Redo, viewport, helper lines, Grid snap, MiniMap, touch/keyboard foundations, serialization, and runtime/validation hooks.

PDF-specific page expressions, Split semantics, Merge ordering, page-reference rotation, document-overlay semantics, source loading, Preview materialization, and PDF generation remain in PDF Pipeline Builder.

## 9. Privacy / CSP

- `connect-src 'none'`
- `frame-src blob:` only for local intermediate-preview PDFs
- no network fetch / XHR / WebSocket at runtime; the PDF.js binary-resource interface named `fetch` reads embedded bytes only
- no runtime CDN
- no PDF upload
- no telemetry
- embedded `@cantoo/pdf-lib` 2.11.1 and `pdfjs-dist` 6.5.438

## 10. Mobile

- At up to 760 px, keep the action bar reachable without page-level horizontal scrolling. Hide the informational footer, the desktop-only badge and drag instructions. Keep the file picker available.
- A fresh portrait phone viewport at least 510 px tall stacks the four starter nodes. Other fresh views start in a row. This concerns layout only, not processing, editing or imported positions. Resize a fitted canvas without changing node coordinates or resetting a manually adjusted zoom within a breakpoint.
- Add opens a scrollable node sheet with collapsible groups. Tapping a node opens Settings with a two-column preview grid. Done returns to the canvas.
- More has the Pipeline and Recipe actions. Run opens the result sheet; Save PDF is explicit. File chips and long names must not widen the page.
- On desktop the palette supports click or drag. The floating enlarged editor keeps side panels and MiniMap visible; exit restores the previous view.

## 11. v0.8.0 non-goals

Not yet included:

- additional PDF rendering dependencies beyond the embedded PDF.js runtime
- multiple independent PDF Output files from one execution
- split-to-many automatic file generation
- custom blank-page size
- metadata editing
- encryption / password protection
- batch execution across multiple independent input sets
- custom embedded fonts / Japanese custom watermark text
- image stamps, signatures, headers/footers, or arbitrary drawing overlays


## 12. v0.8.1 UX refinements

- Desktop editor height is independent from the number of visible palette nodes; Palette and Inspector scroll internally.
- Floating enlarged mode keeps Palette and Inspector visible around the enlarged Canvas.
- Entering floating enlarged mode temporarily forces MiniMap visible and restores the previous MiniMap preference when leaving.
- Each intermediate Preview thumbnail has an expand action that opens the same local Blob PDF in a larger dialog; no external viewer or network request is used.
- Graph schema, Recipe schema, and Node Editor Core remain unchanged from v0.8.0.

## Header, Help and footer

Keep the full product name visible at 320 px and above. No header version or repeated hero heading. Keep the language switch and round question mark in the header. Help ends with an expandable About this app section: app configuration version, MIT license, build manifest time in UTC and bundled license texts. On desktop only, show the version, MIT and GitHub repository link in the footer.

## Offline application information

- Keep the app title, language switch and Help in the header. Use the desktop footer for the version, the app license and the configured GitHub link. At 820 CSS pixels or less hide the informational footer, preserving controls and operational notices.
- Finish Help with a collapsed **アプリ情報 / About this app** section. Show the same release version, a UTC build timestamp and the original license. Keep the source address readable offline. A repository link opens only at the user's request.
- Copy only the public app name, version, build time, variant and source revision when available. If clipboard access fails, offer the same text for manual copying. Never read the clipboard or include file paths or user input in this operation.
- Test both languages with a keyboard, a narrow viewport and a clean offline browser. Verify the last line of the license is reachable, Escape closes Help and keyboard focus returns to the trigger.
- Keep `src/app-info.json` aligned with `LICENSE`, the repository configuration and the actual distributed components. The builder reads these files locally through `scripts/expand-app-info.ps1`. Review the original attribution, license, notice, applicable source and distribution terms before changing a component or its recorded digest. Bundled text hashes use UTF-8 without BOM, trimmed and with LF line endings.

## v1.1.7 — Interaction requirements

Merge inputs A–F have separate labelled targets. Connection buttons expose their pressed state, and editor announcements follow the selected language.

## v1.1.8 — Interaction requirements

Reopen unfinished steps from JSON and recipes. The three-file example uses a taller layout on portrait phones. Larger targets make connections easier to select. Imported layouts stay unchanged. Nodes and settings panels are named for assistive technology.

## v1.1.9 — Interaction requirements

Stack the starter graph and three-file sample when the side panels leave a narrow canvas. Connection handles are farther apart. Imported pipelines retain their positions. When the side panels leave little room, the minimap starts closed. You can show it with the toolbar button.

## v1.1.10 — Interaction requirements

When a touch gesture starts a pending connection, focus its active port without scrolling. Escape cancels it immediately. Preserve keyboard activation, dragging, repeated taps, viewport position and saved graph data. Verify at 320, 390 and 768 CSS pixels.
