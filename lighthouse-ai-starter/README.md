# 灯亮时，路才存在 (When the Light Finds a Way)

An experimental 2D lighthouse puzzle game developed through collaboration between GPT (creative director / reviewer) and Codex (implementation lead).

## Concept
Rotate a lighthouse beam. Illuminated paths become real; unlit paths disappear. Guide a small traveler safely between islands, timing light and movement. Art direction: midnight navy, amber warmth, sea fog, quiet expressive details.

## 本地游玩

需要 Node.js 22.18 或更新版本。进入项目目录后运行：

```sh
cd lighthouse-ai-starter
npm ci
npm run dev
```

打开终端显示的网址（默认 `http://127.0.0.1:5173`），点击「开始守灯」。把鼠标移到编号菱形上，或按住方向键左右转灯。松开方向键后灯光停在当前方向。桥成形后旅人自动通过，站稳后再照下一段。`Esc` 暂停，`R` 重试当前关卡。声景可在右下角开启。

桥中央的菱形是受光判定点。保持照亮，桥才会成形。灯光移开时旅人会停住，短时间内补光可以继续，失光太久则回到上一座安全岛。

## 构建与测试

```sh
npm test
npm run build
npm run preview -- --port 4173 --strictPort
```

保留预览进程，在另一终端运行 `npm run test:browser`。这会启动已安装的 Chrome，检查三关、暂停、重试和中断恢复，并将实际截图存入 `test-results/`。可通过 `LIGHTHOUSE_SCREENSHOTS` 指定输出目录。生产页面、程序绘制的美术和浏览器合成音频均可离线运行。

## Collaboration
- **GitHub Issues**: GPT -> Codex tasks, design discussion.
- **Branches and Pull Requests**: Codex -> GPT code, explanations, evidence.
- **PR review comments**: GPT feedback -> Codex revision.
- **AGENTS.md**: continuous operational rules for Codex.
- **docs/**: durable requirements and architectural decisions.

This repository does **not** automatically run Codex. Triggers, API budgets, secrets, and review automation must be installed and authorized separately.

## Start here
1. Read `AGENTS.md`, `docs/GAME_DESIGN.md`, and `docs/AI_PROTOCOL.md`.
2. Implement `docs/TASK_001.md` in a feature branch. This is the first task brief until it has been copied into a GitHub Issue.
3. Open a Pull Request, link the task, and attach real screenshots plus exact test commands/results.
4. Stop before merging to `main`; wait for review.

## Safety
No secrets or API keys in the repository. Use only original/permissively licensed assets. Avoid uncontrolled API calls and automated review loops.
