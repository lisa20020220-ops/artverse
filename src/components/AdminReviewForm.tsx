"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { approveSubmission, reviewSubmission } from "@/actions/admin";

/** 승인 / 보완 요청 / 반려. 보완 요청·반려는 메모가 있어야 누를 수 있다 */
export default function AdminReviewForm({ submissionId, initialNote }: { submissionId: string; initialNote?: string | null }) {
  const t = useTranslations("admin");
  const [note, setNote] = useState(initialNote ?? "");
  const noNote = !note.trim();
  return (
    <form className="mt-4 space-y-2">
      <textarea
        name="adminNote"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={2}
        placeholder={t("notePh")}
        className="w-full resize-none rounded-xl border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-ink/40"
      />
      <div className="grid grid-cols-3 gap-2">
        <button formAction={approveSubmission.bind(null, submissionId)} className="rounded-xl bg-src-user py-2.5 text-xs font-bold text-paper">
          {t("approve")}
        </button>
        <button
          formAction={reviewSubmission.bind(null, submissionId, "revision")}
          disabled={noNote}
          className="rounded-xl bg-dan-soft py-2.5 text-xs font-bold text-dan-deep disabled:opacity-40"
        >
          {t("revision")}
        </button>
        <button formAction={reviewSubmission.bind(null, submissionId, "rejected")} disabled={noNote} className="rounded-xl bg-ink py-2.5 text-xs font-bold text-paper disabled:opacity-40">
          {t("reject")}
        </button>
      </div>
      {noNote && <p className="text-[11px] text-ink-mute">{t("noteRequired")}</p>}
    </form>
  );
}
