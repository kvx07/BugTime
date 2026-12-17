<p align="center"><a href="https://kvx07.github.io/BugTime/"><img src="docs/cover-zh.png" alt="BugTime 像素街景" width="100%"></a></p>

# BugTime

**回到 Bug 被修复之前，亲手改一遍，再看当年的开发者怎么改。**

[**手机上玩 5 题速答**](https://kvx07.github.io/BugTime/#/sprint) · [**写代码修第一关**](https://kvx07.github.io/BugTime/#/challenge/001) · [下载离线版](https://kvx07.github.io/BugTime/downloads/v1.1.0/BugTime-offline.zip) · [English](README.md)

每月的会议都定在 UTC+10 的早上 06:31。日期加一个月，怎么变成了**前一天晚上 20:31**？

这是[第一关](https://kvx07.github.io/BugTime/#/challenge/001)，改编自 [Day.js #957](https://github.com/iamkun/dayjs/pull/957)。[题库](https://kvx07.github.io/BugTime/)收录了 **12 个开源项目的 30 个真实 Bug**，每题都有可独立运行的 JavaScript 示例、回归测试、提示和[原始提交](src/challenges/upstream.json)。打开即玩，无需注册。

## 补丁速答

[开始今天的 5 题](https://kvx07.github.io/BugTime/#/sprint)。点选一个补丁，或按数字键 **1、2、3**。浏览器会把你选的代码填进去，运行和编程版相同的测试。选错时，页面会给出第一个失败用例、预期值和实际结果。

[![React 速答题，选择一行代码来修复错误的 CSS 单位](docs/sprint-zh.png)](https://kvx07.github.io/BugTime/#/sprint/2026-12-17)

- 每天 5 道题来自 5 个不同的项目，连续 6 天可练完全部 30 题。
- 答完后可以逐题复盘、切到完整编程题，或者点「再来 5 题」随机开一局。
- 点击「挑战好友」，对方会拿到相同的题目和选项顺序。成绩链接只带局号和得分，分数由本机生成，未经服务器验证。

## 亲手修 Bug

[打开 Day.js 第一关](https://kvx07.github.io/BugTime/#/challenge/001)，阅读失败用例，修改 `solution.js`，按 **Ctrl/⌘ + Enter** 运行。展开测试行可查看输入、预期值、实际输出和控制台日志。

[![第一关展示了 Day.js 的时区问题、代码编辑器和失败用例中的预期与实际时间](docs/dayjs-zh.png)](https://kvx07.github.io/BugTime/#/challenge/001)

- **运行历史**按题保存最近 8 次手动运行，代码总计上限为 32,000 个字符。可以比较差异、恢复旧版、撤销恢复。计时和运行次数不变。
- **每日挑战**按本地日期轮换，切到后台时计时暂停。先看提示也能独立通关。查看参考解法或恢复练习版本后，本轮会标为练习，保留原有独立通关、连胜和最佳成绩。
- **通关复盘**可对照自己的修改、原始补丁节选和改编解法。可选的「AI 对比」使用 Codex 看过原始补丁后预先编写的示例，点开后在本机复测。
- **分享战绩**可以导出 PNG 成绩卡，也可以在[我的战绩](https://kvx07.github.io/BugTime/#/progress)下载静态 SVG 徽章，放在 GitHub 个人主页上。

| 试试这几题 | 出了什么问题 | 知识点 |
| --- | --- | --- |
| [#002 React](https://kvx07.github.io/BugTime/#/challenge/002) | 缩放比例多了一个 px | CSS 序列化 |
| [#003 Vue](https://kvx07.github.io/BugTime/#/challenge/003) | 渐变色的第二行消失了 | 正则表达式 |
| [#004 Lodash](https://kvx07.github.io/BugTime/#/challenge/004) | 同一数组传两次，异或结果却错了 | 对象引用 |
| [#007 React](https://kvx07.github.io/BugTime/#/challenge/007) | 一条执行路径消失了 | 整数精度 |
| [#024 Lodash](https://kvx07.github.io/BugTime/#/challenge/024) | 不同长度的环被判为相等 | 递归 |

<details>
<summary>查看成绩卡示例（演示数据）</summary>
<img src="docs/example-result.png" alt="BugTime 成绩卡示例" width="680">
</details>

## 离线使用与备份

[下载离线压缩包](https://kvx07.github.io/BugTime/downloads/v1.1.0/BugTime-offline.zip)，解压后用现代浏览器打开 **BugTime.html**。编辑器、题目、字体和 WebAssembly 执行器都在文件里。首次访问时，中文浏览器默认显示简体中文，其他浏览器默认英文。右上角可以切换语言，选择会自动保存。

- 草稿、运行历史、收藏、通关记录和最近 90 局速答都存在本机浏览器中。速答与编程成绩分开，不影响独立通关和连胜。
- 多个标签页可以分别做不同的题。同一题在另一页发生修改时，自动保存会暂停，可先下载两份代码再决定保留哪份。
- 清空站点数据、切换设备或移动离线文件前，点击头像导出 JSON 备份。支持导入 v1.0 的备份，导入会覆盖当前进度。本地文件的存储行为取决于浏览器。
- 分享由你主动发起。编程成绩卡含昵称，速答成绩卡显示项目和得分。离线分享不会附带本地文件路径。

## 本地开发与验证

需要 Node.js 22.13+ 或 24 LTS，以及 npm。

```sh
git clone https://github.com/kvx07/BugTime.git
cd BugTime
npm ci
npm run dev
```

打开终端给出的本地地址。题库内按 `/` 可快速搜索。

| 命令 | 用途 |
| --- | --- |
| `npm test` | 测试 194 个回归用例、90 个速答选项、编辑器、进度与成绩卡 |
| `npm run build` | 输出到 `dist/` |
| `npm run preview` | 本地查看正式构建 |
| `npm run portable` | 生成 `portable/BugTime.html` 单文件 |
| `npm run check` | 执行测试，构建网页版和单文件版，校验两种构建的运行器 |
| `npm run test:browser -- --full` | 在 `check` 之后用 Chromium 测试历史恢复、多标签页、分享、全部 30 道速答和离线运行 |

可用 `CHROMIUM_PATH` 指定浏览器路径，默认优先使用 `/usr/bin/chromium`。没有本机浏览器时可运行 `npx playwright-core install chromium`。省略 `--full` 只测一局。设置 `BUGTIME_URL` 为以斜杠结尾的部署地址，可单独验证线上网页版。

可将 `dist/` 内的文件放在支持模块 Worker 和 WebAssembly 的静态站点。请使用 `application/wasm` 提供 WASM 文件。应用采用相对资源路径和哈希路由，支持子目录部署。构建时可设置 `BUGTIME_SITE_URL` 为以斜杠结尾的公开站点地址，为分享链接附上预览图。

### 执行环境

代码运行在 Web Worker 里的 QuickJS WebAssembly 虚拟机，每条用例使用新的上下文。支持同步 JavaScript，未提供 DOM、网络、Node.js 或外部包。每轮测试设有 800 毫秒执行预算，每个上下文限制 12 MiB 堆和 512 KiB 栈，另有 Worker 超时保护。题目与解法在客户端可读，本地分数适合个人练习。

## 一起贡献

欢迎[贡献新题目](CONTRIBUTING.md)或改进现有复现用例。适合入选的 Bug 能用很少的代码说明问题，并让读者学会一种可以迁移到其他项目的调试方法。

BugTime 代码采用 [MIT 许可](LICENSE)。原始补丁、改编示例、字体及运行时依赖保留[对应的许可声明](public/NOTICES.txt)。像素城市插图为本项目生成，第三方项目名称与标识归原权利人所有。
