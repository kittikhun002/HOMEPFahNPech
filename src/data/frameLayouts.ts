import type { FrameStyle } from '../types/gallery';

export const SLOTS_PER_ROOM = 10;

export interface FrameSlotLayout {
  slotIndex: number;
  label: string;
  wall: 'back' | 'left' | 'right';
  position: [number, number, number];
  rotation: [number, number, number];
  /** [width, height] default bounds of the inner photo artwork */
  size: [number, number];
  /** Camera position in world coordinates when zoomed into this frame */
  focusCameraPos: [number, number, number];
  /** Camera lookAt target in world coordinates */
  focusTarget: [number, number, number];
  hasSconce: boolean;
  isPolaroid?: boolean;
  defaultFrameStyle: FrameStyle;
}

export interface RoomTheme {
  name: string;
  badge: string;
  backWallBase: string;
  backWallStripe: string;
  sideWallBase: string;
  sideWallStripe: string;
  plaqueTrim: string;
  rugEdge: string;
}

export const ROOM_THEMES: RoomTheme[] = [
  {
    name: 'ห้องที่ 1',
    badge: 'โซนชมพูอบอุ่น',
    backWallBase: '#fdeee9',
    backWallStripe: '#f9e3dd',
    sideWallBase: '#fdf4ea',
    sideWallStripe: '#f8ebd9',
    plaqueTrim: '#f5cfd7',
    rugEdge: '#f8d5da',
  },
  {
    name: 'ห้องที่ 2',
    badge: 'โซนลาเวนเดอร์',
    backWallBase: '#f2edfa',
    backWallStripe: '#e8e0f6',
    sideWallBase: '#eef6f2',
    sideWallStripe: '#e2efe9',
    plaqueTrim: '#d7c9f0',
    rugEdge: '#ddd0f2',
  },
  {
    name: 'ห้องที่ 3',
    badge: 'โซนครีมฟ้าละมุน',
    backWallBase: '#eef5fc',
    backWallStripe: '#e2eef9',
    sideWallBase: '#fdf7e9',
    sideWallStripe: '#f7edd6',
    plaqueTrim: '#c9e0f5',
    rugEdge: '#cfe3f5',
  },
];

export function getRoomTheme(roomIndex: number): RoomTheme {
  const base = ROOM_THEMES[roomIndex % ROOM_THEMES.length];
  return {
    ...base,
    name: `ห้องที่ ${roomIndex + 1}`,
  };
}

export function getRoomIndexFromSlot(slotIndex: number): number {
  return Math.floor(Math.max(0, slotIndex) / SLOTS_PER_ROOM);
}

export function getSlotLayout(slotIndex: number): FrameSlotLayout {
  const localIdx = ((slotIndex % SLOTS_PER_ROOM) + SLOTS_PER_ROOM) % SLOTS_PER_ROOM;
  return FRAME_SLOTS[localIdx] ?? FRAME_SLOTS[0];
}

export const FRAME_STYLE_PALETTE: Record<
  FrameStyle,
  { name: string; outer: string; accent: string; mat: string; swatch: string }
> = {
  blush: {
    name: 'ชมพูพาสเทล',
    outer: '#f1b8c2',
    accent: '#fae1e6',
    mat: '#fffaf7',
    swatch: '#f1b8c2',
  },
  oak: {
    name: 'ไม้อบอุ่น',
    outer: '#d9a77e',
    accent: '#efcfb2',
    mat: '#fff9f2',
    swatch: '#d9a77e',
  },
  butter: {
    name: 'ครีมเนย',
    outer: '#f2d894',
    accent: '#fbf0cf',
    mat: '#fffdf7',
    swatch: '#f2d894',
  },
  sage: {
    name: 'เขียวมิ้นท์ละมุน',
    outer: '#b5d4bf',
    accent: '#dfefe4',
    mat: '#fbfffc',
    swatch: '#b5d4bf',
  },
  lavender: {
    name: 'ลาเวนเดอร์',
    outer: '#c9bde6',
    accent: '#ebe5fa',
    mat: '#fdfcff',
    swatch: '#c9bde6',
  },
  gold: {
    name: 'ทองแชมเปญ',
    outer: '#e2c086',
    accent: '#f7e5c3',
    mat: '#fffcf7',
    swatch: '#e2c086',
  },
};

/**
 * 10 curated wall frame positions per room inside our pastel gallery:
 * Room interior bounds: X in [-5.06, 5.06], Z in [-4.06, 4.06], Y in [0, 4.6]
 */
