import type { Island, Point } from './levels.ts';
import { colorGradient, ellipse, glow, polygon, random } from './sea.ts';

function contour(x: number, y: number, rx: number, ry: number, roughness: number, seed: number) {
  const rnd = random(seed);
  return Array.from({ length: 31 }, (_, i) => {
    const angle = i / 31 * Math.PI * 2;
    const radius = 1 + (rnd() - .5) * roughness;
    return { x: x + Math.cos(angle) * rx * radius, y: y + Math.sin(angle) * ry * radius };
  });
}

function pine(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, dark: boolean) {
  ellipse(ctx, x + size * .13, y + 1, size * .29, size * .08, '#05192177');
  ctx.fillStyle = '#544f3d';
  ctx.fillRect(x - .7, y - size * .57, 1.8, size * .59);
  for (let i = 0; i < 4; i++) {
    const top = { x: x - i * .35, y: y - size * (1.11 - i * .16) };
    const base = y - size * (.68 - i * .16);
    const width = size * (.15 + i * .046);
    polygon(ctx, [top, { x: x + width, y: base }, { x: x + size * .05, y: base + size * .08 },
      { x: x - width, y: base + 1 }], dark ? '#182f33' : '#28443e');
    polygon(ctx, [top, { x: x + size * .02, y: base + size * .07 },
      { x: x - width, y: base + 1 }], dark ? '#26423f' : '#3d5750');
  }
}

export function drawIsland(ctx: CanvasRenderingContext2D, island: Island, seed: number, station = false) {
  const { x, y, radius: r } = island;
  const rnd = random(seed);
  const lower = contour(x, y + r * .2, r, r * .39, .33, seed);
  const top = contour(x, y - r * .095, r * .94, r * .34, .32, seed);
  ellipse(ctx, x, y + r * .38, r * 1.09, r * .31, '#071b299c');
  ellipse(ctx, x + 3, y + r * .44, r * 1.17, r * .29, '#75a7a31b');
  polygon(ctx, lower, colorGradient(ctx, y - r * .23, y + r * .65, '#4b5c59', '#273941', '#102533'));

  for (let i = 0; i < top.length; i++) {
    const j = (i + 1) % top.length;
    polygon(ctx, [top[i], top[j], lower[j], lower[i]], i % 3 === 0 ? '#6b77705b' : '#081d2a38');
    if (i < 15 && i % 3 !== 1) {
      const a = lower[i];
      const b = lower[j];
      ctx.strokeStyle = '#a2bdab42';
      ctx.beginPath();
      ctx.moveTo(a.x, a.y + 1);
      ctx.lineTo(b.x, b.y + 1);
      ctx.stroke();
    }
  }

  polygon(ctx, top, colorGradient(ctx, y - r * .48, y + r * .23, '#3c5751', '#506358', '#2a4242'));
  for (let i = 0; i < r * 2.1; i++) {
    const angle = rnd() * Math.PI * 2;
    const spread = Math.sqrt(rnd()) * .85;
    const dx = Math.cos(angle) * r * spread;
    const dy = Math.sin(angle) * r * .34 * spread;
    ctx.fillStyle = i % 3 === 0 ? '#0c272b61' : '#b6b89a3d';
    ctx.fillRect(x + dx, y - r * .095 + dy, .5 + rnd() * 4, .7 + rnd() * .6);
  }

  const trees = Array.from({ length: station ? 20 : 10 }, () => ({
    x: x + (rnd() - .5) * r * 1.62,
    y: y - r * (.13 + rnd() * .22),
    size: 10 + rnd() * r * .25
  })).sort((a, b) => a.y - b.y);
  for (const tree of trees) {
    if (Math.abs(tree.x - x) > r * .24 || station) pine(ctx, tree.x, tree.y, tree.size, tree.x > x);
  }
  ellipse(ctx, x, y + r * .09, r * .27, r * .056, '#aeb29937');
}

