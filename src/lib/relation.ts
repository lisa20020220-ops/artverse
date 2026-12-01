import { db } from "./db";

/** 두 이용자 사이의 관계: 친구 상태, 차단 여부 */
export async function getRelation(me: string, other: string) {
  const [friendship, blockedByMe, blockedMe] = await Promise.all([
    db.friendship.findFirst({
      where: { OR: [{ requesterId: me, addresseeId: other }, { requesterId: other, addresseeId: me }] },
    }),
    db.block.findUnique({ where: { blockerId_blockedId: { blockerId: me, blockedId: other } } }),
    db.block.findUnique({ where: { blockerId_blockedId: { blockerId: other, blockedId: me } } }),
  ]);
  let status: "none" | "sent" | "received" | "friends" = "none";
  if (friendship?.status === "accepted") status = "friends";
  else if (friendship) status = friendship.requesterId === me ? "sent" : "received";
  return { friendship, status, blockedByMe: !!blockedByMe, blockedMe: !!blockedMe };
}
