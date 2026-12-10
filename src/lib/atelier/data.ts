import { db } from "@/lib/db";
import { AVATAR_COLORS, unlockedItems } from "./items";

/** 접속 중으로 보는 시간: 마지막 위치 보고가 이 시간 안에 있어야 한다 */
export const LIVE_MS = 15_000;

/** 내 탐험 기록: 발견한 비밀 수, 맞힌 퀴즈 수, 열린 장식 */
export async function getProgress(userId: string) {
  const [discoveries, correctQuizzes, totalEggs] = await Promise.all([
    db.discovery.count({ where: { userId } }),
    db.quizAttempt.count({ where: { userId, correct: true } }),
    db.easterEgg.count(),
  ]);
  return { discoveries, correctQuizzes, totalEggs, items: unlockedItems({ discoveries, correctQuizzes }) };
}

/** 입장권(아바타)이 없으면 만든다. 입장권 번호는 발급 순서대로 붙는다 */
export async function ensureAvatar(userId: string) {
  const found = await db.avatar.findUnique({ where: { userId } });
  if (found) return found;
  const color = AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
  return db.avatar.upsert({ where: { userId }, update: {}, create: { userId, color } });
}

/** 지금 접속한 사람 수 (전시실별). 지어낸 숫자가 아니라 실제로 위치를 보고한 사람만 센다 */
export async function liveCounts() {
  const rows = await db.presence.groupBy({
    by: ["room"],
    where: { updatedAt: { gt: new Date(Date.now() - LIVE_MS) } },
    _count: { _all: true },
  });
  const rooms: Record<string, number> = {};
  let total = 0;
  for (const r of rows) {
    rooms[r.room] = r._count._all;
    total += r._count._all;
  }
  return { total, rooms };
}
