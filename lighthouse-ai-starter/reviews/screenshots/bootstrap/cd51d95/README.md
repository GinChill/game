# TASK_001 浏览器截图

2026-11-28（UTC+8）。受测游戏提交为 `cd51d95c7c4b75830f7bee548b658730366f6def`。四张 PNG 均为从 Vite 生产预览实际游玩所得，浏览器为 Windows Chrome 158.0.8127.37，视口 1440 × 900，DPR 1，启用减少动态效果。

| 文件 | 屏幕状态 |
| --- | --- |
| [01-title.png](01-title.png) | 标题，尚未开始守灯 |
| [02-gameplay.png](02-gameplay.png) | 初夜，旅人正通过第二段亮桥，第一段已恢复为桥影 |
| [03-victory.png](03-victory.png) | 初夜胜利，旅人到家，窗户亮起 |
| [04-final-night.png](04-final-night.png) | 三夜胜利，四段桥均已通过 |

在项目目录运行 `npm run build`，再运行 `npm run preview -- --port 4173 --strictPort`。保留预览进程并在另一终端运行 `npm run test:browser`。新截图默认写入 `test-results/`。
