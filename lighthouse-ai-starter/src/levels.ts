export type Point = { x: number; y: number };

export type Island = Point & { radius: number; name: string };

export type Level = {
  title: string;
  subtitle: string;
  instruction: string;
  arrival: string;
  settle: number;
  initialAngle: number;
  islands: Island[];
};

export const WIDTH = 1120;
export const HEIGHT = 650;
export const LANTERN = { x: 242, y: 263 };
export const BEAM_HALF_ANGLE = 0.097;

export const levels: Level[] = [
  {
    title: '借一束光',
    subtitle: '初夜',
    instruction: '瞄准桥影中央的菱形，等旅人踏上下一座岛。',
    arrival: '两段桥在身后隐去。窗里有人为他留着一盏灯。',
    settle: 0.14,
    initialAngle: -0.25,
    islands: [
      { x: 432, y: 454, radius: 58, name: '出发' },
      { x: 650, y: 365, radius: 64, name: '潮石' },
      { x: 922, y: 344, radius: 73, name: '归处' }
    ]
  },
  {
    title: '等潮声停',
    subtitle: '二夜',
    instruction: '潮雾让桥成形更慢。把光停在菱形上，直到旅人走完全程。',
    arrival: '今夜的雾很厚。有人等到了脚步声。',
    settle: 0.78,
    initialAngle: -0.24,
    islands: [
      { x: 441, y: 391, radius: 54, name: '出发' },
      { x: 644, y: 468, radius: 59, name: '低湾' },
      { x: 778, y: 286, radius: 54, name: '听潮石' },
      { x: 1000, y: 190, radius: 69, name: '归处' }
    ]
  },
  {
    title: '一程又一程',
    subtitle: '三夜',
    instruction: '前路折回海湾。等旅人站稳，再按编号把灯光交给下一座桥。',
    arrival: '最后一扇窗亮了。海上只剩回落的潮声。',
    settle: 0.37,
    initialAngle: -0.28,
    islands: [
      { x: 424, y: 500, radius: 52, name: '出发' },
      { x: 647, y: 449, radius: 59, name: '南汊' },
      { x: 557, y: 238, radius: 54, name: '回声岛' },
      { x: 790, y: 222, radius: 60, name: '北礁' },
      { x: 974, y: 444, radius: 70, name: '归处' }
    ]
  }
];
