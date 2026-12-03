"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { translate } from "@/lib/translate";
import type { Locale } from "@/lib/constants";

/**
 * 좋아요 토글
 * [과제 설명용] 좋아요 하나는 이용자–작품 이분 네트워크에 연결선 하나를 더하거나 지우는 일이다.
 * 이 연결선이 피드 섞기(인기/숨은 명작 구분)와 '취향이 비슷한 이용자' 추천의 재료가 된다.
 */
export async function setLike(artworkId: string, liked: boolean) {
  const user = await requireUser();
  // '뒤집기'가 아니라 '원하는 상태로 맞추기'라서, 빠르게 여러 번 눌러도 마지막 상태로 정확히 맞춰진다
  // (화면 전체를 다시 그리지 않도록 revalidatePath 를 쓰지 않는다. 다른 화면은 열 때마다 새로 불러온다)
  await db.like.deleteMany({ where: { userId: user.id, artworkId } });
  if (liked) await db.like.create({ data: { userId: user.id, artworkId } });
  return { liked, count: await db.like.count({ where: { artworkId } }) };
}

/** '보고 싶은 작품' 저장 토글 — 이용자 여정 ⑤ 방문으로 이어지는 북마크 */
export async function setSaved(artworkId: string, saved: boolean) {
  const user = await requireUser();
  await db.savedArtwork.deleteMany({ where: { userId: user.id, artworkId } });
  if (saved) await db.savedArtwork.create({ data: { userId: user.id, artworkId } });
  return { saved };
}

export type CommentState = { ok: boolean; error?: "empty" | "sourceRequired" | "tooLong" };

/** 댓글 작성: 감상(impression) / 정보(info). 정보 댓글은 출처가 꼭 있어야 한다 */
export async function addComment(artworkId: string, _prev: CommentState, form: FormData): Promise<CommentState> {
  const user = await requireUser();
  const locale = await getLocale();
  const body = String(form.get("body") ?? "").trim();
  const kind = form.get("kind") === "info" ? "info" : "impression";
  const source = String(form.get("source") ?? "").trim();

  if (!body) return { ok: false, error: "empty" };
  if (body.length > 500) return { ok: false, error: "tooLong" };
  if (kind === "info" && !source) return { ok: false, error: "sourceRequired" };

  await db.comment.create({
    data: { artworkId, authorId: user.id, body, kind, source: kind === "info" ? source : null, locale },
  });
  revalidatePath(`/artworks/${artworkId}`);
  return { ok: true };
}

export async function deleteComment(commentId: string) {
  const user = await requireUser();
  const c = await db.comment.findUnique({ where: { id: commentId } });
  if (!c || (c.authorId !== user.id && user.role !== "admin")) return;
  await db.comment.delete({ where: { id: commentId } });
  revalidatePath(`/artworks/${c.artworkId}`);
}

/** 댓글 '번역 보기' — 실제 번역은 src/lib/translate.ts 의 모의 함수가 담당 */
export async function translateText(text: string, target: Locale) {
  return translate(text, target);
}
