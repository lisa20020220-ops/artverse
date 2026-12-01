import { getLocale, getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { canShowImage } from "@/lib/constants";
import { artistName, artworkTitle, institutionName } from "@/lib/localize";
import { toKstLocalInput } from "@/lib/time";
import BackButton from "@/components/BackButton";
import MeetupForm from "@/components/MeetupForm";
import SafetyNotice from "@/components/SafetyNotice";

export default async function NewMeetupPage({ searchParams }: { searchParams: Promise<{ artworkId?: string }> }) {
  await requireUser();
  const { artworkId } = await searchParams;
  const t = await getTranslations();
  const locale = await getLocale();
  const artworks = await db.artwork.findMany({ include: { institution: true }, orderBy: { titleKo: "asc" } });

  // 기본값: 다음 토요일 오후 2시 (한국 시간)
  const now = new Date();
  const kstNow = new Date(now.getTime() + 9 * 3600 * 1000);
  const daysToSat = ((6 - kstNow.getUTCDay() + 7) % 7) || 7;
  const sat = new Date(Date.UTC(kstNow.getUTCFullYear(), kstNow.getUTCMonth(), kstNow.getUTCDate() + daysToSat, 14 - 9, 0));

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line/70 bg-paper/95 px-4 backdrop-blur">
        <BackButton label={t("common.back")} />
        <h1 className="font-serif text-lg font-semibold">{t("meetup.formTitle")}</h1>
      </header>
      <div className="px-5 pt-5">
        <SafetyNotice compact />
      </div>
      <MeetupForm
        initialArtworkId={artworkId}
        defaultDate={toKstLocalInput(sat)}
        minDate={toKstLocalInput(now)}
        artworks={artworks.map((a) => ({
          id: a.id,
          title: artworkTitle(a, locale).text,
          artist: artistName(a, locale),
          imageUrl: a.imageUrl,
          showImage: canShowImage(a.copyrightStatus),
          place: institutionName(a.institution, locale),
        }))}
      />
    </>
  );
}
