# 紫微斗数

同一张庚年生人的盘，怎么一边写太阴化科，另一边写天府化科？

翻王亭之《中州派紫微斗数初级讲义》，第 39 页的口诀是「庚阳武府同」。再看楚天云阔《北派河洛紫微斗数纵横录》第 94 页，庚干化科用的是太阴。两边连化科的是哪颗星都没说到一块儿，往下断，自然也会有出入。

所以这个 Codex Skill 里，我把两张四化表都留了下来。排盘用 [iztro](https://github.com/SylarLong/iztro)，四化单独算。想核对的话，[打开脚本](scripts/chart.cjs)往下看几行就能找到。

## 拿一张盘试试

装好以后，在 Codex 里可以直接问：

> $ziwei-doushu 女，公历 2000 年 2 月 5 日早上 8 点半。帮我看看事业。北派和中州派分开讲，先说说两张盘哪里不一样。

这张盘命在戌，身在午，土五局。两边的官禄宫都是武曲、天相，武曲化权。差别得回头看命宫和父母宫。

- 按北派，太阴在亥，生年科落父母宫。
- 按中州派，天府在戌，生年科就落在命宫了。

还有个容易看岔的地方。按北派排，夫妻宫甲干，武曲化科入官禄。前面刚说武曲化权，怎么又化科了？一个从生年庚干来，一个从夫妻宫甲干来。看飞化的时候，我习惯多问一句，**这个化是从哪儿来的？**

想接着看这张盘，可以翻我整理的[北派笔记](references/heluo.md)和[中州派笔记](references/zhongzhou.md)。

## 安装

先装 Node.js 20 或更高版本。用 Git 的话，在终端里运行下面三行。

```sh
git clone https://github.com/zcywazzt/ziwei-doushu.git ~/.codex/skills/ziwei-doushu
cd ~/.codex/skills/ziwei-doushu
npm ci --ignore-scripts --no-audit --no-fund
```

也可以[下载压缩包](https://github.com/zcywazzt/ziwei-doushu/releases/latest)。解压后把 `ziwei-doushu` 放进 `~/.codex/skills/`，进入这个目录执行上面的最后一行。Windows 下用 PowerShell 就行。留意别多套一层文件夹，点进 `ziwei-doushu` 应该直接看得到 `SKILL.md`。

新开一个 Codex 会话，输入 `$ziwei-doushu` 就可以用了。手头有现成的盘，也可以直接拿来问。

## 只想排盘

装好依赖后可以离线跑，输出是 JSON。上面那张盘用这条命令就能排出来。

```sh
node scripts/chart.cjs --date 2000-02-05 --time 08:30 --gender 女 --school heluo --year 2025
```

把 `heluo` 换成 `zhongzhou` 就是中州派。末尾的 `--year 2025` 看农历乙巳年的大限和流年，只看本命就删掉。

农历闰二月十六、晚上 11 点 10 分，按零点换日，写法如下。

```sh
node scripts/chart.cjs --calendar lunar --date 2023-02-16 --leap --time 23:10 --gender 男 --school zhongzhou --zi 00
```

平月去掉 `--leap`。闰月十五以前（含十五）按本月安命，十六起按下月。出生年份可填 1900 至 2099 年，运限可查虚岁 1 至 120 岁。

## 如果跟手上的盘对不上

晚子时出生的，建议先看换日。拿上面那张盘的前一天举例，公历 2000 年 2 月 4 日晚上 11 点半，正赶上除夕。

| 换日 | 农历 | 命宫 |
| --- | --- | --- |
| 晚上 11 点（默认） | 庚辰年正月初一 | 寅 |
| 零点（`--zi 00`） | 己卯年腊月廿九 | 丑 |

只差这一个设置，连生年四化都换了。脚本直接用你填的当地钟表时间，没做真太阳时、时区或夏令时校正。

如果时间和流派都对过了，盘还是不同，欢迎[开个 issue](https://github.com/zcywazzt/ziwei-doushu/issues)。写清楚哪颗星、哪个宫，以及你对照的书或软件就好。请用能复现问题的虚构日期，别把自己或家人的完整生辰贴出来。

[参考书目和页码](references/sources.md)里列了这版用的规则。[书里的几个例子](test/books.test.cjs)也写成了测试，在项目目录里跑 `npm test` 就能核对。测试只查排盘结果。断语留作读书交流，别拿它替自己做重大决定。
