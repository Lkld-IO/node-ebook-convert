class PluginRegistry {
  constructor() {
    this.inputPlugins = new Map();
    this.outputPlugins = new Map();
  }

  registerInput(format, plugin) {
    this._validateFormat(format);
    this._validatePlugin(plugin, 'input');
    this.inputPlugins.set(format.toLowerCase(), plugin);
    return this;
  }

  registerOutput(format, plugin) {
    this._validateFormat(format);
    this._validatePlugin(plugin, 'output');
    this.outputPlugins.set(format.toLowerCase(), plugin);
    return this;
  }

  getInput(format) {
    return this.inputPlugins.get(String(format).toLowerCase()) || null;
  }

  getOutput(format) {
    return this.outputPlugins.get(String(format).toLowerCase()) || null;
  }

  listInputs() {
    return Array.from(this.inputPlugins.keys());
  }

  listOutputs() {
    return Array.from(this.outputPlugins.keys());
  }

  _validateFormat(format) {
    if (!format || typeof format !== 'string') throw new Error('Format key must be a non-empty string.');
  }

  _validatePlugin(plugin, kind) {
    if (!plugin || typeof plugin.convert !== 'function') {
      throw new Error(`Registered ${kind} plugin is missing a convert(...) function.`);
    }
  }
}

module.exports = { PluginRegistry };
