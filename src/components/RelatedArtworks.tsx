import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { ImageOff } from "lucide-react";
import { canShowImage } from "@/lib/constants";
import { artistName, artworkTitle } from "@/lib/localize";

export type RelatedItem = {
  id: string;
  titleKo: string;
  titleEn: string | null;
  artist: string;
  artistEn: string | null;
  imageUrl: string | null;
  copyrightStatus: string;
  reason: "artist" | "tag" | "era";
  reasonDetail?: { ko: string; en: string };
};

export default function RelatedArtworks({ items }: { items: RelatedItem[] }) {
  const t = useTranslations("artwork");
  const locale = useLocale();
  if (items.length === 0) return null;
  return (
    <section>
      <h2 className="px-5 font-serif text-lg font-semibold">{t("related")}</h2>
      <ul className="no-scrollbar mt-3 flex gap-3 overflow-x-auto px-5 pb-1">
        {items.map((a) => (
          <li key={a.id} className="w-[140px] shrink-0">
            <Link href={`/artworks/${a.id}`}>
              <div className="flex aspect-[4/5] items-center justify-center overflow-hidden rounded-2xl bg-hanji">
                {canShowImage(a.copyrightStatus) && a.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.imageUrl} alt={a.titleKo} className="h-full w-full object-cover" />
                ) : (
                  <ImageOff size={22} className="text-ink-mute" strokeWidth={1.5} />
                )}
              </div>
              <span className="mt-2 inline-block rounded-full bg-dan-soft px-2 py-0.5 text-[10px] font-semibold text-dan-deep">
                {t(`relatedReason.${a.reason}`)}
                {a.reasonDetail ? ` #${locale === "en" ? a.reasonDetail.en : a.reasonDetail.ko}` : ""}
              </span>
              <p className="mt-1 truncate font-serif text-sm font-semibold">{artworkTitle(a, locale).text}</p>
              <p className="truncate text-xs text-ink-mute">{artistName(a, locale)}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
