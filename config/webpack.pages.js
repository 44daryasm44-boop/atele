const fs = require('fs')
const path = require('path')
const HtmlWebpackPlugin = require('html-webpack-plugin')

// Keep the supplied landing pages independent of the shop stylesheet.
class AtelierAssets {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap('AtelierAssets', (compilation) => {
      compilation.hooks.processAssets.tap(
        {
          name: 'AtelierAssets',
          stage: compiler.webpack.Compilation.PROCESS_ASSETS_STAGE_SUMMARIZE,
        },
        () => {
          function copy(folder, prefix = '') {
            compilation.contextDependencies.add(folder)
            for (const file of fs.readdirSync(folder, {
              withFileTypes: true,
            })) {
              if (file.name.startsWith('.')) continue
              // ProductionHero imports the selected photo. Keep draft variants out of docs.
              if (!prefix && file.name === 'atelier-hero') continue
              const source = path.join(folder, file.name),
                dest = prefix + file.name
              if (file.isDirectory()) {
                copy(source, dest + '/')
                continue
              }
              compilation.fileDependencies.add(source)
              let data = fs.readFileSync(source)
              if (file.name.endsWith('.html'))
                data = data
                  .toString()
                  .replace(/^[ \t]*<script src="\.\.\/preview\.js"><\/script>\r?\n/m, '')
                  .replace(
                    '</body>',
                    '<div id="root"></div><link rel="stylesheet" href="index.css"><script src="index.js"></script></body>',
                  )
              compilation.emitAsset(
                dest,
                new compiler.webpack.sources.RawSource(data),
              )
            }
          }
          copy(path.resolve('src/static'))
          copy(path.resolve('src/media'), 'media/')
        },
      )
    })
  }
}
module.exports = [
  new HtmlWebpackPlugin({
    template: './src/index.html',
    filename: 'shop.html',
    chunks: ['index'],
  }),
  new AtelierAssets(),
]
