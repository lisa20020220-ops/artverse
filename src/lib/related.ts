/**
 * 연관 작품 찾기
 *
 * [과제 설명용] 작품–속성(작가·태그·시대) 네트워크에서, 지금 보고 있는 작품과
 * 같은 속성 노드를 공유하는 작품을 이웃으로 본다.
 * 공유하는 속성이 구체적일수록(작가 > 태그 > 시대) 더 가까운 이웃으로 보고 먼저 보여 준다.
 */
type Candidate = { id: string; artist: string; era: string; tags: { tag: { nameKo: string; nameEn: string } }[] };

// 시대와 겹치는 태그는 '같은 시대'와 의미가 같으므로 태그 비교에서 뺀다
const ERA_TAGS = new Set(["조선전기", "조선후기", "근현대"]);

export function findRelated<T extends Candidate>(target: Candidate, all: T[], limit = 8) {
  const targetTags = new Set(target.tags.map((t) => t.tag.nameKo).filter((n) => !ERA_TAGS.has(n)));
  const result: (T & { reason: "artist" | "tag" | "era"; reasonDetail?: { ko: string; en: string } })[] = [];

  for (const a of all) {
    if (a.id === target.id) continue;
    if (a.artist === target.artist && a.artist !== "작자 미상") {
      result.push({ ...a, reason: "artist" });
      continue;
    }
    const shared = a.tags.map((t) => t.tag).filter((tag) => targetTags.has(tag.nameKo));
    if (shared.length > 0) {
      result.push({ ...a, reason: "tag", reasonDetail: { ko: shared[0].nameKo, en: shared[0].nameEn } });
      continue;
    }
    if (a.era === target.era) result.push({ ...a, reason: "era" });
  }

  const rank = { artist: 0, tag: 1, era: 2 };
  return result.sort((x, y) => rank[x.reason] - rank[y.reason]).slice(0, limit);
}
