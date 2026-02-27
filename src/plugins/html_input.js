const fs = require('fs');
const path = require('path');

class HtmlInputPlugin {
  constructor() {
    this.fileType = 'html';
    this.name = 'HTML Input';
  }

  convert(inputPath, opts) {
    const enc = opts.inputEncoding || 'utf8';
    const html = fs.readFileSync(inputPath).toString(enc);
    const title = path.basename(inputPath, path.extname(inputPath));
    return {
      metadata: { title, language: opts.language || 'en' },
      spine: [{ id: 'chapter1', href: 'text/chapter1.xhtml', title, mediaType: 'application/xhtml+xml', content: html }],
      resources: [],
    };
  }
}

module.exports = { HtmlInputPlugin };
