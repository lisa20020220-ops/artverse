"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Bot, Send, Sparkles } from "lucide-react";
import { askDocent } from "@/actions/docent";
import type { DocentAnswer } from "@/lib/ai/docent";
import { SourceBadge } from "./badges";

type Turn = { q: string; a: DocentAnswer | null };
const SUGGESTED = ["behind", "artist", "making", "era"] as const;

/**
 * AI 도슨트 (기획서 Ⅴ-2): 작품에 대해 물으면 '검수된 스토리' 안에서만, 근거 카드와 함께 답한다.
 * 모든 답에 'AI 도움' 표시를 붙인다.
 */
export default function DocentBox({ artworkId }: { artworkId: string }) {
  const t = useTranslations("docent");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [pending, start] = useTransition();

  const ask = (q: string, kind?: string) => {
    if (!q.trim() || pending) return;
    setTurns((prev) => [...prev, { q, a: null }]);
    setInput("");
    start(async () => {
      const a = await askDocent(artworkId, q, kind);
      setTurns((prev) => prev.map((x, i) => (i === prev.length - 1 ? { ...x, a } : x)));
    });
  };

  return (
    <section className="mx-5 rounded-3xl border border-src-official/25 bg-src-official/[0.04] p-4">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-1.5 font-serif text-base font-semibold">
          <Bot size={18} className="text-src-official" /> {t("title")}
        </h2>
        <span className="inline-flex items-center gap-1 rounded-full bg-src-official px-2 py-0.5 text-[10px] font-semibold text-paper">
          <Sparkles size={10} /> {t("aiLabel")}
        </span>
      </div>
      <p className="mt-1 text-[11px] leading-4 text-ink-mute">{t("desc")}</p>

      {turns.length > 0 && (
        <ul className="mt-3 space-y-3" aria-live="polite">
          {turns.map((turn, i) => (
            <li key={i} className="space-y-2">
              <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-ink px-3 py-2 text-[13px] text-paper">{turn.q}</p>
              <div className="max-w-[92%] rounded-2xl rounded-bl-md border border-line bg-white px-3 py-2.5 text-[13px] leading-6">
                {!turn.a ? (
                  <span className="text-ink-mute">{t("thinking")}</span>
                ) : turn.a.answered ? (
                  <>
                    <p>{turn.a.text}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-line pt-2 text-[11px] text-ink-mute">
                      <span>{t("basis")}</span>
                      <span className="font-semibold text-ink-soft">{turn.a.card.title}</span>
                      <SourceBadge source={turn.a.card.source} />
                    </div>
                  </>
                ) : (
                  <p className="text-ink-soft">{t("noAnswer")}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="no-scrollbar -mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1">
        {SUGGESTED.map((k) => (
          <button
            key={k}
            type="button"
            disabled={pending}
            onClick={() => ask(t(`suggest.${k}`), k)}
            className="shrink-0 rounded-full border border-src-official/30 bg-white px-3 py-1.5 text-xs font-medium text-src-official disabled:opacity-50"
          >
            {t(`suggest.${k}`)}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="mt-2.5 flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={200}
          placeholder={t("placeholder")}
          className="min-w-0 flex-1 rounded-xl border border-line bg-white px-3 py-2 text-sm outline-none focus:border-src-official"
        />
        <button disabled={pending || !input.trim()} aria-label={t("ask")} className="shrink-0 rounded-xl bg-src-official px-3 text-paper disabled:opacity-40">
          <Send size={16} />
        </button>
      </form>
    </section>
  );
}
