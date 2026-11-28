import Phaser from 'phaser';
import { HEIGHT, LANTERN, WIDTH, levels } from './levels.ts';
import { Painter } from './paint.ts';
import { direction, Puzzle, type Phase } from './puzzle.ts';
import { Soundscape } from './sound.ts';
import './style.css';

function byId<T extends HTMLElement = HTMLElement>(id: string) {
  return document.getElementById(id) as T;
}

const stage = byId('stage');
const intro = byId('intro');
const play = byId('play');
const start = byId<HTMLButtonElement>('start');
const pauseButton = byId<HTMLButtonElement>('pause');
const pauseMenu = byId<HTMLDialogElement>('pause-menu');
const victory = byId('victory');
const next = byId<HTMLButtonElement>('next');
const status = byId('status');
const progress = byId('progress');
const objective = byId('objective');
const soundButton = byId<HTMLButtonElement>('sound');
const sound = new Soundscape();
const quietMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let puzzle: Puzzle | null = null;
let index = 0;
let aim: number | null = null;
let paused = false;
let animationTime = 0;
const arrows = new Set<string>();

const phaseText: Record<Phase, string> = {
  waiting: '等待桥面亮起',
  forming: '雾中正在成桥',
  walking: '正在过桥',
  holding: '桥光熄灭 · 快照回去',
  returned: '已退回岛上 · 可重试',
  relight: '已上岸 · 移开再照可折返',
  locked: '风门关闭 · 引灯岛的灯未亮',
  arrived: '旅人已到家'
};

function updateWatch() {
  if (!puzzle) return;
  const label = phaseText[puzzle.phase];
  if (status.textContent !== label) status.textContent = label;
  if (puzzle.level.beacon !== undefined) {
    const beacon = puzzle.beaconLit ? '引灯岛已点亮' : '引灯岛未点亮';
    const location = puzzle.level.islands[puzzle.island].name + ' · ' + beacon;
    if (objective.textContent !== location) objective.textContent = location;
    return;
  }
  const { island, spans } = puzzle;
  const progressLabel = '已通过 ' + island + ' / ' + spans.length + ' 座桥';
  if (progress.getAttribute('aria-label') === progressLabel) return;
  progress.setAttribute('aria-label', progressLabel);
  Array.from(progress.children).forEach((node, i) => {
    (node as HTMLElement).dataset.state = i < island ? 'done' : i === island ? 'current' : 'ahead';
  });
}

function clearInput() {
  aim = null;
  arrows.clear();
}

function leavePause() {
  paused = false;
  clearInput();
  if (pauseMenu.open) pauseMenu.close();
}

function begin(level: number) {
  leavePause();
  index = level;
  puzzle = new Puzzle(levels[level]);
  intro.hidden = true;
  play.hidden = false;
  pauseButton.hidden = false;
  victory.hidden = true;
  stage.classList.add('aiming');
  const formatNight = (number: number) => String(number).padStart(2, '0');
  byId('folio').textContent = formatNight(level + 1) + ' / ' + formatNight(levels.length) + '  ·  ' + puzzle.level.subtitle;
  byId('chapter').textContent = puzzle.level.title;
  byId('instruction').textContent = puzzle.level.instruction;
  objective.hidden = puzzle.level.beacon === undefined;
  progress.hidden = !objective.hidden;
  progress.removeAttribute('aria-label');
  progress.replaceChildren(...puzzle.spans.map(() => {
    const dash = document.createElement('i');
    dash.setAttribute('aria-hidden', 'true');
    return dash;
  }));
  updateWatch();
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}

function title() {
  leavePause();
  puzzle = null;
  intro.hidden = false;
  play.hidden = true;
  victory.hidden = true;
  stage.classList.remove('aiming');
  start.focus();
}

function togglePause() {
  if (!puzzle || puzzle.phase === 'arrived') return;
  if (paused) {
    leavePause();
    pauseButton.focus();
  } else {
    paused = true;
    clearInput();
    pauseMenu.showModal();
  }
}

