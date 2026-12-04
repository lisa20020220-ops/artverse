import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { ImageOff, MapPin, ChevronRight } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { canShowImage } from "@/lib/constants";
import { artistName, artworkTitle, institutionName, pick } from "@/lib/localize";
import BackButton from "@/components/BackButton";
import { SampleTag } from "@/components/badges";

// 공동 테마 큐레이션 (기획서 Ⅴ-4): 기관별로 흩어진 작품을 한 이야기로 이어, 관람객이 여러 기관을 돌게 한다
export default async function ThemePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireUser();
  const t = await getTranslations();
  const locale = await getLocale();
  const theme = await db.theme.findUnique({
    where: { id },
    include: { artworks: { orderBy: { order: "asc" }, include: { artwork: { include: { institution: true } } } } },
  });
  if (!theme) notFound();

  const institutions = [...new Map(theme.artworks.map((x) => [x.artwork.institution.id, x.artwork.institution])).values()];

  return (
    <article>
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line/70 bg-paper/95 px-4 backdrop-blur">
        <BackButton label={t("common.back")} />
        <p className="truncate font-serif text-base font-semibold">{t("theme.label")}</p>
      </header>

      <section className="bg-ink px-5 pb-6 pt-6 text-paper">
        <p className="text-[11px] font-semibold tracking-[0.2em] text-dan-soft">{t("theme.label")}</p>
        <h1 className="mt-1.5 font-serif text-2xl font-bold leading-tight">{pick(theme.titleKo, theme.titleEn, locale)}</h1>
        <p className="mt-2 text-[13px] leading-6 text-paper/75">{pick(theme.descKo, theme.descEn, locale)}</p>
        {theme.isSample && <SampleTag className="mt-3 border-dan-soft text-dan-soft" />}
      </section>

      {/* 이 테마가 잇는 기관들 */}
      <section className="px-5 pt-5">
        <p className="text-xs font-semibold text-ink-soft">{t("theme.institutions", { count: institutions.length })}</p>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {institutions.map((i) => (
            <li key={i.id} className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-1 text-xs">
              <MapPin size={12} className="text-dan" /> {institutionName(i, locale)}
              <span className="text-ink-mute">· {pick(i.region, i.regionEn, locale)}</span>
            </li>
          ))}
        </ul>
      </section>

      <ol className="space-y-3 px-5 pb-10 pt-5">
        {theme.artworks.map(({ artwork: a, noteKo, noteEn }, i) => (
          <li key={a.id}>
            <Link href={`/artworks/${a.id}`} className="flex gap-3 rounded-2xl border border-line bg-white p-3 transition hover:border-ink/20">
              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-hanji">
                {canShowImage(a.copyrightStatus) && a.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.imageUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <ImageOff size={18} className="text-ink-mute" strokeWidth={1.5} />
                )}
                <span className="absolute left-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-dan text-[10px] font-bold text-paper">{i + 1}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-medium text-dan">{pick(noteKo, noteEn, locale)}</p>
                <p className="mt-0.5 truncate font-serif text-[16px] font-semibold">{artworkTitle(a, locale).text}</p>
                <p className="truncate text-[11px] text-ink-mute">
                  {artistName(a, locale)} · {institutionName(a.institution, locale)}
                </p>
              </div>
              <ChevronRight size={16} className="mt-7 shrink-0 text-ink-mute" />
            </Link>
          </li>
        ))}
      </ol>
    </article>
  );
}
