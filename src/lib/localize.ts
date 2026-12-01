import type { Locale } from "./constants";

type Titled = { titleKo: string; titleEn: string | null; artist: string; artistEn: string | null };

/** 언어에 맞는 작품 제목. 해당 언어 데이터가 없으면 한국어를 돌려주고 fallback=true */
export function artworkTitle(a: Pick<Titled, "titleKo" | "titleEn">, locale: Locale | string) {
  if (locale === "en") {
    return a.titleEn ? { text: a.titleEn, fallback: false } : { text: a.titleKo, fallback: true };
  }
  return { text: a.titleKo, fallback: false };
}

export function artistName(a: Pick<Titled, "artist" | "artistEn">, locale: Locale | string) {
  return locale === "en" && a.artistEn ? a.artistEn : a.artist;
}

export function institutionName(i: { nameKo: string; nameEn: string | null }, locale: Locale | string) {
  return locale === "en" && i.nameEn ? i.nameEn : i.nameKo;
}

/** 영어 값이 있으면 영어, 없으면 한국어 (작품 연도·재료, 기관 주소·운영 시간 등) */
export function pick(ko: string, en: string | null | undefined, locale: Locale | string) {
  return locale === "en" && en ? en : ko;
}

/** 스토리 본문의 첫 문장 (피드 미리보기용) */
export function firstSentence(text: string) {
  const m = text.match(/^.+?[.!?。](\s|$)/);
  return (m ? m[0] : text).trim();
}
