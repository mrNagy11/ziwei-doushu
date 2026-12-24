'use strict'
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')

// Only package runtime resources. No personal data, host settings or source tree.
function build(destination) {
  const write = (file, data) => {
    const target = path.join(destination, file)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, data)
  }
  for (const file of ['LICENSE', 'SKILL.md', 'agents/openai.yaml', 'references/reading.md',
    'references/heluo.md', 'references/zhongzhou.md', 'references/sources.md']) {
    write(file, read(file))
  }
  const source = read('scripts/chart.cjs')
  const entry = source.replace("require('iztro')", "require('./iztro.cjs')")
  if (entry === source) throw Error('Cannot locate chart dependency')
  write('scripts/chart.cjs', entry)
  // The upstream UMD build expects a browser global. Keep the alias module-local.
  write('scripts/iztro.cjs', 'const self = globalThis;\n' + read('node_modules/iztro/dist/iztro.min.js'))
  const lock = JSON.parse(read('package-lock.json'))
  const licenses = Object.entries(lock.packages).filter(([dir])=>dir).map(([dir,pkg])=>{
    if (pkg.license !== 'MIT') throw Error('Review bundled license for '+dir)
    return dir.slice('node_modules/'.length)+' '+pkg.version+'\n\n'+read(dir+'/LICENSE')
  })
  write('THIRD_PARTY_NOTICES.txt', licenses.join('\n\n'))
}
module.exports = build
if (require.main === module) build(path.join(root, 'dist', 'ziwei-doushu'))
