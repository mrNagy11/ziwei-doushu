<div align="center">

# 紫微斗数 · Ziwei Doushu

面向 Codex 的紫微斗数排盘与解读 Skill，支持北派河洛与中州派。

[![Tests](https://github.com/zcywazzt/ziwei-doushu/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/zcywazzt/ziwei-doushu/actions/workflows/test.yml)
[![Release](https://img.shields.io/github/v/release/zcywazzt/ziwei-doushu)](https://github.com/zcywazzt/ziwei-doushu/releases/latest)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-43853d?logo=nodedotjs&logoColor=white)](https://nodejs.org/)

[安装](#安装) · [快速开始](#快速开始) · [命令行](#命令行) · [排盘规则](#排盘规则) · [参与贡献](#参与贡献)

</div>

## 功能

- **本命排盘**　支持公历、农历和闰月，列出命身宫、五行局、十二宫星曜、生年四化与大限。
- **分派解读**　北派河洛提供来因宫、宫干飞化及向心、离心自化。中州派结合星系、三方四正与借星安宫解读。可对照两派的判断依据。
- **运限分析**　按农历年计算虚岁、大限、流年四化及叠宫，标明对应的本命宫位。
- **已有命盘**　可在 Codex 中直接提交命盘图片或文字，按原盘核对星位和四化。

## 安装

需要 [Node.js](https://nodejs.org/) 20 或更高版本及 npm。以下命令适用于 macOS、Linux 和 Windows PowerShell。

```sh
git clone https://github.com/zcywazzt/ziwei-doushu.git ~/.codex/skills/ziwei-doushu
cd ~/.codex/skills/ziwei-doushu
npm ci --ignore-scripts --no-audit --no-fund
```

也可以从 [Releases](https://github.com/zcywazzt/ziwei-doushu/releases/latest) 下载安装包。解压后确认入口文件位于 `~/.codex/skills/ziwei-doushu/SKILL.md`，进入该目录后执行上面的 `npm ci` 命令。

安装完成后重启 Codex。

## 快速开始

在 Codex 中输入以下请求。

```text
$ziwei-doushu 公历 2000 年 2 月 5 日 08:30，女，按当地钟表时间排盘。
请列出十二宫，对比北派河洛与中州派的生年四化，并说明差异。
```

该示例的命宫在戌，身宫在午，五行局为土五局。庚年两派的差异在化科。

| 流派 | 化禄 | 化权 | 化科 | 化忌 |
| --- | --- | --- | --- | --- |
| 北派河洛 | 太阳入仆役 | 武曲入官禄 | **太阴入父母** | 天同入田宅 |
| 中州派 | 太阳入仆役 | 武曲入官禄 | **天府入命宫** | 天同入田宅 |

继续追问运限时，可以指定年份和关注的宫位。

```text
沿用这张盘，按北派河洛看农历 2025 年的事业。
请分别列出本命、大限、流年的官禄宫，以及生年、大限和流年四化分别落在哪些本命宫位。
```

## 命令行

排盘脚本可以独立运行。安装依赖后无需联网，结果以 JSON 输出到终端。文字解读由 Codex 加载 [SKILL.md](SKILL.md) 后完成。

**公历排盘与流年**

```sh
node scripts/chart.cjs --date 2000-02-05 --time 08:30 --gender 女 --school heluo --year 2025
```

**农历闰月与晚子时**

```sh
node scripts/chart.cjs --calendar lunar --date 2023-02-16 --leap --time 23:10 --gender 男 --school zhongzhou --zi 00
```

| 参数 | 取值 | 默认值 |
| --- | --- | --- |
| `--date` | 出生日期，`YYYY-MM-DD`，1900–2099 年 | 必填 |
| `--time` | 当地钟表时间，24 小时制 `HH:mm` | 必填 |
| `--gender` | `男` 或 `女`，用于确定大限顺逆等 | 必填 |
| `--calendar` | `solar` 公历，`lunar` 农历 | `solar` |
| `--leap` | 仅在农历闰月时添加 | 关闭 |
| `--school` | `heluo` 北派河洛，`zhongzhou` 中州派 | `heluo` |
| `--zi` | `23` 晚上十一点换日，`00` 午夜换日 | `23` |
| `--year` | 目标农历年，限虚岁 1–120 | 省略时不展开限年叠宫 |

<details>
<summary>查看公历示例的部分 JSON 输出</summary>

```json
{
  "流派": "heluo",
  "年干支": "庚辰",
  "五行局": "土五局",
  "命宫": "戌",
  "身宫": "午",
  "生年四化": [
    "太阳化禄→仆役",
    "武曲化权→官禄",
    "太阴化科→父母",
    "天同化忌→田宅"
  ],
  "来因宫": "迁移"
}
```

`运限.流年.叠宫` 的键为流年宫位，值为本命宫位。例如，`"官禄": "兄弟"` 表示流年官禄宫叠本命兄弟宫。

</details>

## 排盘规则

按农历正月初一换年。闰月初一至十五按本月安命，十六起按下月安命。脚本直接使用输入时间，不自动校正真太阳时、历史时区或夏令时。

换历与安星使用 [iztro](https://github.com/SylarLong/iztro)。两派分别取用[脚本中的四化表](scripts/chart.cjs)，其中戊、庚、壬三干的化科不同。当前支持本命、大限和流年，暂不排流月、流日。

| 文档 | 内容 |
| --- | --- |
| [宫位与星曜](references/reading.md) | 十二宫、十四正曜与专题读法 |
| [北派河洛](references/heluo.md) | 来因宫、生年四化、自化与飞宫 |
| [中州派](references/zhongzhou.md) | 星系组合、三方四正与借星安宫 |
| [参考书目](references/sources.md) | 讲义页码、四化表差异与计算范围 |

## 参与贡献

欢迎提交 [Issue](https://github.com/zcywazzt/ziwei-doushu/issues) 或 [Pull Request](https://github.com/zcywazzt/ziwei-doushu/pulls)。反馈排盘差异时，请提供可复现的命令、预期结果、实际结果和参考版本。请使用虚构生辰，避免公开个人信息。

在仓库根目录运行测试。

```sh
npm test
```

[排盘测试](test/chart.test.cjs)覆盖历法边界、星位、四化和运限。[书例测试](test/books.test.cjs)核对参考资料中明确给出的条件。提交规则变更时，请附上相应的测试用例。

传统术数解读仅供文化研究与自我观察。
