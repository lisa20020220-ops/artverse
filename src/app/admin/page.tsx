import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import { ArrowLeft, LogOut, AlertTriangle, ImageOff, ExternalLink } from "lucide-react";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { canShowImage } from "@/lib/constants";
import { resolveReport } from "@/actions/admin";
import { logout } from "@/actions/session";
import AdminReviewForm from "@/components/AdminReviewForm";
import AdminResetButton from "@/components/AdminResetButton";
import AiSourceCheck from "@/components/AiSourceCheck";
import InsightsReport from "@/components/admin/InsightsReport";
import { checkSubmission } from "@/lib/ai/sourceCheck";
import SubmissionStatus from "@/components/SubmissionStatus";
import { CopyrightBadge } from "@/components/badges";

type SP = { tab?: string; filter?: string };

// 운영진 검수 화면: 작품 등록 신청 검수 + 신고 확인
export default async function AdminPage({ searchParams }: { searchParams: Promise<SP> }) {
  await requireAdmin();
  const t = await getTranslations();
  const f = await getFormatter();
  const sp = await searchParams;
  const tab = sp.tab === "reports" || sp.tab === "insights" ? sp.tab : "submissions";
  const showAll = sp.filter === "all";

  const [submissions, reports, institutions, existing, pendingCount, openReports] = await Promise.all([
    db.artworkSubmission.findMany({
      where: showAll ? {} : { status: "pending" },
      include: { submitter: true },
      orderBy: { createdAt: "asc" },
    }),
    db.report.findMany({ include: { reporter: true }, orderBy: [{ status: "asc" }, { createdAt: "desc" }] }),
    db.institution.findMany({ select: { nameKo: true } }),
    db.artwork.findMany({ select: { titleKo: true, artist: true } }),
    db.artworkSubmission.count({ where: { status: "pending" } }),
    db.report.count({ where: { status: "open" } }),
  ]);
  // AI 출처 확인 보조가 대조할 데이터: 기관 목록, 게시된 작품 제목, 작가 표기
  const checkCtx = {
    institutions: institutions.map((i) => i.nameKo),
    artworkTitles: existing.map((a) => a.titleKo),
    artists: [...new Set(existing.map((a) => a.artist))],
  };

  // 신고 대상 정보 (링크와 요약)
  const targets = await Promise.all(
    reports.map(async (r) => {
      if (r.targetType === "artwork") {
        const a = await db.artwork.findUnique({ where: { id: r.targetId } });
        return a ? { href: `/artworks/${a.id}`, label: `〈${a.titleKo}〉` } : null;
      }
      if (r.targetType === "comment") {
        const c = await db.comment.findUnique({ where: { id: r.targetId }, include: { author: true } });
        return c ? { href: `/artworks/${c.artworkId}#comments`, label: `${c.author.nickname}: “${c.body.slice(0, 40)}”` } : null;
      }
      if (r.targetType === "user") {
        const u = await db.user.findUnique({ where: { id: r.targetId } });
        return u ? { href: `/users/${u.id}`, label: u.nickname } : null;
      }
      const m = await db.meetup.findUnique({ where: { id: r.targetId }, include: { artwork: true } });
      return m ? { href: `/meetups/${m.id}`, label: `〈${m.artwork.titleKo}〉 ${f.dateTime(m.date, { month: "short", day: "numeric" })}` } : null;
    }),
  );

  return (
    <div className="min-h-dvh bg-paper">
      <header className="sticky top-0 z-30 border-b border-line bg-ink text-paper">
        <div className="flex h-14 items-center justify-between px-4">
          <Link href="/" className="inline-flex items-center gap-1 text-xs text-paper/70">
            <ArrowLeft size={15} /> {t("admin.backToApp")}
          </Link>
          <h1 className="font-serif text-base font-semibold">{t("admin.title")}</h1>
          <form action={logout}>
            <button className="text-paper/70" aria-label={t("common.logout")}>
              <LogOut size={17} />
            </button>
          </form>
        </div>
        <nav className="grid grid-cols-3 text-sm font-semibold">
          {(["submissions", "reports", "insights"] as const).map((k) => (
            <Link key={k} href={`/admin?tab=${k}`} className={`border-b-2 py-2.5 text-center ${tab === k ? "border-dan text-paper" : "border-transparent text-paper/50"}`}>
              {t(k === "insights" ? "admin.insightsTab" : `admin.${k}`)}{" "}
              {k !== "insights" && <span className="ml-0.5 rounded-full bg-dan px-1.5 text-[11px] text-paper">{k === "submissions" ? pendingCount : openReports}</span>}
            </Link>
          ))}
        </nav>
      </header>

      {tab === "insights" ? (
        <InsightsReport />
      ) : tab === "submissions" ? (
        <section className="px-4 pb-10 pt-4">
          <div className="inline-flex rounded-full bg-hanji p-0.5 text-xs font-semibold">
            <Link href="/admin?tab=submissions" className={`rounded-full px-3 py-1 ${!showAll ? "bg-ink text-paper" : "text-ink-mute"}`}>
              {t("admin.filterPending")}
            </Link>
            <Link href="/admin?tab=submissions&filter=all" className={`rounded-full px-3 py-1 ${showAll ? "bg-ink text-paper" : "text-ink-mute"}`}>
              {t("admin.filterAll")}
            </Link>
          </div>

          {submissions.length === 0 ? (
            <p className="py-16 text-center text-sm text-ink-mute">{t("admin.empty")}</p>
          ) : (
            <ul className="mt-4 space-y-4">
              {submissions.map((s) => (
                <li key={s.id} className="rounded-2xl border border-line bg-white p-4">
                  <div className="flex items-center justify-between">
                    <SubmissionStatus status={s.status} />
                    <span className="text-[11px] text-ink-mute">{f.dateTime(s.createdAt, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</span>
                  </div>
                  <p className="mt-2 font-serif text-xl font-bold">
                    {s.titleKo} {s.titleEn && <span className="text-sm font-normal text-ink-mute">{s.titleEn}</span>}
                  </p>
                  <p className="text-xs text-ink-soft">
                    {s.artist} · {s.year} · {s.medium} · {s.era}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.submitter.avatar} alt="" className="h-4 w-4 rounded-full" />
                    <span className="text-ink-mute">{t("admin.submitter")}</span> <span className="font-semibold">{s.submitter.nickname}</span>
                  </p>

                  <dl className="mt-3 space-y-2.5 rounded-xl bg-hanji/50 p-3 text-[13px]">
                    <Row label={t("admin.institution")}>{s.institutionName}</Row>
                    {s.tags && <Row label={t("admin.tags")}>{s.tags.split(",").map((x) => `#${x}`).join(" ")}</Row>}
                    <Row label={t("admin.story")}>
                      <span className="whitespace-pre-wrap leading-6">{s.story}</span>
                    </Row>
                    <Row label={t("admin.infoSource")}>{s.infoSource}</Row>
                    <Row label={t("admin.imageSource")}>{s.imageSource}</Row>
                    <Row label={t("admin.copyright")}>
                      <CopyrightBadge status={s.copyrightStatus} />
                      {!canShowImage(s.copyrightStatus) && (
                        <span className="mt-1 flex items-start gap-1 text-[11px] text-dan-deep">
                          <ImageOff size={12} className="mt-px shrink-0" /> {t("admin.copyrightWarn")}
                        </span>
                      )}
                    </Row>
                  </dl>

                  {s.status === "pending" && <AiSourceCheck findings={checkSubmission(s, checkCtx)} />}

                  {s.status === "approved" && s.artworkId ? (
                    <Link href={`/artworks/${s.artworkId}`} className="mt-3 inline-flex items-center gap-1 text-[13px] font-semibold text-src-user">
                      {t("submissions.viewArtwork")} <ExternalLink size={13} />
                    </Link>
                  ) : s.status === "pending" ? (
                    <AdminReviewForm submissionId={s.id} />
                  ) : (
                    s.adminNote && <p className="mt-3 text-xs text-ink-soft">📝 {s.adminNote}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      ) : (
        <section className="px-4 pb-10 pt-4">
          {reports.length === 0 ? (
            <p className="py-16 text-center text-sm text-ink-mute">{t("admin.empty")}</p>
          ) : (
            <ul className="space-y-3">
              {reports.map((r, i) => {
                const target = targets[i];
                const open = r.status === "open";
                return (
                  <li key={r.id} className={`rounded-2xl border bg-white p-4 ${open ? "border-dan/40" : "border-line opacity-60"}`}>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-1.5">
                        <span className="rounded-full bg-ink px-2 py-0.5 text-[10px] font-bold text-paper">{t(`admin.target.${r.targetType}` as "admin.target.user")}</span>
                        <span className={`text-[11px] font-semibold ${open ? "text-dan" : "text-src-user"}`}>{open ? t("admin.open") : t("admin.resolved")}</span>
                      </span>
                      <span className="text-[11px] text-ink-mute">{f.dateTime(r.createdAt, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}</span>
                    </div>
                    <p className="mt-2 text-sm font-semibold">
                      {target ? (
                        <Link href={target.href} className="underline decoration-line underline-offset-4">
                          {target.label}
                        </Link>
                      ) : (
                        <span className="text-ink-mute">{t("admin.deleted")}</span>
                      )}
                    </p>
                    <p className="mt-1.5 text-[13px] leading-5 text-ink-soft">{r.reason}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-[11px] text-ink-mute">
                        {t("admin.reporter")}: {r.reporter.nickname}
                      </span>
                      <form action={resolveReport.bind(null, r.id)}>
                        <button className={`rounded-full px-3 py-1.5 text-xs font-semibold ${open ? "bg-ink text-paper" : "border border-line text-ink-soft"}`}>
                          {open ? t("admin.markResolved") : t("admin.reopen")}
                        </button>
                      </form>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      <AdminResetButton />
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[72px_1fr] gap-2">
      <dt className="text-[11px] font-semibold text-ink-mute">{label}</dt>
      <dd className="flex flex-col items-start">{children}</dd>
    </div>
  );
}
