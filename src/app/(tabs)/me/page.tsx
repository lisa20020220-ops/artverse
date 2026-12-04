import Link from "next/link";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { ChevronRight, FilePlus2, Globe, LogOut, ShieldCheck, ImageOff, ClipboardList } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { canShowImage } from "@/lib/constants";
import { artworkTitle, institutionName } from "@/lib/localize";
import { exhibitionState } from "@/lib/exhibition";
import { logout } from "@/actions/session";
import PageHeader from "@/components/PageHeader";
import LanguageSwitch from "@/components/LanguageSwitch";
import MeetupCard from "@/components/MeetupCard";
import ParticipationLadder from "@/components/ParticipationLadder";

const TABS = ["likes", "saved", "comments", "meetups"] as const;
type Tab = (typeof TABS)[number];

export default async function MePage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const me = await requireUser();
  const t = await getTranslations();
  const locale = await getLocale();
  const format = await getFormatter();
  const sp = await searchParams;
  const tab: Tab = TABS.includes(sp.tab as Tab) ? (sp.tab as Tab) : "likes";
  const now = new Date();

  const artInclude = { institution: true, exhibitions: { include: { exhibition: true } } };
  const [likes, saved, comments, meetups, submissionCount] = await Promise.all([
    db.like.findMany({ where: { userId: me.id }, include: { artwork: { include: artInclude } }, orderBy: { createdAt: "desc" } }),
    db.savedArtwork.findMany({ where: { userId: me.id }, include: { artwork: { include: artInclude } }, orderBy: { createdAt: "desc" } }),
    db.comment.findMany({ where: { authorId: me.id }, include: { artwork: true }, orderBy: { createdAt: "desc" } }),
    db.meetup.findMany({
      where: { participants: { some: { userId: me.id } } },
      include: { artwork: true, institution: true, participants: { include: { user: true } } },
      orderBy: { date: "asc" },
    }),
    db.artworkSubmission.count({ where: { submitterId: me.id } }),
  ]);
  const counts: Record<Tab, number> = { likes: likes.length, saved: saved.length, comments: comments.length, meetups: meetups.length };

  const grid = (items: typeof likes, empty: string) =>
    items.length === 0 ? (
      <p className="py-10 text-center text-sm text-ink-mute">{empty}</p>
    ) : (
      <ul className="grid grid-cols-2 gap-3">
        {items.map(({ artwork: a }) => {
          const onView = a.exhibitions.some((x) => exhibitionState(x.exhibition, now) === "now");
          return (
            <li key={a.id}>
              <Link href={`/artworks/${a.id}`} className="block">
                <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-hanji">
                  {canShowImage(a.copyrightStatus) && a.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.imageUrl} alt={a.titleKo} className="h-full w-full object-cover" />
                  ) : (
                    <ImageOff size={20} className="text-ink-mute" strokeWidth={1.5} />
                  )}
                  {onView && <span className="absolute left-2 top-2 rounded-full bg-dan px-2 py-0.5 text-[10px] font-semibold text-paper">{t("me.onView")}</span>}
                </div>
                <p className="mt-1.5 truncate font-serif text-sm font-semibold">{artworkTitle(a, locale).text}</p>
                <p className="truncate text-[11px] text-ink-mute">{institutionName(a.institution, locale)}</p>
              </Link>
            </li>
          );
        })}
      </ul>
    );

  return (
    <>
      <PageHeader title={t("me.title")} />

      <section className="px-5 pt-6">
        <Link href={`/users/${me.id}`} className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={me.avatar} alt="" className="h-16 w-16 rounded-full" />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5">
              <span className="font-serif text-xl font-bold">{me.nickname}</span>
              {me.badge && <span className="rounded-full bg-dan-soft px-2 py-0.5 text-[10px] font-semibold text-dan-deep">{me.badge}</span>}
            </p>
            <p className="mt-0.5 truncate text-sm text-ink-mute">{me.bio}</p>
          </div>
          <ChevronRight size={18} className="text-ink-mute" />
        </Link>
      </section>

      {/* 단계적 참여 사다리 → 시민 큐레이터 */}
      {me.role !== "admin" && <ParticipationLadder userId={me.id} badge={me.badge} />}

      {/* 작품 등록 신청 (이용자 여정 ③ 공유) */}
      <section className="px-5 pt-6">
        <div className="overflow-hidden rounded-3xl bg-ink p-5 text-paper">
          <p className="font-serif text-lg font-semibold">{t("me.submitCta")}</p>
          <p className="mt-1 text-xs leading-5 text-paper/70">{t("me.submitCtaDesc")}</p>
          <div className="mt-4 flex gap-2">
            <Link href="/me/submit" className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-dan py-2.5 text-sm font-semibold">
              <FilePlus2 size={16} /> {t("me.submitButton")}
            </Link>
            <Link href="/me/submissions" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-paper/10 px-3.5 py-2.5 text-sm font-semibold">
              <ClipboardList size={16} /> {submissionCount}
            </Link>
          </div>
        </div>
      </section>

      {/* 내 활동 */}
      <nav className="no-scrollbar mt-7 flex gap-1 overflow-x-auto border-b border-line px-5">
        {TABS.map((k) => (
          <Link
            key={k}
            href={`/me?tab=${k}`}
            scroll={false}
            className={`shrink-0 border-b-2 px-2.5 pb-2.5 text-[13px] font-semibold ${tab === k ? "border-dan text-ink" : "border-transparent text-ink-mute"}`}
          >
            {t(`me.${k}`)} <span className={tab === k ? "text-dan" : ""}>{counts[k]}</span>
          </Link>
        ))}
      </nav>

      <section className="px-5 pt-4">
        {tab === "likes" && grid(likes, t("me.emptyLikes"))}
        {tab === "saved" && grid(saved, t("me.emptySaved"))}
        {tab === "comments" &&
          (comments.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-mute">{t("me.emptyComments")}</p>
          ) : (
            <ul className="divide-y divide-line">
              {comments.map((c) => (
                <li key={c.id} className="py-3">
                  <Link href={`/artworks/${c.artworkId}#comments`}>
                    <p className="text-xs text-ink-mute">
                      <span className="font-serif font-semibold text-ink">{artworkTitle(c.artwork, locale).text}</span> · {t(`comment.${c.kind === "info" || c.kind === "visit" ? c.kind : "impression"}` as "comment.info")} ·{" "}
                      {format.relativeTime(c.createdAt, now)}
                    </p>
                    <p className="mt-1 line-clamp-2 text-sm leading-6">{c.body}</p>
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        {tab === "meetups" &&
          (meetups.length === 0 ? (
            <p className="py-10 text-center text-sm text-ink-mute">{t("me.emptyMeetups")}</p>
          ) : (
            <ul className="space-y-3">
              {meetups.map((m) => (
                <li key={m.id}>
                  <MeetupCard m={m} viewerId={me.id} />
                </li>
              ))}
            </ul>
          ))}
      </section>

      {/* 설정 */}
      <section className="mx-5 mt-10 divide-y divide-line rounded-2xl border border-line bg-white">
        <div className="flex items-center justify-between px-4 py-3.5">
          <span className="flex items-center gap-2 text-sm font-medium">
            <Globe size={17} className="text-ink-mute" /> {t("me.language")}
          </span>
          <LanguageSwitch />
        </div>
        {me.role === "admin" && (
          <Link href="/admin" className="flex items-center justify-between px-4 py-3.5 text-sm font-medium">
            <span className="flex items-center gap-2">
              <ShieldCheck size={17} className="text-ink-mute" /> {t("me.admin")}
            </span>
            <ChevronRight size={16} className="text-ink-mute" />
          </Link>
        )}
        <form action={logout}>
          <button className="flex w-full items-center gap-2 px-4 py-3.5 text-sm font-medium text-ink-soft">
            <LogOut size={17} className="text-ink-mute" /> {t("common.logout")}
          </button>
        </form>
      </section>
      <div className="h-8" />
    </>
  );
}
