const fs = require('fs');
const { stripHtmlTags } = require('../preprocess');

class TxtOutputPlugin {
  constructor() {
    this.fileType = 'txt';
    this.name = 'TXT Output';
  }

  convert(bookModel, outputPath) {
    const text = bookModel.spine.map((s) => stripHtmlTags(s.content)).join('\n\n');
    fs.writeFileSync(outputPath, text, 'utf8');
  }
}

module.exports = { TxtOutputPlugin };
