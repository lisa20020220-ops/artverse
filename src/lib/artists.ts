/**
 * 작가명 표기 통일 (전거통제, 기획서 Ⅴ-1 조직)
 *
 * [과제 설명용]
 * 같은 작가를 '단원', '단원 김홍도', '김홍도'처럼 다르게 적으면 작가 노드가 여러 개로 쪼개져
 * 연관 작품 연결(같은 작가 → 이웃 작품)과 검색이 끊긴다. 대표 표기 하나로 모아 네트워크를 이어 준다.
 * 실제 서비스에서는 국립중앙도서관 전거 데이터 등과 연계할 수 있다. (지금은 샘플 목록)
 */
export const ARTIST_ALIASES: Record<string, string> = {
  단원: "김홍도",
  혜원: "신윤복",
  겸재: "정선",
  추사: "김정희",
  완당: "김정희",
  소치: "허련",
  공재: "윤두서",
  긍재: "김득신",
  사임당: "전 신사임당",
  신사임당: "전 신사임당",
};

/** 입력한 작가명의 대표 표기를 찾는다. 이미 대표 표기이거나 모르면 null */
export function canonicalArtist(input: string, known: string[]): string | null {
  const name = input.trim().replace(/\s+/g, " ");
  if (!name || known.includes(name)) return null;
  const words = name.split(" ");
  // '겸재 정선'처럼 호와 이름을 같이 쓴 경우: 아는 이름이 들어 있으면 그 이름으로
  const knownWord = words.find((w) => known.includes(w));
  if (knownWord) return knownWord;
  for (const w of words) if (ARTIST_ALIASES[w]) return ARTIST_ALIASES[w];
  return null;
}
