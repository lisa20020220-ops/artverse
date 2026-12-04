import type { PrismaClient } from "@prisma/client";

/**
 * 단계적 참여와 시민 큐레이터 배지 (기획서 Ⅴ-3)
 *
 * [과제 설명용]
 * 참여 사다리: 좋아요 → 감상 댓글 → 정보 댓글 → 작품 등록 신청 → 시민 큐레이터
 * 정보를 '생산'하는 기여에 점수를 주고, 기준 점수를 넘으면 시민 큐레이터 배지를 자동으로 준다.
 *   - 정보 댓글(출처 포함) 1점, 방문 후기 1점, 운영진 검수를 통과해 게시된 등록 작품 3점
 * 배지는 한 번 받으면 유지한다 (기여를 인정하는 장치이므로).
 * 이용자–작품 네트워크에서 연결 중심성이 높은 이용자는 운영진 리포트에 '시민 큐레이터 후보'로 따로 보여 준다.
 */
export const CURATOR_BADGE = "시민 큐레이터";
export const CURATOR_GOAL = 5;
export const POINTS = { info: 1, visit: 1, approved: 3 } as const;

export async function participation(db: PrismaClient, userId: string) {
  const [likes, impressions, infos, visits, submissions, approved] = await Promise.all([
    db.like.count({ where: { userId } }),
    db.comment.count({ where: { authorId: userId, kind: "impression" } }),
    db.comment.count({ where: { authorId: userId, kind: "info" } }),
    db.comment.count({ where: { authorId: userId, kind: "visit" } }),
    db.artworkSubmission.count({ where: { submitterId: userId } }),
    db.artworkSubmission.count({ where: { submitterId: userId, status: "approved" } }),
  ]);
  const score = infos * POINTS.info + visits * POINTS.visit + approved * POINTS.approved;
  return { likes, impressions, infos, visits, submissions, approved, score };
}

/** 기여 점수가 기준을 넘었으면 배지를 준다. 새로 받았으면 true */
export async function refreshCuratorBadge(db: PrismaClient, userId: string) {
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user || user.role === "admin" || user.badge) return false;
  const { score } = await participation(db, userId);
  if (score < CURATOR_GOAL) return false;
  await db.user.update({ where: { id: userId }, data: { badge: CURATOR_BADGE } });
  return true;
}
