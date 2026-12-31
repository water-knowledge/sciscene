# SciScene

An open-source editor for graphical abstracts, scientific figures, diagrams, maps, posters, slides and infographics, for every field of research. It runs as a desktop app on Windows, Linux and macOS, or in a browser, and works without the internet.

Made by Sorush Davar, Water Knowledge Academy · [t.me/water_knowledge](https://t.me/water_knowledge) · [instagram.com/water.knowledge](https://www.instagram.com/water.knowledge)

![SciScene](docs/screen.png)

## What it does

- **954 objects, charts and diagram shapes drawn by code.** Water, environment, earth science, farming, biology, medicine, chemistry, physics, engineering, energy, space, computing and AI, society and the humanities. Each has settings that change the science, not only the size: open a stoma, raise a dam's water level, narrow an artery.
- **12,980 icons** under open licences that allow commercial use. The author and licence of each one are stored, and the credit line is written for you.
- **Diagrams as in a diagram program.** Shapes for flow charts, BPMN, UML, databases, networks, piping and instruments, and circuits. Connectors stay attached, go around other shapes and carry labels. Automatic layout, and a flow chart from a few lines of text or Mermaid code.
- **Everything can be taken apart.** Split any object or icon into its parts, then move, recolour or reshape each one.
- **Picture to shapes, without AI.** Turn a logo, chart, map or line drawing into editable shapes, on your own computer. A real photo becomes paint-like patches; the program does not know what is in the picture.
- **Maps from your own files.** Shapefile (zip), GeoJSON, TopoJSON, KML, KMZ, GPX, CSV with coordinates, and GeoTIFF become layers with classes, labels, legend, scale bar, north arrow and coordinates. World and country maps are included.
- **Real charts** with computed statistics, from a pasted table.
- **Molecules** from SMILES, **formulas** from LaTeX.
- **122 templates**, infographics included. They refit to each size.
- **Persian and English**, with 35 open fonts, 21 of them with all Persian letters. The font can be set for the page or for one object. Add your own font files, or use those installed on your computer.
- **From a topic to a figure.** Write “water cycle” or paste an abstract, and get designs built from the library, offline.
- **Projects** with autosave, versions (automatic ones can be switched off), layers, guides, rulers in millimetres, groups, styles and your own library.
- **Motion.** Present on screen, or save a video, a GIF or an animated SVG.
- **Journal check.** Text that prints too small, low contrast, objects over the edge and leftover sample data. Previews colour-blind vision and printed size.
- **Export.** PNG, TIFF, JPG, WebP, SVG, PDF with embedded fonts, picture PDF, EPS (as a picture), draw.io, PowerPoint with separate objects and real text, and a submission pack, at any resolution up to 260 million pixels. A PNG or SVG can carry its project, so that it opens again with every part editable.
- **Files of other programs.** Opens draw.io, Visio (.vsdx), PowerPoint (.pptx), PDF and PDF-based Illustrator files, Excel and CSV (as a chart), Mermaid, MOL/SDF/SMILES, map files and TIFF. The full table is under Help, File formats.
- **Connectors to anywhere.** An end holds on an edge, a spot on a picture, another line or empty paper. Lines bend by dragging and can bridge each other.
- **Frames.** Move something outside the page and a frame of the same size is added beside it. Frames export as one large picture or one by one.
- **Your own AI, if you want one.** Offline through Ollama, LM Studio or any local server; online with your own key for Gemini, Groq, OpenRouter, OpenAI, Claude, DeepSeek, Mistral, xAI or a compatible service. Keys are encrypted on the computer. Everything else works without AI. With one connected you can:
  - get designs from a topic or an abstract, or have your own page redesigned while the old one stays until you choose;
  - change the page in words, with ready commands and your own saved ones;
  - have a new object drawn as vector shapes that can be taken apart, and improve it step by step;
  - give it a picture: it finds the things in it, brings each from the library or draws it anew as vector shapes, keeps them in your own library and can rebuild the layout on a new page;
  - translate the page and write the legend.
- **Automatic updates** from the Releases page, on Windows and with the Linux AppImage.

Journal sizes were checked against publisher pages in December 2026. The guide of your own journal decides.

## Limits

- In PDF, Persian and Arabic words go in as outlines: sharp at any zoom, but they cannot be selected or searched. Objects with filters, photos or clipped shapes go in as pictures.
- PowerPoint shows a font only if it is installed on that computer.
- Drawings are schematic. Check them against your own sources before you publish.
- Drawings and designs by an AI model can be wrong. Check the rules of your journal on the use of AI in figures; the Check panel reminds you.
- Figures from a text, without AI, are matched by words, not understood. Check that they say what your paper says.

## Install

Take the file for your system from the Releases page.

| System | File |
|---|---|
| Windows 10 and 11 | `…-Windows-Setup.exe`, or the `.zip` to run without installing |
| Linux | `.AppImage`, or `.deb` for Debian and Ubuntu |
| macOS | `.dmg` |

SciScene is free, so its files do not carry a paid signing certificate yet. Windows may show "Windows protected your PC": choose *More info*, then *Run anyway*. Download it only from this page, and compare the SHA-256 of the file with the one in `SHA256SUMS` beside it. On macOS, right-click the app and choose *Open*.

## Run from source

```
npm install
npm start
```

In a browser: `npx http-server app`

To run the tests: `npm test`

To build installers: `npm run dist:win` (on Linux, with `nsis`), `npm run dist:linux` or `npm run dist:mac`.

## Release a new version

1. Run `npm test`. Raise `version` in `package.json` and `VER` in `app/js/shell.js`.
2. Push a tag, such as `v1.0.0`. GitHub Actions builds all packages into a draft release.
3. Publish the draft. Installed copies find it within six hours, download it and offer a restart.

Keep `latest.yml` and `latest-linux.yml` in the release: installed copies read them. The repository must be public.

## Files

Projects are saved as `.sciscene` (JSON). Older `.simplifig` and `.scifig` files open too.

## How it is built

Plain HTML, CSS and JavaScript, with no build step.

| File | Role |
|---|---|
| `app/js/core.js` | Colours, shading, palettes and the object registry |
| `app/js/objects-*.js` | Objects, charts and diagram shapes |
| `app/js/templates*.js`, `layout.js` | Templates and automatic layout |
| `app/js/render.js`, `export.js` | Document model, drawing and export |
| `app/js/editor.js`, `shell.js`, `studio.js` | Canvas, inspector, menus and tools |
| `app/js/diagram.js` | Connectors, routes, layout, text to flow chart |
| `app/js/parts.js` | Taking objects apart, picture to shapes |
| `app/js/pdfv.js` | PDF with embedded fonts |
| `app/js/gis.js`, `fonts.js`, `science.js` | Map files, fonts, molecules |
| `tests/` | Checks of security, files, statistics and exports |
| `app/icons/` | Icon bank with sources and licences |

To add an object, read `app/CONTRACT.md`.

## Licence

The code is under the MIT licence. Icons keep their own licences, listed in `app/icons/`. Icons under CC BY need the credit line that the Check panel gives you. Libraries and fonts keep their licences, stored beside them in `app/js/vendor/` and `app/fonts/`. Everything is listed in one file, `app/Licenses.txt`, which is also installed beside the program. Versions of the libraries: `app/js/vendor/VERSIONS.md`.