export const FRAME_SLOTS: FrameSlotLayout[] = [
  // 0: Hero center on back wall (landscape-friendly)
  {
    slotIndex: 0,
    label: 'ผนังกลาง — รูปไฮไลต์',
    wall: 'back',
    position: [0, 2.38, -4.0],
    rotation: [0, 0, 0],
    size: [1.66, 1.24],
    focusCameraPos: [0.76, 2.36, -0.68],
    focusTarget: [0.68, 2.36, -4.0],
    hasSconce: true,
    defaultFrameStyle: 'gold',
  },
  // 1: Back wall left
  {
    slotIndex: 1,
    label: 'ผนังกลาง — ซ้าย',
    wall: 'back',
    position: [-2.72, 2.44, -4.0],
    rotation: [0, 0, 0],
    size: [1.18, 1.44],
    focusCameraPos: [-1.96, 2.42, -0.68],
    focusTarget: [-2.04, 2.42, -4.0],
    hasSconce: true,
    defaultFrameStyle: 'blush',
  },
  // 2: Back wall right
  {
    slotIndex: 2,
    label: 'ผนังกลาง — ขวา',
    wall: 'back',
    position: [2.72, 2.44, -4.0],
    rotation: [0, 0, 0],
    size: [1.18, 1.44],
    focusCameraPos: [3.38, 2.42, -0.68],
    focusTarget: [3.3, 2.42, -4.0],
    hasSconce: true,
    defaultFrameStyle: 'sage',
  },
  // 3: Left wall inner (left of arched window)
  {
    slotIndex: 3,
    label: 'ผนังซ้าย — ข้างหน้าต่างด้านใน',
    wall: 'left',
    position: [-5.0, 2.44, -2.35],
    rotation: [0, Math.PI / 2, 0],
    size: [1.16, 1.42],
    focusCameraPos: [-1.7, 2.42, -3.05],
    focusTarget: [-5.0, 2.42, -2.98],
    hasSconce: true,
    defaultFrameStyle: 'lavender',
  },
  // 4: Left wall front (right of arched window)
  {
    slotIndex: 4,
    label: 'ผนังซ้าย — ข้างหน้าต่างด้านหน้า',
    wall: 'left',
    position: [-5.0, 2.44, 2.35],
    rotation: [0, Math.PI / 2, 0],
    size: [1.14, 1.44],
    focusCameraPos: [-1.7, 2.42, 1.62],
    focusTarget: [-5.0, 2.42, 1.7],
    hasSconce: true,
    defaultFrameStyle: 'butter',
  },
  // 5: Right wall inner
  {
    slotIndex: 5,
    label: 'ผนังขวา — ด้านใน',
    wall: 'right',
    position: [5.0, 2.44, -2.35],
    rotation: [0, -Math.PI / 2, 0],
    size: [1.14, 1.44],
    focusCameraPos: [1.7, 2.42, -1.62],
    focusTarget: [5.0, 2.42, -1.7],
    hasSconce: true,
    defaultFrameStyle: 'oak',
  },
  // 6: Right wall center landscape
  {
    slotIndex: 6,
    label: 'ผนังขวา — กลาง',
    wall: 'right',
    position: [5.0, 2.46, 0.0],
    rotation: [0, -Math.PI / 2, 0],
    size: [1.54, 1.16],
    focusCameraPos: [1.68, 2.44, 0.72],
    focusTarget: [5.0, 2.44, 0.64],
    hasSconce: true,
    defaultFrameStyle: 'blush',
  },
  // 7: Right wall front
  {
    slotIndex: 7,
    label: 'ผนังขวา — ด้านหน้า',
    wall: 'right',
    position: [5.0, 2.44, 2.35],
    rotation: [0, -Math.PI / 2, 0],
    size: [1.42, 1.14],
    focusCameraPos: [1.7, 2.42, 3.05],
    focusTarget: [5.0, 2.42, 2.98],
    hasSconce: true,
    defaultFrameStyle: 'lavender',
  },
  // 8: Bonus mini polaroid left on back wall
  {
    slotIndex: 8,
    label: 'โพลารอยด์พิเศษ — ซ้าย',
    wall: 'back',
    position: [-1.46, 1.78, -4.0],
    rotation: [0, 0, 0.045],
    size: [0.74, 0.74],
    focusCameraPos: [-0.94, 1.78, -1.55],
    focusTarget: [-1.0, 1.78, -4.0],
    hasSconce: false,
    isPolaroid: true,
    defaultFrameStyle: 'blush',
  },
  // 9: Bonus mini polaroid right on back wall
  {
    slotIndex: 9,
    label: 'โพลารอยด์พิเศษ — ขวา',
    wall: 'back',
    position: [1.46, 1.78, -4.0],
    rotation: [0, 0, -0.045],
    size: [0.74, 0.74],
    focusCameraPos: [1.98, 1.78, -1.55],
    focusTarget: [1.92, 1.78, -4.0],
    hasSconce: false,
    isPolaroid: true,
    defaultFrameStyle: 'butter',
  },
];
