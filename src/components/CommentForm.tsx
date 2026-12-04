"use client";

import { useActionState, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Award, Info, MapPin, Send } from "lucide-react";
import { addComment, type CommentState } from "@/actions/artwork";
import { COMMENT_KINDS, type CommentKind } from "@/lib/constants";

/** 이용자 여정 ③ 공유 / ⑤ 방문: 감상 · 정보(출처 필수) · 방문 후기를 나눠 받는다 */
export default function CommentForm({ artworkId, avatar }: { artworkId: string; avatar: string }) {
  const t = useTranslations("comment");
  const [kind, setKind] = useState<CommentKind>("impression");
  const [badge, setBadge] = useState(false);
  // 입력값을 상태로 들고 있어서, 검증에 실패해도 쓴 내용이 지워지지 않는다
  const [body, setBody] = useState("");
  const [source, setSource] = useState("");
  const [state, action, pending] = useActionState<CommentState, FormData>(addComment.bind(null, artworkId), { ok: false });

  useEffect(() => {
    if (state.ok) {
      setBody("");
      setSource("");
      setKind("impression");
      if (state.newBadge) setBadge(true);
    }
  }, [state]);

  // 관람 정보의 '다녀왔어요' 버튼이나 지난 모임의 '후기 쓰기'로 오면 (#visit-review) 방문 후기로 바로 연다
  useEffect(() => {
    const open = () => {
      if (window.location.hash !== "#visit-review") return;
      setKind("visit");
      document.getElementById("comment-body")?.focus({ preventScroll: true });
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);

  return (
    <form action={action} id="visit-review" className="scroll-mt-20 rounded-2xl border border-line bg-white p-3.5">
      <input type="hidden" name="kind" value={kind} />
      <div>
        <div className="inline-flex rounded-full bg-hanji p-0.5 text-xs font-semibold">
          {COMMENT_KINDS.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`whitespace-nowrap rounded-full px-3 py-1 transition ${kind === k ? "bg-ink text-paper shadow-sm" : "text-ink-mute"}`}
            >
              {t(k)}
            </button>
          ))}
        </div>
        <p className="mt-1.5 text-[11px] text-ink-mute">{t("kindHelp")}</p>
      </div>

      <div className="mt-3 flex gap-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={avatar} alt="" className="h-8 w-8 shrink-0 rounded-full" />
        <textarea
          id="comment-body"
          name="body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={2}
          maxLength={500}
          placeholder={kind === "info" ? t("placeholderInfo") : kind === "visit" ? t("placeholderVisit") : t("placeholderImpression")}
          className="min-h-[44px] flex-1 resize-none bg-transparent text-sm leading-6 outline-none placeholder:text-ink-mute"
        />
      </div>

      {kind === "info" && (
        <div className="mt-2 rounded-xl bg-src-user/5 p-2.5">
          <label className="flex items-center gap-2 text-xs">
            <span className="shrink-0 font-semibold text-src-user">{t("sourceLabel")} *</span>
            <input
              name="source"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              required
              placeholder={t("sourcePlaceholder")}
              className="min-w-0 flex-1 rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs outline-none focus:border-src-user"
            />
          </label>
          <p className="mt-1.5 flex items-start gap-1 text-[11px] leading-4 text-ink-mute">
            <Info size={12} className="mt-px shrink-0" /> {t("sourceHelp")}
          </p>
        </div>
      )}

      {kind === "visit" && (
        <p className="mt-2 flex items-start gap-1 rounded-xl bg-dan-soft/50 p-2.5 text-[11px] leading-4 text-dan-deep">
          <MapPin size={12} className="mt-px shrink-0" /> {t("visitHelp")}
        </p>
      )}

      {badge && (
        <p className="mt-2 flex items-center gap-1.5 rounded-xl bg-dan px-3 py-2 text-xs font-semibold text-paper" role="status">
          <Award size={14} /> {t("newBadge")}
        </p>
      )}

      <div className="mt-2 flex items-center justify-between">
        <p className="text-xs text-dan">{state.error ? t(`error.${state.error}`) : ""}</p>
        <button
          disabled={pending}
          className="inline-flex items-center gap-1 rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-paper disabled:opacity-50"
        >
          <Send size={13} /> {pending ? t("submitting") : t("submit")}
        </button>
      </div>
    </form>
  );
}
