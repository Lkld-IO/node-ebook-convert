const fs = require('fs');
const path = require('path');
const { zipEntries } = require('../lib/zip');

const IMAGE_EXT = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.avif']);

class ComicOutputPlugin {
  constructor(kind = 'cbz') {
    this.fileType = kind;
    this.name = `${kind.toUpperCase()} Output`;
  }

  convert(bookModel, outputPath, opts = {}) {
    const images = (bookModel.resources || [])
      .filter((r) => IMAGE_EXT.has(path.extname(r.href).toLowerCase()))
      .sort((a, b) => a.href.localeCompare(b.href, undefined, { numeric: true, sensitivity: 'base' }));

    if (!images.length) {
      throw new Error(`Cannot build ${this.fileType.toUpperCase()} output because no image resources are available.`);
    }

    if (this.fileType === 'cbr' && opts.log && typeof opts.log.warn === 'function') {
      opts.log.warn('CBR output is being produced with a ZIP-compatible payload; native RAR encoding is not available in pure Node mode.');
    }

    const zipItems = images.map((img, i) => {
      const ext = path.extname(img.href).toLowerCase() || '.jpg';
      const name = `${String(i + 1).padStart(4, '0')}${ext}`;
      return { name, data: img.data };
    });

    const out = zipEntries(zipItems);
    fs.writeFileSync(outputPath, out);
  }
}

module.exports = { ComicOutputPlugin };
