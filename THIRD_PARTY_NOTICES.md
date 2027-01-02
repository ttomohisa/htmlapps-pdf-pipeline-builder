# Third-party notices

## @cantoo/pdf-lib 2.11.1

PDF Pipeline Builder embeds the Cantoo fork of pdf-lib for local PDF reading, page copying, rotation, merging, and writing. Project: https://github.com/cantoo-scribe/pdf-lib. The fork's license is MIT (Copyright © 2019 Andrew Dillon); it does not supersede the separate terms of the bundled components.

The npm distribution's browser build (dist/pdf-lib.min.js) includes culori (including Björn Ottosson's conversion routines), html-entities, node-html-better-parser, fflate, tslib, Standard Fonts, Photopea UPNG, and Adobe Core 14 font metrics. It also contains portions derived from base64-arraybuffer, PDFKit, Mozilla PDF.js and XPDF, and the unchanged Hewlett-Packard sRGB IEC61966-2.1 profile. The archived license text and source attributions are in licenses/bundled/cantoo-pdf-lib-components.txt and embedded in the offline About panel. These are parts of the published library, not additional network dependencies.

## PDF.js 6.5.438

The app embeds Mozilla’s pdfjs-dist renderer, worker module and two Adobe Japan1 character maps for local Canvas previews. Project: https://mozilla.github.io/pdf.js/. The JS distribution is Apache-2.0; the bundled Adobe character maps carry their own redistribution terms. Original texts: licenses/bundled/pdfjs-dist-LICENSE.txt and licenses/bundled/pdfjs-dist-cmaps-LICENSE.txt; both are embedded in the offline About panel.

## Node Editor Core

Node Editor Core 1.0.0 is project source embedded into the standalone application. It is not loaded from a runtime CDN.
