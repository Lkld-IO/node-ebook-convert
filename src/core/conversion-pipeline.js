const path = require('path');
const { ensureDir } = require('../lib/fs-utils');

class ConversionPipeline {
  constructor(registry, transforms = []) {
    this.registry = registry;
    this.transforms = transforms;
  }

  run(inputPath, outputPath, options, log, onProgress = () => {}) {
    const inputFmt = path.extname(inputPath).slice(1).toLowerCase();
    const outputFmt = path.extname(outputPath).slice(1).toLowerCase() || 'bundle';

    const inputPlugin = this.registry.getInput(inputFmt);
    if (!inputPlugin) {
      throw new Error(`Input format "${inputFmt}" is not supported. Available inputs: ${this.registry.listInputs().join(', ')}`);
    }

    const outputPlugin = this.registry.getOutput(outputFmt);
    if (!outputPlugin) {
      throw new Error(`Output format "${outputFmt}" is not supported. Available outputs: ${this.registry.listOutputs().join(', ')} or a directory target for "bundle".`);
    }

    onProgress(0.05, 'Loading source document...');
    let bookModel = inputPlugin.convert(inputPath, options);

    onProgress(0.4, 'Running content transforms...');
    for (const transform of this.transforms) {
      bookModel = transform.apply(bookModel, options);
    }

    onProgress(0.75, `Generating ${outputFmt.toUpperCase()} output...`);
    if (outputFmt === 'bundle' && path.extname(outputPath) === '') ensureDir(outputPath);

    outputPlugin.convert(bookModel, outputPath, { ...options, log });

    onProgress(1.0, 'Conversion complete.');
    log.info(`Created ${outputFmt.toUpperCase()} file at ${outputPath}`);
    return outputPath;
  }
}

module.exports = { ConversionPipeline };
