import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { HEIGHT, LANTERN, WIDTH, levels } from '../src/levels.ts';
import { Puzzle } from '../src/puzzle.ts';

const base = process.env.LIGHTHOUSE_SCREENSHOTS ?? 'test-results';
await mkdir(base, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const issue = [];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  page.on('pageerror', error => issue.push(error.message));
  page.setDefaultTimeout(8_000);
  const status = phase => page.waitForFunction(text =>
    document.getElementById('status').textContent.includes(text), phase);
  const snapshot = file => page.screenshot({ path: path.join(base, file + '.png') });
  const position = async ({ x, y }) => {
    const stage = await page.locator('#stage').boundingBox();
    await page.mouse.move(stage.x + stage.width * x / WIDTH, stage.y + stage.height * y / HEIGHT);
  };
  const bridge = (level, index) => new Puzzle(level).spans[index].marker;
  const progress = label => page.locator('#progress[aria-label="' + label + '"]').waitFor();

  assert.equal((await page.goto('http://127.0.0.1:4173/')).status(), 200);
  await page.locator('#start:enabled').waitFor();
  await page.locator('canvas').waitFor();
  await snapshot('01-title');
  await page.getByRole('button', { name: '开始守灯' }).click();
  await status('等待桥面亮起');

  await page.getByRole('button', { name: '开启声景' }).click();
  await page.locator('#sound[aria-pressed="true"]').waitFor();
  await page.getByRole('button', { name: '关闭声景' }).click();
  await page.locator('#sound[aria-pressed="false"]').waitFor();

  // The first bridge enters the light with keyboard alone.
  const enteringLight = status('雾中正在成桥');
  await page.keyboard.down('ArrowRight');
  await enteringLight;
  await page.keyboard.up('ArrowRight');
  await status('正在过桥');
  await page.keyboard.press('Escape');
  await page.getByRole('dialog').waitFor();
  await page.waitForTimeout(1250);
  await progress('已通过 0 / 2 座桥');
  await page.getByRole('button', { name: '继续守灯' }).click();
  await page.getByRole('dialog').waitFor({ state: 'hidden' });
  await page.keyboard.press('r');
  await status('等待桥面亮起');
  await progress('已通过 0 / 2 座桥');

  await position(bridge(levels[0], 0));
  await status('正在过桥');
  await position({ x: LANTERN.x + 160, y: LANTERN.y - 120 });
  await status('快照回去');
  await position(bridge(levels[0], 0));
  await status('正在过桥');
  await position({ x: LANTERN.x + 160, y: LANTERN.y - 120 });
  await status('已退回岛上');
  console.log('PASS keyboard, pause, restart, brief interruption and safe return');

  for (const [index, level] of levels.slice(0, 3).entries()) {
    const spans = new Puzzle(level).spans;
    for (const [part, span] of spans.entries()) {
      await position(span.marker);
      if (index === 1 && part === 0) await status('雾中正在成桥');
      if (part < spans.length - 1) await progress('已通过 ' + (part + 1) + ' / ' + spans.length + ' 座桥');
      else {
        if (index === 0) {
          await status('正在过桥');
          await page.waitForTimeout(760);
          await snapshot('02-gameplay');
        }
        await status('旅人已到家');
      }
    }
    console.log('PASS night ' + (index + 1) + ' with ' + spans.length + ' crossings');
    if (index === 0) await snapshot('03-victory');
    if (index === 2) await snapshot('04-third-night');
    const action = '前往' + levels[index + 1].subtitle;
    await page.getByRole('button', { name: action, exact: true }).click();
  }

  const fourth = new Puzzle(levels[3]);
  const branch = index => position(fourth.spans[index].marker);
  const objective = text => page.locator('#objective').filter({ hasText: text }).waitFor();
  const darkSea = { x: LANTERN.x + 160, y: LANTERN.y - 120 };
  await branch(0);
  await objective('岔湾 · 引灯岛未点亮');
  await branch(2);
  await objective('望海礁 · 引灯岛未点亮');
  await branch(3);
  await status('风门关闭');
  await page.waitForTimeout(280);
  await snapshot('05-locked-gate');
  await branch(2);
  await objective('岔湾 · 引灯岛未点亮');

  await branch(1);
  await status('雾中正在成桥');
  await page.waitForTimeout(240);
  await snapshot('06-bridge-forming');
  await objective('引灯岛 · 引灯岛已点亮');
  await status('移开再照可折返');
  await snapshot('07-beacon-lit');
  await position(darkSea);
  await status('等待桥面亮起');
  await branch(1);
  await objective('岔湾 · 引灯岛已点亮');
  await branch(2);
  await objective('望海礁 · 引灯岛已点亮');
  await branch(3);
  await status('旅人已到家');
  await snapshot('08-night-four-victory');
  await page.getByRole('button', { name: '重试', exact: true }).click();
  await objective('出发 · 引灯岛未点亮');
  await page.getByRole('button', { name: '暂停', exact: true }).click();
  await page.getByRole('button', { name: '返回标题', exact: true }).click();
  console.log('PASS night 4: wrong fork, locked gate, persistent beacon, deliberate return, victory, retry');
  await page.getByRole('button', { name: '开始守灯' }).waitFor();

  await page.setViewportSize({ width: 1024, height: 600 });
  await page.getByRole('button', { name: '开始守灯' }).click();
  await position(bridge(levels[0], 0));
  await progress('已通过 1 / 2 座桥');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  assert.deepEqual(issue, []);
  console.log('PASS title replay, 1024 × 600 aiming, audio-toggle state, zero uncaught JS errors');
  console.log('Chrome ' + browser.version() + '; evidence 1440 × 900 at DPR 1');
} finally {
  await browser.close();
}
