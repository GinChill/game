import { BEAM_HALF_ANGLE, LANTERN, type Level, type Point } from './levels.ts';

export type Phase = 'waiting' | 'forming' | 'walking' | 'holding' | 'returned' | 'arrived';
export type Span = { entry: Point; exit: Point; marker: Point; charge: number };

export const GRACE_SECONDS = 1.16;
const WALK_SPEED = 105;
const TURN_SPEED = .95;
const AIM_RESPONSE = 9;

export function angleDelta(from: number, to: number) {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

export function direction(origin: Point, target: Point) {
  return Math.atan2(target.y - origin.y, target.x - origin.x);
}

export function interpolate(a: Point, b: Point, amount: number): Point {
  return { x: a.x + (b.x - a.x) * amount, y: a.y + (b.y - a.y) * amount };
}

export class Puzzle {
  readonly level: Level;
  readonly spans: Span[];
  angle: number;
  island = 0;
  position: Point;
  phase: Phase = 'waiting';
  private progress = 0;
  private grace = 0;

  constructor(level: Level) {
    this.level = level;
    this.angle = level.initialAngle;
    this.position = level.islands[0];
    this.spans = level.islands.slice(1).map((to, index) => {
      const from = level.islands[index];
      const heading = direction(from, to);
      const dx = Math.cos(heading);
      const dy = Math.sin(heading);
      const edge = (point: Point & { radius: number }, sign: number) => {
        const distance = point.radius / Math.hypot(dx / .81, dy / .28);
        return { x: point.x + dx * distance * sign, y: point.y + dy * distance * sign };
      };
      const entry = edge(from, 1);
      const exit = edge(to, -1);
      return { entry, exit, marker: interpolate(entry, exit, 0.5), charge: 0 };
    });
  }

  aimedAt(span: Span) {
    return Math.abs(angleDelta(this.angle, direction(LANTERN, span.marker))) <= BEAM_HALF_ANGLE;
  }

  walkable(span: Span) {
    return this.aimedAt(span) && span.charge >= this.level.settle;
  }

  update(seconds: number, turn: number, aim: number | null) {
    if (this.phase === 'arrived') return;
    const step = Math.min(seconds, 0.05);
    if (turn) {
      this.angle += turn * TURN_SPEED * step;
    } else if (aim !== null) {
      const ease = 1 - Math.exp(-AIM_RESPONSE * step);
      this.angle += angleDelta(this.angle, aim) * ease;
    }
    this.angle = angleDelta(0, this.angle);

    for (const span of this.spans) {
      span.charge = this.aimedAt(span) ? Math.min(this.level.settle, span.charge + step) : 0;
    }

    const span = this.spans[this.island];
    if (this.walkable(span)) {
      this.phase = 'walking';
      this.grace = 0;
      const start = this.level.islands[this.island];
      const end = this.level.islands[this.island + 1];
      this.progress += WALK_SPEED * step / Math.hypot(end.x - start.x, end.y - start.y);
      this.position = interpolate(start, end, Math.min(1, this.progress));
      if (this.progress >= 1) {
        this.position = end;
        this.island++;
        this.progress = 0;
        this.phase = this.island === this.spans.length ? 'arrived' : 'waiting';
      }
      return;
    }

    if (this.progress > 0) {
      this.grace += step;
      this.phase = 'holding';
      if (this.grace >= GRACE_SECONDS) {
        this.position = this.level.islands[this.island];
        this.progress = 0;
        this.grace = 0;
        this.phase = 'returned';
      }
      return;
    }

    if (this.aimedAt(span)) this.phase = 'forming';
    else if (this.phase !== 'returned') this.phase = 'waiting';
  }
}
