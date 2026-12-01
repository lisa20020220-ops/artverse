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
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
