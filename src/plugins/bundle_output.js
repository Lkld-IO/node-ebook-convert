const path = require('path');
const { ensureDir, writeFileEnsured } = require('../lib/fs-utils');

class BundleOutputPlugin {
  constructor() {
    this.fileType = 'bundle';
    this.name = 'Bundle Output';
  }

  convert(bookModel, outputPath) {
    ensureDir(outputPath);
    const manifest = {
      metadata: bookModel.metadata,
      spine: bookModel.spine.map((x) => ({ id: x.id, href: x.href, mediaType: x.mediaType, title: x.title })),
      resources: bookModel.resources.map((x) => ({ href: x.href })),
    };

    for (const chapter of bookModel.spine) {
      writeFileEnsured(path.join(outputPath, chapter.href), chapter.content);
    }

    for (const res of bookModel.resources) {
      writeFileEnsured(path.join(outputPath, res.href), res.data);
    }

    writeFileEnsured(path.join(outputPath, 'manifest.json'), JSON.stringify(manifest, null, 2));
  }
}

module.exports = { BundleOutputPlugin };
