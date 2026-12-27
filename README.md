# FWDP Legal Intelligence

A fictional records demonstration powered by Filipino Web Development Peers. Use only synthetic documents. No credentials, external AI, blockchain account or database required.

## Run

Use Node.js 24 and npm. From the checkout run

```sh
npm ci
npm run dev
```

Open http://localhost:3000 in a modern browser. Web Crypto requires localhost or HTTPS. The install hook copies the PDF.js worker, English OCR model and Tesseract.js runtime to public/local. If lifecycle scripts are disabled, run node assets.mjs after installation.

## Check

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

In another shell run `npx playwright install chromium` then `npm run e2e`. Alternatively set CHROMIUM_PATH to an installed Chromium executable. The suite reuses port 3000 or starts the dev server.

## How it works

Next.js App Router, TypeScript and Tailwind render a local workspace. IndexedDB stores original blobs, reviewed text, metadata, previous versions, fingerprints and events for this browser origin. No cross-device sync. Use one tab at a time. Clearing site storage removes changes. Reset regenerates fixtures and replaces all demo entries.

JPEG, PNG and WebP support local English OCR. PDF.js renders pages and extracts embedded text. Image-only PDFs need manual transcription. Each input must be at most 10 MB and PDFs at most 20 pages. Keep batches small for mobile memory. The sample scan and vault pages are generated locally from fictional content. Seed transcripts are supplied, not OCR results.

See [presenter guide](docs/DEMO_GUIDE.md), [deployment](docs/DEPLOYMENT.md) and [security limitations](docs/SECURITY_LIMITATIONS.md).
