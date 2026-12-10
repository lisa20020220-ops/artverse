"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { X, Sparkles } from "lucide-react";
import { SourceBadge, SampleTag, CopyrightBadge } from "@/components/badges";
import { discoverEgg } from "@/actions/atelier";
import type { ReactionKind } from "@/lib/atelier/items";
import StoryActions from "./StoryActions";

export type InspectArtwork = {
  id: string;
  title: string;
  artist: string;
  year: string;
  image: string | null;
  imageSource: string;
  copyrightStatus: string;
  placeholder: boolean;
  institution: string;
  eggs: { id: string; x: number; y: number; title: string; body: string; source: string; isSample: boolean }[];
  reactions: Record<ReactionKind, number>;
  myReactions: ReactionKind[];
  docentText: string;
};

type Props = {
  art: InspectArtwork;
  found: Set<string>;
  locale: string;
  onFound: (eggId: string, newItems: string[]) => void;
  onClose: () => void;
};

/**
 * ③ 이스터에그 돋보기: 그림 위 반짝이는 원을 눌러 숨은 이야기를 찾는다 (이용자 여정 ② 흥미)
 * 공감 리액션·감상 댓글로 ③ 공유, 작품 페이지·관람 정보로 ⑤ 방문까지 이어진다.
 */
export default function Inspector({ art, found, locale, onFound, onClose }: Props) {
  const t = useTranslations("atelier");
  const [sel, setSel] = useState<string | null>(null);
  const [, start] = useTransition();

  const selected = art.eggs.find((e) => e.id === sel);
  const nFound = art.eggs.filter((e) => found.has(e.id)).length;

  const pickEgg = (id: string) => {
    setSel(id);
    if (!found.has(id))
      start(async () => {
        const r = await discoverEgg(id);
        if (r.ok) onFound(id, r.newItems);
      });
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-atl-navy/40 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={art.title}
        className="max-h-[92dvh] w-full max-w-[460px] overflow-y-auto rounded-t-[28px] bg-atl-cream pb-6 sm:rounded-[28px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 bg-atl-cream/95 px-5 pb-3 pt-4 backdrop-blur">
          <div className="min-w-0">
            <p className="font-serif text-lg font-bold leading-tight text-atl-navy">{art.title}</p>
            <p className="mt-0.5 text-xs text-atl-navy/60">
              {art.artist} · {art.year} · {art.institution}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label={t("inspector.close")} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-atl-navy shadow-sm">
            <X size={18} />
          </button>
        </div>

        <div className="px-5">
          {art.image ? (
            <>
              <div className="relative overflow-hidden rounded-xl border-8 border-[#6E472B] bg-atl-beige shadow-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={art.image} alt={art.title} className="block h-auto w-full" />
                {art.eggs.map((e, i) => {
                  const ok = found.has(e.id);
                  const active = sel === e.id;
                  return (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => pickEgg(e.id)}
                      aria-label={ok ? e.title : `${i + 1}`}
                      className={`absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center ${active ? "z-10" : ""}`}
                      style={{ left: `${e.x}%`, top: `${e.y}%` }}
                    >
                      {/* 원형 돋보기 하이라이트 링 */}
                      <span
                        className={`block rounded-full border-4 border-white backdrop-brightness-110 ${
                          ok ? "h-10 w-10 bg-atl-mint/60 ring-4 ring-atl-mint/60" : "h-16 w-16 animate-pulse bg-white/15 shadow-xl ring-4 ring-atl-coral/70"
                        }`}
                      />
                      {active && (
                        <span className={`absolute top-full mt-2 whitespace-nowrap rounded-full border ${e.x > 60 ? "right-0" : e.x < 40 ? "left-0" : "left-1/2 -translate-x-1/2"}`}>
                        <span className="block rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-black text-atl-navy shadow-lg">
                          {t("inspector.eggLabel", { title: e.title.replace(/^\[(샘플|Sample)\]\s*/, "") })}
                        </span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-atl-navy/60">
                <CopyrightBadge status={art.copyrightStatus} />
                <span>{art.imageSource}</span>
              </p>
              {art.placeholder && art.eggs.length > 0 && <p className="mt-1 text-[11px] leading-4 text-atl-navy/50">{t("inspector.placeholderNote")}</p>}
            </>
          ) : (
            <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-[20px] bg-atl-navy px-8 text-center text-white">
              <span className="text-3xl">🏛️</span>
              <p className="mt-2 font-serif text-lg font-bold">{t("inspector.protectedTitle")}</p>
              <p className="mt-2 text-xs leading-relaxed text-white/75">{t("inspector.protectedDesc")}</p>
              <p className="mt-3">
                <CopyrightBadge status={art.copyrightStatus} />
              </p>
            </div>
          )}

          {/* 찾은 비밀 카드 */}
          {art.eggs.length > 0 ? (
            <div className="mt-4">
              <p className="flex items-center justify-between text-xs font-bold text-atl-navy">
                <span className="inline-flex items-center gap-1">
                  <Sparkles size={14} className="text-atl-coral" /> {t("inspector.found", { n: nFound, total: art.eggs.length })}
                </span>
                {!selected && <span className="font-medium text-atl-navy/55">{t("inspector.tapRing")}</span>}
              </p>
              {selected && (
                <div className="mt-2 rounded-[20px] bg-white p-4 shadow-[0_6px_18px_rgba(35,37,54,0.08)]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <SourceBadge source={selected.source} />
                    {selected.isSample && <SampleTag />}
                  </div>
                  <p className="mt-2 font-serif text-[15px] font-bold text-atl-navy">{selected.title}</p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-atl-navy/80">{selected.body}</p>
                </div>
              )}
            </div>
          ) : (
            art.image && <p className="mt-4 text-xs text-atl-navy/55">{t("inspector.noEggs")}</p>
          )}

          <StoryActions art={art} locale={locale} />
        </div>
      </div>
    </div>
  );
}
