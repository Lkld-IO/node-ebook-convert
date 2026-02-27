const { createDefaultPluginRegistry } = require('./plugins');
const { ConversionPipeline } = require('./core/conversion-pipeline');
const { SearchReplaceTransform } = require('./core/search-replace-transform');

class ConversionEngine {
  constructor({ log, registry, pipeline } = {}) {
    this.log = log;
    this.registry = registry || createDefaultPluginRegistry();
    this.pipeline = pipeline || new ConversionPipeline(this.registry, [new SearchReplaceTransform()]);
  }

  run(inputPath, outputPath, options = {}) {
    if (options.verbose > 1 && this.log && typeof this.log.setVerbose === 'function') {
      this.log.setVerbose(options.verbose);
    }
    return this.pipeline.run(inputPath, outputPath, options, this.log, options.onProgress);
  }

  getSupportedInputFormats() {
    return this.registry.listInputs();
  }

  getSupportedOutputFormats() {
    return this.registry.listOutputs();
  }
}

module.exports = {
  ConversionEngine,
};
