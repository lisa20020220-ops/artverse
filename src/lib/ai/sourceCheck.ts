import { canonicalArtist } from "../artists";

/**
 * AI 출처 확인 보조 (모의) — 기획서 Ⅴ-2 '출처 확인 보조', Ⅴ-1 등록 신청 절차 2단계
 *
 * 작품 등록 신청을 기관·작품 데이터와 대조해 확인할 점을 표시한다. 최종 판단은 운영진이 한다.
 *
 * 지금은 규칙 기반 모의(mock) 구현이다.
 * ── 교체 지점 ──────────────────────────────────────────────
 * 실제 서비스에서는 e뮤지엄·공공데이터포털 소장품 API로 작품명·작가·소장처를 조회하고,
 * LLM으로 출처 문구가 신청 내용을 실제로 뒷받침하는지 확인하는 단계를 이 함수 안에 넣는다.
 * ─────────────────────────────────────────────────────────
 */
export type CheckLevel = "ok" | "warn" | "info";
export type Finding = { level: CheckLevel; key: string; values?: Record<string, string> };

type Submission = { titleKo: string; artist: string; era: string; institutionName: string; infoSource: string; imageSource: string; copyrightStatus: string };
type Context = { institutions: string[]; artworkTitles: string[]; artists: string[] };

// 출처로 믿기 어려운 막연한 표현
const VAGUE = ["인터넷", "블로그", "구글", "검색", "네이버", "카페", "sns", "유튜브", "들은", "기억"];
// 구체적인 출처에 흔히 들어가는 말
const CONCRETE = ["도록", "누리집", "홈페이지", "논문", "보도자료", "박물관", "미술관", "공공누리", "e뮤지엄", "museum", "website", "catalog", "http"];

function sourceQuality(text: string): "vague" | "ok" {
  const t = text.toLowerCase();
  if (VAGUE.some((v) => t.includes(v))) return "vague";
  if (t.replace(/\[(샘플|sample)\]/gi, "").trim().length < 6 || !CONCRETE.some((c) => t.includes(c))) return "vague";
  return "ok";
}

export function checkSubmission(s: Submission, ctx: Context): Finding[] {
  const f: Finding[] = [];

  // 1. 소장 기관이 기관 목록에 있는지
  f.push(ctx.institutions.includes(s.institutionName) ? { level: "ok", key: "institutionKnown" } : { level: "warn", key: "institutionUnknown", values: { name: s.institutionName } });

  // 2. 이미 게시된 같은 제목 작품이 있는지 (중복 등록)
  if (ctx.artworkTitles.includes(s.titleKo.trim())) f.push({ level: "warn", key: "duplicate", values: { title: s.titleKo } });

  // 3. 작가명 표기 통일 (전거통제)
  const canon = canonicalArtist(s.artist, ctx.artists);
  if (canon) f.push({ level: "warn", key: "artistAlias", values: { from: s.artist, to: canon } });
  else if (ctx.artists.includes(s.artist.trim())) f.push({ level: "ok", key: "artistKnown" });
  else f.push({ level: "info", key: "artistNew", values: { name: s.artist } });

  // 4. 저작권: 근현대 작품을 '만료'로 신청했으면 작가 사망 연도 확인 (사후 70년)
  if (s.era === "근현대" && s.copyrightStatus === "expired") f.push({ level: "warn", key: "modernCopyright" });
  if (s.copyrightStatus === "protected" || s.copyrightStatus === "checking") f.push({ level: "info", key: "noImage" });

  // 5. 정보 출처·이미지 출처가 구체적인지
  f.push(sourceQuality(s.infoSource) === "ok" ? { level: "ok", key: "infoSourceOk" } : { level: "warn", key: "infoSourceVague" });
  if (sourceQuality(s.imageSource) === "vague") f.push({ level: "warn", key: "imageSourceVague" });

  return f;
}
