const test = require('node:test')
const assert = require('node:assert/strict')
const chart = require('../scripts/chart.cjs')

// Synthetic dates realize the published conditions. They are not the subjects' birth dates.
function sample(date,time,school='zhongzhou') {
  const year = Number(date.slice(0,4))+24
  return chart(['--date',date,'--calendar','lunar','--gender','女','--time',time,
    '--school',school,'--year',String(year)])
}
const branch = (a,b) => a.十二宫.find(p=>p.干支[1]===b)
test('初级讲义 19–20 页：乙未年戊寅坐命，土五局，阴女顺行',()=>{
  const a=sample('2015-01-01','00:00')
  assert.equal(a.年干支,'乙未')
  assert.equal(branch(a,'寅').干支,'戊寅')
  assert.equal(branch(a,'寅').宫,'命宫')
  assert.equal(a.五行局,'土五局')
  assert.deepEqual(branch(a,'寅').大限虚岁,[5,14])
  assert.deepEqual(branch(a,'辰').大限虚岁,[25,34])
  assert.equal(a.运限.大限.命宫落本命,'福德')
})
test('初级讲义 41 页：壬辰年卯时火铃',()=>{
  const a=sample('2012-01-01','05:00')
  assert.equal(a.年干支,'壬辰')
  assert.ok(branch(a,'巳').辅煞.some(s=>s.startsWith('火星')))
  assert.ok(branch(a,'丑').辅煞.some(s=>s.startsWith('铃星')))
})
test('初级讲义 61 页：复现机阴坐申、丁干四化、庚戌大限叠宫',()=>{
  const a=sample('1997-07-28','00:00')
  assert.equal(a.命宫,'申')
  assert.deepEqual(a.生年四化,['太阴化禄→命宫','天同化权→财帛','天机化科→命宫','巨门化忌→福德'])
  assert.deepEqual(branch(a,'戌').大限虚岁,[25,34])
  assert.equal(a.运限.大限.干支,'庚戌')
  assert.equal(a.运限.大限.叠宫.夫妻,'命宫')
})
test('止观录 209 页：壬干寅申轴，天梁离心禄、左辅向心科',()=>{
  const a=sample('2012-05-12','00:00','heluo')
  const source=branch(a,'寅')
  assert.equal(source.干支,'壬寅')
  assert.equal(a.来因宫,source.宫)
  assert.equal(source.宫干飞化[0],'天梁化禄→'+source.宫+'·离心')
  assert.equal(source.宫干飞化[2],'左辅化科→'+branch(a,'申').宫+'·向心')
})
