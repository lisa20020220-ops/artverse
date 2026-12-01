/**
 * '취향이 비슷한 이용자' 추천
 *
 * ┌ [과제 설명용] 이용자–작품 이분 네트워크(bipartite network)의 투영(projection) ───────────┐
 * │                                                                                        │
 * │ 1) 이분 네트워크                                                                         │
 * │    노드가 두 종류(이용자 U, 작품 A)이고, 연결선은 서로 다른 종류 사이에만 생긴다.           │
 * │    "이용자 u가 작품 a에 좋아요를 눌렀다" = 연결선 (u — a)                                  │
 * │                                                                                        │
 * │        달빛산책 ──┐            ┌── 붓끝여행자                                            │
 * │                   ├─ 인왕제색도 ┤                                                        │
 * │        Emma ──────┘     세한도 ─┘                                                        │
 * │                                                                                        │
 * │ 2) 이용자 쪽으로 투영                                                                     │
 * │    작품 노드를 없애고, 같은 작품에 함께 연결된 두 이용자를 직접 잇는다.                     │
 * │    두 이용자 u, v 사이 연결선의 가중치 = 둘이 함께 좋아요한 작품 수                         │
 * │        w(u, v) = | N(u) ∩ N(v) |      (N(u): u가 좋아요한 작품 집합)                       │
 * │                                                                                        │
 * │ 3) 추천                                                                                  │
 * │    나와 연결된 이용자를 가중치가 큰 순서로 보여 준다.                                       │
 * │    = "같은 작품을 많이 좋아한 사람일수록 취향이 비슷하다"                                    │
 * │    이렇게 작품을 매개로 이용자 사이에 새 연결(친구)이 생기며, 여정의 '연결' 단계가 된다.      │
 * └────────────────────────────────────────────────────────────────────────────────────────┘
 *
 * 제외: 나 자신, 운영진, 이미 친구인 이용자, 내가 차단했거나 나를 차단한 이용자
 */
import { db } from "./db";

export async function similarUsers(userId: string, limit = 5) {
  // N(나): 내가 좋아요한 작품들
  const myLikes = await db.like.findMany({ where: { userId }, select: { artworkId: true } });
  const myArtworkIds = myLikes.map((l) => l.artworkId);
  if (myArtworkIds.length === 0) return [];

  // 같은 작품에 좋아요한 다른 이용자들의 연결선 (u — a, a ∈ N(나))
  const coLikes = await db.like.findMany({
    where: { artworkId: { in: myArtworkIds }, userId: { not: userId } },
    include: { user: true, artwork: { select: { id: true, titleKo: true, titleEn: true } } },
  });

  const [blocks, friendships] = await Promise.all([
    db.block.findMany({ where: { OR: [{ blockerId: userId }, { blockedId: userId }] } }),
    db.friendship.findMany({ where: { OR: [{ requesterId: userId }, { addresseeId: userId }] } }),
  ]);
  const blocked = new Set(blocks.flatMap((b) => [b.blockerId, b.blockedId]));
  const friends = new Set(friendships.filter((f) => f.status === "accepted").flatMap((f) => [f.requesterId, f.addresseeId]));
  const pendingSent = new Set(friendships.filter((f) => f.status === "pending" && f.requesterId === userId).map((f) => f.addresseeId));
  // 상대가 먼저 보낸 요청이 있으면 추천 카드에서 바로 수락할 수 있게 요청 id를 넘긴다
  const pendingReceived = new Map(friendships.filter((f) => f.status === "pending" && f.addresseeId === userId).map((f) => [f.requesterId, f.id]));

  // 투영: 이용자별로 함께 좋아요한 작품을 모아 가중치(개수)를 센다
  const byUser = new Map<string, { user: (typeof coLikes)[number]["user"]; shared: (typeof coLikes)[number]["artwork"][] }>();
  for (const l of coLikes) {
    if (blocked.has(l.userId) || friends.has(l.userId) || l.user.role === "admin") continue;
    const entry = byUser.get(l.userId) ?? { user: l.user, shared: [] };
    entry.shared.push(l.artwork);
    byUser.set(l.userId, entry);
  }

  return [...byUser.values()]
    .map((e) => ({ ...e, weight: e.shared.length, requested: pendingSent.has(e.user.id), receivedRequestId: pendingReceived.get(e.user.id) }))
    .sort((a, b) => b.weight - a.weight || a.user.nickname.localeCompare(b.user.nickname))
    .slice(0, limit);
}

/** 두 이용자가 함께 좋아요한 작품 수 (프로필에서 "나와 같이 좋아한 작품"으로 표시) */
export async function sharedLikes(a: string, b: string) {
  const [la, lb] = await Promise.all([
    db.like.findMany({ where: { userId: a }, select: { artworkId: true } }),
    db.like.findMany({ where: { userId: b }, select: { artworkId: true } }),
  ]);
  const set = new Set(la.map((l) => l.artworkId));
  return lb.filter((l) => set.has(l.artworkId)).map((l) => l.artworkId);
}
