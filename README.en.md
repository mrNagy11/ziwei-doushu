<div align="center">

# Ziwei Doushu · 紫微斗数

[简体中文](README.md) · **English**

**One chart, two schools.** Compare Northern Heluo and Zhongzhou readings of the same birth data.

DeepSeek Harness (DSH) · Claude Code · WorkBuddy · Codex

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Tests](https://github.com/zcywazzt/ziwei-doushu/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/zcywazzt/ziwei-doushu/actions/workflows/test.yml)
[![Release](https://img.shields.io/github/v/release/zcywazzt/ziwei-doushu)](https://github.com/zcywazzt/ziwei-doushu/releases/latest)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D20-43853d?logo=nodedotjs&logoColor=white)](https://nodejs.org/)

[Offline bundle](https://github.com/zcywazzt/ziwei-doushu/releases/latest/download/ziwei-doushu-portable.zip) · [Quick start](#quick-start) · [Install](#install) · [CLI](#cli) · [Chart conventions](#chart-conventions) · [Contribute](#contribute)

By [此间星使SZ](https://github.com/zcywazzt) · [MIT License](#license)

</div>

**Why does one chart mark Tai Yin with Hua Ke while another marks Tian Fu?** In Ziwei Doushu, a form of traditional Chinese astrology also known as Purple Star Astrology, schools sometimes assign the same transformation to different stars. This Agent Skill lets you compare two calculations and trace each result to its rule.

- **Studying a chart?** Ask which palace, star and transformation support a reading. Trace each transformation from its source to its destination palace.
- **Checking two charts?** Change the late-night rollover or leap-month setting and compare the placements.
- **Building a tool?** Run the chart engine offline and use its JSON or Markdown output. If you share birth data with a chat client, its own privacy settings apply.

## Quick start

After [installation](#install), try this fictional example in your agent.

```text
Use ziwei-doushu to draw a chart for a woman born on February 5, 2000,
at 08:30 local clock time (Gregorian calendar). Compare the four birth-year
transformations in Northern Heluo and Zhongzhou. Explain the difference
in English and keep the Chinese star names alongside the translations.
```

The Life Palace (命宫) is at Xu (戌), the Body Palace (身宫) at Wu (午), and the element class is Earth Five (土五局). The birth year has the stem Geng (庚). Look at the **Ke** column.

| School | Lu 禄 | Quan 权 | Ke 科 | Ji 忌 |
| --- | --- | --- | --- | --- |
| Northern Heluo | Tai Yang → Friends | Wu Qu → Career | **Tai Yin → Parents** | Tian Tong → Property |
| Zhongzhou | Tai Yang → Friends | Wu Qu → Career | **Tian Fu → Life** | Tian Tong → Property |

Tai Yin (太阴) and Tian Fu (天府) keep their positions in both charts. The schools disagree on which star receives Ke (化科), so the emphasis shifts from the Parents Palace to the Life Palace.

```text
Keep the Northern Heluo chart. For lunar year 2025, show where the natal,
ten-year and annual Career Palaces fall. Explain each placement in English.
```

The natal Career Palace (官禄) holds Wu Qu (武曲) and Tian Xiang (天相). The ten-year Career Palace falls on the natal Wellbeing Palace (福德), while the annual Career Palace falls on the natal Siblings Palace (兄弟). Each layer uses the same twelve positions with a different starting point.

If this comparison helped you track down a discrepancy, **star [the repository](https://github.com/zcywazzt/ziwei-doushu)** to keep the examples handy.

## Features

- Draw a twelve-palace chart from a Gregorian or Chinese lunar date, including leap months.
- Trace palace-stem transformations and their directions in Northern Heluo, or examine star combinations and opposite palaces in Zhongzhou.
- Compare natal placements, ten-year periods and annual overlays using the natal chart as the reference.
- Bring an existing chart as text or, in clients with image support, a screenshot.

## Install

Download [ziwei-doushu-portable.zip](https://github.com/zcywazzt/ziwei-doushu/releases/latest/download/ziwei-doushu-portable.zip). The bundle includes the chart dependencies. You need [Node.js](https://nodejs.org/) 20 or later and permission to run local commands. The bundle works without npm.

Extract the entire `ziwei-doushu` folder to **one** location for your client. Paths starting with `~/` are relative to your home directory. Other paths start at the project root.

| Client | Location of the entry file | Invocation |
| --- | --- | --- |
| [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/subsystems/skills.zh.md) | `.dsh/skills/ziwei-doushu/SKILL.md` or `~/.agents/skills/ziwei-doushu/SKILL.md` | Ask for `ziwei-doushu` by name |
| [Claude Code](https://code.claude.com/docs/en/skills) | `.claude/skills/ziwei-doushu/SKILL.md` or `~/.claude/skills/ziwei-doushu/SKILL.md` | `/ziwei-doushu` |
| [WorkBuddy](https://www.codebuddy.cn/docs/workbuddy/From-Beginner-to-Expert-Guide/Function-Description/Project) local projects | `.codebuddy/skills/ziwei-doushu/SKILL.md` | Open the project and ask for the skill by name |
| [Codex](https://github.com/openai/skills) | `~/.agents/skills/ziwei-doushu/SKILL.md` | `$ziwei-doushu` |

Reopen the project or start a new session. If the skill is missing, check for an extra nested folder. WorkBuddy cloud tasks cannot read local files directly. If the agent cannot run commands, use the CLI and paste its output into the chat.

<details>
<summary>Build the offline bundle from source</summary>

```sh
git clone https://github.com/zcywazzt/ziwei-doushu.git
cd ziwei-doushu
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run build
```

Copy `dist/ziwei-doushu` to the appropriate location above. Both versions use [SKILL.md](SKILL.md). The optional `agents/openai.yaml` file provides Codex interface metadata.

</details>

## CLI

Run these commands from the directory containing `SKILL.md`. **The CLI uses Chinese labels and values.** Ask your agent for an English explanation. The language links at the top switch the documentation only.

**Save a Markdown chart**

```sh
node scripts/chart.cjs --date 2000-02-05 --time 08:30 --gender 女 --school heluo --year 2025 --markdown > chart.md
```

The table begins with the Life Palace. It marks the Body Palace, empty palaces and their opposites. Northern Heluo includes a second table of transformations. The file contains birth details, so keep it private.

**Gregorian date with an annual overlay**

```sh
node scripts/chart.cjs --date 2000-02-05 --time 08:30 --gender 女 --school heluo --year 2025
```

**Leap month with a midnight day boundary**

```sh
node scripts/chart.cjs --calendar lunar --date 2023-02-16 --leap --time 23:10 --gender 男 --school zhongzhou --zi 00
```

**Compare both day boundaries**

```sh
node scripts/chart.cjs --date 2000-02-04 --time 23:00 --gender 女 --zi both --year 2025 --markdown
```

Enter the original local time. This example crosses Lunar New Year. With an 11 pm rollover the Life Palace is at Yin (寅) and the traditional age in lunar year 2025 is 26. With a midnight rollover the results are Chou (丑) and 27. Omit `--markdown` to get both charts in the JSON array `换日对照`, in 11 pm then midnight order.

| Option | Accepted values | Default |
| --- | --- | --- |
| `--date` | Birth date as `YYYY-MM-DD`, 1900–2099 | Required |
| `--time` | Local 24-hour clock time as `HH:mm` | Required |
| `--gender` | Use the literal character `男` (male) or `女` (female) for traditional cycle direction | Required |
| `--calendar` | `solar` (Gregorian) or `lunar` (Chinese lunar calendar) | `solar` |
| `--leap` | Set only for a lunar leap month | Off |
| `--school` | `heluo` or `zhongzhou` | `heluo` |
| `--zi` | `23` (11 pm), `00` (midnight), or `both` to compare | `23` |
| `--year` | Target lunar year, traditional age 1–120 | No annual overlay |
| `--markdown` | Print a chart table and optional period summary | Full JSON |

<details>
<summary>Sample JSON and a guide to the Chinese keys</summary>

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

| Key | Meaning |
| --- | --- |
| 流派 / 年干支 / 五行局 | School, birth-year stem and branch, element class |
| 命宫 / 身宫 / 来因宫 | Life Palace, Body Palace, origin palace in Heluo |
| 生年四化 | Four birth-year transformations, with arrows pointing to natal palaces |
| 运限 / 大限 / 流年 | Timing information, ten-year period, lunar year |
| 叠宫 | Overlay from a period palace to a natal palace |

For example, `"官禄": "兄弟"` under `运限.流年.叠宫` places the annual Career Palace on the natal Siblings Palace.

</details>

## Chart conventions

The year starts on Lunar New Year. For palace placement, days 1–15 of a leap month count as the same numbered month and day 16 onward counts as the next. Enter local clock time. The script does not adjust for apparent solar time, historical time zones or daylight saving time.

[iztro](https://github.com/SylarLong/iztro) handles calendar conversion and star placement. The [school tables](scripts/chart.cjs) differ in their Ke assignments for Wu (戊), Geng (庚) and Ren (壬). The engine covers natal, ten-year and annual charts. Monthly and daily overlays are outside its current scope.

The detailed reading guides are in Chinese.

| Guide | Topics |
| --- | --- |
| [Palaces and stars](references/reading.md) | Twelve palaces, fourteen principal stars and reading by topic |
| [Northern Heluo](references/heluo.md) | Origin palace, transformations and their directions |
| [Zhongzhou](references/zhongzhou.md) | Star combinations, trines and borrowing from opposite palaces |

## Contribute

Open an [issue](https://github.com/zcywazzt/ziwei-doushu/issues) or a [pull request](https://github.com/zcywazzt/ziwei-doushu/pulls). For a chart discrepancy, include a reproducible command with fictional data, expected and actual results, and the source or software version you compared against.

Run the tests from the repository root.

```sh
npm test
```

The suite covers [chart rules](test/chart.test.cjs), [worked chart examples](test/examples.test.cjs) and [offline bundle output](test/portable.test.cjs). The bundle tests simulate installation paths without launching the clients. Add a regression test when changing a rule.

Traditional astrology is presented for cultural study and personal reflection.

## License

Copyright © 2026 [此间星使SZ](https://github.com/zcywazzt)

Code and documentation are available under the [MIT License](LICENSE). Retain the copyright and permission notices in copies or substantial portions. Bundled dependencies retain their own licenses in `THIRD_PARTY_NOTICES.txt`.

## WeChat

<details>
<summary><strong>此间星使SZ</strong> · Show QR code</summary>

<pre>
█▀▀▀▀▀█ █▄▄▀█ ▀▀▄▄█ ▀ █▀▀▀▀▀█
█ ███ █   █▀▀█▄▄ █▄ █ █ ███ █
█ ▀▀▀ █ █▀▀█ ▀▄ ▄ █ ▄ █ ▀▀▀ █
▀▀▀▀▀▀▀ █ █▄█ ▀ █ █▄█ ▀▀▀▀▀▀▀
█▀█  █▀ ▀██   ▄▀▄ ▄▄▀▀██▀  ██
▀▄▀▄▀▄▀▄ ▄ ▀  ▀▀▄▀▀▀▄ ▄ █▀▀ ▀
▄▀▄▄ █▀  █ ▀██▄▀█▄▀▄█▀██  ▄▄█
▄█ █▄▀▀▀▀█ ▄█ ▀▀▄ ▄█▄ ▄▀█▀  ▀
▀▄ ▄██▀▀▀▀  ▀ ▄▄▀ ▄▄█▄█▄ █▄▄█
▀▀▀█▄ ▀▄▄█ ▀   ██▀▀█ █▀ █   ▀
▀▀▀ ▀▀▀▀█▄▄█ ▄▄ █ █▀█▀▀▀██▄▀▄
█▀▀▀▀▀█ ▄ ▀▀▄ ▀█ ▀▀▄█ ▀ █▄  █
█ ███ █  █▀▄█▄█▄█▄▄▀██▀▀█▄  ▄
█ ▀▀▀ █ █ █▀▀▀█▀ ▀█ ▄  ▄▀▄ ▀▀
▀▀▀▀▀▀▀ ▀▀      ▀▀ ▀▀ ▀ ▀▀  ▀
</pre>

[Open in WeChat](http://weixin.qq.com/r/mp/p0yIkN-EUoItrZvz9xm1) · [Save QR code](https://github.com/zcywazzt/ziwei-doushu/releases/download/v0.2.2/wechat.png) · [Offline QR page](https://github.com/zcywazzt/ziwei-doushu/releases/download/v0.2.2/wechat-text.html) · [SVG](assets/wechat.svg)

</details>
