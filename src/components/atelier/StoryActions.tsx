"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { setReaction } from "@/actions/atelier";
import { addComment, type CommentState } from "@/actions/artwork";
import { REACTIONS, REACTION_EMOJI, type ReactionKind } from "@/lib/atelier/items";

type Props = {
  art: { id: string; reactions: Record<ReactionKind, number>; myReactions: ReactionKind[]; docentText: string };
  locale: string;
};

/** 해설 카드 아래 공통 버튼: 도슨트 비화 듣기 · 공감 리액션 · 추리 댓글 · 작품/관람 정보 (돋보기 창과 도감에서 함께 쓴다) */
export default function StoryActions({ art, locale }: Props) {
  const t = useTranslations("atelier");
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
    <>
          <button
            type="button"
            onClick={listen}
            className={`mt-4 flex h-11 w-full items-center justify-center rounded-full text-sm font-bold ${speaking ? "bg-atl-navy text-white" : "bg-atl-coral text-white"}`}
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
    </>
  );
}
