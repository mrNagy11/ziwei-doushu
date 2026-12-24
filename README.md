# 紫微斗数 · Ziwei Doushu

一个面向 Codex 的中文 Agent Skill。输入出生资料可排出十二宫命盘，也能读已有命盘。用中州派看星系组合，用北派河洛看宫干四化，两套依据分别呈现。

**版本 0.1.0** · 独立项目 · 本地排盘 · Node.js 20+

## 试一句

> $ziwei-doushu 公历 2000 年 2 月 5 日 08:30，女，当地钟表时。请排盘并比较两派对事业的看法，列出 2025 农历年的叠宫依据。

这张示例盘命在戌、身在午，土五局。官禄宫武曲天相，武曲生年化权。若担心新岗位责任太重，可以先核对自己能否调配人员和调整期限。两派在这张盘上的一个差别是庚年化科，北派太阴科落父母，中州天府科落命宫。

## 安装

下载并解压，将含 [SKILL.md](SKILL.md) 的目录命名为 `ziwei-doushu`，放到 `~/.codex/skills/` 下。Windows 对应 `%USERPROFILE%\.codex\skills\ziwei-doushu`。也可以在这个位置直接克隆仓库。进入该目录运行以下命令，再新开 Codex 会话调用。

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
```

安装依赖需要访问 npm 或已有缓存。脚本运行时不联网、不写入命盘文件。对话和终端历史可能保留输入，公开提问和提交问题请用虚构数据。

## 独立排盘

```sh
node scripts/chart.cjs --date 2000-02-05 --time 08:30 --gender 女 --school heluo --year 2025
node scripts/chart.cjs --calendar lunar --date 2023-02-16 --leap --time 23:10 --gender 男 --school zhongzhou --zi 00
```

|参数|含义|
|---|---|
|--date / --time|必填，1900–2099，YYYY-MM-DD 和 24 小时制 HH:mm|
|--gender|必填，传统排盘参数 男 或 女，影响大限顺逆等|
|--calendar / --leap|默认 solar 公历，农历用 lunar，闰月另加 --leap|
|--school|默认 heluo 北派，zhongzhou 中州。两派对读请分别运行|
|--zi|默认 23 点换日，00 表示午夜换日|
|--year|可选，目标农历年，虚岁 1–120|

命令行输出 JSON。读盘、追问和白话解读由加载 Skill 的模型完成。运限中“叠宫”的键是限年宫位，值是本命宫位。北派向心标记写在发出宫，箭头指向落宫。

### 为什么要问清晚子时

公历 2000-02-04 23:30 女，按 23 点换日是庚辰年正月初一，命宫寅。按午夜换日仍为己卯年腊月廿九，命宫丑。两盘的 2025 农历年虚岁分别为 26 和 27。比较排盘工具时请先对齐日期、闰月、时区和换日规则。

## 阅读与维护

- [十二宫与星曜](references/reading.md) · [中州星系](references/zhongzhou.md) · [北派河洛](references/heluo.md)
- [资料页码、四化差异与算法范围](references/sources.md) · [回归测试](test/chart.test.cjs)
- 排盘依赖 [iztro](https://github.com/SylarLong/iztro)，版本锁定在 package-lock.json。变更依赖或四化表时请运行测试并说明所据版本。GitHub Actions 配置覆盖 Node 20、22、24。

只使用输入的当地钟表时间，不自动换算真太阳时、历史时区或夏令时。未收录原书和扫描件。传统术数用于文化学习与自我观察，不能保证预测结果。本项目未获 OpenAI、GitHub 或相关著作者官方认证。
