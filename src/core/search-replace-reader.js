const fs = require('fs');

class SearchReplacePatternReader {
  fromFile(filePath) {
    const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
    const pairs = [];
    let current = null;

    for (const line of lines) {
      if (current === null) {
        if (!line.trim()) continue;
        try {
          new RegExp(line, 'gmu');
        } catch (_err) {
          throw new Error(`Search/replace pattern failed to compile in ${filePath}: ${line}`);
        }
        current = line;
      } else {
        pairs.push([current, line]);
        current = null;
      }
    }

    return pairs;
  }
}

module.exports = { SearchReplacePatternReader };
