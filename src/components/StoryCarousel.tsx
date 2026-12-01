"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Card = { id: string; kind: string; title: string; body: string; source: string };

/**
 * 인스타그램 캐러셀처럼 좌우로 넘기는 스토리 카드.
 * 순서: 비하인드 스토리 → 작가 일화 → 제작 배경 → 당시 시대상
 * (badges 는 서버 컴포넌트에서 미리 그려서 넘겨받는다)
 */
export default function StoryCarousel({ cards, badges }: { cards: Card[]; badges: React.ReactNode[] }) {
  const t = useTranslations("artwork");
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const go = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const next = Math.max(0, Math.min(cards.length - 1, i));
    el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div>
      <div
        ref={ref}
        onScroll={(e) => {
          const el = e.currentTarget;
          setIndex(Math.round(el.scrollLeft / el.clientWidth));
        }}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto"
      >
        {cards.map((c, i) => (
          <article key={c.id} className="w-full shrink-0 snap-center px-5">
            <div className="flex min-h-[300px] flex-col rounded-3xl border border-line bg-white px-6 pb-6 pt-5 shadow-[0_2px_20px_rgba(31,30,28,0.05)]">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold tracking-wider text-dan">
                  {String(i + 1).padStart(2, "0")} · {t(`kind.${c.kind}` as "kind.behind")}
                </span>
                <span className="text-[11px] text-ink-mute">
                  {i + 1} / {cards.length}
                </span>
              </div>
              <h3 className="mt-4 font-serif text-xl font-semibold leading-snug">{c.title}</h3>
              <p className="mt-3 flex-1 text-[15px] leading-7 text-ink-soft">{c.body}</p>
              <div className="mt-5">{badges[i]}</div>
            </div>
          </article>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-center gap-4">
        <button onClick={() => go(index - 1)} disabled={index === 0} className="rounded-full p-1.5 text-ink-soft disabled:opacity-25" aria-label="prev">
          <ChevronLeft size={18} />
        </button>
        <div className="flex gap-1.5">
          {cards.map((c, i) => (
            <button
              key={c.id}
              onClick={() => go(i)}
              aria-label={`${i + 1}`}
              className={`h-1.5 rounded-full transition-all ${i === index ? "w-5 bg-dan" : "w-1.5 bg-ink/15"}`}
            />
          ))}
        </div>
        <button onClick={() => go(index + 1)} disabled={index === cards.length - 1} className="rounded-full p-1.5 text-ink-soft disabled:opacity-25" aria-label="next">
          <ChevronRight size={18} />
        </button>
      </div>
      <p className="mt-1 text-center text-[11px] text-ink-mute">{t("swipeHint")}</p>
    </div>
  );
}
