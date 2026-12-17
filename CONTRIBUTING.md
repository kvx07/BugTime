# Contributing to BugTime

Find a small, deterministic bug fix in a permissively licensed open-source repository. Prefer everyday behavior with an observable wrong answer and a useful explanation. Please leave out security vulnerabilities, copied private data, credentials, and interactive network scenarios.

## Add a challenge

1. Append a new record to the end of [upstream.json](src/challenges/upstream.json). Its position is its permanent number. Use a unique stable key, the project name, repository, full commit SHA, the pull request number if verified, date, author, original file and a minimal diff excerpt. Use `null` when there is no verified PR. Retain the license and copyright from that revision in the upstream part of [NOTICES.txt](public/NOTICES.txt).
2. Write a matching `Exercise` in [src/challenges](src/challenges). Start with [the React examples](src/challenges/react.ts). Provide a title, topic, problem, hint and root cause in Simplified Chinese and English. If you add a file, import its exercises in [index.ts](src/challenges/index.ts).
3. Extract a synchronous, standalone JavaScript reproduction. Document any narrowed input domain. Keep the first assertion identical in spirit to the upstream regression. Include at least four other checks with valid edge cases and unchanged behavior. Use JSON-compatible expected values. The first check must fail on the starter, while at least one control should pass.
4. Supply a runnable adaptation of the original fix and an offline Codex comparison solution. Both must satisfy the same assertions. Clearly distinguish the upstream diff from the simplified implementations. Never claim a generated answer was produced blind.
5. Add a bilingual sprint prompt and three replacement fragments to [patches.ts](src/challenges/patches.ts). The first fragment must occur exactly once in the runnable fix. Each alternative must run without exceptions, pass at least one assertion and fail at least one other assertion. Keep the fragment short enough for a phone. The app shuffles choices for the player.
6. Keep the existing [sprint rotation](src/sprint.ts) and option IDs stable so old invites and saved answers still work. A case can enter the coding library before it joins a new, versioned rotation.
7. Run `npm run notices` if bundled dependencies changed. Run `npm run check`. Read the prompt in both languages and try at least one alternative correct implementation.

For browser checks, run `npm run test:browser -- --full` after `npm run check`. Set `CHROMIUM_PATH` to a local Chromium executable or run `npx playwright-core install chromium`. The checks use disposable profiles. They cover both builds, multi-tab storage, history restoration, every current sprint and PNG downloads.

Keep historical numbering stable. Update the challenge and assertion counts in both READMEs when the catalog changes. For UI pull requests include the screen size, interaction steps and the state you tested. Keep project code, source excerpts and generated assets separately identifiable.

## 中文简版

从可再分发的开源项目中挑选小而明确的修复，核实提交和当时的许可证。在 `upstream.json` 末尾追加来源，不要改变现有编号。在题库里添加同名键的双语练习，写清改编范围、提示和根因。第一个用例必须复现旧问题，至少再补四个回归用例。提供改编解法和有明确出处的离线 AI 参考，并在 `patches.ts` 里写双语速答题。第一个选项须恰好在解法里出现一次，其余两项都应能运行，而且各有通过和失败的用例。保留现有轮换顺序和选项编号，确保旧链接和存档能继续用。运行 `npm run check` 检查网页和单文件构建，再用 `npm run test:browser -- --full` 验证 Chromium 下的实际交互。
