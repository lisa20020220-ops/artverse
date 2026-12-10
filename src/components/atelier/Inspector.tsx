"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { X, Check, Sparkles } from "lucide-react";
import { SourceBadge, SampleTag, CopyrightBadge } from "@/components/badges";
import { discoverEgg, setReaction } from "@/actions/atelier";
import { addComment, type CommentState } from "@/actions/artwork";
import { REACTIONS, REACTION_EMOJI, type ReactionKind } from "@/lib/atelier/items";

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
  const [reactions, setReactions] = useState(art.reactions);
  const [mine, setMine] = useState<Set<ReactionKind>>(new Set(art.myReactions));
  const [speaking, setSpeaking] = useState(false);
  const [, start] = useTransition();
  const [comment, formAction, posting] = useActionState<CommentState, FormData>(addComment.bind(null, art.id), { ok: false });
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (comment.ok) formRef.current?.reset();
  }, [comment]);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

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

  const toggle = (k: ReactionKind) => {
    const on = !mine.has(k);
    const next = new Set(mine);
    if (on) next.add(k);
    else next.delete(k);
    setMine(next);
    setReactions((r) => ({ ...r, [k]: r[k] + (on ? 1 : -1) }));
    start(async () => {
      const r = await setReaction(art.id, k, on);
      if (r.ok) setReactions((cur) => ({ ...cur, [k]: r.count }));
    });
  };

  // 도슨트 음성: 브라우저에 들어 있는 음성 읽기 기능(무료)을 쓴다
  // [교체 지점] 더 자연스러운 목소리가 필요하면 유료 음성 합성 API(TTS)로 바꾼다
  const listen = () => {
    const synth = window.speechSynthesis;
    if (!synth) return alert(t("inspector.noTts"));
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(art.docentText.replace(/\[(샘플|Sample)\]\s*/g, ""));
    u.lang = locale === "en" ? "en-US" : "ko-KR";
    u.rate = 1;
    u.onend = u.onerror = () => setSpeaking(false);
    synth.cancel();
    synth.speak(u);
    setSpeaking(true);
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
              <div className="relative overflow-hidden rounded-[20px] bg-atl-beige">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={art.image} alt={art.title} className="block h-auto w-full" />
                {art.eggs.map((e, i) => {
                  const ok = found.has(e.id);
                  return (
                    <button
                      key={e.id}
                      type="button"
                      onClick={() => pickEgg(e.id)}
                      aria-label={ok ? e.title : `${i + 1}`}
                      className="absolute -translate-x-1/2 -translate-y-1/2"
                      style={{ left: `${e.x}%`, top: `${e.y}%` }}
                    >
                      {ok ? (
                        <span className={`flex h-9 w-9 items-center justify-center rounded-full bg-atl-mint text-white shadow-lg ring-4 ${sel === e.id ? "ring-white" : "ring-atl-mint/40"}`}>
                          <Check size={18} strokeWidth={3} />
                        </span>
                      ) : (
                        <span className="relative flex h-11 w-11 items-center justify-center">
                          <span className="absolute inset-0 animate-ping rounded-full border-[3px] border-atl-coral opacity-70" />
                          <span className="relative flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-atl-coral bg-white/40 text-lg backdrop-blur-[1px]">🔍</span>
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

          <button
            type="button"
            onClick={listen}
            className={`mt-4 flex h-11 w-full items-center justify-center rounded-full text-sm font-bold ${speaking ? "bg-atl-navy text-white" : "bg-atl-mint text-atl-navy"}`}
          >
            {speaking ? t("inspector.stop") : t("inspector.listen")}
          </button>

          {/* 공감 리액션 */}
          <div className="mt-3 flex flex-wrap gap-2">
            {REACTIONS.map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => toggle(k)}
                aria-pressed={mine.has(k)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold ${mine.has(k) ? "bg-atl-coral text-white" : "bg-white text-atl-navy ring-1 ring-atl-navy/10"}`}
              >
                {REACTION_EMOJI[k]} {t(`inspector.reactions.${k}`)} <span className="opacity-70">{reactions[k]}</span>
              </button>
            ))}
          </div>

          {/* 감상 남기기 (작품 페이지 댓글과 같은 곳에 저장된다) */}
          <form ref={formRef} action={formAction} className="mt-4 flex gap-2">
            <input type="hidden" name="kind" value="impression" />
            <input
              name="body"
              maxLength={500}
              required
              placeholder={t("inspector.commentPlaceholder")}
              className="h-11 min-w-0 flex-1 rounded-full border border-atl-navy/10 bg-white px-4 text-sm text-atl-navy outline-none focus:border-atl-coral"
            />
            <button type="submit" disabled={posting} className="h-11 shrink-0 rounded-full bg-atl-navy px-4 text-sm font-bold text-white disabled:opacity-50">
              {t("inspector.commentSend")}
            </button>
          </form>
          {comment.ok && <p className="mt-1.5 text-xs text-atl-navy/60">{t("inspector.commentDone")}</p>}

          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link href={`/artworks/${art.id}`} className="flex h-11 items-center justify-center rounded-full bg-white text-xs font-bold text-atl-navy ring-1 ring-atl-navy/10">
              {t("inspector.detail")}
            </Link>
            <Link href={`/artworks/${art.id}#visit`} className="flex h-11 items-center justify-center rounded-full bg-atl-coral text-xs font-bold text-white">
              {t("inspector.visit")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
