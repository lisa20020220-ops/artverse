import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { CalendarDays, MapPin, Clock, ExternalLink, Crown, ChevronRight } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { artistName, artworkTitle, institutionName, pick } from "@/lib/localize";
import { joinMeetup, leaveMeetup } from "@/actions/meetup";
import ArtworkImage from "@/components/ArtworkImage";
import BackButton from "@/components/BackButton";
import ReportButton from "@/components/ReportButton";
import SafetyNotice from "@/components/SafetyNotice";
import CancelMeetupButton from "@/components/CancelMeetupButton";
import { SampleTag } from "@/components/badges";

export default async function MeetupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireUser();
  const t = await getTranslations();
  const locale = await getLocale();
  const f = await getFormatter();

  const m = await db.meetup.findUnique({
    where: { id },
    include: { artwork: true, institution: true, host: true, participants: { include: { user: true }, orderBy: { joinedAt: "asc" } } },
  });
  if (!m) notFound();

  const count = m.participants.length;
  const joined = m.participants.some((p) => p.userId === me.id);
  const isHost = m.hostId === me.id;
  const isPast = m.date < new Date();
  const full = count >= m.capacity;
  const instName = institutionName(m.institution, locale);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line/70 bg-paper/95 px-4 backdrop-blur">
        <BackButton label={t("common.back")} />
        <h1 className="truncate font-serif text-base font-semibold">{t("meetup.title")}</h1>
      </header>

      <ArtworkImage artwork={m.artwork} institution={{ name: instName, homepage: m.institution.homepage }} href={`/artworks/${m.artworkId}`} />

      <section className="px-5 pt-5">
        <p className="text-xs font-semibold text-dan">{t("meetup.artwork")}</p>
        <h2 className="mt-1 font-serif text-[26px] font-bold leading-tight">{artworkTitle(m.artwork, locale).text}</h2>
        <p className="mt-1 text-sm text-ink-soft">{artistName(m.artwork, locale)}</p>
        <Link href={`/artworks/${m.artworkId}`} className="mt-2 inline-flex items-center text-[13px] font-semibold text-dan">
          {t("meetup.viewArtwork")} <ChevronRight size={15} />
        </Link>

        <div className="mt-5 space-y-3.5 rounded-3xl border border-line bg-white p-5 text-sm">
          <div className="flex gap-3">
            <CalendarDays size={18} className="mt-0.5 shrink-0 text-dan" />
            <div>
              <p className="text-[11px] text-ink-mute">{t("meetup.when")}</p>
              <p className="font-semibold">{f.dateTime(m.date, { year: "numeric", month: "long", day: "numeric", weekday: "long", hour: "numeric", minute: "2-digit" })}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <MapPin size={18} className="mt-0.5 shrink-0 text-dan" />
            <div>
              <p className="text-[11px] text-ink-mute">{t("meetup.place")}</p>
              <p className="font-semibold">{instName}</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-ink-soft">
                {pick(m.institution.address, m.institution.addressEn, locale)} {m.institution.isSample && <SampleTag />}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Clock size={18} className="mt-0.5 shrink-0 text-dan" />
            <div>
              <p className="text-[11px] text-ink-mute">{t("visit.hours")}</p>
              <p className="flex items-start gap-1.5 text-xs text-ink-soft">
                {pick(m.institution.hours, m.institution.hoursEn, locale)} {m.institution.isSample && <SampleTag />}
              </p>
              <a href={m.institution.homepage} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-src-official">
                {t("visit.homepage")} <ExternalLink size={11} />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-semibold">{t("meetup.about")}</h3>
          <p className="mt-2 text-[15px] leading-7 text-ink-soft">{m.description}</p>
        </div>

        <div className="mt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">{t("meetup.participants")}</h3>
            <span className="text-sm font-semibold">
              <span className="text-dan">{count}</span> / {m.capacity}
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-hanji">
            <div className="h-full rounded-full bg-dan" style={{ width: `${(count / m.capacity) * 100}%` }} />
          </div>
          <ul className="mt-3 grid grid-cols-4 gap-3">
            {m.participants.map((p) => (
              <li key={p.userId}>
                <Link href={`/users/${p.userId}`} className="flex flex-col items-center gap-1">
                  <span className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.user.avatar} alt="" className="h-12 w-12 rounded-full" />
                    {p.userId === m.hostId && (
                      <span className="absolute -right-1 -top-1 rounded-full bg-ink p-1 text-paper" title={t("meetup.host")}>
                        <Crown size={9} />
                      </span>
                    )}
                  </span>
                  <span className="w-full truncate text-center text-[11px]">{p.user.nickname}</span>
                </Link>
              </li>
            ))}
            {Array.from({ length: Math.max(0, m.capacity - count) }).map((_, i) => (
              <li key={`empty-${i}`} className="flex flex-col items-center gap-1">
                <span className="h-12 w-12 rounded-full border-2 border-dashed border-line" />
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8">
          {isPast ? (
            joined ? (
              // 다녀온 모임 → 작품 페이지에 방문 후기를 남기도록 잇는다 (⑤ 방문 → ③ 공유)
              <Link href={`/artworks/${m.artworkId}#visit-review`} className="block w-full rounded-2xl bg-dan py-4 text-center text-[15px] font-semibold text-paper shadow-sm hover:bg-dan-deep">
                {t("meetup.writeReview")}
              </Link>
            ) : (
              <p className="rounded-2xl bg-ink/5 py-4 text-center text-sm font-semibold text-ink-mute">{t("meetup.ended")}</p>
            )
          ) : isHost ? (
            <CancelMeetupButton meetupId={m.id} />
          ) : joined ? (
            <form action={leaveMeetup.bind(null, m.id)}>
              <button className="w-full rounded-2xl border border-line bg-white py-4 text-[15px] font-semibold text-ink-soft">{t("meetup.leave")}</button>
            </form>
          ) : full ? (
            <p className="rounded-2xl bg-ink/5 py-4 text-center text-sm font-semibold text-ink-mute">{t("meetup.fullNotice")}</p>
          ) : (
            <form action={joinMeetup.bind(null, m.id)}>
              <button className="w-full rounded-2xl bg-dan py-4 text-[15px] font-semibold text-paper shadow-sm hover:bg-dan-deep">{t("meetup.join")}</button>
            </form>
          )}
        </div>

        <div className="mt-6">
          <SafetyNotice compact />
        </div>
        {!isHost && (
          <div className="flex justify-end py-5">
            <ReportButton targetType="meetup" targetId={m.id} reasons={["unsafe", "offensive", "spam"]} />
          </div>
        )}
        <div className="h-6" />
      </section>
    </>
  );
}
