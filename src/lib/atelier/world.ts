/**
 * 3D 전시실의 공간 배치 (화면 그리기·미니맵·가까이 있는지 계산에 같이 쓴다)
 * 단위는 미터 비슷한 값. 방은 가로 16, 세로 14이고 가운데가 (0, 0)이다.
 */
export const ROOM_W = 16;
export const ROOM_D = 14;
export const WALL_H = 4.6;
/** 걸어 다닐 수 있는 범위 */
export const BOUND_X = ROOM_W / 2 - 0.8;
export const BOUND_Z = ROOM_D / 2 - 0.8;
export const SPAWN = { x: 0, z: 5.2 };
export const NPC = { x: -6.3, z: -4.6 };

export type FrameSlot = { x: number; y: number; z: number; rotY: number; nx: number; nz: number };

/** 액자 자리: 정면 벽 2곳 → 왼쪽 벽 → 오른쪽 벽 → 정면 가운데 순서. (nx, nz)는 액자가 바라보는 방향 */
const SLOTS: FrameSlot[] = [
  { x: -4.5, y: 2.2, z: -ROOM_D / 2 + 0.06, rotY: 0, nx: 0, nz: 1 },
  { x: 4.5, y: 2.2, z: -ROOM_D / 2 + 0.06, rotY: 0, nx: 0, nz: 1 },
  { x: -ROOM_W / 2 + 0.06, y: 2.2, z: -0.6, rotY: Math.PI / 2, nx: 1, nz: 0 },
  { x: ROOM_W / 2 - 0.06, y: 2.2, z: -0.6, rotY: -Math.PI / 2, nx: -1, nz: 0 },
  { x: 0, y: 2.2, z: -ROOM_D / 2 + 0.06, rotY: 0, nx: 0, nz: 1 },
];

export const frameSlots = (n: number) => SLOTS.slice(0, n);

/** 이 거리 안으로 액자 앞에 다가가면 '돋보기로 보기' 버튼이 뜬다 */
export const NEAR_DIST = 3.2;

/** 액자 앞 바닥 위의 한 점 (가까움 판단 기준) */
export const frameFront = (s: FrameSlot) => ({ x: s.x + s.nx * 1.6, z: s.z + s.nz * 1.6 });

export type Other = {
  id: string;
  nickname: string;
  color: string;
  item: string;
  x: number;
  z: number;
  ry: number;
  bubble: string | null;
  emoji: string | null;
};

/** 3D 화면과 HUD가 함께 읽고 쓰는 값. 매 프레임 바뀌는 값이라 React 상태가 아닌 객체로 둔다 */
export type World = {
  me: { x: number; z: number; ry: number; moving: boolean };
  input: { x: number; z: number };
  keys: Set<string>;
  target: { x: number; z: number } | null;
  others: Map<string, { cur: { x: number; z: number; ry: number }; to: { x: number; z: number; ry: number } }>;
};

export const createWorld = (): World => ({
  me: { x: SPAWN.x, z: SPAWN.z, ry: Math.PI, moving: false },
  input: { x: 0, z: 0 },
  keys: new Set(),
  target: null,
  others: new Map(),
});
