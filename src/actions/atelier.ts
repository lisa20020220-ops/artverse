"use server";

import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { AVATAR_COLORS, ITEMS, REACTIONS, type Item, type ReactionKind } from "@/lib/atelier/items";
import { getProgress } from "@/lib/atelier/data";

/** 아바타 꾸미기 저장. 아직 열리지 않은 장식은 고를 수 없다 */
export async function saveAvatar(color: string, item: string) {
  const user = await requireUser();
  if (!(AVATAR_COLORS as readonly string[]).includes(color)) return { ok: false as const };
  if (!(ITEMS as readonly string[]).includes(item)) return { ok: false as const };
  const { items } = await getProgress(user.id);
  if (!items.includes(item as Item)) return { ok: false as const, locked: true };
  await db.avatar.upsert({ where: { userId: user.id }, update: { color, item }, create: { userId: user.id, color, item } });
  return { ok: true as const };
}

/** 이스터에그 발견 기록. 새로 열린 장식이 있으면 알려 준다 */
export async function discoverEgg(eggId: string) {
  const user = await requireUser();
  const egg = await db.easterEgg.findUnique({ where: { id: eggId } });
  if (!egg) return { ok: false as const };
  const before = await getProgress(user.id);
  await db.discovery.upsert({ where: { userId_eggId: { userId: user.id, eggId } }, update: {}, create: { userId: user.id, eggId } });
  const after = await getProgress(user.id);
  return { ok: true as const, discoveries: after.discoveries, newItems: after.items.filter((i) => !before.items.includes(i)) };
}

/**
 * 공감 리액션 (대박 웃겨요 / 처음 알았어요 / 천재의 장난이다)
 * [과제 설명용] 리액션도 좋아요처럼 이용자–작품 사이의 연결선이다. 다만 '어떤 점에 끌렸는지'까지 담아서,
 * 나중에 같은 리액션을 남긴 사람끼리 취향을 비교하는 데 쓸 수 있다.
 */
export async function setReaction(artworkId: string, kind: string, on: boolean) {
  const user = await requireUser();
  if (!(REACTIONS as readonly string[]).includes(kind)) return { ok: false as const };
  await db.storyReaction.deleteMany({ where: { userId: user.id, artworkId, kind } });
  if (on) await db.storyReaction.create({ data: { userId: user.id, artworkId, kind: kind as ReactionKind } });
  const count = await db.storyReaction.count({ where: { artworkId, kind } });
  return { ok: true as const, count };
}

/** 오늘의 퀴즈 답하기. 한 문제에 한 번만 답할 수 있다 */
export async function answerQuiz(quizId: string, choice: number) {
  const user = await requireUser();
  const quiz = await db.quiz.findUnique({ where: { id: quizId } });
  if (!quiz || choice < 0 || choice >= quiz.optionsKo.length) return { ok: false as const };
  const prev = await db.quizAttempt.findUnique({ where: { userId_quizId: { userId: user.id, quizId } } });
  if (prev) return { ok: true as const, correct: prev.correct, answer: quiz.answer, already: true, newItems: [] as Item[] };
  const before = await getProgress(user.id);
  const correct = choice === quiz.answer;
  await db.quizAttempt.create({ data: { userId: user.id, quizId, choice, correct } });
  const after = await getProgress(user.id);
  return { ok: true as const, correct, answer: quiz.answer, already: false, newItems: after.items.filter((i) => !before.items.includes(i)) };
}
