const fs = require('fs');

class HtmlOutputPlugin {
  constructor() {
    this.fileType = 'html';
    this.name = 'HTML Output';
  }

  convert(bookModel, outputPath) {
    const chapter = bookModel.spine[0];
    fs.writeFileSync(outputPath, chapter ? chapter.content : '<html><body></body></html>');
  }
}

module.exports = { HtmlOutputPlugin };
