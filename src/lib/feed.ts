/**
 * 홈 피드 정렬 로직
 *
 * [과제 설명용]
 * 좋아요 수로만 정렬하면 이미 유명한 작품에 관심이 계속 몰리는 '선호적 연결(부익부)' 현상이 생긴다.
 * 이용자–작품 이분 네트워크에서 연결(좋아요)이 많은 작품 노드만 더 많은 연결을 얻게 되는 구조다.
 * ARTVERSE는 이를 막기 위해 피드를 세 묶음으로 나눈 뒤 일정한 비율로 섞는다.
 *   - 인기 작품(popular): 좋아요가 많은 작품. 처음 온 이용자의 흥미를 끄는 역할
 *   - 숨은 명작(hidden): 좋아요가 적은(중앙값 미만) 작품. 연결이 적은 노드에 노출 기회를 준다
 *   - 지역 미술관(regional): 서울 밖 기관 소장 작품. 방문 경험을 지역으로 넓힌다
 * 비율: 5칸마다 인기 3 : 숨은 명작 1 : 지역 1  (PATTERN 배열로 조절)
 * 어떤 묶음이 바닥나면 남은 묶음에서 차례로 채운다. 한 작품은 피드에 한 번만 나온다.
 */

export type FeedSlot = "popular" | "hidden" | "regional";

export const PATTERN: FeedSlot[] = ["popular", "popular", "hidden", "popular", "regional"];

type FeedInput = { id: string; likeCount: number; isRegional: boolean; createdAt: Date };

export function mixFeed<T extends FeedInput>(items: T[]): { item: T; slot: FeedSlot }[] {
  if (items.length === 0) return [];

  const counts = items.map((i) => i.likeCount).sort((a, b) => a - b);
  const median = counts[Math.floor(counts.length / 2)];

  const byLikes = (a: T, b: T) => b.likeCount - a.likeCount || b.createdAt.getTime() - a.createdAt.getTime();
  // 숨은 명작은 좋아요가 적은 순서로 먼저 보여 준다
  const byFewLikes = (a: T, b: T) => a.likeCount - b.likeCount || b.createdAt.getTime() - a.createdAt.getTime();

  const pools: Record<FeedSlot, T[]> = {
    regional: items.filter((i) => i.isRegional).sort(byLikes),
    hidden: items.filter((i) => !i.isRegional && i.likeCount < median).sort(byFewLikes),
    popular: items.filter((i) => !i.isRegional && i.likeCount >= median).sort(byLikes),
  };

  const result: { item: T; slot: FeedSlot }[] = [];
  let step = 0;
  while (result.length < items.length) {
    const want = PATTERN[step % PATTERN.length];
    step++;
    // 원하는 묶음이 비었으면 인기 → 숨은 명작 → 지역 순으로 대신 채운다
    const order: FeedSlot[] = [want, "popular", "hidden", "regional"];
    const slot = order.find((s) => pools[s].length > 0)!;
    result.push({ item: pools[slot].shift()!, slot });
  }
  return result;
}
