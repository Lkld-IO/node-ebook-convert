const fs = require('fs');
const path = require('path');
const { unzipEntries } = require('../lib/zip');

const IMAGE_EXT = /\.(jpg|jpeg|png|gif|webp|bmp|avif)$/i;

class ComicInputPlugin {
  constructor(kind = 'cbz') {
    this.fileType = kind;
    this.name = `${kind.toUpperCase()} Input`;
  }

  convert(inputPath, opts) {
    const raw = fs.readFileSync(inputPath);

    // Pure-node path supports ZIP comic archives. For .cbr this is compatibility-mode.
    if (!(raw.length >= 4 && raw.readUInt32LE(0) === 0x04034b50)) {
      if (this.fileType === 'cbr') {
        throw new Error('CBR input could not be opened. In pure Node mode, comic input must be ZIP-compatible.');
      }
      throw new Error('CBZ input is not a valid ZIP archive.');
    }

    const entries = unzipEntries(raw)
      .filter((e) => !e.name.endsWith('/'))
      .filter((e) => IMAGE_EXT.test(e.name))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));

    if (!entries.length) throw new Error(`No supported image pages were found in ${path.basename(inputPath)}.`);

    const title = path.basename(inputPath, path.extname(inputPath));
    const resources = [];
    const spine = [];

    let idx = 0;
    for (const entry of entries) {
      idx += 1;
      const ext = path.extname(entry.name).toLowerCase();
      const href = `images/${String(idx).padStart(4, '0')}${ext}`;
      resources.push({ href, data: entry.data });

      const pageHref = `text/page-${String(idx).padStart(4, '0')}.xhtml`;
      const pageHtml = `<!doctype html><html><head><meta charset="utf-8"/></head><body><img src="../${href}" alt="Page ${idx}"/></body></html>`;
      spine.push({
        id: `page${idx}`,
        href: pageHref,
        title: `Page ${idx}`,
        mediaType: 'application/xhtml+xml',
        content: pageHtml,
      });
    }

    return {
      metadata: { title, language: opts.language || 'en' },
      spine,
      resources,
    };
  }
}

module.exports = { ComicInputPlugin };
