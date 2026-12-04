import { getTranslations } from "next-intl/server";
import { Award, Check } from "lucide-react";
import { db } from "@/lib/db";
import { CURATOR_BADGE, CURATOR_GOAL, POINTS, participation } from "@/lib/curator";

/** 단계적 참여 사다리 (기획서 Ⅴ-3): 좋아요 → 감상 댓글 → 정보 댓글 → 작품 등록 신청 → 시민 큐레이터 */
export default async function ParticipationLadder({ userId, badge }: { userId: string; badge: string | null }) {
  const t = await getTranslations("ladder");
  const p = await participation(db, userId);
  const isCurator = badge === CURATOR_BADGE;
  const steps = [
    { key: "like", done: p.likes > 0 },
    { key: "impression", done: p.impressions > 0 },
    { key: "info", done: p.infos > 0 },
    { key: "submit", done: p.submissions > 0 },
    { key: "curator", done: isCurator },
  ] as const;
  const next = steps.find((s) => !s.done);

  return (
    <section className="mx-5 mt-6 rounded-3xl border border-line bg-white p-4">
      <h2 className="flex items-center gap-1.5 text-sm font-semibold">
        <Award size={16} className="text-dan" /> {t("title")}
      </h2>
      <ol className="mt-3 flex items-start">
        {steps.map((s, i) => (
          <li key={s.key} className="relative flex flex-1 flex-col items-center text-center">
            {i > 0 && <span className={`absolute right-1/2 top-3 h-0.5 w-full ${s.done ? "bg-dan" : "bg-line"}`} aria-hidden />}
            <span
              className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                s.done ? "bg-dan text-paper" : next?.key === s.key ? "border-2 border-dan bg-white text-dan" : "border border-line bg-white text-ink-mute"
              }`}
            >
              {s.done ? <Check size={13} strokeWidth={3} /> : i + 1}
            </span>
            <span className={`mt-1.5 text-[10px] leading-3 ${s.done ? "font-semibold text-ink" : "text-ink-mute"}`}>{t(`step.${s.key}`)}</span>
          </li>
        ))}
      </ol>

      {isCurator ? (
        <p className="mt-3 rounded-xl bg-dan-soft/60 px-3 py-2 text-xs font-medium text-dan-deep">{t("isCurator")}</p>
      ) : (
        <div className="mt-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold">{t("score", { score: Math.min(p.score, CURATOR_GOAL), goal: CURATOR_GOAL })}</span>
            <span className="text-ink-mute">{next ? t(`next.${next.key}`) : ""}</span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-hanji">
            <div className="h-full rounded-full bg-dan" style={{ width: `${Math.min(1, p.score / CURATOR_GOAL) * 100}%` }} />
          </div>
          <p className="mt-1.5 text-[10px] leading-4 text-ink-mute">{t("howTo", { info: POINTS.info, visit: POINTS.visit, approved: POINTS.approved })}</p>
        </div>
      )}
    </section>
  );
}
