export type Point = { x: number; y: number };

export type Island = Point & { radius: number; name: string };

export type Bridge = {
  from: number;
  to: number;
  twoWay?: boolean;
  needsBeacon?: boolean;
};

export type Level = {
  title: string;
  subtitle: string;
  instruction: string;
  arrival: string;
  settle: number;
  initialAngle: number;
  islands: Island[];
  bridges?: Bridge[];
  numbered?: boolean;
  beacon?: number;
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
    arrival: '海路已经走完。窗里有人为他留着一盏灯。',
    settle: 0.14,
    initialAngle: -0.25,
    numbered: true,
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
    instruction: '前路折回海湾。等旅人站稳，再把光移向他脚边连着的下一段桥。',
    arrival: '北礁已经落在身后。窗里传来熟悉的灯光。',
    settle: 0.37,
    initialAngle: -0.28,
    islands: [
      { x: 424, y: 500, radius: 52, name: '出发' },
      { x: 647, y: 449, radius: 59, name: '南汊' },
      { x: 557, y: 238, radius: 54, name: '回声岛' },
      { x: 790, y: 222, radius: 60, name: '北礁' },
      { x: 974, y: 444, radius: 70, name: '归处' }
    ]
  },
  {
    title: '回潮',
    subtitle: '四夜',
    instruction: '归途的风门只认引灯岛的灯火。替旅人找到一条点灯的路。',
    arrival: '两处灯火隔海相望。今夜，有人循着自己点亮的灯回了家。',
    settle: 0.48,
    initialAngle: -0.24,
    beacon: 2,
    islands: [
      { x: 422, y: 310, radius: 53, name: '出发' },
      { x: 610, y: 411, radius: 62, name: '岔湾' },
      { x: 750, y: 548, radius: 66, name: '引灯岛' },
      { x: 785, y: 208, radius: 55, name: '望海礁' },
      { x: 1002, y: 292, radius: 72, name: '归处' }
    ],
    bridges: [
      { from: 0, to: 1, twoWay: true },
      { from: 1, to: 2, twoWay: true },
      { from: 1, to: 3, twoWay: true },
      { from: 3, to: 4, needsBeacon: true }
    ]
  }
];