function won(puzzle: Puzzle) {
  const final = index === levels.length - 1;
  byId('victory-title').textContent = final ? '守灯结束' : '窗亮了';
  byId('victory-copy').textContent = puzzle.level.arrival;
  next.textContent = final ? '返回标题' : '前往' + levels[index + 1].subtitle;
  victory.hidden = false;
  pauseButton.hidden = true;
  stage.classList.remove('aiming');
  sound.arrival();
  next.focus({ preventScroll: true });
}

class LighthouseScene extends Phaser.Scene {
  private paper?: Phaser.Textures.CanvasTexture;
  private painter?: Painter;

  constructor() {
    super('lighthouse');
  }

  create() {
    this.paper = this.textures.createCanvas('sea-diorama', WIDTH, HEIGHT)!;
    this.add.image(0, 0, this.paper.key).setOrigin(0, 0);
    this.painter = new Painter();
    start.disabled = false;
  }

  update(_time: number, delta: number) {
    if (paused || !this.painter || !this.paper) return;
    const step = Math.min(delta / 1000, .05);
    if (!quietMotion.matches) animationTime += step;

    if (puzzle && puzzle.phase !== 'arrived') {
      const turn = Number(arrows.has('ArrowRight')) - Number(arrows.has('ArrowLeft'));
      puzzle.update(step, turn, aim);
      updateWatch();
      if ((puzzle.phase as Phase) === 'arrived') won(puzzle);
    }

    this.painter.draw(this.paper.getContext(), puzzle, animationTime);
  }
}

new Phaser.Game({
  type: Phaser.CANVAS,
  parent: stage,
  width: WIDTH,
  height: HEIGHT,
  banner: false,
  scene: LighthouseScene,
  audio: { noAudio: true },
  input: { keyboard: false, mouse: false, touch: false }
});

start.addEventListener('click', () => begin(0));
next.addEventListener('click', () => index === levels.length - 1 ? title() : begin(index + 1));
pauseButton.addEventListener('click', togglePause);
byId('resume').addEventListener('click', togglePause);
byId('restart').addEventListener('click', () => begin(index));
byId('pause-restart').addEventListener('click', () => begin(index));
byId('home').addEventListener('click', title);
pauseMenu.addEventListener('cancel', (event) => {
  event.preventDefault();
  togglePause();
});
soundButton.addEventListener('click', async () => {
  soundButton.disabled = true;
  try {
    await sound.toggle();
    soundButton.textContent = sound.enabled ? '关闭声景' : '开启声景';
    soundButton.setAttribute('aria-pressed', String(sound.enabled));
  } catch {
    soundButton.textContent = '声景暂不可用';
  } finally {
    soundButton.disabled = false;
  }
});

function aimAtPointer(event: PointerEvent) {
  if (!puzzle || paused) return;
  const bounds = stage.getBoundingClientRect();
  const point = {
    x: (event.clientX - bounds.left) * WIDTH / bounds.width,
    y: (event.clientY - bounds.top) * HEIGHT / bounds.height
  };
  if (Math.hypot(point.x - LANTERN.x, point.y - LANTERN.y) > 12) aim = direction(LANTERN, point);
}

stage.addEventListener('pointermove', aimAtPointer);
stage.addEventListener('pointerdown', aimAtPointer);
window.addEventListener('keydown', (event) => {
  if (!puzzle || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    if (paused || puzzle.phase === 'arrived') return;
    event.preventDefault();
    aim = null;
    arrows.add(event.key);
  } else if (event.key === 'Escape' && !event.repeat) {
    event.preventDefault();
    togglePause();
  } else if (event.key.toLowerCase() === 'r' && !event.repeat) {
    event.preventDefault();
    begin(index);
  }
});
window.addEventListener('keyup', event => arrows.delete(event.key));
window.addEventListener('blur', () => arrows.clear());
document.addEventListener('visibilitychange', () => {
  if (document.hidden && puzzle && !paused && puzzle.phase !== 'arrived') togglePause();
});
