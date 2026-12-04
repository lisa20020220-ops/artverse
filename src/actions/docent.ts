"use server";

import { getLocale } from "next-intl/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { answerFromStories, type DocentAnswer } from "@/lib/ai/docent";

/** AI 도슨트 질문: 검수된 스토리(이용자 언어 → 없으면 한국어)만 근거로 답하고, 질문을 기록한다 */
export async function askDocent(artworkId: string, question: string, kind?: string): Promise<DocentAnswer> {
  const user = await requireUser();
  const locale = await getLocale();
  const q = question.trim().slice(0, 200);
  if (!q) return { answered: false };

  const stories = await db.story.findMany({
    where: { artworkId, reviewStatus: "approved" },
    include: { cards: { orderBy: { order: "asc" } } },
  });
  const story = stories.find((s) => s.locale === locale) ?? stories.find((s) => s.locale === "ko");
  const answer = answerFromStories(q, story?.cards ?? [], kind);

  // 답하지 못한 질문은 운영진 리포트에서 '스토리 보강 소재'로 쓰인다
  await db.docentQuestion.create({
    data: { artworkId, userId: user.id, question: q, answered: answer.answered, cardTitle: answer.answered ? answer.card.title : null },
  });
  return answer;
}
