<img src="public/city.png" alt="BugTime 像素街景" width="100%">

# BugTime

**回到 Bug 被修复之前，亲手改一遍，再看当年的开发者怎么改。**

[**在线试玩**](https://kvx07.github.io/BugTime/) · [下载离线版](https://kvx07.github.io/BugTime/downloads/v1.0.1/BugTime-offline.zip) · [English](README.md) · [贡献题目](CONTRIBUTING.md) · [原始提交索引](src/challenges/upstream.json)

每月的会议都定在 UTC+10 的早上 06:31。日期加一个月，怎么变成了前一天晚上 20:31？这是第一关，改编自 [Day.js #957](https://github.com/iamkun/dayjs/pull/957)。

## 立即试玩

[直接进入第一关](https://kvx07.github.io/BugTime/#/challenge/001)，或者[下载离线压缩包](https://kvx07.github.io/BugTime/downloads/v1.0.1/BugTime-offline.zip)，解压后用浏览器打开 **BugTime.html**。题目、字体和执行器都内置在文件里，可断网使用。

[![第一关展示了 Day.js 的时区问题、代码编辑器和失败用例中的预期与实际时间](docs/dayjs-zh.png)](https://kvx07.github.io/BugTime/#/challenge/001)

从源码启动需要 Node.js 22.13+ 或 24 LTS，以及 npm。

```sh
git clone https://github.com/kvx07/BugTime.git
cd BugTime
npm ci
npm run dev
```

打开终端给出的本地地址，选一道题。阅读失败用例，修改 `solution.js`，按 **Ctrl/⌘ + Enter** 运行。展开测试行可查看输入、预期值、实际输出和 `console.log` 日志。题库内按 `/` 可快速搜索。

- 30 个历史修复来自 12 个项目，包含 10 道简单题、13 道中等题和 7 道困难题，共 194 个回归用例。
- 每题都把真实问题改编成独立的 JavaScript 示例，保留来源文件、提交作者、日期、原始补丁节选和链接。
- 每日挑战按本地日期轮换，计时器记录实际用时。切到后台时暂停，超过建议时间仍可继续。
- 先看提示也能通关。直接查看解法后，本轮标记为练习，不计入独立通关、连胜或最佳成绩。
- 全部通过后，可在「我的修复」「原始补丁」「本题解法」「AI 对比」之间切换。AI 样例由 Codex 在看过补丁的情况下预先编写，选中后在本机复测。没有在线模型计时比赛。
- 战绩可以导出 PNG，进度徽章可下载为静态 SVG。链接访问权限与站点相同。离线版分享时不会附带文件路径。

## 构建与验证

| 命令 | 用途 |
| --- | --- |
| `npm test` | 题目、执行器、界面交互、进度与成绩卡测试 |
| `npm run build` | 输出到 `dist/` |
| `npm run preview` | 本地查看正式构建 |
| `npm run portable` | 生成 `portable/BugTime.html` 单文件 |
| `npm run check` | 测试、两种构建、打包后的运行器校验 |

可将 `dist/` 内的文件放在支持模块 Worker 和 WebAssembly 的静态站点。请使用 `application/wasm` 提供 WASM 文件。应用采用相对资源路径和哈希路由，支持子目录部署。

## 数据与执行环境

昵称、草稿、收藏和通关记录保存在本机浏览器。清空站点数据、切换设备或移动离线文件前，可以点击头像导出 JSON，在新设备导入。本地文件的存储行为取决于浏览器。

代码运行在 Web Worker 里的 QuickJS WebAssembly 虚拟机，每条用例使用新的上下文。支持同步 JavaScript，未提供 DOM、网络、Node.js 或外部包。单次测试设有 800 毫秒执行预算，每个上下文限制 12 MiB 堆和 512 KiB 栈，另有 Worker 超时保护。题目与解法在客户端可读，本地分数适合个人练习。

BugTime 代码采用 [MIT 许可](LICENSE)。原始补丁、改编示例、字体及运行时依赖保留[对应的许可声明](public/NOTICES.txt)。像素城市插图为本项目生成，第三方项目名称与标识归原权利人所有。
