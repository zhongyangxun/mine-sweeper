function write(level, args) {
  const fn = console[level] || console.log
  fn.apply(console, ['[webpack-dev-middleware]'].concat(args))
}

export function setLogLevel() {}

export function setLogName() {}

export const log = {
  error(...args) { write('error', args) },
  warn(...args) { write('warn', args) },
  info(...args) { write('info', args) },
  log(...args) { write('log', args) },
  groupCollapsed(...args) { write('groupCollapsed', args) },
  groupEnd() {
    if (console.groupEnd) console.groupEnd()
  }
}
