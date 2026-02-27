const fs = require('fs');
const path = require('path');

class PathResolver {
  resolve(input, output) {
    if (typeof input !== 'string' || !input.trim()) throw new Error('Input path must be a non-empty string.');
    if (typeof output !== 'string' || !output.trim()) throw new Error('Output path must be a non-empty string.');

    const inputAbs = path.resolve(input);
    let outputResolved = output;

    if (output.startsWith('.') && !output.startsWith('..') && !output.includes('/') && !output.includes('\\')) {
      outputResolved = `${path.parse(inputAbs).name}${output}`;
    }

    const outputAbs = path.resolve(outputResolved);

    if (!fs.existsSync(inputAbs)) {
      throw new Error(`Input file was not found or is not accessible: ${inputAbs}`);
    }
    if (inputAbs === outputAbs) {
      throw new Error('Input and output resolve to the same path; choose a different output target.');
    }

    return { inputPath: inputAbs, outputPath: outputAbs };
  }
}

module.exports = { PathResolver };
