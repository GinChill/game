import { HEIGHT, WIDTH, type Point } from './levels.ts';

export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function colorGradient(ctx: CanvasRenderingContext2D, y1: number, y2: number, ...colors: string[]) {
  const gradient = ctx.createLinearGradient(0, y1, 0, y2);
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
  return gradient;
}

export function polygon(ctx: CanvasRenderingContext2D, points: Point[], color: string | CanvasGradient) {
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (const point of points.slice(1)) ctx.lineTo(point.x, point.y);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function glow(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string, squash = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, squash);
  const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'transparent');
  ctx.fillStyle = gradient;
  ctx.fillRect(-radius, -radius, 2 * radius, 2 * radius);
  ctx.restore();
}

export function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, color: string) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function makeSea() {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d')!;
  const rnd = random(774);
  ctx.fillStyle = colorGradient(ctx, 0, HEIGHT, '#0b1728', '#142c41', '#1a3947', '#0d1d2f');
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  glow(ctx, 850, 150, 660, '#8bb0a53a', .33);
  glow(ctx, 910, 242, 510, '#6b9a9b21', .54);

  for (let i = 0; i < 185; i++) {
    const x = rnd() * WIDTH;
    const y = rnd() * 156;
    ctx.fillStyle = i % 9 === 0 ? '#e6d6ac87' : '#b5cbc640';
    ctx.fillRect(x, y, i % 9 === 0 ? 1.5 : .8, 1);
  }

  // Distant ridges recede into the same haze that softens the horizon.
  for (let layer = 0; layer < 3; layer++) {
    const edge = Array.from({ length: 81 }, (_, i) => ({
      x: i * 14,
      y: 166 + layer * 12 + Math.sin(i * .26 + layer) * (13 - layer * 3) + rnd() * (11 - layer * 2)
    }));
    polygon(ctx, [...edge, { x: WIDTH, y: 223 }, { x: 0, y: 223 }],
      colorGradient(ctx, 155 + layer * 11, 224, ['#233b4b', '#1e3547', '#182f40'][layer], '#233e4d00'));
  }
  glow(ctx, 780, 195, 590, '#9dbeb42f', .08);
  glow(ctx, 370, 221, 770, '#8db8b216', .08);

  for (let i = 0; i < 4100; i++) {
    const y = 186 + rnd() * 464;
    const x = rnd() * WIDTH;
    const depth = (y - 180) / HEIGHT;
    ctx.fillStyle = i % 4 === 0 ? '#0417223d' : i % 13 === 0 ? '#aeccba48' : '#86ada824';
    ctx.fillRect(x, y, .5 + rnd() ** 3 * (10 + depth * 54), i % 13 === 0 ? 1.2 : .65);
  }

  for (let i = 0; i < 23000; i++) {
    ctx.fillStyle = i % 3 ? '#d2cfbc09' : '#01061414';
    ctx.fillRect(rnd() * WIDTH, rnd() * HEIGHT, 1, 1);
  }

  const vignette = ctx.createRadialGradient(WIDTH * .56, HEIGHT * .46, 125, WIDTH * .52, HEIGHT * .42, 715);
  vignette.addColorStop(0, '#08142500');
  vignette.addColorStop(1, '#050e1bc2');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  return canvas;
}

const waveRandom = random(449);
const waves = Array.from({ length: 150 }, (_, i) => ({
  x: waveRandom() * WIDTH, y: 198 + waveRandom() * 437, width: 8 + waveRandom() ** 2 * 64, phase: i * 3.82
}));

export function moveSea(ctx: CanvasRenderingContext2D, time: number) {
  for (const wave of waves) {
    ctx.fillStyle = 'rgba(159,195,180,' + (Math.sin(wave.phase + time * .72) + 1) * .072 + ')';
    ctx.fillRect(wave.x + Math.sin(time * .38 + wave.phase) * 12, wave.y, wave.width, 1);
  }
  for (let i = 0; i < 5; i++) {
    glow(ctx, 116 + i * 215 + Math.sin(time * .12 + i * 2) * 75, 241 + i * 67, 245, '#a0c6bd10', .16);
  }
}