export function lighthouse(ctx: CanvasRenderingContext2D, lamp: Point, baseY: number, scale = 1) {
  ctx.save();
  ctx.translate(lamp.x, lamp.y);
  ctx.scale(scale, scale);
  const base = (baseY - lamp.y) / scale;
  const stone = ctx.createLinearGradient(-30, 0, 29, 0);
  stone.addColorStop(0, '#a5ada0');
  stone.addColorStop(.4, '#e0cfaa');
  stone.addColorStop(.7, '#828d83');
  stone.addColorStop(1, '#3c5256');
  ellipse(ctx, 6, base, 48, 10, '#0d263482');
  polygon(ctx, [{ x: -15, y: 10 }, { x: 15, y: 10 }, { x: 26, y: base }, { x: -27, y: base }], stone);
  for (const height of [.28, .69]) {
    const y = base * height;
    const width = 15 + 12 * height;
    polygon(ctx, [{ x: -width, y }, { x: width, y: y + 2 }, { x: width + 2, y: y + 19 }, { x: -width - 2, y: y + 16 }],
      colorGradient(ctx, y, y + 21, '#6f514b', '#4d3e3f'));
  }

  const rnd = random(83);
  for (let i = 0; i < 300; i++) {
    const y = 15 + rnd() * (base - 18);
    const x = (rnd() - .5) * (28 + 20 * (y / base));
    ctx.fillStyle = i % 4 ? '#303d4028' : '#fff4c544';
    ctx.fillRect(x, y, .5 + rnd() * 3, 1);
  }
  ctx.fillStyle = '#243439';
  ctx.fillRect(-4, base - 20, 9, 18);
  ctx.fillRect(-3, base * .48, 6, 12);
  ctx.fillStyle = '#c89b60';
  ctx.fillRect(-1, base * .48 + 4, 2, 6);
  ctx.fillStyle = '#344a4c';
  ctx.fillRect(-24, 9, 48, 6);
  ctx.fillStyle = '#d7b47d';
  ctx.fillRect(-22, 8, 44, 1);
  ctx.fillStyle = '#192e37';
  ctx.fillRect(-17, -14, 34, 23);
  ctx.fillStyle = colorGradient(ctx, -13, 10, '#c17d43', '#fff4bd', '#dfa15c');
  ctx.fillRect(-14, -12, 28, 19);
  ctx.fillStyle = '#514b41';
  for (const x of [-9, 7]) ctx.fillRect(x, -13, 2, 22);
  polygon(ctx, [{ x: -22, y: -14 }, { x: -11, y: -26 }, { x: 0, y: -31 }, { x: 12, y: -25 }, { x: 22, y: -14 }], '#273c44');
  ctx.fillStyle = '#9c9580';
  ctx.fillRect(-1, -38, 2, 8);
  ctx.fillRect(-22, -15, 44, 2);
  glow(ctx, 0, 0, 54, '#ffca7160');
  glow(ctx, 0, 0, 15, '#ffe4a877');
  ctx.restore();
}

export function cottage(ctx: CanvasRenderingContext2D, x: number, y: number, arrived: boolean) {
  ctx.save();
  ctx.translate(x, y);
  ellipse(ctx, 6, 0, 36, 6, '#12272c93');
  polygon(ctx, [{ x: -25, y: -31 }, { x: 14, y: -31 }, { x: 14, y: 0 }, { x: -25, y: 0 }], '#a3a299');
  polygon(ctx, [{ x: 14, y: -31 }, { x: 30, y: -41 }, { x: 30, y: -8 }, { x: 14, y: 0 }], '#67776f');
  ctx.fillStyle = '#81827b';
  ctx.fillRect(19, -56, 7, 15);
  polygon(ctx, [{ x: -31, y: -29 }, { x: -7, y: -51 }, { x: 12, y: -60 }, { x: 36, y: -40 }, { x: 18, y: -28 }], '#624d4b');
  polygon(ctx, [{ x: -31, y: -29 }, { x: -7, y: -51 }, { x: 18, y: -28 }], '#88675f');
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = '#e4b09721';
    ctx.fillRect(-17 + i * 4, -37 + i % 2 * 3, 13, 1);
  }
  ctx.fillStyle = '#2a3739';
  ctx.fillRect(-19, -17, 8, 17);
  ctx.fillRect(-5, -22, 14, 13);
  ctx.fillStyle = arrived ? '#ffe4a2' : '#6e857e';
  ctx.fillRect(-3, -20, 10, 9);
  ctx.fillStyle = '#6b6550';
  ctx.fillRect(1, -21, 1, 11);
  if (arrived) {
    glow(ctx, 2, -15, 53, '#ffbf5b77', .82);
    glow(ctx, 4, 17, 50, '#e8b96b65', .23);
  }
  ctx.restore();
}
