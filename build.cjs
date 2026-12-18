const fs = require('fs')
fs.mkdirSync('assets', { recursive: true })
const conf = process.env.PB_CONFIG ? JSON.parse(fs.readFileSync(process.env.PB_CONFIG, 'utf8')) : {}
const define = Object.fromEntries(
  ['PB_FIREBASE_KEY', 'PB_FIREBASE_PROJECT', 'PB_FIREBASE_APP', 'PB_PHOTON_ID'].map((k) => [
    '__' + k + '__',
    JSON.stringify(process.env[k] || conf[k] || ''),
  ]),
)
define.__PB_PHOTO__ = JSON.stringify(
  'data:image/jpeg;base64,' + fs.readFileSync('site/first.jpg').toString('base64'),
)
let font = ''
for (let [name, id, w] of [
  ['Head', 'russo-one', 400],
  ['Text', 'montserrat', 700],
])
  for (let lang of ['latin', 'cyrillic']) {
    const data = fs
      .readFileSync(
        require.resolve('@fontsource/' + id + '/files/' + id + '-' + lang + '-' + w + '-normal.woff2'),
      )
      .toString('base64')
    font +=
      '@font-face{font-family:' +
      name +
      ';src:url(data:font/woff2;base64,' +
      data +
      ') format("woff2");unicode-range:' +
      (lang == 'latin' ? 'U+0000-03FF,U+2000-FFFF' : 'U+0400-052F') +
      '}'
  }
let code = require('esbuild').buildSync({
  define,
  entryPoints: ['app.js'],
  alias: { ws: './socket.cjs' },
  bundle: true,
  minify: true,
  write: false,
  target: 'chrome95',
}).outputFiles[0].text
const notes = ['three', '@fontsource/russo-one', '@fontsource/montserrat']
  .map((m) =>
    fs.readFileSync(
      require('path').join(require('path').resolve(require.resolve('three'), '../../..'), m, 'LICENSE'),
      'utf8',
    ),
  )
  .join('\n')
fs.writeFileSync(
  'assets/index.html',
  fs
    .readFileSync('ui.html', 'utf8')
    .replace('FONTS', () => font)
    .replace('BUNDLE', () => code.replace(/<\/script/gi, '<\\/script')) +
    '<!--\n' +
    notes +
    '\n-->',
)
