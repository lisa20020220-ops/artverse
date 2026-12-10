"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { SampleTag } from "@/components/badges";
import { answerQuiz } from "@/actions/atelier";

type Props = { quiz: { id: string; question: string; options: string[]; explain: string; isSample: boolean } | null };

/** ④ 오늘의 미션 퀴즈: 맞히면 아바타 장식 보상 (참여를 게임처럼, 기획서 Ⅴ-3) */
export default function QuizCard({ quiz }: Props) {
  const t = useTranslations("atelier");
  const [choice, setChoice] = useState<number | null>(null);
  const [result, setResult] = useState<{ correct: boolean; answer: number; newItems: string[] } | null>(null);
  const [pending, start] = useTransition();

  if (!quiz) return <p className="mt-3 rounded-[20px] bg-white/70 p-4 text-sm text-atl-navy/70">{t("quiz.allDone")}</p>;

  const submit = () =>
    choice !== null &&
    start(async () => {
      const r = await answerQuiz(quiz.id, choice);
      if (r.ok) setResult({ correct: r.correct, answer: r.answer, newItems: r.newItems });
    });

  return (
    <div className="mt-3 rounded-[24px] bg-atl-navy p-5 text-white">
      {quiz.isSample && <SampleTag className="border-white/50 text-white/80" />}
      <p className="mt-2 font-serif text-[16px] font-bold leading-snug">{quiz.question.replace(/^\[(샘플|Sample)\]\s*/, "")}</p>
      <ol className="mt-4 space-y-2">
        {quiz.options.map((o, i) => {
          const isAnswer = result && i === result.answer;
          const isWrongPick = result && i === choice && !result.correct;
          return (
            <li key={i}>
              <button
                type="button"
                disabled={!!result}
                onClick={() => setChoice(i)}
                className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold ${
                  isAnswer ? "bg-atl-mint text-atl-navy" : isWrongPick ? "bg-atl-coral text-white" : choice === i ? "bg-white text-atl-navy" : "bg-white/10"
                }`}
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-black/10 text-xs">{i + 1}</span>
                {o}
              </button>
            </li>
          );
        })}
      </ol>
      {result ? (
        <div className="mt-4 rounded-2xl bg-white/10 p-4 text-sm leading-relaxed">
          <p className="font-bold">{result.correct ? t("quiz.correct") : t("quiz.wrong", { answer: result.answer + 1 })}</p>
          <p className="mt-1 text-white/80">{quiz.explain}</p>
          {result.newItems.map((it) => (
            <p key={it} className="mt-2 font-bold text-atl-mint">
              {t("quiz.reward", { item: t(`avatar.items.${it}` as "avatar.items.gat") })}
            </p>
          ))}
        </div>
      ) : (
        <>
          <button
            type="button"
            onClick={submit}
            disabled={choice === null || pending}
            className="mt-4 h-12 w-full rounded-full bg-atl-coral text-sm font-bold text-white disabled:opacity-40"
          >
            {t("quiz.submit")}
          </button>
          <p className="mt-2 text-center text-[11px] text-white/55">{t("quiz.hint")}</p>
        </>
      )}
    </div>
  );
}
