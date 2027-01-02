# PDF Pipeline Builder

[![GitHub Pages](https://github.com/ttomohisa/htmlapps-pdf-pipeline-builder/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/ttomohisa/htmlapps-pdf-pipeline-builder/actions/workflows/deploy-pages.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Single HTML](https://img.shields.io/badge/distribution-single%20HTML-0ea5e9)](https://ttomohisa.github.io/htmlapps-pdf-pipeline-builder/)

[日本語版 README](README.ja.md)

Extract, reorder and combine PDF pages. Save the steps as a recipe and reuse them with other files.

## 🚀 Live demo

### [Open PDF Pipeline Builder on GitHub Pages](https://ttomohisa.github.io/htmlapps-pdf-pipeline-builder/)

Your browser processes the files locally. It does not upload your PDFs.

[![Pages 3 and 1 selected and rotated by 90° in the output preview](assets/screenshot-en.png)](https://ttomohisa.github.io/htmlapps-pdf-pipeline-builder/)

[Phone layout (Japanese)](assets/screenshot-mobile.png)

## Features

- Select, reorder, delete, duplicate, rotate or reverse pages and insert blank pages.
- Split pages into two groups, edit each branch and merge two to six inputs in order.
- Add page numbers, watermarks and stamps.
- Preview each step. Skip a processing step without losing its settings or connections.
- Save a Recipe in this browser or export the workflow as Pipeline JSON.

### Page expressions

Page expressions accept all, odd, even, last, ranges, and comma combinations. 2-last means page 2 through the end; last-1 means every page in reverse order, not last minus one. Positions start at 1 in each node’s input stream and resolve again for new Recipe PDFs. Select / Reorder and Split Selected keep expression order and repeats; Delete and Duplicate count repeated targets once. Split Rest and remaining pages keep input order. even on a one-page input is empty; an empty final output cannot run.

## Quick start

[Open the demo](https://ttomohisa.github.io/htmlapps-pdf-pipeline-builder/) or download the [single HTML file](pdf-pipeline-builder.html) from GitHub and open it in your browser. The downloaded file also works offline.

## Usage

1. Select **PDF Input** and choose a PDF.
2. In **Select / Reorder**, enter the pages to keep. For example, `3,1` puts page 3 before page 1.
3. The starter workflow rotates every page by 90°. To keep their orientation, select **Rotate** and choose **Skip this step**.
4. Check the filename under **PDF Output**, then choose **Run Pipeline**. **View result** shows the source file and original page number for each page. When you're ready, choose **Save PDF**.

On a phone, tap a node to open its settings. Tap **Done** to close the panel, then **Run** → **View result** → **Save PDF**. Use **Add** for another step and **More** to save or open workflows.

### Edit a workflow

- **Connect steps.** Tap the dot on the right of one node, then the dot on the left of the next. You can also drag between the dots. To cancel, tap the first dot again or press Esc.
- **Insert a step.** Select a connection and choose **Insert step**. Pick an operation and press **Insert**. Both ends reconnect automatically. One **Undo** restores the original connection. Add inputs, outputs, splits and merges separately.
- **Reuse a PDF.** Select a loaded **PDF Input** and choose **Duplicate**. You can change either file independently. If you delete an input, **Undo** restores the node and its PDF while the edit remains in history.
- **Save a draft.** You can reopen unfinished connections from Pipeline JSON or a Recipe. Choose the PDFs again when you reopen the workflow. Before running a Split, connect at least one output, **Selected** or **Rest**, to the next step.

The original page reference stays visible after reordering, repeating or merging pages. Inserted blank pages have no source PDF. None of these labels are added to the exported PDF. If a PDF doesn't open, follow the input's message. A failed replacement keeps the previous file.

### Quick Recipes

Saved Recipes appear above the node editor and start collapsed.

- Open a Recipe and choose or drop one PDF for each required PDF Input.
- **Apply to Canvas** asks for confirmation, then replaces the current Canvas with the Recipe and carries the staged PDFs into the editor.
- **Use this Recipe** leaves the current Canvas untouched, runs the Recipe separately, and opens a local output preview. The PDF is downloaded only after you press **Save PDF** in that preview.
- Recipe persistence stores the processing graph and settings, not source PDF bytes, generated PDF bytes, staged files, source filenames, or source page counts.

### Pipeline JSON

**Save Pipeline** exports the steps, layout and output filename. The JSON contains no PDF bytes, but may include source filenames and page counts. Check it before sharing.

Use **Open Pipeline**, then choose the PDFs again. If you have unsaved edits, cancelling the replacement keeps the current graph and files.

## Processing nodes

| Group | Nodes |
| --- | --- |
| Input / Output | PDF Input, PDF Output |
| Page operations | Select / Reorder, Delete Pages, Duplicate Pages, Insert Blank Page, Rotate, Reverse Pages |
| Branch / Combine | Split Pages, Merge Pages (2–6 inputs) |
| Document processing | Page Numbers, Watermark, Text Stamp |

Page expressions such as `all`, `1-3,5`, and `3,1,2` refer to the page stream that reaches that node. Graph order therefore matters. For example, `Reorder → Page Numbers` numbers the reordered sequence, while `Page Numbers → Reorder` moves the already-numbered pages.

## Preview and output behavior

Select an ordinary page-processing node and choose **Skip this step** to pass its input pages through unchanged. Choose **Enable this step** to restore it. Required connections still matter; Input, Output, Split, and Merge cannot be skipped from the Inspector. Run again after changing the pipeline or input files, then save the current result with your chosen filename.

Intermediate Preview evaluates only the upstream path needed by the selected node, so unrelated branches do not need to be loaded just to inspect another branch.

- Preview shows up to six pages at a time with Previous / Next navigation.
- Split Preview can switch between `Selected` and `Rest`.
- Each preview page can be enlarged.
- PDF Output uses the label **Result** instead of Intermediate Preview.
- Preview pages are rendered to Canvas by the embedded PDF.js runtime; they do not load PDF data from external URLs.

Preview rendering no longer depends on the browser's built-in inline PDF viewer, so the standalone HTML also works when opened through Android's local `content://` file flow.

## Publish with GitHub Pages

The repository includes a workflow that builds the standalone HTML, verifies the repository, and deploys `dist/` to GitHub Pages.

1. Push the repository to GitHub as `htmlapps-pdf-pipeline-builder`.
2. Open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. Push to `main`, or manually run **Deploy standalone app to GitHub Pages** from the Actions tab.
4. After a successful deployment, the demo is available at `https://ttomohisa.github.io/htmlapps-pdf-pipeline-builder/`.

The validation workflow uploads the generated root-level `pdf-pipeline-builder.html` together with the generated manifests as its build artifact.

### GitHub Release

A verified push to `main` can publish a new release after the Pages job succeeds (or is skipped when Pages is not enabled). Use the same version in `app.config.json` and `package.json`, and add a matching `release-notes/vX.Y.Z.md` to request publication. The tag points to that build's exact revision. The release publishes both HTML variants, a ZIP and SHA-256 checksums. Existing published versions are not changed; rerunning the same revision can finish a draft left by this workflow.

## Development and build layout

```text
.
├─ src/index.template.html          # Application template
├─ src/vendor/node-editor-core.mjs # Node Editor Core 1.0.0
├─ app.config.json                  # App metadata / build policy
├─ dependencies.json                # Dependency declaration
├─ dependencies.lock.json           # Pinned dependency lock + hashes
├─ build.mjs                        # Standalone / self-extract builder
├─ build-standalone.bat             # Windows build entry point
├─ pdf-pipeline-builder.html         # Generated standalone copy of dist/index.html
├─ tests/                           # Regression tests
├─ assets/                          # favicon and screenshots
└─ dist/                            # Generated release artifacts
```

Release build on Windows:

```bat
build-standalone.bat
```

With Node.js, `npm run build` runs the same lock-verified PowerShell builder as CI. On macOS / Linux, install PowerShell 7 (`pwsh`) and tar first. Then run the tests against the generated HTML.

Test:

```bash
npm test
```

For the full repository verification used by GitHub Actions, run on Windows / PowerShell:

```powershell
.\scripts\check-repository.ps1
```

See [VERIFY_OFFLINE.md](VERIFY_OFFLINE.md) for the release verification checklist.

## Privacy and runtime network protection

The generated HTML is designed for fully local PDF processing after the file has been loaded.

- Content Security Policy includes `connect-src 'none'`.
- Runtime `fetch`, `XMLHttpRequest`, and `WebSocket` are not used by the application.
- Intermediate / Result previews are rendered locally to Canvas by the embedded PDF.js runtime.
- Imported PDF Input metadata is displayed as text. Invalid page-count metadata is shown as unknown; the selected PDF supplies the actual count.
- Source PDF bytes stay in runtime memory and are not written into Pipeline JSON or Recipe storage.
- Recipes are stored in this browser's `localStorage`; if persistent storage is unavailable, the app falls back to session memory and shows a warning.
- The GitHub Pages version requires the initial HTML request, but selected PDF content is not transmitted by the app.

For use with the network completely disconnected, open the generated `pdf-pipeline-builder.html` or `dist/index.html` locally.

## Limitations

- Custom Watermark text is limited to ASCII characters because the app uses the embedded standard PDF font and does not embed custom Japanese fonts.
- PDF editing can invalidate digital signatures.
- Extracting pages is not redaction. Forms and hidden layers may look different in the output; check the saved PDF before sharing it.
- Bookmarks, attachments, forms, signatures, outlines, and other document-level structures are not guaranteed to be preserved when pages are rebuilt into a new output PDF.
- Large PDFs and complex multi-branch Pipelines can consume substantial device memory because processing is fully local.
- Recipe storage is browser-local. Use Pipeline JSON for backup, transfer, or Git-based storage.
- Source PDF bytes are intentionally not persisted, so PDF Inputs need re-selection after reopening Pipeline JSON or loading a stored Recipe for editing.

## Dependencies

| Library | Version | License | Purpose |
| --- | ---: | --- | --- |
| @cantoo/pdf-lib | 2.11.1 | MIT | Local PDF loading, page copying, transformation, document overlays, and output generation |
| PDF.js | 6.5.438 | Apache-2.0 | Local Canvas rendering for intermediate and output PDF previews |
| Node Editor Core | 1.0.0 | Project source | Graph editing, ports/edges, selection, viewport, Undo / Redo, MiniMap, and serialization |

No dependency is loaded from a runtime CDN. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for details.

## Contributing

Bug reports and feature proposals are welcome through GitHub Issues. See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidance.

## License

Copyright © 2026 ttomohisa

Licensed under the [MIT License](LICENSE).

## Version and licensing

In Help, open **About this app** for the version, UTC build time, full app license and source address. This works even in a saved HTML file with no connection. **Copy version info** copies only public build details. Input and filenames stay out of the clipboard. Review the separate credits and licenses for bundled software or assets.

## v1.1.7

Merge inputs A–F have separate labelled targets. Connection buttons expose their pressed state, and editor announcements follow the selected language.

After building, run `node scripts/verify-ux.cjs` with Playwright available to check desktop and phone widths.

## v1.1.8

Reopen unfinished steps from JSON and recipes. The three-file example uses a taller layout on portrait phones. Larger targets make connections easier to select. Imported layouts stay unchanged. Nodes and settings panels are named for assistive technology.

After building, run `node scripts/verify-ux.cjs` with Playwright available to check desktop and phone widths.

## v1.1.9

Stack the starter graph and three-file sample when the side panels leave a narrow canvas. Connection handles are farther apart. Imported pipelines retain their positions. When the side panels leave little room, the minimap starts closed. You can show it with the toolbar button.

## v1.1.10

Tap a connector to focus it and start a connection. To cancel, tap the same connector again or press Esc.
