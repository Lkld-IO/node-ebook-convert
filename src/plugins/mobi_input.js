const fs = require('fs');
const path = require('path');
const { parseMobi } = require('../lib/mobi');
const { unzipEntries } = require('../lib/zip');
const { htmlFromText } = require('../preprocess');

class MobiInputPlugin {
  constructor(kind = 'mobi') {
    this.fileType = kind;
    this.name = `${kind.toUpperCase()} Input`;
  }

  convert(inputPath, opts) {
    const raw = fs.readFileSync(inputPath);
    if (raw.length >= 4 && raw.readUInt32LE(0) === 0x04034b50) {
      const entries = unzipEntries(raw).filter((x) => !x.name.endsWith('/'));
      const htmlEntry = entries.find((e) => /\.(xhtml|html|htm)$/i.test(e.name));
      const txtEntry = entries.find((e) => /\.txt$/i.test(e.name));
      if (!htmlEntry && !txtEntry) {
        throw new Error(`${this.fileType.toUpperCase()} ZIP payload does not include readable HTML or TXT content.`);
      }
      const fallback = path.basename(inputPath, path.extname(inputPath));
      const title = fallback;
      const content = htmlEntry
        ? htmlEntry.data.toString(opts.inputEncoding || 'utf8')
        : htmlFromText(txtEntry.data.toString(opts.inputEncoding || 'utf8'));
      return {
        metadata: { title, language: opts.language || 'en' },
        spine: [{ id: 'chapter1', href: 'text/chapter1.xhtml', title, mediaType: 'application/xhtml+xml', content }],
        resources: [],
      };
    }

    const parsed = parseMobi(raw);
    const fallback = path.basename(inputPath, path.extname(inputPath));
    const title = parsed.title || fallback;

    return {
      metadata: { title, language: opts.language || 'en' },
      spine: [{ id: 'chapter1', href: 'text/chapter1.xhtml', title, mediaType: 'application/xhtml+xml', content: parsed.content }],
      resources: [],
    };
  }
}

module.exports = { MobiInputPlugin };
