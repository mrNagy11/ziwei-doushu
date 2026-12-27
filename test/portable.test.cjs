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

test('中文表按命宫起排，两派分开显示飞化和运限', t => {
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ziwei-md-'))
  t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}))
  build(tmp)
  for(const school of ['heluo','zhongzhou']){
    const args=['--date','2000-02-05','--time','08:30','--gender','女','--school',school,
      '--year',school==='heluo'?'2025':'2000']
    const a=chart(args)
    const text=execFileSync(process.execPath,[path.join(tmp,'scripts/chart.cjs'),...args,'--markdown'],{encoding:'utf8'})
    const rows=text.split('##')[0].split('\n').filter(s=>s.startsWith('| ')).slice(2)
    assert.equal(rows.length,12)
    assert.ok(rows[0].startsWith('| 命宫 | 丙戌 |'))
    assert.equal(rows.filter(s=>s.includes('（身宫）')).length,1)
    assert.ok(text.includes(a.生年四化.join('，')))
    assert.ok(text.includes(a.运限.流年.四化落本命.join('，')))
    assert.equal(text.includes('未起限'),school==='zhongzhou')
    assert.equal(text.includes('## 宫干飞化'),school==='heluo')
    if(school==='heluo') for(const p of a.十二宫) assert.ok(text.includes(p.宫干飞化.join(' | ')))
  }
})

test('离线版换日表分列虚岁，非晚子时不重复整盘',t=>{
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ziwei-boundary-'))
  t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}))
  build(tmp)
  const render=(time,year)=>execFileSync(process.execPath,[path.join(tmp,'scripts/chart.cjs'),
    '--date','2000-02-04','--time',time,'--gender','女','--zi','both','--year',year,'--markdown'],{encoding:'utf8'})
  const md=render('23:00','2025')
  assert.ok(md.includes('| 2025 年虚岁 | 26 | 27 |'))
  assert.equal(md.split('| 宫位 |').length,3)
  const same=render('22:59','2000')
  assert.ok(same.includes('| 大限命宫落本命 | 未起限 | 未起限 |'))
  assert.equal(same.split('| 宫位 |').length,2)
})
