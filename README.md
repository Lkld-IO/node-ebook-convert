# Book Conversion Package (Node.js)

Standalone Node.js conversion package with no external dependencies.

## Install

```bash
npm install github:Lkld-IO/node-ebook-convert
```

## Usage

```js
const { convert } = require('node-ebook-convert');

await convert('input.txt', 'output.epub', {
  language: 'en',
  inputEncoding: 'utf8',
  onProgress: (fraction, message) => {
    console.log(Math.round(fraction * 100), message);
  }
});
```

## API

- `convert(inputPath, outputPath, options?)`
- `getSupportedInputFormats()`
- `getSupportedOutputFormats()`
- `readSearchReplacePatterns(filePath)`

### Options

- `language` (default: `en`)
- `inputEncoding` (default: `utf8`)
- `verbose` (default: `0`)
- `searchReplacePatterns` (`Array<[regex, replacement]>`)
- `searchReplaceFile` (pattern file path)
- `onProgress(fraction, message)`
- `log` (`{info,warn,error,debug,setVerbose}`)

## Supported formats

- Input: `txt`, `html`, `htm`, `xhtml`, `epub`, `mobi`, `prc`, `azw`, `azw3`, `kfx` (zip-style bundles), `cbz`, `cbr` (zip-based compatibility)
- Output: `txt`, `html`, `htm`, `epub`, `bundle` (folder output), `mobi`, `azw`, `azw3`, `kfx` (compatibility mode), `cbz`, `cbr` (zip-based compatibility)

## Notes

- Kindle output extensions currently use an EPUB-compatible payload.
- CBR support uses ZIP-compatible payloads in pure Node mode.
