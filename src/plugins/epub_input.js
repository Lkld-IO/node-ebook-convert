const fs = require('fs');
const path = require('path');
const { unzipEntries } = require('../lib/zip');

class EpubInputPlugin {
  constructor() {
    this.fileType = 'epub';
    this.name = 'EPUB Input';
  }

  convert(inputPath, opts) {
    const entries = unzipEntries(fs.readFileSync(inputPath)).filter((x) => !x.name.endsWith('/'));
    const htmlEntry = entries.find((e) => /\.(xhtml|html|htm)$/i.test(e.name));
    if (!htmlEntry) throw new Error('EPUB archive has no readable HTML/XHTML spine content.');

    const title = path.basename(inputPath, path.extname(inputPath));
    const html = htmlEntry.data.toString(opts.inputEncoding || 'utf8');

    return {
      metadata: { title, language: opts.language || 'en' },
      spine: [{ id: 'chapter1', href: htmlEntry.name, title, mediaType: 'application/xhtml+xml', content: html }],
      resources: entries
        .filter((e) => e.name !== htmlEntry.name)
        .map((e) => ({ href: e.name, data: e.data })),
    };
  }
}

module.exports = { EpubInputPlugin };
