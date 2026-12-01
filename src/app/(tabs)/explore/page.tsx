import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ImageOff } from "lucide-react";
import { db } from "@/lib/db";
import { canShowImage, ERA_KEYS, ERAS } from "@/lib/constants";
import { artistName, artworkTitle, institutionName } from "@/lib/localize";
import { exhibitionState } from "@/lib/exhibition";
import PageHeader from "@/components/PageHeader";
import ExploreFilters from "@/components/ExploreFilters";
import { CopyrightBadge } from "@/components/badges";

type SP = { q?: string; era?: string; artist?: string; inst?: string; tag?: string; onView?: string };

// 이용자 여정 ① 발견: 궁금한 작품을 직접 찾아간다 (검색 · 필터 · 태그)
export default async function ExplorePage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const t = await getTranslations();
  const locale = await getLocale();
  const now = new Date();

  const [artworks, institutions, tags] = await Promise.all([
    db.artwork.findMany({
      include: {
        institution: true,
        tags: { include: { tag: true } },
        exhibitions: { include: { exhibition: true } },
        _count: { select: { likes: true } },
      },
      orderBy: { titleKo: "asc" },
    }),
    db.institution.findMany({ orderBy: { nameKo: "asc" } }),
    db.tag.findMany({ include: { _count: { select: { artworks: true } } } }),
  ]);

  const q = sp.q?.trim().toLowerCase();
  const results = artworks
    .map((a) => ({ ...a, onView: a.exhibitions.some((x) => exhibitionState(x.exhibition, now) === "now") }))
    .filter((a) => {
      if (q) {
        // 작품명(한/영), 작가(한/영), 태그(한/영), 소장 기관에서 찾는다
        const hay = [a.titleKo, a.titleEn, a.artist, a.artistEn, a.institution.nameKo, a.institution.nameEn, ...a.tags.flatMap((x) => [x.tag.nameKo, x.tag.nameEn])]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!q.replace(/^#/, "").split(/\s+/).every((w) => hay.includes(w))) return false;
      }
      if (sp.era && a.era !== sp.era) return false;
      if (sp.artist && a.artist !== sp.artist) return false;
      if (sp.inst && a.institutionId !== sp.inst) return false;
      if (sp.tag && !a.tags.some((x) => x.tag.nameKo === sp.tag)) return false;
      if (sp.onView === "1" && !a.onView) return false;
      return true;
    });

  const artistOptions = [...new Map(artworks.map((a) => [a.artist, artistName(a, locale)])).entries()].map(([value, label]) => ({ value, label }));
  const eraOptions = ERAS.filter((e) => artworks.some((a) => a.era === e)).map((e) => ({ value: e, label: t(`era.${ERA_KEYS[e]}` as "era.lateJoseon") }));
  const instOptions = institutions.map((i) => ({ value: i.id, label: institutionName(i, locale) }));
  const tagOptions = tags
    .filter((x) => x._count.artworks > 0)
    .sort((a, b) => b._count.artworks - a._count.artworks)
    .map((x) => ({ value: x.nameKo, label: locale === "en" ? x.nameEn : x.nameKo }));

  return (
    <>
      <PageHeader title={t("nav.explore")} />
      <div className="px-5 pt-4">
        <ExploreFilters eras={eraOptions} artists={artistOptions} institutions={instOptions} tags={tagOptions} />
      </div>

      <p className="px-5 pb-3 pt-6 text-xs font-semibold text-ink-mute">{t("explore.results", { count: results.length })}</p>

      {results.length === 0 ? (
        <div className="px-5 py-14 text-center">
          <p className="font-serif text-base font-semibold">{t("explore.empty")}</p>
          <p className="mt-1 text-sm text-ink-mute">{t("explore.emptyHint")}</p>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-x-3 gap-y-6 px-5">
          {results.map((a) => (
            <li key={a.id}>
              <Link href={`/artworks/${a.id}`} className="group block">
                <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-2xl bg-hanji">
                  {canShowImage(a.copyrightStatus) && a.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.imageUrl} alt={a.titleKo} className="h-full w-full object-cover transition group-hover:scale-[1.02]" />
                  ) : (
                    <ImageOff size={24} className="text-ink-mute" strokeWidth={1.5} />
                  )}
                  {a.onView && (
                    <span className="absolute left-2 top-2 rounded-full bg-dan px-2 py-0.5 text-[10px] font-semibold text-paper">{t("explore.onViewBadge")}</span>
                  )}
                </div>
                <p className="mt-2 truncate font-serif text-[15px] font-semibold">{artworkTitle(a, locale).text}</p>
                <p className="truncate text-xs text-ink-soft">{artistName(a, locale)}</p>
                <p className="mt-0.5 truncate text-[11px] text-ink-mute">{institutionName(a.institution, locale)}</p>
                <div className="mt-1">
                  <CopyrightBadge status={a.copyrightStatus} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
