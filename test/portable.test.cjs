'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const {execFileSync} = require('node:child_process')
const build = require('../scripts/portable.cjs')
const chart = require('../scripts/chart.cjs')

test('离线技能包可从其他工作目录运行，结果与源码一致', t => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(),'紫微 skill-'))
  t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}))
  const paths = ['.dsh/skills','.claude/skills','.codebuddy/skills','.agents/skills']
  for (const dir of paths) {
    const target = path.join(tmp,dir,'ziwei-doushu')
    build(target)
    assert.equal(fs.readFileSync(path.join(target,'LICENSE'),'utf8'),
      fs.readFileSync(path.join(__dirname,'../LICENSE'),'utf8'))
    assert.ok(fs.readFileSync(path.join(target,'THIRD_PARTY_NOTICES.txt'),'utf8').includes('iztro '))
    const md = fs.readFileSync(path.join(target,'SKILL.md'),'utf8')
    assert.match(md,/^---\r?\nname: ziwei-doushu\r?\ndescription: .+\r?\nlicense: MIT\r?\nmetadata:\r?\n  author: "此间星使SZ"\r?\n---/)
    for (const [,ref] of md.matchAll(/\]\((references\/[^)]+)\)/g)) {
      assert.ok(fs.existsSync(path.join(target,ref)))
    }
    for (const input of [
      '--date 2000-02-05 --time 08:30 --gender 女 --school heluo --year 2025',
      '--calendar lunar --date 2023-02-16 --leap --time 23:10 --gender 男 --school zhongzhou --zi 00'
    ]) {
      const args=input.split(' ')
      const result=execFileSync(process.execPath,[path.join(target,'scripts/chart.cjs'),...args],
        {cwd:tmp, encoding:'utf8',env:{...process.env,NODE_PATH:''}})
      assert.deepEqual(JSON.parse(result),chart(args))
    }
  }
})
