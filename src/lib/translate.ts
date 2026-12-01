import type { Locale } from "./constants";

/**
 * 댓글 '번역 보기'에 쓰는 번역 함수.
 *
 * 지금은 모의(mock) 번역이다. 실제 번역 대신 언어 접두어만 붙여서 돌려준다.
 * ── 교체 지점 ──────────────────────────────────────────────
 * 번역 API(예: Papago, Google Translate, DeepL)를 연결하려면 이 함수 안만 바꾸면 된다.
 * API 키는 코드에 넣지 말고 환경 변수(.env)로 받는다.
 * ─────────────────────────────────────────────────────────
 */
export async function translate(text: string, targetLang: Locale): Promise<string> {
  const prefix = targetLang === "en" ? "[EN] " : "[KO] ";
  return prefix + text;
}
