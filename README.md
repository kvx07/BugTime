<p align="center"><a href="https://kvx07.github.io/BugTime/"><img src="docs/cover-en.png" alt="BugTime, a green pixel bug on a computer overlooking a city at dusk" width="100%"></a></p>

# BugTime

**Travel back to a real open-source bug. Fix it in your browser. Compare your patch with the maintainer’s.**

[**Play five bugs on your phone**](https://kvx07.github.io/BugTime/#/sprint) · [**Write a fix**](https://kvx07.github.io/BugTime/#/challenge/001) · [Offline ZIP](https://kvx07.github.io/BugTime/downloads/v1.1.0/BugTime-offline.zip) · [简体中文](README.zh-CN.md)

A recurring meeting starts at 06:31 in UTC+10. Move it one month forward and suddenly it starts at **20:31 the previous day**. Can you fix it before reading the original patch?

That’s challenge [#001](https://kvx07.github.io/BugTime/#/challenge/001), adapted from [Day.js #957](https://github.com/iamkun/dayjs/pull/957). [Explore 30 challenges](https://kvx07.github.io/BugTime/) from **12 projects**, each with a runnable JavaScript reproduction, regression tests, hints and a [source commit](src/challenges/upstream.json). No account required.

## Patch Sprint

[Play today’s five bugs](https://kvx07.github.io/BugTime/#/sprint). Tap one of three patches or press **1**, **2** or **3**. BugTime runs your choice against the same tests as the coding challenge. A wrong answer shows the first failing example, the expected result and what your code returned.

[![Patch Sprint asks which line will fix a React CSS serialization bug](docs/sprint-en.png)](https://kvx07.github.io/BugTime/#/sprint/2026-12-17)

- Play five different projects each day. Six consecutive days cover all 30 bugs.
- Review the fixes, open a full coding challenge or play another five immediately.
- Challenge a friend to the same bugs in the same order. A result link carries a round ID and a self-reported score. Your name and code stay out of the link.

## Write your own fix

[Open the Day.js challenge](https://kvx07.github.io/BugTime/#/challenge/001), edit `solution.js` and press **Ctrl/⌘ + Enter**. Expand any test to inspect the input, expected result, actual value and console output.

[![A JavaScript editor and the failing Day.js test showing the expected and actual times](docs/dayjs-en.png)](https://kvx07.github.io/BugTime/#/challenge/001)

- **Run history** keeps up to eight manual runs per challenge, within 32,000 characters of code. Inspect a diff, recover an earlier version and undo the restore. Time and attempt counts stay intact.
- **Daily challenge** rotates at local midnight. The timer counts up and pauses on hidden tabs. Revealing a solution or restoring a practice run marks the attempt as practice and preserves independent records.
- **Review** your diff, the upstream patch excerpt and a runnable adaptation. The optional Codex comparison uses an offline example written with access to the fix. Its tests run locally on demand.
- **Share** a result card as a PNG, or download a static SVG from [Progress](https://kvx07.github.io/BugTime/#/progress) for your GitHub profile.

| Try a challenge | What went wrong? | Focus |
| --- | --- | --- |
| [#002 React](https://kvx07.github.io/BugTime/#/challenge/002) | A scale factor acquired a pixel unit | CSS serialization |
| [#003 Vue](https://kvx07.github.io/BugTime/#/challenge/003) | The second line of a gradient disappeared | Regular expressions |
| [#004 Lodash](https://kvx07.github.io/BugTime/#/challenge/004) | Passing the same array twice broke XOR | Object identity |
| [#007 React](https://kvx07.github.io/BugTime/#/challenge/007) | One execution path vanished | Integer precision |
| [#024 Lodash](https://kvx07.github.io/BugTime/#/challenge/024) | Cycles of different lengths compared equal | Recursion |

<details>
<summary>Example result card with demonstration data</summary>
<img src="docs/example-result.png" alt="Example of a BugTime result card" width="680">
</details>

## Play offline and keep your progress

[Download the offline ZIP](https://kvx07.github.io/BugTime/downloads/v1.1.0/BugTime-offline.zip), extract it and open **BugTime.html** in a modern browser. The file contains the editor, exercises, fonts and WebAssembly runtime. The first visit uses Simplified Chinese for Chinese browser locales and English otherwise. The language button saves your choice.

- Your drafts, runs, bookmarks, wins and up to 90 recent sprint rounds live in this browser. Sprint results are separate from coding wins and streaks.
- Different tabs can save different challenges. If the same challenge changes in another tab, autosave pauses so you can download both versions and choose which to keep.
- Open player settings to export a JSON backup before clearing site data, changing devices or moving an offline file. The app accepts v1.0 backups. Importing replaces the current profile. File storage behavior varies by browser.
- Sharing is optional. Coding result cards include your nickname, while sprint cards show the projects and score. Offline shares omit the local file path.

## Develop and verify

Use Node.js 22.13+ or 24 LTS and npm.

```sh
git clone https://github.com/kvx07/BugTime.git
cd BugTime
npm ci
npm run dev
```

Open the local URL printed by Vite. Press `/` in the library to search.

| Command | Result |
| --- | --- |
| `npm test` | Exercise all 194 regression cases, 90 sprint options, the editor, progress and card export |
| `npm run build` | Static site under `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run portable` | Standalone `portable/BugTime.html` including art, fonts, worker and WASM |
| `npm run check` | Tests, both builds and smoke checks for both bundled workers |
| `npm run test:browser -- --full` | After `check`, test history, multi-tab saves, sharing and all 30 sprint bugs in Chromium, including offline mode |

For browser checks, set `CHROMIUM_PATH` to your Chromium executable or use `/usr/bin/chromium`. If neither is available, install the matching browser with `npx playwright-core install chromium`. Omit `--full` for a single round. Set `BUGTIME_URL` to a deployed site URL **including the trailing slash** to check its web edition instead.

Host the contents of `dist/` on a static server that supports module workers and WebAssembly. Serve `.wasm` as `application/wasm`. Relative paths and hash routes work under a repository subdirectory. To include a social preview image, set `BUGTIME_SITE_URL` to the public site URL with a trailing slash when building.

### Execution model

BugTime runs synchronous JavaScript in QuickJS compiled to WebAssembly inside a disposable Web Worker. Each assertion gets a fresh context with no DOM, network bindings, Node.js globals or package imports. The VM has a 12 MiB heap cap, a 512 KiB stack cap and an 800 ms budget per run with a separate worker watchdog. Exercises and checks ship to the client. Scores are for personal practice. Do not use them for trusted ranking or execute untrusted submissions on a server.

## Contribute

[Write an exercise](CONTRIBUTING.md) or improve an existing reproduction. Short, well-sourced cases that teach a transferable debugging skill are especially welcome.

BugTime code is [MIT licensed](LICENSE). Original patch excerpts, exercise adaptations, fonts and bundled libraries retain their [upstream notices](public/NOTICES.txt). The pixel-art city illustration was generated for this project. Project names and marks belong to their respective owners.
