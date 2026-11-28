import { BEAM_HALF_ANGLE, LANTERN, type Bridge, type Level, type Point } from './levels.ts';

export type Phase = 'waiting' | 'forming' | 'walking' | 'holding' | 'returned' | 'relight' | 'locked' | 'arrived';
export type Span = Bridge & { entry: Point; exit: Point; marker: Point; angle: number; charge: number };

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
  beaconLit = false;
  private progress = 0;
  private grace = 0;
  private crossing: Span | null = null;
  private lastArrival: Span | null = null;

  constructor(level: Level) {
    this.level = level;
    this.angle = level.initialAngle;
    this.position = level.islands[0];
    const bridges = level.bridges ?? level.islands.slice(1).map((_, from) => ({ from, to: from + 1 }));
    this.spans = bridges.map(bridge => {
      const from = level.islands[bridge.from];
      const to = level.islands[bridge.to];
      const heading = direction(from, to);
      const dx = Math.cos(heading);
      const dy = Math.sin(heading);
      const edge = (point: Point & { radius: number }, sign: number) => {
        const distance = point.radius / Math.hypot(dx / .81, dy / .28);
        return { x: point.x + dx * distance * sign, y: point.y + dy * distance * sign };
      };
      const entry = edge(from, 1);
      const exit = edge(to, -1);
      const marker = interpolate(entry, exit, 0.5);
      return { ...bridge, entry, exit, marker, angle: direction(LANTERN, marker), charge: 0 };
    });
  }

  get goal() {
    return this.level.islands.length - 1;
  }

  canDepart(span: Span) {
    return span.from === this.island || (span.twoWay === true && span.to === this.island);
  }

  isLocked(span: Span) {
    return span.needsBeacon === true && !this.beaconLit;
  }

  aimedAt(span: Span) {
    return Math.abs(angleDelta(this.angle, span.angle)) <= BEAM_HALF_ANGLE;
  }

  walkable(span: Span) {
    return !this.isLocked(span) && this.aimedAt(span) && span.charge >= this.level.settle;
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
      span.charge = this.aimedAt(span) && !this.isLocked(span) ? Math.min(this.level.settle, span.charge + step) : 0;
    }

    if (this.lastArrival && !this.aimedAt(this.lastArrival)) this.lastArrival = null;
    if (!this.crossing) {
      this.chooseBridge();
      if (!this.crossing) return;
    }

    const span = this.crossing;
    if (this.walkable(span)) {
      this.phase = 'walking';
      this.grace = 0;
      const start = this.level.islands[this.island];
      const destination = span.from === this.island ? span.to : span.from;
      const end = this.level.islands[destination];
      this.progress += WALK_SPEED * step / Math.hypot(end.x - start.x, end.y - start.y);
      this.position = interpolate(start, end, Math.min(1, this.progress));
      if (this.progress >= 1) {
        this.position = end;
        this.island = destination;
        if (destination === this.level.beacon) this.beaconLit = true;
        this.progress = 0;
        this.crossing = null;
        this.lastArrival = span.twoWay ? span : null;
        this.phase = this.island === this.goal ? 'arrived' : this.lastArrival ? 'relight' : 'waiting';
      }
      return;
    }

    this.grace += step;
    this.phase = 'holding';
    if (this.grace >= GRACE_SECONDS) {
      this.position = this.level.islands[this.island];
      this.progress = 0;
      this.grace = 0;
      this.crossing = null;
      this.phase = 'returned';
    }
  }

  private chooseBridge() {
    let selected: Span | null = null;
    let nearest = Infinity;
    for (const span of this.spans) {
      const offset = Math.abs(angleDelta(this.angle, span.angle));
      if (offset <= BEAM_HALF_ANGLE && offset < nearest && this.canDepart(span)) {
        selected = span;
        nearest = offset;
      }
    }
    if (!selected) {
      if (this.phase !== 'returned') this.phase = 'waiting';
    } else if (selected === this.lastArrival) {
      this.phase = 'relight';
    } else if (this.isLocked(selected)) {
      this.phase = 'locked';
    } else if (this.walkable(selected)) {
      this.crossing = selected;
    } else {
      this.phase = 'forming';
    }
  }
}
