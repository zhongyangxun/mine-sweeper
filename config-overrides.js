const path = require('path')
const webpack = require('webpack')

function override(config) {
  // webpack-dev-middleware 8 的客户端把 CJS 日志模块按具名导出引入，
  // 在当前 webpack 配置里会在启动时抛错，页面因此空白。换成等价的小日志模块。
  const logReplacement = path.resolve(__dirname, 'scripts/dev-middleware-log.js')
  config.plugins.push(new webpack.NormalModuleReplacementPlugin(/log\.js$/, (resource) => {
    const request = resource.request || ''
    const context = resource.context || ''
    const resolved = resource.createData && resource.createData.resource || ''
    const haystack = `${request}\n${context}\n${resolved}`
    if (!haystack.includes('webpack-dev-middleware')) return
    if (resource.createData) resource.createData.resource = logReplacement
    if (typeof resource.request === 'string') resource.request = logReplacement
  }))

  return {
    ...config,
    output: {
      ...config.output,
      publicPath: './'
    },
    resolve: {
      alias: {
        components: path.resolve(__dirname, 'src/components'),
        containers: path.resolve(__dirname, 'src/containers'),
        data: path.resolve(__dirname, 'src/data'),
        common: path.resolve(__dirname, 'src/common'),
        store: path.resolve(__dirname, 'src/store'),
        resource: path.resolve(__dirname, 'src/resource')
      }
    }
  }
}

// react-scripts 5 按 webpack-dev-server 4 写配置。
// 补丁只存在于 6.x，这里把已删除的选项翻译成 6.x 还能接受的写法。
function adaptDevServer(config) {
  const before = config.onBeforeSetupMiddleware
  const after = config.onAfterSetupMiddleware
  delete config.onBeforeSetupMiddleware
  delete config.onAfterSetupMiddleware

  if (Object.prototype.hasOwnProperty.call(config, 'https')) {
    const https = config.https
    delete config.https
    if (https) {
      config.server = typeof https === 'object'
        ? { type: 'https', options: https }
        : { type: 'https' }
    }
  }

  config.setupMiddlewares = (middlewares, devServer) => {
    if (typeof before === 'function') before(devServer)
    if (typeof after === 'function') after(devServer)
    return middlewares
  }

  return config
}

module.exports = {
  webpack: override,
  devServer(configFunction) {
    return function devServer(proxy, allowedHost) {
      return adaptDevServer(configFunction(proxy, allowedHost))
    }
  }
}
