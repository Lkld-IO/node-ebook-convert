const { zipEntries } = require('../lib/zip');
const { guessMimeByExt } = require('../lib/fs-utils');
const fs = require('fs');

function xmlEscape(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

class EpubOutputPlugin {
  constructor() {
    this.fileType = 'epub';
    this.name = 'EPUB Output';
  }

  convert(bookModel, outputPath) {
    const title = xmlEscape(bookModel.metadata.title || 'Untitled');
    const lang = xmlEscape(bookModel.metadata.language || 'en');

    const manifestItems = [];
    const spineItems = [];
    const zipItems = [];

    for (const chapter of bookModel.spine) {
      manifestItems.push(`<item id="${chapter.id}" href="${chapter.href}" media-type="application/xhtml+xml"/>`);
      spineItems.push(`<itemref idref="${chapter.id}"/>`);
      zipItems.push({ name: `OEBPS/${chapter.href}`, data: Buffer.from(chapter.content, 'utf8') });
    }

    let idx = 0;
    for (const res of bookModel.resources) {
      idx += 1;
      const id = `res${idx}`;
      const href = res.href;
      manifestItems.push(`<item id="${id}" href="${href}" media-type="${guessMimeByExt(href.slice(href.lastIndexOf('.')))}"/>`);
      zipItems.push({ name: `OEBPS/${href}`, data: res.data });
    }

    const opf = `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="2.0" unique-identifier="bookid">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="bookid">urn:uuid:00000000-0000-0000-0000-000000000000</dc:identifier>
    <dc:title>${title}</dc:title>
    <dc:language>${lang}</dc:language>
  </metadata>
  <manifest>
    ${manifestItems.join('\n    ')}
    <item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>
  </manifest>
  <spine toc="ncx">
    ${spineItems.join('\n    ')}
  </spine>
</package>`;

    const firstId = bookModel.spine[0] ? bookModel.spine[0].id : 'chapter1';
    const toc = `<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head><meta name="dtb:uid" content="urn:uuid:00000000-0000-0000-0000-000000000000"/></head>
  <docTitle><text>${title}</text></docTitle>
  <navMap>
    <navPoint id="${firstId}" playOrder="1"><navLabel><text>${title}</text></navLabel><content src="${bookModel.spine[0] ? bookModel.spine[0].href : 'text/chapter1.xhtml'}"/></navPoint>
  </navMap>
</ncx>`;

    const container = `<?xml version="1.0"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`;

    const zip = zipEntries([
      { name: 'mimetype', data: Buffer.from('application/epub+zip', 'utf8'), store: true },
      { name: 'META-INF/container.xml', data: Buffer.from(container, 'utf8') },
      { name: 'OEBPS/content.opf', data: Buffer.from(opf, 'utf8') },
      { name: 'OEBPS/toc.ncx', data: Buffer.from(toc, 'utf8') },
      ...zipItems,
    ]);

    fs.writeFileSync(outputPath, zip);
  }
}

module.exports = { EpubOutputPlugin };
