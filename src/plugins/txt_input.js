const fs = require('fs');
const path = require('path');
const { htmlFromText } = require('../preprocess');

class TxtInputPlugin {
  constructor() {
    this.fileType = 'txt';
    this.name = 'TXT Input';
  }

  convert(inputPath, opts) {
    const raw = fs.readFileSync(inputPath);
    const enc = opts.inputEncoding || 'utf8';
    const text = raw.toString(enc);
    const html = htmlFromText(text);
    const title = path.basename(inputPath, path.extname(inputPath));
    return {
      metadata: { title, language: opts.language || 'en' },
      spine: [{ id: 'chapter1', href: 'text/chapter1.xhtml', title, mediaType: 'application/xhtml+xml', content: html }],
      resources: [],
    };
  }
}

module.exports = { TxtInputPlugin };
