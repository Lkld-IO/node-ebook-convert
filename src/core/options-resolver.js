const path = require('path');

class ConversionOptionsResolver {
  constructor(patternReader) {
    this.patternReader = patternReader;
  }

  resolve(rawOptions = {}) {
    const verbose = Number.isFinite(rawOptions.verbose) ? rawOptions.verbose : 0;
    const inputEncoding = rawOptions.inputEncoding || 'utf8';
    const language = rawOptions.language || 'en';

    const searchReplacePatterns = Array.isArray(rawOptions.searchReplacePatterns)
      ? rawOptions.searchReplacePatterns
      : (rawOptions.searchReplaceFile
        ? this.patternReader.fromFile(path.resolve(rawOptions.searchReplaceFile))
        : []);

    const onProgress = typeof rawOptions.onProgress === 'function' ? rawOptions.onProgress : () => {};

    return {
      verbose,
      inputEncoding,
      language,
      searchReplacePatterns,
      onProgress,
    };
  }
}

module.exports = { ConversionOptionsResolver };
