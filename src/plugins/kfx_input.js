const fs = require('fs');
const path = require('path');
const { unzipEntries } = require('../lib/zip');
const { htmlFromText } = require('../preprocess');

class KfxInputPlugin {
  constructor() {
    this.fileType = 'kfx';
    this.name = 'KFX Input';
  }

  convert(inputPath, opts) {
    const raw = fs.readFileSync(inputPath);

    // Handle KFX-ZIP style bundles. Raw DRM KFX containers are not currently decoded.
    if (raw.length >= 4 && raw.readUInt32LE(0) === 0x04034b50) {
      const entries = unzipEntries(raw).filter((e) => !e.name.endsWith('/'));
      const htmlEntry = entries.find((e) => /\.(xhtml|html|htm)$/i.test(e.name));
      const txtEntry = entries.find((e) => /\.txt$/i.test(e.name));

      const title = path.basename(inputPath, path.extname(inputPath));
      let content = '<html><body></body></html>';
      if (htmlEntry) content = htmlEntry.data.toString(opts.inputEncoding || 'utf8');
      else if (txtEntry) content = htmlFromText(txtEntry.data.toString(opts.inputEncoding || 'utf8'));

      return {
        metadata: { title, language: opts.language || 'en' },
        spine: [{ id: 'chapter1', href: 'text/chapter1.xhtml', title, mediaType: 'application/xhtml+xml', content }],
        resources: [],
      };
    }

    throw new Error('KFX input format is not supported for this container type. Only ZIP-style KFX bundles are accepted in pure Node mode.');
  }
}

module.exports = { KfxInputPlugin };
