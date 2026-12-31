import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(fileURLToPath(import.meta.url))
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8')
const manifest = JSON.parse(read('package.json'))
const modules = ['src/locales.js', 'src/wav.js', 'src/controller.js', 'src/ui.js', 'src/entry.js']
  .map((file) => read(file).trim())
  .join('\n\n')
const buttonCss = JSON.stringify(read('src/button.css'))
const unsafe = /(^|\n)\s*(export|import)\s/.exec(modules)
if (unsafe) {
  console.error('Source modules must be plain factory code; found:', unsafe[0].trim())
  process.exit(1)
}
const output = [
  '/** Generated file: edit src/ and run node build.mjs. */',
  'window.__ModuleLoader__.load({',
  '  id: ' + JSON.stringify(manifest.name) + ',',
  '  factory(require) {',
  "    var React = require('react');",
  '    var BUTTON_CSS = ' + buttonCss + ';',
  modules.split('\n').map((line) => '    ' + line).join('\n'),
  '    return createPlugin(React);',
  '  },',
  '});',
  '',
].join('\n')
fs.writeFileSync(path.join(root, 'client.js'), output)
console.log('built client.js', output.length, 'bytes')
