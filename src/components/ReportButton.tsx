"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Flag, X, Check } from "lucide-react";
import { createReport } from "@/actions/report";
import type { ReportTarget } from "@/lib/constants";

const REASONS = ["wrongInfo", "noSource", "offensive", "spam", "unsafe"] as const;
type Reason = (typeof REASONS)[number];

/** 신고 버튼 + 아래에서 올라오는 신고 창. 작품·댓글·이용자·모임 어디에나 쓴다 */
export default function ReportButton({
  targetType,
  targetId,
  reasons = [...REASONS],
  label = true,
}: {
  targetType: ReportTarget;
  targetId: string;
  reasons?: Reason[];
  label?: boolean;
}) {
  const t = useTranslations("report");
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<Reason | null>(null);
  const [detail, setDetail] = useState("");
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();

  const close = () => {
    setOpen(false);
    setTimeout(() => {
      setDone(false);
      setReason(null);
      setDetail("");
    }, 200);
  };

  return (
    <>
      <button onClick={() => setOpen(true)} className="inline-flex items-center gap-1 text-xs text-ink-mute hover:text-dan" aria-label={t("button")}>
        <Flag size={14} />
        {label && t("button")}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 mx-auto flex max-w-phone items-end bg-ink/40" onClick={close}>
          <div className="w-full rounded-t-3xl bg-paper px-5 pb-8 pt-5" onClick={(e) => e.stopPropagation()}>
            {done ? (
              <div className="flex flex-col items-center gap-3 py-8 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-src-user/10 text-src-user">
                  <Check size={24} />
                </span>
                <p className="font-semibold">{t("done")}</p>
                <button onClick={close} className="mt-2 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-paper">
                  OK
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-lg font-semibold">{t("title")}</h2>
                  <button onClick={close} aria-label={t("cancel")}>
                    <X size={20} />
                  </button>
                </div>
                <p className="mt-1 text-xs text-ink-mute">{t("desc")}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {reasons.map((r) => (
                    <button
                      key={r}
                      onClick={() => setReason(r)}
                      className={`rounded-full px-3 py-1.5 text-[13px] font-medium ${reason === r ? "bg-dan text-paper" : "bg-hanji text-ink-soft"}`}
                    >
                      {t(`reasons.${r}`)}
                    </button>
                  ))}
                </div>
                <textarea
                  value={detail}
                  onChange={(e) => setDetail(e.target.value)}
                  rows={3}
                  placeholder={t("placeholder")}
                  className="mt-3 w-full resize-none rounded-xl border border-line bg-white p-3 text-sm outline-none focus:border-ink/40"
                />
                <button
                  disabled={!reason || pending}
                  onClick={() =>
                    start(async () => {
                      const text = `[${t(`reasons.${reason!}`)}] ${detail}`.trim();
                      const r = await createReport(targetType, targetId, text);
                      if (r.ok) setDone(true);
                    })
                  }
                  className="mt-3 w-full rounded-2xl bg-dan py-3 text-sm font-semibold text-paper disabled:opacity-40"
                >
                  {t("submit")}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
