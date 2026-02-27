class Log {
  constructor() {
    this.levels = { ERROR: 0, WARN: 1, INFO: 2, DEBUG: 3 };
    this.filterLevel = this.levels.INFO;
  }

  setVerbose(v) {
    if (v >= 2) this.filterLevel = this.levels.DEBUG;
    else if (v >= 1) this.filterLevel = this.levels.INFO;
    else this.filterLevel = this.levels.INFO;
  }

  _write(method, level, args) {
    if (this.filterLevel < level) return;
    const msg = args.map((x) => (typeof x === 'string' ? x : JSON.stringify(x))).join(' ');
    const stream = method === 'error' ? process.stderr : process.stdout;
    stream.write(`${msg}\n`);
  }

  info(...args) {
    this._write('log', this.levels.INFO, args);
  }

  warn(...args) {
    this._write('log', this.levels.WARN, args);
  }

  error(...args) {
    this._write('error', this.levels.ERROR, args);
  }

  debug(...args) {
    this._write('log', this.levels.DEBUG, args);
  }

  log(...args) {
    this.info(...args);
  }
}

module.exports = { Log };
