import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { Building2, CalendarDays, Clock, MapPin, ExternalLink, UsersRound, Footprints } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { SampleTag } from "./badges";
import type { ExhibitionState } from "@/lib/exhibition";

type Props = {
  artworkId: string;
  institution: { id: string; name: string; address: string; hours: string; homepage: string; isSample: boolean };
  exhibition: { title: string; startDate: Date; endDate: Date; isSample: boolean; state: ExhibitionState } | null;
  openMeetups: number;
  visitCount: number;
};

// 이용자 여정 ⑤ 방문: 이야기를 읽은 뒤 실제로 보러 갈 수 있도록 관람 정보를 한곳에 모은다
export default function VisitInfoBox({ artworkId, institution, exhibition, openMeetups, visitCount }: Props) {
  const t = useTranslations("visit");
  const f = useFormatter();
  const fmt = (d: Date) => f.dateTime(d, { year: "numeric", month: "short", day: "numeric" });
  const onView = exhibition?.state === "now";

  return (
    <section id="visit" className="mx-5 scroll-mt-16 overflow-hidden rounded-3xl border border-line bg-white">
      <div className="flex items-center justify-between bg-ink px-5 py-3.5 text-paper">
        <h2 className="font-serif text-base font-semibold">{t("title")}</h2>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${onView ? "bg-dan text-paper" : "bg-paper/15 text-paper/80"}`}
        >
          {exhibition ? t(exhibition.state) : t("notOnView")}
        </span>
      </div>

      <div className="space-y-4 px-5 py-5 text-sm">
        <Row Icon={Building2}>
          <span className="flex items-center gap-1.5 font-semibold">
            {institution.name}
          </span>
        </Row>

        {exhibition ? (
          <Row Icon={CalendarDays} label={t("period")}>
            <span className="flex flex-wrap items-center gap-1.5">
              <span className="font-medium">{exhibition.title}</span>
            </span>
            <span className="mt-0.5 flex items-center gap-1.5 text-ink-soft">
              {fmt(exhibition.startDate)} – {fmt(exhibition.endDate)}
              {exhibition.isSample && <SampleTag />}
            </span>
          </Row>
        ) : (
          <Row Icon={CalendarDays} label={t("period")}>
            <span className="text-ink-soft">{t("notOnViewDesc")}</span>
          </Row>
        )}

        <Row Icon={Clock} label={t("hours")}>
          <span className="flex items-start gap-1.5 text-ink-soft">
            <span>{institution.hours}</span>
            {institution.isSample && <SampleTag className="mt-0.5" />}
          </span>
        </Row>

        <Row Icon={MapPin} label={t("address")}>
          <span className="flex items-start gap-1.5 text-ink-soft">
            <span>{institution.address}</span>
            {institution.isSample && <SampleTag className="mt-0.5" />}
          </span>
        </Row>

        <a
          href={institution.homepage}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-1 text-[13px] font-semibold text-src-official"
        >
          {t("homepage")} <ExternalLink size={13} />
        </a>
      </div>

      {/* 방문 후기: 다녀온 사람의 후기가 다음 사람의 방문 동기가 된다 */}
      <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3.5">
        <span className="flex items-center gap-1.5 text-xs text-ink-soft">
          <Footprints size={15} className="text-dan" />
          {visitCount > 0 ? t("visitedCount", { count: visitCount }) : t("noVisitsYet")}
        </span>
        <a href="#visit-review" className="shrink-0 rounded-full border border-dan/40 px-3 py-1.5 text-xs font-semibold text-dan hover:bg-dan-soft/50">
          {t("iVisited")}
        </a>
      </div>

      <div className="border-t border-line bg-paper/60 px-5 py-4">
        {openMeetups > 0 && (
          <Link href="/meetups" className="mb-3 flex items-center gap-1.5 text-xs font-medium text-ink-soft">
            <UsersRound size={14} className="text-dan" />
            {t("openMeetups", { count: openMeetups })}
          </Link>
        )}
        <Link
          href={`/meetups/new?artworkId=${artworkId}`}
          className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-dan py-3.5 text-sm font-semibold text-paper shadow-sm transition hover:bg-dan-deep"
        >
          <UsersRound size={17} />
          {t("createMeetup")}
        </Link>
      </div>
    </section>
  );
}

function Row({ Icon, label, children }: { Icon: LucideIcon; label?: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <Icon size={17} className="mt-0.5 shrink-0 text-ink-mute" strokeWidth={1.8} />
      <div className="flex min-w-0 flex-col">
        {label && <span className="mb-0.5 text-[11px] font-medium text-ink-mute">{label}</span>}
        {children}
      </div>
    </div>
  );
}
