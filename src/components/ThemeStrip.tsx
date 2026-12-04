import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { Route } from "lucide-react";
import { db } from "@/lib/db";
import { pick } from "@/lib/localize";

/** 공동 테마 큐레이션 목록 (기획서 Ⅴ-4): 여러 기관의 작품을 하나의 이야기로 묶어 기관 사이 관람객이 돌게 한다 */
export default async function ThemeStrip() {
  const t = await getTranslations("theme");
  const locale = await getLocale();
  const themes = await db.theme.findMany({
    orderBy: { order: "asc" },
    include: { artworks: { include: { artwork: { select: { institutionId: true } } } } },
  });
  if (themes.length === 0) return null;

  return (
    <section className="pt-5">
      <h2 className="flex items-center gap-1.5 px-5 text-sm font-semibold">
        <Route size={16} className="text-dan" /> {t("stripTitle")}
      </h2>
      <ul className="no-scrollbar mt-3 flex gap-3 overflow-x-auto px-5 pb-1">
        {themes.map((th) => {
          const insts = new Set(th.artworks.map((x) => x.artwork.institutionId)).size;
          return (
            <li key={th.id} className="w-[250px] shrink-0">
              <Link href={`/themes/${th.id}`} className="flex h-full flex-col rounded-2xl bg-ink p-4 text-paper">
                <p className="font-serif text-[15px] font-semibold leading-snug">{pick(th.titleKo, th.titleEn, locale)}</p>
                <p className="mt-1.5 line-clamp-2 text-[11px] leading-4 text-paper/70">{pick(th.descKo, th.descEn, locale)}</p>
                <p className="mt-auto pt-3 text-[11px] font-semibold text-dan-soft">{t("count", { artworks: th.artworks.length, institutions: insts })}</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
