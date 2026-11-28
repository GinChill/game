import { BEAM_HALF_ANGLE, HEIGHT, LANTERN, WIDTH, type Island, type Point } from './levels.ts';
import { cottage, drawIsland, lighthouse } from './islands.ts';
import { interpolate, type Puzzle, type Span } from './puzzle.ts';
import { ellipse, glow, makeSea, moveSea, polygon } from './sea.ts';

const titleLamp = { x: 738, y: 251 };
const station: Island = { x: 221, y: 414, radius: 123, name: '灯塔' };

function beam(ctx: CanvasRenderingContext2D, lamp: Point, angle: number, time: number) {
  ctx.save();
  ctx.translate(lamp.x, lamp.y);
  ctx.rotate(angle);
  const reach = 1180;
  const falloff = ctx.createLinearGradient(0, 0, reach, 0);
  falloff.addColorStop(0, '#fff1b3b0');
  falloff.addColorStop(.12, '#edd39555');
  falloff.addColorStop(.66, '#e7c38e32');
  falloff.addColorStop(1, '#d4ba7600');

  // Closely spaced cones soften the edge while keeping a legible central beam.
  for (let layer = 0; layer < 24; layer++) {
    const width = .174 - layer * .0055;
    ctx.globalAlpha = width > BEAM_HALF_ANGLE ? .044 + layer * .004 : .09;
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(reach, -reach * Math.tan(width));
    ctx.lineTo(reach, reach * Math.tan(width));
    ctx.lineTo(0, 3);
    ctx.closePath();
    ctx.fillStyle = falloff;
    ctx.fill();
  }
  ctx.globalAlpha = .38;
  glow(ctx, 235 + Math.sin(time * .31) * 55, 1, 305, '#ffe4a135', .19);
  ctx.restore();
}

function reflection(ctx: CanvasRenderingContext2D, lamp: Point, start: number, time: number) {
  for (let i = 0; i < 23; i++) {
    const y = start + i * 3.9;
    const x = lamp.x + Math.sin(time * .82 + i * .73) * (10 + i * .6);
    const w = 9 + Math.sin(i * 2.12) * 7 + i * 1.4;
    ctx.fillStyle = 'rgba(232,185,107,' + (.18 * (1 - i / 24)) + ')';
    ctx.fillRect(x - w / 2, y, w, 1.2);
  }
}

