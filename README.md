# Flashot Assets

Release-only asset repository for Flashot optional resources.

The Flashot app reads a signed or checksum-pinned asset index from this
repository, then downloads only packages it explicitly supports. This keeps
large optional resources out of the app repository while avoiding a blind
"download whatever latest contains" trust model.

## Packages

Current package ids:

- `ocr.ppocrv4.zh-en` — PaddleOCR PP-OCRv4 Chinese + English mobile ONNX files.

## OCR Release

Prepare files from a local directory:

```bash
npm run prepare:ocr -- --version 1.0.0 --from-dir ./local-ocr-files
npm run build:index
npm run validate
```

The local directory must contain canonical filenames:

```txt
det.onnx
rec.onnx
ppocr_keys_v1.txt
```

Prepare by URL instead:

```bash
npm run prepare:ocr -- \
  --version 1.0.0 \
  --det-url https://example.com/ch_PP-OCRv4_det_infer.onnx \
  --rec-url https://example.com/ch_PP-OCRv4_rec_infer.onnx \
  --keys-url https://example.com/ppocr_keys_v1.txt
```

Publish the package release:

```bash
gh release create ocr-ppocrv4-zh-en-v1.0.0 \
  dist/ocr-ppocrv4-zh-en-v1.0.0/det.onnx \
  dist/ocr-ppocrv4-zh-en-v1.0.0/rec.onnx \
  dist/ocr-ppocrv4-zh-en-v1.0.0/ppocr_keys_v1.txt \
  dist/ocr-ppocrv4-zh-en-v1.0.0/manifest.json \
  --title "OCR PP-OCRv4 zh/en v1.0.0"
```

Publish or update the index release:

```bash
gh release create asset-index-v1 dist/index.json --title "Flashot Asset Index v1"
```

For updates, upload a new `index.json` to the same `asset-index-v1` release
after creating the package release.
