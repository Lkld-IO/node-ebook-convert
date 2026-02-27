const { NullLog } = require('./core/null-log');
const { PathResolver } = require('./core/path-resolver');
const { ConversionOptionsResolver } = require('./core/options-resolver');
const { SearchReplacePatternReader } = require('./core/search-replace-reader');
const { ConversionEngine } = require('./conversion-engine');

class ConversionService {
  constructor({ pathResolver, optionsResolver, engineFactory } = {}) {
    this.pathResolver = pathResolver || new PathResolver();
    this.optionsResolver = optionsResolver || new ConversionOptionsResolver(new SearchReplacePatternReader());
    this.engineFactory = engineFactory || ((log) => new ConversionEngine({ log }));
  }

  async convert(input, output, options = {}) {
    const log = options.log || new NullLog();
    const normalizedPaths = this.pathResolver.resolve(input, output);
    const normalizedOptions = this.optionsResolver.resolve(options);

    const engine = this.engineFactory(log);
    return engine.run(normalizedPaths.inputPath, normalizedPaths.outputPath, normalizedOptions);
  }

  getSupportedInputFormats() {
    const engine = this.engineFactory(new NullLog());
    return engine.getSupportedInputFormats().slice().sort();
  }

  getSupportedOutputFormats() {
    const engine = this.engineFactory(new NullLog());
    return engine.getSupportedOutputFormats().slice().sort();
  }

  readSearchReplacePatterns(filePath) {
    return this.optionsResolver.patternReader.fromFile(filePath);
  }
}

const defaultService = new ConversionService();

module.exports = {
  ConversionService,
  convert: defaultService.convert.bind(defaultService),
  getSupportedInputFormats: defaultService.getSupportedInputFormats.bind(defaultService),
  getSupportedOutputFormats: defaultService.getSupportedOutputFormats.bind(defaultService),
  readSearchReplacePatterns: defaultService.readSearchReplacePatterns.bind(defaultService),
};
