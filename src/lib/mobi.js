const { htmlFromText } = require('../preprocess');

function palmDocDecompress(buffer) {
  const out = [];
  let i = 0;

  while (i < buffer.length) {
    const c = buffer[i];

    if (c === 0x00) {
      out.push(0x00);
      i += 1;
      continue;
    }

    if (c >= 0x01 && c <= 0x08) {
      const n = c;
      i += 1;
      for (let j = 0; j < n && i < buffer.length; j += 1, i += 1) {
        out.push(buffer[i]);
      }
      continue;
    }

    if (c >= 0x09 && c <= 0x7f) {
      out.push(c);
      i += 1;
      continue;
    }

    if (c >= 0xc0) {
      out.push(0x20, c ^ 0x80);
      i += 1;
      continue;
    }

    if (i + 1 >= buffer.length) break;

    const c2 = buffer[i + 1];
    const pair = (c << 8) | c2;
    const distance = (pair >> 3) & 0x7ff;
    const length = (pair & 0x0007) + 3;
    i += 2;

    if (distance === 0 || distance > out.length) continue;

    for (let j = 0; j < length; j += 1) {
      const idx = out.length - distance;
      if (idx < 0 || idx >= out.length) break;
      out.push(out[idx]);
    }
  }

  return Buffer.from(out);
}

function parsePalmRecords(buffer) {
  if (buffer.length < 86) throw new Error('MOBI container is too small to contain a valid Palm database header.');
  const numRecords = buffer.readUInt16BE(76);
  if (!numRecords) throw new Error('MOBI container has no Palm records.');

  const offsets = [];
  for (let i = 0; i < numRecords; i += 1) {
    const recInfo = 78 + i * 8;
    if (recInfo + 8 > buffer.length) throw new Error('MOBI record table is truncated or malformed.');
    offsets.push(buffer.readUInt32BE(recInfo));
  }

  const records = [];
  for (let i = 0; i < offsets.length; i += 1) {
    const start = offsets[i];
    const end = i + 1 < offsets.length ? offsets[i + 1] : buffer.length;
    if (start >= buffer.length || end > buffer.length || start > end) {
      throw new Error('MOBI record offsets are invalid.');
    }
    records.push(buffer.slice(start, end));
  }

  return records;
}

function decodeText(buf, encodingCode) {
  if (encodingCode === 65001) return buf.toString('utf8');
  if (encodingCode === 1252) return buf.toString('latin1');
  try {
    return buf.toString('utf8');
  } catch (_err) {
    return buf.toString('latin1');
  }
}

function parseMobi(buffer) {
  const records = parsePalmRecords(buffer);
  const header = records[0];
  if (header.length < 16) throw new Error('MOBI text header record is too short.');

  const compression = header.readUInt16BE(0);
  const textLength = header.readUInt32BE(4);
  const recordCount = header.readUInt16BE(8);

  if (records.length < 1 + recordCount) {
    throw new Error('MOBI text records are missing or incomplete.');
  }

  let title = 'Untitled';
  let encodingCode = 65001;
  const mobiOffset = 16;

  if (header.length >= mobiOffset + 8 && header.slice(mobiOffset, mobiOffset + 4).toString('ascii') === 'MOBI') {
    const mobiHeaderLength = header.readUInt32BE(mobiOffset + 4);
    if (header.length >= mobiOffset + 16) {
      encodingCode = header.readUInt32BE(mobiOffset + 12);
    }

    if (mobiHeaderLength >= 92 && header.length >= mobiOffset + 92) {
      const fullNameOffset = header.readUInt32BE(mobiOffset + 84);
      const fullNameLength = header.readUInt32BE(mobiOffset + 88);
      const start = mobiOffset + fullNameOffset;
      const end = start + fullNameLength;
      if (fullNameLength > 0 && start >= 0 && end <= header.length) {
        title = header.slice(start, end).toString('utf8').trim() || title;
      }
    }
  }

  const textParts = [];
  for (let i = 1; i <= recordCount; i += 1) {
    const rec = records[i];
    if (compression === 1) textParts.push(rec);
    else if (compression === 2) textParts.push(palmDocDecompress(rec));
    else throw new Error(`MOBI compression type ${compression} is not supported by this parser.`);
  }

  let textBuf = Buffer.concat(textParts);
  if (textLength > 0 && textLength < textBuf.length) {
    textBuf = textBuf.slice(0, textLength);
  }

  const raw = decodeText(textBuf, encodingCode);
  const htmlLike = /<(html|body|p|div|h1|h2|h3)\b/i.test(raw);
  const content = htmlLike ? raw : htmlFromText(raw);

  return {
    title,
    content,
    encodingCode,
    compression,
  };
}

module.exports = {
  parseMobi,
};
