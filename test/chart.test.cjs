const test = require('node:test')
const assert = require('node:assert/strict')
const chart = require('../scripts/chart.cjs')
const run = (date='2000-02-05',time='08:30',extra='',gender='女') =>
  chart(('--date '+date+' --time '+time+' --gender '+gender+' '+extra).trim().split(' '))

test('庚辰正月初一辰时，命身及四化',()=>{
  const a = run()
  assert.deepEqual([a.年干支,a.命宫,a.身宫,a.五行局,a.来因宫],['庚辰','戌','午','土五局','迁移'])
  assert.deepEqual(a.生年四化,['太阳化禄→仆役','武曲化权→官禄','太阴化科→父母','天同化忌→田宅'])
  assert.deepEqual(a.十二宫.find(p=>p.宫==='夫妻').宫干飞化.slice(1,3),['破军化权→夫妻·离心','武曲化科→官禄·向心'])
})
test('戊庚壬化科分派',()=>{
  for (const [y,h,z] of [[1998,'右弼','太阳'],[2000,'太阴','天府'],[2002,'左辅','天府']]) {
    for (const [school,star] of [['heluo',h],['zhongzhou',z]]) {
      const a=run(y+'-06-01','12:00','--school '+school+' --year '+y)
      assert.ok(a.生年四化[2].startsWith(star+'化科'))
      assert.deepEqual(a.运限.流年.四化落本命,a.生年四化)
      assert.equal(a.运限.大限,'未起限')
    }
  }
})
test('闰月分界与公农历互校',()=>{
  const a=run('2023-02-15','00:00','--calendar lunar --leap')
  const b=run('2023-02-16','00:00','--calendar lunar --leap')
  assert.equal(a.命宫,'卯')
  assert.equal(b.命宫,'辰')
  assert.deepEqual(b.十二宫,run('2023-04-06','00:00').十二宫)
})
test('晚子时跨农历年',()=>{
  for(const [zi,date] of [['23','2000-02-05'],['00','2000-02-04']]){
    const a=run('2000-02-04','23:59','--zi '+zi)
    assert.deepEqual(a.十二宫,run(date,'00:00').十二宫)
  }
})
test('限年叠宫方向和虚岁',()=>{
  const a=run(undefined,undefined,'--year 2025').运限
  assert.deepEqual([a.虚岁,a.大限.干支,a.流年.干支,a.流年.叠宫.官禄],[26,'甲申','乙巳','兄弟'])
  assert.equal(run(undefined,undefined,'--year 2025','男').运限.大限.命宫落本命,'福德')
})
test('十二时辰和十天干的盘面完整性',()=>{
  for(let i=0;i<120;i++){
    const a=run((1990+Math.floor(i/12))+'-07-01',String(i%12*2).padStart(2,'0')+':00')
    const ps=a.十二宫
    assert.equal(new Set(ps.map(p=>p.干支[1])).size,12)
    assert.equal(new Set(ps.map(p=>p.宫)).size,12)
    const stars=ps.flatMap(p=>p.正曜.map(s=>s.slice(0,2)))
    assert.equal(stars.length,14)
    assert.equal(new Set(stars).size,14)
    for(const p of ps){
      assert.equal(ps.find(q=>q.宫===p.对宫).对宫,p.宫)
      assert.equal(p.宫干飞化.length,4)
    }
  }
})
test('拒绝无效参数',()=>{
  for(const args of [['2023-02-29'],['2022-02-01','02:10','--calendar lunar --leap'],
    [undefined,'24:00'],[undefined,undefined,'--leap'],[undefined,undefined,'--year 1999'],
    [undefined,undefined,'--school unknown'],[undefined,undefined,'--gender 男']])
    assert.throws(()=>run(...args))
})

test('除夕到初一的时辰分界，公农历和两种换日口径互校',()=>{
  const cases=[
    ['00:59','早子时','丑丑'],['01:00','丑时','子寅'],['22:59','亥时','寅子'],
    ['23:00','晚子时','丑丑'],['23:59','晚子时','丑丑'],['00:00','早子时','寅寅']
  ]
  for(const [time,hour,pair] of cases){
    const next=time==='00:00'
    const date=next?'2000-02-05':'2000-02-04'
    const lunar=next?'2000-01-01':'1999-12-29'
    const args='--zi both --year 2025'
    const solarCharts=run(date,time,args).换日对照
    const lunarCharts=run(lunar,time,args+' --calendar lunar').换日对照
    assert.equal(solarCharts.length,2)
    for(const [i,a] of solarCharts.entries()){
      const rollover=i===0 && hour==='晚子时'
      assert.equal(a.时辰,hour)
      assert.equal(a.命宫+a.身宫,rollover?'寅寅':pair)
      assert.equal(a.年干支,next||rollover?'庚辰':'己卯')
      assert.equal(a.运限.虚岁,next||rollover?26:27)
      assert.deepEqual(a,run(date,time,'--year 2025'+(i?' --zi 00':'')))
      assert.deepEqual({...lunarCharts[i],输入:a.输入,出生公历:a.出生公历},a)
      assert.deepEqual(lunarCharts[i].出生公历.split('-').map(Number),date.split('-').map(Number))
    }
  }
})
test('闰月十五晚子时按不同日期安命',()=>{
  const [a,b]=run('2023-02-15','23:00','--calendar lunar --leap --school zhongzhou --zi both').换日对照
  assert.deepEqual([a.命宫,b.命宫],['辰','卯'])
  assert.deepEqual(a.十二宫,run('2023-04-06','00:00','--school zhongzhou').十二宫)
})