function drawBridge(ctx: CanvasRenderingContext2D, puzzle: Puzzle, span: Span, index: number) {
  const lit = puzzle.walkable(span);
  const current = puzzle.canDepart(span);
  const locked = puzzle.isLocked(span);
  const formed = span.charge / puzzle.level.settle;
  const { entry, exit, marker } = span;
  const angle = Math.atan2(exit.y - entry.y, exit.x - entry.x);
  const length = Math.hypot(exit.x - entry.x, exit.y - entry.y);
  ctx.save();
  ctx.translate(entry.x, entry.y);
  ctx.rotate(angle);

  if (!lit) {
    ctx.strokeStyle = current ? '#b3d2cbaf' : '#88a8a78c';
    ctx.setLineDash([3, 5]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(length, 0);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (formed > 0) {
    if (lit) glow(ctx, length / 2, 4, length * .7, '#e3bd6449', .19);
    const shown = length * formed;
    ctx.beginPath();
    ctx.rect((length - shown) / 2, -8, shown, 18);
    ctx.clip();
    ctx.globalAlpha = lit ? 1 : .45 + formed * .49;
    ctx.fillStyle = '#362c29';
    ctx.fillRect(0, -5, length, 12);
    const boards = Math.ceil(length / 10);
    for (let i = 0; i < boards; i++) {
      const width = length / boards;
      ctx.fillStyle = ['#b78e58', '#d6ae6b', '#c19c62'][i % 3];
      ctx.fillRect(i * width, -5, width - 1.1, 9);
    }
    ctx.fillStyle = '#ffe2a1';
    ctx.fillRect(0, -5.6, length, 1.5);
  }
  ctx.restore();

  ctx.save();
  ctx.translate(marker.x, marker.y);
  if (lit || current) glow(ctx, 0, 0, 27, lit ? '#ffcd6c70' : '#b6dcd338');
  polygon(ctx, [{ x: 0, y: -9 }, { x: 9, y: 0 }, { x: 0, y: 9 }, { x: -9, y: 0 }], lit ? '#fff0bc' : locked ? '#dbad83' : '#a8c4bc');
  if (!lit) polygon(ctx, [{ x: 0, y: -6 }, { x: 6, y: 0 }, { x: 0, y: 6 }, { x: -6, y: 0 }], '#203b43');
  if (locked) {
    ctx.fillStyle = '#dbad83';
    ctx.fillRect(-2, -2, 4, 4);
  }
  if (span.charge && !lit) {
    ctx.strokeStyle = '#ffd68b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 13, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * formed);
    ctx.stroke();
  }
  if (puzzle.level.numbered) label(ctx, String(index + 1), 0, 25, lit || current ? '#f4d59d' : '#becfca');
  if (locked) label(ctx, '风门', 0, -17, '#e9c49d');
  ctx.restore();
}

function drawBeacon(ctx: CanvasRenderingContext2D, { x, y }: Point, lit: boolean) {
  x += 19;
  y -= 9;
  ellipse(ctx, x + 3, y + 1, 15, 4, '#10263199');
  polygon(ctx, [{ x: x - 7, y }, { x: x - 4, y: y - 22 }, { x: x + 4, y: y - 22 },
    { x: x + 8, y }], '#8e9382');
  ctx.fillStyle = '#213c44';
  ctx.fillRect(x - 8, y - 31, 16, 12);
  polygon(ctx, [{ x: x - 10, y: y - 30 }, { x, y: y - 37 }, { x: x + 10, y: y - 30 }], '#82948d');
  ctx.fillStyle = lit ? '#fff0b3' : '#708d84';
  ctx.fillRect(x - 4, y - 28, 8, 6);
  if (lit) {
    glow(ctx, x, y - 25, 60, '#ffc06d9c', .73);
    glow(ctx, x, y + 10, 49, '#e8b96b4a', .22);
  }
}

function label(ctx: CanvasRenderingContext2D, name: string, x: number, y: number, tone: string) {
  ctx.font = '600 13px "Microsoft YaHei UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.strokeStyle = '#132530';
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';
  ctx.strokeText(name, x, y);
  ctx.fillStyle = tone;
  ctx.fillText(name, x, y);
}

function traveler(ctx: CanvasRenderingContext2D, puzzle: Puzzle, time: number) {
  const { x, y } = puzzle.position;
  const walking = puzzle.phase === 'walking';
  const holding = puzzle.phase === 'holding';
  const bob = walking ? Math.abs(Math.sin(time * 11)) * 2.8 : 0;
  const step = walking ? Math.sin(time * 11) * 3.4 : 1.8;
  ellipse(ctx, x, y + 2, 11, 3.7, '#101e2cb5');
  if (holding) ellipse(ctx, x, y + 2, 14, 4, '#c7d8bd79');
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.strokeStyle = '#242b34';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-2, -7);
  ctx.lineTo(-step, bob);
  ctx.moveTo(2, -7);
  ctx.lineTo(step, bob);
  ctx.stroke();
  polygon(ctx, [{ x: -4, y: -24 }, { x: 5, y: -24 }, { x: 8, y: -8 }, { x: -8, y: -8 }], '#c47758');
  polygon(ctx, [{ x: -4, y: -24 }, { x: 0, y: -19 }, { x: -2, y: -8 }, { x: -8, y: -8 }], '#e4a16f');
  ellipse(ctx, 0, -25, 6, 6, '#ead8ac');
  ellipse(ctx, -1, -29, 7, 3.5, '#b98159');
  glow(ctx, 8, -11, 20, '#ffcf7355');
  ctx.fillStyle = '#fff0b3';
  ctx.fillRect(7, -13, 3, 4);
  ctx.restore();
}

export class Painter {
  private sea = makeSea();
  private terrain = document.createElement('canvas');
  private terrainPuzzle: Puzzle | null | undefined;

  constructor() {
    this.terrain.width = WIDTH;
    this.terrain.height = HEIGHT;
  }

  private prepareTerrain(puzzle: Puzzle | null) {
    if (this.terrainPuzzle === puzzle) return;
    this.terrainPuzzle = puzzle;
    const ctx = this.terrain.getContext('2d')!;
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    if (puzzle) {
      drawIsland(ctx, station, 513, true);
      puzzle.level.islands.forEach((island, i) => drawIsland(ctx, island, 827 + i * 241));
    } else {
      drawIsland(ctx, { x: 999, y: 312, radius: 57, name: '' }, 882);
      drawIsland(ctx, { x: 965, y: 476, radius: 76, name: '' }, 813);
      drawIsland(ctx, { x: 738, y: 434, radius: 150, name: '' }, 513, true);
    }
  }

  draw(ctx: CanvasRenderingContext2D, puzzle: Puzzle | null, time: number) {
    this.prepareTerrain(puzzle);
    ctx.drawImage(this.sea, 0, 0);
    moveSea(ctx, time);
    if (!puzzle) {
      reflection(ctx, titleLamp, 466, time);
      ctx.drawImage(this.terrain, 0, 0);
      beam(ctx, titleLamp, .09 + Math.sin(time * .28) * .2, time);
      cottage(ctx, 986, 303, true);
      lighthouse(ctx, titleLamp, 433, 1.23);
      return;
    }

    reflection(ctx, LANTERN, 441, time);
    beam(ctx, LANTERN, puzzle.angle, time);
    ctx.drawImage(this.terrain, 0, 0);
    lighthouse(ctx, LANTERN, 404);
    label(ctx, '灯塔', 219, 479, '#a5bfb8');
    puzzle.spans.forEach((span, index) => drawBridge(ctx, puzzle, span, index));

    const islands = puzzle.level.islands;
    const home = islands[puzzle.goal];
    cottage(ctx, home.x + 9, home.y - 8, puzzle.phase === 'arrived');
    if (puzzle.level.beacon !== undefined) drawBeacon(ctx, islands[puzzle.level.beacon], puzzle.beaconLit);
    islands.forEach(({ x, y, radius, name }, i) =>
      label(ctx, name, x, y + radius * .68 + 13, i === puzzle.goal || (i === puzzle.level.beacon && puzzle.beaconLit) ? '#efcb8a' : '#d0dfd3'));

    if (puzzle.phase === 'holding') {
      const point = interpolate(LANTERN, puzzle.position, .94);
      glow(ctx, point.x, point.y, 23, '#d3eee251', .54);
    }
    traveler(ctx, puzzle, time);
    if (puzzle.phase === 'arrived') glow(ctx, home.x, home.y, 90, '#f4be5631', .55);
  }
}
