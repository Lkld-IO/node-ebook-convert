const { PluginRegistry } = require('../core/plugin-registry');
const { TxtInputPlugin } = require('./txt_input');
const { HtmlInputPlugin } = require('./html_input');
const { EpubInputPlugin } = require('./epub_input');
const { MobiInputPlugin } = require('./mobi_input');
const { KfxInputPlugin } = require('./kfx_input');
const { ComicInputPlugin } = require('./comic_input');
const { HtmlOutputPlugin } = require('./html_output');
const { TxtOutputPlugin } = require('./txt_output');
const { BundleOutputPlugin } = require('./bundle_output');
const { EpubOutputPlugin } = require('./epub_output');
const { KindleOutputPlugin } = require('./kindle_output');
const { ComicOutputPlugin } = require('./comic_output');

function createDefaultPluginRegistry() {
  const registry = new PluginRegistry();

  const txtInput = new TxtInputPlugin();
  const htmlInput = new HtmlInputPlugin();
  registry
    .registerInput('txt', txtInput)
    .registerInput('text', txtInput)
    .registerInput('html', htmlInput)
    .registerInput('htm', htmlInput)
    .registerInput('xhtml', htmlInput)
    .registerInput('epub', new EpubInputPlugin())
    .registerInput('mobi', new MobiInputPlugin('mobi'))
    .registerInput('prc', new MobiInputPlugin('prc'))
    .registerInput('azw', new MobiInputPlugin('azw'))
    .registerInput('azw3', new MobiInputPlugin('azw3'))
    .registerInput('kfx', new KfxInputPlugin())
    .registerInput('cbz', new ComicInputPlugin('cbz'))
    .registerInput('cbr', new ComicInputPlugin('cbr'));

  const txtOutput = new TxtOutputPlugin();
  const htmlOutput = new HtmlOutputPlugin();
  registry
    .registerOutput('txt', txtOutput)
    .registerOutput('html', htmlOutput)
    .registerOutput('htm', htmlOutput)
    .registerOutput('epub', new EpubOutputPlugin())
    .registerOutput('bundle', new BundleOutputPlugin())
    .registerOutput('mobi', new KindleOutputPlugin('mobi'))
    .registerOutput('azw', new KindleOutputPlugin('azw'))
    .registerOutput('azw3', new KindleOutputPlugin('azw3'))
    .registerOutput('kfx', new KindleOutputPlugin('kfx'))
    .registerOutput('cbz', new ComicOutputPlugin('cbz'))
    .registerOutput('cbr', new ComicOutputPlugin('cbr'));

  return registry;
}

module.exports = {
  createDefaultPluginRegistry,
};
