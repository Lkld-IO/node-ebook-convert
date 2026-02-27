const { EpubOutputPlugin } = require('./epub_output');

class KindleOutputPlugin {
  constructor(fileType) {
    this.fileType = fileType;
    this.name = `${fileType.toUpperCase()} Compatibility Output`;
    this.delegate = new EpubOutputPlugin();
  }

  convert(bookModel, outputPath, opts = {}) {
    if (opts.log && typeof opts.log.warn === 'function') {
      opts.log.warn(
        `${this.fileType.toUpperCase()} output is being emitted using an EPUB-compatible container. ` +
        'This mode prioritizes portability and does not generate a fully native Kindle binary.'
      );
    }
    this.delegate.convert(bookModel, outputPath, opts);
  }
}

module.exports = { KindleOutputPlugin };
