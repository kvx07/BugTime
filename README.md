<p align="center"><a href="https://kvx07.github.io/BugTime/"><img src="public/city.png" alt="BugTime, a green pixel bug on a computer overlooking a city at dusk" width="100%"></a></p>

# BugTime

**Travel back in time. Fix a real open-source bug. Compare your patch with the maintainer’s.**

[**Play now**](https://kvx07.github.io/BugTime/) · [Download offline ZIP](https://kvx07.github.io/BugTime/downloads/v1.0.1/BugTime-offline.zip) · [简体中文](README.zh-CN.md) · [Add a challenge](CONTRIBUTING.md) · [Upstream sources](src/challenges/upstream.json)

A recurring meeting starts at 06:31 in UTC+10. Move it one month forward and suddenly it starts at **20:31 on the previous day**. Can you fix it before reading the original patch?

That’s challenge **#001**, adapted from [Day.js #957](https://github.com/iamkun/dayjs/pull/957). Every challenge includes a runnable JavaScript reproduction, regression tests, a hint, and an excerpt from a real commit.

## Play

[Start with the Day.js challenge](https://kvx07.github.io/BugTime/#/challenge/001) or [download the offline ZIP](https://kvx07.github.io/BugTime/downloads/v1.0.1/BugTime-offline.zip), extract it, and open **BugTime.html** in a modern browser. The editor, exercises, and WASM runtime are all in the file. It works offline and needs no account.

[![First Day.js challenge with a JavaScript editor and the expected and actual times in the failing test](docs/dayjs-en.png)](https://kvx07.github.io/BugTime/#/challenge/001)

For development, use Node.js 22.13+ or 24 LTS and npm.

```sh
git clone https://github.com/kvx07/BugTime.git
cd BugTime
npm ci
npm run dev
```

Open the local URL printed by Vite. Choose a challenge, edit `solution.js`, and press **Ctrl/⌘ + Enter**. Click any test to inspect the input, expected and actual values, and console output. Use the language icon for English. Press `/` in the library to search.

| Try | What went wrong? | Focus |
| --- | --- | --- |
| #002 React | A scale factor acquired a pixel unit | CSS serialization |
| #003 Vue | The second line of a gradient disappeared | Regular expressions |
| #004 Lodash | Passing the same array twice broke XOR | Object identity |
| #007 React | One execution path vanished | Integer precision |
| #024 Lodash | Cycles of different lengths compared equal | Recursion |

**30 challenges · 12 projects · 194 assertions.** The daily pick rotates at local midnight. The timer counts up and pauses on hidden tabs. Reveal the answer to enter practice mode, which preserves your independent records.

Once the tests pass, review your diff next to the original history, a runnable adaptation and an offline Codex example. The example was written with access to the fix. Its tests are run locally on demand. The comparison shows line changes and tests passed. There is no live inference or timed AI competition.

<details>
<summary>Example result card with demonstration data</summary>
<img src="docs/example-result.png" alt="Example of a BugTime result card" width="680">
</details>

## Build and verify

| Command | Result |
| --- | --- |
| `npm test` | Exercise validation, QuickJS execution, React interaction tests, progress and card export |
| `npm run build` | Static site under `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run portable` | Standalone `portable/BugTime.html` including art, fonts, worker and WASM |
| `npm run check` | Tests, both builds and smoke checks for both bundled workers |

Host the contents of `dist/` on a static server that supports module workers and WebAssembly. Serve `.wasm` as `application/wasm`. Relative paths and hash routes work under a repository subdirectory, e.g. `/#/challenge/001`. Test the production build on the target host before inviting players.

### Progress and privacy

- Your nickname, streak, saved challenges, drafts and wins live in this browser’s local storage. Export a backup from player settings before clearing site data, changing devices or moving the offline HTML. File storage behavior varies by browser.
- Sharing requires a deliberate action. Result cards contain your nickname and score. Challenge links follow the site’s access settings. Offline shares omit the file path. Download a snapshot SVG from Progress for your GitHub profile.
- The app runs synchronous JavaScript in a QuickJS WASM context inside a disposable Web Worker. No DOM, network bindings, Node.js globals or package imports are exposed to the exercise. Each assertion runs in a fresh context. The VM has a 12 MiB heap cap, a 512 KiB stack cap, and an 800 ms execution budget per run with a separate worker watchdog.
- Exercises and checks ship to the client. Scores are personal practice data. Do not rely on them for trusted ranking or execute untrusted submissions on a server.

## Contribute

[Write an exercise](CONTRIBUTING.md) or improve an existing reproduction. Short, well-sourced cases that teach a transferable debugging skill are especially welcome.

BugTime code is [MIT licensed](LICENSE). Original patch excerpts, exercise adaptations, fonts and bundled libraries retain their [upstream notices](public/NOTICES.txt). The pixel-art city illustration was generated for this project. Project names and marks belong to their respective owners.
