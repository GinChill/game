# PR #1 评审修订实机截图

2026-11-28（UTC+8）。游戏源码提交 `c920301b0a5359ca478e25d76430b6e7c8e35e55`。Windows Chrome 158.0.8127.37，1440 × 900，DPR 1，减少动态效果模式。四张 PNG 来自同一轮 Vite 生产预览的真实游戏画面。

| 截图 | 游戏状态 |
| --- | --- |
| [05-locked-gate.png](05-locked-gate.png) | 先到望海礁。灯束照向风门，桥仍未成形。 |
| [06-bridge-forming.png](06-bridge-forming.png) | 退回岔湾后照向引灯岛。桥板从中心向两岸铺开。 |
| [07-beacon-lit.png](07-beacon-lit.png) | 旅人到达引灯岛，灯火已点亮，提示移灯后可折返。 |
| [08-night-four-victory.png](08-night-four-victory.png) | 风门桥已打开，旅人到家，窗和引灯塔同时亮起。 |

运行 `npm run build` 和 `npm run preview -- --port 4173 --strictPort`。保留预览进程，在另一终端运行 `npm run test:browser`。
