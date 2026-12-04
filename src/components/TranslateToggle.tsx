"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Languages, Sparkles } from "lucide-react";
import { translateText } from "@/actions/artwork";
import type { Locale } from "@/lib/constants";

/** 다른 언어로 쓴 댓글에만 나타나는 '번역 보기' 버튼 (지금은 모의 번역). 번역문에는 'AI 번역' 표시를 붙인다 */
export default function TranslateToggle({ text, children }: { text: string; children: React.ReactNode }) {
  const t = useTranslations("comment");
  const locale = useLocale() as Locale;
  const [translated, setTranslated] = useState<string | null>(null);
  const [show, setShow] = useState(false);
  const [pending, start] = useTransition();

  return (
    <>
      {show && translated ? (
        <>
          <p className="mt-0.5 text-[14px] leading-6">{translated}</p>
          <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-src-official/10 px-1.5 text-[10px] font-semibold leading-4 text-src-official">
            <Sparkles size={9} /> {t("aiTranslated")}
          </span>{" "}
        </>
      ) : (
        children
      )}
      <button
        disabled={pending}
        onClick={() => {
          if (show) return setShow(false);
          if (translated) return setShow(true);
          start(async () => {
            setTranslated(await translateText(text, locale));
            setShow(true);
          });
        }}
        className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-src-official"
      >
        <Languages size={12} /> {show ? t("original") : t("translate")}
      </button>
    </>
  );
}
