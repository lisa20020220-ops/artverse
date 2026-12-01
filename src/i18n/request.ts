import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { LOCALES, type Locale } from "@/lib/constants";

// URL에 언어를 넣지 않고 쿠키로 언어를 정한다 (기본: 한국어)
export const LOCALE_COOKIE = "NEXT_LOCALE";

export default getRequestConfig(async () => {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value;
  const locale: Locale = LOCALES.includes(value as Locale) ? (value as Locale) : "ko";
  return {
    locale,
    // 모임·전시 시간은 한국 시간으로 보여 준다 (서비스 지역이 한국)
    timeZone: "Asia/Seoul",
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
