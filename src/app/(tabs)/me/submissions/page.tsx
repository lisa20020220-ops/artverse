import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import { CheckCircle2, Plus, ChevronRight, MessageSquareWarning } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import BackButton from "@/components/BackButton";
import SubmissionStatus from "@/components/SubmissionStatus";
import { CopyrightBadge } from "@/components/badges";

export default async function SubmissionsPage({ searchParams }: { searchParams: Promise<{ done?: string }> }) {
  const me = await requireUser();
  const t = await getTranslations();
  const f = await getFormatter();
  const { done } = await searchParams;
  const list = await db.artworkSubmission.findMany({ where: { submitterId: me.id }, orderBy: { updatedAt: "desc" } });

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-line/70 bg-paper/95 px-4 backdrop-blur">
        <div className="flex items-center gap-2">
          <BackButton label={t("common.back")} />
          <h1 className="font-serif text-lg font-semibold">{t("submissions.title")}</h1>
        </div>
        <Link href="/me/submit" className="inline-flex items-center gap-1 rounded-full bg-dan px-3 py-1.5 text-xs font-semibold text-paper">
          <Plus size={14} /> {t("submissions.newSubmission")}
        </Link>
      </header>

      {done && (
        <p className="mx-5 mt-5 flex items-start gap-2 rounded-2xl bg-src-user/10 px-4 py-3 text-sm font-medium text-src-user">
          <CheckCircle2 size={18} className="shrink-0" /> {t("submissions.done")}
        </p>
      )}

      {list.length === 0 ? (
        <p className="px-5 py-16 text-center text-sm text-ink-mute">{t("submissions.empty")}</p>
      ) : (
        <ul className="space-y-3 px-5 pb-8 pt-5">
          {list.map((s) => (
            <li key={s.id} className="rounded-2xl border border-line bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <SubmissionStatus status={s.status} />
                <span className="text-[11px] text-ink-mute">{t("submissions.submittedAt", { date: f.dateTime(s.createdAt, { month: "short", day: "numeric" }) })}</span>
              </div>
              <p className="mt-2 font-serif text-lg font-semibold">{s.titleKo}</p>
              <p className="text-xs text-ink-mute">
                {s.artist} · {s.institutionName}
              </p>
              <p className="mt-2 line-clamp-2 text-[13px] leading-5 text-ink-soft">{s.story}</p>
              <div className="mt-2">
                <CopyrightBadge status={s.copyrightStatus} />
              </div>
              {s.adminNote && (
                <div className="mt-3 rounded-xl bg-hanji/70 px-3 py-2.5">
                  <p className="flex items-center gap-1 text-[11px] font-semibold text-ink-soft">
                    <MessageSquareWarning size={12} /> {t("submissions.adminNote")}
                  </p>
                  <p className="mt-1 text-[13px] leading-5">{s.adminNote}</p>
                </div>
              )}
              {s.status === "approved" && s.artworkId && (
                <Link href={`/artworks/${s.artworkId}`} className="mt-3 inline-flex items-center text-[13px] font-semibold text-src-user">
                  {t("submissions.viewArtwork")} <ChevronRight size={15} />
                </Link>
              )}
              {s.status === "revision" && (
                <Link href={`/me/submit?edit=${s.id}`} className="mt-3 flex items-center justify-center rounded-xl bg-dan py-2.5 text-sm font-semibold text-paper">
                  {t("submissions.edit")}
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
