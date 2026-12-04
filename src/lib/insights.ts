/**
 * 운영진 '성과 리포트'의 네트워크 분석 (기획서 Ⅲ-3 중심성, Ⅴ-5 허브 발굴, Ⅶ 성과 지표)
 *
 * [과제 설명용]
 * 이용자와 작품을 노드로, 좋아요·댓글을 연결선으로 하는 이용자–작품 이분(2-모드) 네트워크를 만든다.
 *
 * ▸ 연결 중심성(degree centrality)
 *   한 노드에 붙은 연결선 수. 많은 작품과 연결된 이용자는 정보 흐름의 허브 → '시민 큐레이터 후보'
 *
 * ▸ 매개 중심성(betweenness centrality)
 *   다른 노드 쌍을 잇는 최단 경로가 그 노드를 몇 번 지나는지. 값이 큰 작품은
 *   취향이 서로 다른 이용자 무리를 이어 주는 '다리' 역할 → 기관의 테마 큐레이션·전시 기획 소재
 *   (Brandes 알고리즘으로 계산. 시연 규모에서는 모든 노드를 다 계산해도 빠르다)
 *
 * ▸ 롱테일 조회 비율
 *   조회 수 상위 10% 작품을 뺀 나머지 작품의 조회가 전체에서 차지하는 비율.
 *   값이 클수록 선호적 연결(유명 작품 쏠림)이 완화되어 덜 알려진 작품도 발견되고 있다는 뜻 (Anderson, 2004)
 */

export type Edge = [userId: string, artworkId: string];

/** 이분 네트워크 인접 목록. 같은 이용자–작품 쌍은 연결선 하나로 본다 */
export function buildGraph(edges: Edge[]) {
  const adj = new Map<string, Set<string>>();
  const add = (a: string, b: string) => {
    if (!adj.has(a)) adj.set(a, new Set());
    adj.get(a)!.add(b);
  };
  for (const [u, a] of edges) {
    add(`u:${u}`, `a:${a}`);
    add(`a:${a}`, `u:${u}`);
  }
  return adj;
}

/** 연결 중심성: 노드별 이웃 수 */
export function degree(adj: Map<string, Set<string>>) {
  return new Map([...adj].map(([n, nb]) => [n, nb.size]));
}

/** 매개 중심성 (Brandes, 무방향·무가중 그래프). 0~1로 정규화해 돌려준다 */
export function betweenness(adj: Map<string, Set<string>>) {
  const nodes = [...adj.keys()];
  const cb = new Map(nodes.map((n) => [n, 0]));
  for (const s of nodes) {
    // s 에서 너비 우선 탐색으로 최단 경로 수(sigma)와 선행 노드(pred)를 구한다
    const stack: string[] = [];
    const pred = new Map(nodes.map((n) => [n, [] as string[]]));
    const sigma = new Map(nodes.map((n) => [n, 0]));
    const dist = new Map(nodes.map((n) => [n, -1]));
    sigma.set(s, 1);
    dist.set(s, 0);
    const queue = [s];
    while (queue.length) {
      const v = queue.shift()!;
      stack.push(v);
      for (const w of adj.get(v)!) {
        if (dist.get(w)! < 0) {
          dist.set(w, dist.get(v)! + 1);
          queue.push(w);
        }
        if (dist.get(w) === dist.get(v)! + 1) {
          sigma.set(w, sigma.get(w)! + sigma.get(v)!);
          pred.get(w)!.push(v);
        }
      }
    }
    // 끝에서부터 거슬러 올라가며 각 노드가 최단 경로에 '끼어 있는' 정도를 더한다
    const delta = new Map(nodes.map((n) => [n, 0]));
    while (stack.length) {
      const w = stack.pop()!;
      for (const v of pred.get(w)!) delta.set(v, delta.get(v)! + (sigma.get(v)! / sigma.get(w)!) * (1 + delta.get(w)!));
      if (w !== s) cb.set(w, cb.get(w)! + delta.get(w)!);
    }
  }
  const max = Math.max(...cb.values(), 0);
  return new Map([...cb].map(([n, v]) => [n, max ? v / max : 0]));
}

/** 롱테일 조회 비율: 조회 수 상위 10% 작품을 뺀 나머지 작품의 조회 비율 */
export function longTailShare(viewsByArtwork: number[]) {
  const total = viewsByArtwork.reduce((a, b) => a + b, 0);
  if (!total) return 0;
  const sorted = [...viewsByArtwork].sort((a, b) => b - a);
  const head = Math.max(1, Math.ceil(sorted.length * 0.1));
  const headViews = sorted.slice(0, head).reduce((a, b) => a + b, 0);
  return (total - headViews) / total;
}
