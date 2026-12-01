import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Heart, MessageCircle, MapPin, Sparkles, ChevronRight } from "lucide-react";
import ArtworkImage from "./ArtworkImage";
import { SampleTag } from "./badges";
import type { FeedSlot } from "@/lib/feed";
import { artistName, artworkTitle, firstSentence, institutionName } from "@/lib/localize";

export type FeedArtwork = {
  id: string;
  titleKo: string;
  titleEn: string | null;
  artist: string;
  artistEn: string | null;
  year: string;
  imageUrl: string | null;
  imageSource: string;
  copyrightStatus: string;
  isSample: boolean;
  institution: { nameKo: string; nameEn: string | null; region: string; homepage: string };
  likeCount: number;
  commentCount: number;
  preview: { title: string; body: string } | null;
};

export default function FeedCard({ a, slot }: { a: FeedArtwork; slot: FeedSlot }) {
  const t = useTranslations();
  const locale = useLocale();
  const title = artworkTitle(a, locale);
  const instName = institutionName(a.institution, locale);

  return (
    <article className="border-b border-line/70 pb-7 pt-5">
      <div className="flex items-center justify-between px-5 pb-3">
        <div className="flex items-center gap-1.5 text-xs text-ink-soft">
          <MapPin size={13} className="text-ink-mute" />
          <span className="font-medium">{instName}</span>
          <span className="text-ink-mute">· {a.institution.region}</span>
        </div>
        {slot === "hidden" && (
          <span className="inline-flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-[10px] font-semibold text-paper">
            <Sparkles size={11} /> {t("feed.hidden")}
          </span>
        )}
        {slot === "regional" && (
          <span className="inline-flex items-center gap-1 rounded-full bg-src-user/10 px-2 py-0.5 text-[10px] font-semibold text-src-user ring-1 ring-inset ring-src-user/25">
            <MapPin size={11} /> {t("feed.regional")}
          </span>
        )}
      </div>

      <Link href={`/artworks/${a.id}`} className="block">
        <ArtworkImage artwork={a} institution={{ name: instName, homepage: a.institution.homepage }} />
      </Link>

      <div className="px-5">
        <div className="mt-3 flex items-center gap-4 text-sm text-ink-soft">
          <span className="inline-flex items-center gap-1">
            <Heart size={18} strokeWidth={1.8} /> {a.likeCount}
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageCircle size={18} strokeWidth={1.8} /> {a.commentCount}
          </span>
        </div>

        <Link href={`/artworks/${a.id}`} className="mt-3 block">
          <h2 className="flex items-center gap-2 font-serif text-[22px] font-semibold leading-tight">
            {title.text}
            {a.isSample && <SampleTag />}
          </h2>
          <p className="mt-1 text-[13px] text-ink-mute">
            {artistName(a, locale)} · {a.year}
          </p>

          {a.preview && (
            <div className="mt-3 border-l-2 border-dan/70 pl-3">
              <p className="text-[13px] font-semibold text-ink">{a.preview.title}</p>
              <p className="mt-1 line-clamp-2 text-[14px] leading-6 text-ink-soft">{firstSentence(a.preview.body)}</p>
            </div>
          )}
          <span className="mt-3 inline-flex items-center gap-0.5 text-[13px] font-semibold text-dan">
            {t("home.readMore")} <ChevronRight size={15} />
          </span>
        </Link>
      </div>
    </article>
  );
}
