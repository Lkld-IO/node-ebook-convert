const { applySearchReplace } = require('../search_replace');

class SearchReplaceTransform {
  apply(bookModel, options) {
    const patterns = options.searchReplacePatterns;
    if (!Array.isArray(patterns) || patterns.length === 0) return bookModel;

    for (const item of bookModel.spine || []) {
      item.content = applySearchReplace(item.content, patterns);
    }
    return bookModel;
  }
}

module.exports = { SearchReplaceTransform };
