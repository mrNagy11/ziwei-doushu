'use strict'
const { astro } = require('iztro')
const { parseArgs } = require('node:util')
const stems = '甲乙丙丁戊己庚辛壬癸'
const branches = '子丑寅卯辰巳午未申酉戌亥'
const common = {
  甲: '廉贞 破军 武曲 太阳', 乙: '天机 天梁 紫微 太阴',
  丙: '天同 天机 文昌 廉贞', 丁: '太阴 天同 天机 巨门',
  戊: '贪狼 太阴 右弼 天机', 己: '武曲 贪狼 天梁 文曲',
  庚: '太阳 武曲 太阴 天同', 辛: '巨门 太阳 文曲 文昌',
  壬: '天梁 紫微 左辅 武曲', 癸: '破军 巨门 太阴 贪狼'
}
const tables = {
  heluo: common,
  zhongzhou: { ...common, 戊: '贪狼 太阴 太阳 天机', 庚: '太阳 武曲 天府 天同', 壬: '天梁 紫微 天府 武曲' }
}
function chart(args) {
  const options = Object.fromEntries(['date','time','gender','school','calendar','zi','year']
    .map(key => [key, {type:'string'}]))
  options.leap = {type:'boolean'}
  options.markdown = {type:'boolean'}
  const {values:v, tokens} = parseArgs({args, options, tokens:true})
  if (new Set(tokens.map(t=>t.name)).size !== tokens.length) throw Error('请勿重复传参')
  if (v.zi === 'both') {
    return {换日对照: ['23','00'].map(zi=>singleChart({...v,zi}))}
  }
  return singleChart(v)
}
function singleChart(v) {
  const {date,time,gender,school='heluo',calendar='solar',zi='23',leap=false,year} = v
  if (!Object.hasOwn(tables,school) || !['solar','lunar'].includes(calendar) ||
      (leap && calendar !== 'lunar') || !['23','00'].includes(zi)) throw Error('检查流派、历法、闰月或换日选项')
  if (!/^(19|20)\d\d-\d\d-\d\d$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) ||
      !['男','女'].includes(gender)) throw Error('需要 1900–2099 年 YYYY-MM-DD、HH:mm 和 男/女')
  const index = Math.floor((Number(time.slice(0,2))+1)/2)
  const lunar = calendar === 'lunar'
  // Check the civil date before any late-Zi rollover. Some converters silently drop invalid leap flags.
  const base = lunar ? astro.byLunar(date,0,gender,leap) : astro.bySolar(date,0,gender)
  const ld = base.rawDates.lunarDate
  if (lunar && (ld.isLeap !== leap || [ld.lunarYear,ld.lunarMonth,ld.lunarDay].join('-') !== date.split('-').map(Number).join('-')))
    throw Error('农历日期或闰月不存在')
  const a = astro.withOptions({type:'solar',dateStr:base.solarDate,timeIndex:index,gender,fixLeap:true,
    config:{algorithm:school==='heluo'?'default':'zhongzhou',dayDivide:zi==='23'?'forward':'current',
      yearDivide:'normal',horoscopeDivide:'normal'}})
  const ps = a.palaces
  const at = i => ps[(i+12)%12]
  const positions = new Map()
  for (const p of ps) for (const s of [...p.majorStars,...p.minorStars]) positions.set(s.name,p)
  function changes(stem,source) {
    return tables[school][stem].split(' ').map((star,k)=>{
      const dest = positions.get(star)
      if (!dest) throw Error('缺少星曜 '+star)
      const kind = source===undefined ? '' : dest===source ? '·离心' :
        dest===at(source.index+6) ? '·向心' : ''
      return star+'化'+'禄权科忌'[k]+'→'+dest.name+kind
    })
  }
  const natal = a.rawDates.chineseDate.yearly
  const stars = list => list.map(s=>s.name+(s.brightness?'('+s.brightness+')':''))
  const out = {
    流派: school, 输入:{date,time,gender,calendar,leap}, 出生公历:base.solarDate,
    换日:zi+'时', 排盘农历:a.lunarDate, 时辰:a.time, 年干支:natal.join(''),
    五行局:a.fiveElementsClass, 命宫:a.earthlyBranchOfSoulPalace, 身宫:a.earthlyBranchOfBodyPalace,
    生年四化:changes(natal[0]),
    十二宫:ps.map(p=>({
      宫:p.name, 干支:p.heavenlyStem+p.earthlyBranch,
      正曜:stars(p.majorStars), 辅煞:stars(p.minorStars), 杂曜:stars(p.adjectiveStars),
      对宫:at(p.index+6).name, 三合:[at(p.index+4).name,at(p.index+8).name],
      大限虚岁:p.decadal.range,
      ...(school==='heluo'?{宫干飞化:changes(p.heavenlyStem,p)}:{})
    }))
  }
  if (school==='heluo') out.来因宫 = ps.find(p=>p.isOriginalPalace).name
  if (year!==undefined) {
    if (!/^\d{4}$/.test(year)) throw Error('流年请填农历年份')
    const age = Number(year)-a.rawDates.lunarDate.lunarYear+1
    if (age<1 || age>120) throw Error('流年限虚岁 1–120')
    const dec = ps.find(p=>age>=p.decadal.range[0] && age<=p.decadal.range[1])
    const overlay = (p,stem)=>({
      命宫落本命:p.name, 干支:stem+p.earthlyBranch, 四化落本命:changes(stem),
      叠宫:Object.fromEntries(ps.map(q=>[q.name,at(q.index-ps.find(x=>x.name==='命宫').index+p.index).name]))
    })
    out.运限={农历年:Number(year),虚岁:age,大限:dec?overlay(dec,dec.heavenlyStem):'未起限',
      流年:overlay(ps.find(p=>p.earthlyBranch===branches[(year-4)%12]),stems[(year-4)%10])}
  }
  return out
}
function markdown(a) {
  if (a.换日对照) {
    const [early, midnight] = a.换日对照
    const lines = ['# 换日对照', '', '| 项目 | 23 时换日 | 0 时换日 |', '| --- | --- | --- |']
    const row = (label, read) => lines.push('| '+[label,read(early),read(midnight)].join(' | ')+' |')
    for (const key of ['排盘农历','年干支','命宫','身宫','五行局','来因宫']) {
      if (early[key]) row(key, p=>p[key])
    }
    row('生年四化', p=>p.生年四化.join('、'))
    if (early.运限) {
      row(early.运限.农历年+' 年虚岁', p=>p.运限.虚岁)
      row('大限命宫落本命', p=>p.运限.大限.命宫落本命 ?? '未起限')
    }
    if (early.排盘农历===midnight.排盘农历) {
      lines.push('', '这个时刻两种规则排盘一致，以下仅列一份。','',markdown(early))
    } else {
      for (const p of a.换日对照) lines.push('',markdown(p).replace('# 紫微斗数命盘','# '+p.换日+'换日'))
    }
    return lines.join('\n')
  }
  const ps = a.十二宫
  const start = ps.findIndex(p=>p.宫==='命宫')
  const ordered = ps.map((_,i)=>ps[(start-i+12)%12])
  const lines = [
    '# 紫微斗数命盘 · '+(a.流派==='heluo'?'北派河洛':'中州派'), '',
    [a.出生公历+' '+a.输入.time,a.输入.gender,a.排盘农历+a.时辰,a.年干支,a.换日+'换日'].join(' · '), '',
    [a.五行局,'命宫在'+a.命宫,'身宫在'+a.身宫,...(a.来因宫?['来因宫为'+a.来因宫]:[])].join(' · '), '',
    '**生年四化**　'+a.生年四化.join('，'), '',
    '| 宫位 | 干支 | 正曜 | 辅煞 | 对宫 | 大限虚岁 |',
    '| --- | --- | --- | --- | --- | --- |'
  ]
  for (const p of ordered) {
    const name = p.宫+(p.干支[1]===a.身宫?'（身宫）':'')
    lines.push('| '+[name,p.干支,p.正曜.join('、')||'空宫',p.辅煞.join('、')||'—',
      p.对宫,p.大限虚岁.join('–')].join(' | ')+' |')
  }
  if (a.运限) {
    const y=a.运限
    lines.push('', '## 农历 '+y.农历年+' 年 · 虚岁 '+y.虚岁,'')
    for (const key of ['大限','流年']) {
      const layer=y[key]
      if (typeof layer==='string') lines.push('大限：'+layer,'')
      else lines.push('**'+key+' '+layer.干支+'**　命宫落本命'+layer.命宫落本命+'，官禄落本命'+layer.叠宫.官禄,
        '',layer.四化落本命.join('，'),'')
    }
  }
  if (a.流派==='heluo') {
    lines.push('','## 宫干飞化','','| 发出宫 | 禄 | 权 | 科 | 忌 |','| --- | --- | --- | --- | --- |')
    for (const p of ordered) lines.push('| '+[p.宫+'（'+p.干支+'）',...p.宫干飞化].join(' | ')+' |')
  }
  return lines.join('\n').trimEnd()
}
module.exports = chart
if (require.main===module) {
  try {
    const args=process.argv.slice(2)
    const result=chart(args)
    console.log(args.includes('--markdown')?markdown(result):JSON.stringify(result,null,2))
  }
  catch(e) { console.error(e.message); process.exitCode=1 }
}
