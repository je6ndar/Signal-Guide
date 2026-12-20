# Signal Guide

English and Ukrainian resource guide to SDR, digital signal processing and wireless communications.

Serve the `site/` directory over HTTP for the integrated PDF reader. Opening `site/index.html` directly uses the browser's native PDF reader instead. The language switch remembers the choice in local storage.

## Editing resources

In `site/content.js`, translated labels use `[English, Ukrainian]`. A section contains its heading followed by source keys. The order of topics determines the reading route. The three filters use the `levels` table.

Each `pdfFiles` entry names a file under `site/pdf/` without its extension. Optional page numbers are one-based PDF positions including front matter. The reader reserves space using `site/sizes.json`. Its entries contain the page count and a map of page numbers to height/width ratios. Include page 1 and each page where the ratio changes.

## Local collection

Review redistribution rights before publishing any local PDFs, course material or the supplied RTL-SDR illustration. The copy of the Wireless Technology notes has been anonymized. The course slides and draft textbook are excluded.

The local reader uses Mozilla PDF.js (pdfjs-dist 6.5.438). See the license and third-party notices under `site/vendor/`.

## Hosting

[Signal Guide](https://je6ndar.github.io/Signal-Guide/) uses GitHub Pages from the root of the `gh-pages` branch. After committing changes on `master`, publish the tracked site only:

```sh
git push origin master
git subtree push --prefix=site origin gh-pages
```

The Library catalog is generated from all entries in `sources`, grouped by type. Citations into Holton, Cheng and the course notes are consolidated into their parent resource. PySDR appears once, linking to its homepage; topic pages retain links to specific sections. The public version uses external references in place of local books. Course notes remain visible in the Library with a label explaining that their PDFs are not published on the site; course-only links are hidden on topic pages. The original workspace serves private reading copies at loopback port 8073. Keep private files out of both branches.
