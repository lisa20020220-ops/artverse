import Link from "next/link";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { Languages, MessageCircle } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import LikeButton from "@/components/LikeButton";
import SaveButton from "@/components/SaveButton";
import CommentForm from "@/components/CommentForm";
import CommentList from "@/components/CommentList";
import ReportButton from "@/components/ReportButton";
import { ERA_KEYS } from "@/lib/constants";
import { artistName, artworkTitle, institutionName, pick } from "@/lib/localize";
import { exhibitionState, pickExhibition } from "@/lib/exhibition";
import { findRelated } from "@/lib/related";
import ArtworkImage from "@/components/ArtworkImage";
import StoryCarousel from "@/components/StoryCarousel";
import VisitInfoBox from "@/components/VisitInfoBox";
import RelatedArtworks from "@/components/RelatedArtworks";
import BackButton from "@/components/BackButton";
import { SampleTag, SourceBadge } from "@/components/badges";

// 이용자 여정 ② 흥미(스토리) → ③ 공유(댓글) → ⑤ 방문(관람 정보)을 한 화면에 잇는다
export default async function ArtworkPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await getTranslations();
  const locale = await getLocale();
  const user = await requireUser();

  const artwork = await db.artwork.findUnique({
    where: { id },
    include: {
      institution: true,
      submittedBy: true,
      tags: { include: { tag: true } },
      stories: { include: { cards: { orderBy: { order: "asc" } } } },
      exhibitions: { include: { exhibition: true } },
      comments: { include: { author: true }, orderBy: { createdAt: "desc" } },
      _count: { select: { likes: true, comments: true } },
    },
  });
  if (!artwork) notFound();

  const now = new Date();
  const [liked, saved] = await Promise.all([
    db.like.findUnique({ where: { userId_artworkId: { userId: user.id, artworkId: id } } }),
    db.savedArtwork.findUnique({ where: { userId_artworkId: { userId: user.id, artworkId: id } } }),
  ]);
  const openMeetups = await db.meetup.count({ where: { artworkId: id, date: { gte: now } } });
  const all = await db.artwork.findMany({ include: { tags: { include: { tag: true } } } });
  const related = findRelated(artwork, all);

  // 이용자 언어의 스토리가 없으면 한국어 스토리 + "번역 준비 중" 안내
  const story = artwork.stories.find((s) => s.locale === locale) ?? artwork.stories.find((s) => s.locale === "ko");
  const storyFallback = !!story && story.locale !== locale;

  const title = artworkTitle(artwork, locale);
  const instName = institutionName(artwork.institution, locale);
  const picked = pickExhibition(artwork.exhibitions.map((x) => x.exhibition), now);
  const ex = picked?.e;

  return (
    <article>
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line/70 bg-paper/95 px-4 backdrop-blur">
        <BackButton label={t("common.back")} />
        <p className="truncate font-serif text-base font-semibold">{title.text}</p>
      </header>

      <ArtworkImage artwork={artwork} institution={{ name: instName, homepage: artwork.institution.homepage }} />

      {/* 작품 기본 정보 */}
      <section className="px-5 pt-6">
        <div className="flex flex-wrap items-center gap-1.5">
          <SourceBadge source={artwork.infoSource} />
          {artwork.isSample && <SampleTag />}
        </div>
        <h1 className="mt-3 font-serif text-[28px] font-bold leading-tight">{title.text}</h1>
        {locale === "en" && title.fallback === false && <p className="mt-0.5 font-serif text-sm text-ink-mute">{artwork.titleKo}</p>}
        <p className="mt-1.5 text-[15px] text-ink-soft">{artistName(artwork, locale)}</p>

        {artwork.submittedBy && (
          <p className="mt-2 text-xs font-medium text-src-user">{t("artwork.submittedBy", { name: artwork.submittedBy.nickname })}</p>
        )}

        <dl className="mt-5 grid grid-cols-3 gap-2 rounded-2xl bg-hanji/60 p-3.5 text-[13px]">
          <div>
            <dt className="text-[11px] text-ink-mute">{t("artwork.year")}</dt>
            <dd className="mt-0.5 font-medium">{pick(artwork.year, artwork.yearEn, locale)}</dd>
          </div>
          <div>
            <dt className="text-[11px] text-ink-mute">{t("artwork.medium")}</dt>
            <dd className="mt-0.5 font-medium">{pick(artwork.medium, artwork.mediumEn, locale)}</dd>
          </div>
          <div>
            <dt className="text-[11px] text-ink-mute">{t("artwork.era")}</dt>
            <dd className="mt-0.5 font-medium">{ERA_KEYS[artwork.era] ? t(`era.${ERA_KEYS[artwork.era]}` as "era.lateJoseon") : artwork.era}</dd>
          </div>
        </dl>

        <ul className="mt-4 flex flex-wrap gap-1.5">
          {artwork.tags.map(({ tag }) => (
            <li key={tag.id}>
              <Link href={`/explore?tag=${encodeURIComponent(tag.nameKo)}`} className="rounded-full border border-line px-2.5 py-1 text-xs text-ink-soft hover:border-dan hover:text-dan">
                #{locale === "en" ? tag.nameEn : tag.nameKo}
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex items-center gap-5 border-y border-line py-3">
          <LikeButton artworkId={artwork.id} liked={!!liked} count={artwork._count.likes} size={22} />
          <a href="#comments" className="inline-flex items-center gap-1.5 text-sm text-ink-soft">
            <MessageCircle size={22} strokeWidth={1.8} /> {artwork._count.comments}
          </a>
          <div className="ml-auto">
            <SaveButton artworkId={artwork.id} saved={!!saved} />
          </div>
        </div>
        {/* 잘못된 정보 신고 → 운영진 검수 화면의 신고 목록으로 */}
        <div className="mt-2 flex justify-end">
          <ReportButton targetType="artwork" targetId={artwork.id} reasons={["wrongInfo", "noSource", "offensive"]} />
        </div>
      </section>

      {/* 스토리 카드 */}
      {story && (
        <section className="pt-8">
          <div className="flex items-end justify-between px-5">
            <h2 className="font-serif text-lg font-semibold">{t("artwork.storyHeading")}</h2>
          </div>
          {storyFallback && (
            <p className="mx-5 mt-3 flex items-center gap-1.5 rounded-xl bg-src-official/10 px-3 py-2 text-xs text-src-official">
              <Languages size={14} /> {t("artwork.translationPending")}
            </p>
          )}
          <div className="mt-4">
            <StoryCarousel
              cards={story.cards}
              badges={story.cards.map((c) => (
                <SourceBadge key={c.id} source={c.source} />
              ))}
            />
          </div>
        </section>
      )}

      {/* 관람 정보 */}
      <div className="pt-10">
        <VisitInfoBox
          artworkId={artwork.id}
          institution={{
            ...artwork.institution,
            name: instName,
            address: pick(artwork.institution.address, artwork.institution.addressEn, locale),
            hours: pick(artwork.institution.hours, artwork.institution.hoursEn, locale),
          }}
          exhibition={
            ex
              ? {
                  title: locale === "en" && ex.titleEn ? ex.titleEn : ex.titleKo,
                  startDate: ex.startDate,
                  endDate: ex.endDate,
                  isSample: ex.isSample,
                  state: exhibitionState(ex, now),
                }
              : null
          }
          openMeetups={openMeetups}
        />
      </div>

      {/* 연관 작품 */}
      <div className="pt-10">
        <RelatedArtworks items={related} />
      </div>

      {/* 댓글: 감상 / 정보(출처 필수), 다른 언어 댓글은 번역 보기 */}
      <section id="comments" className="scroll-mt-16 px-5 pb-10 pt-10">
        <h2 className="mb-3 font-serif text-lg font-semibold">
          {t("artwork.commentsHeading")} <span className="text-sm font-normal text-ink-mute">{artwork._count.comments}</span>
        </h2>
        <CommentForm artworkId={artwork.id} avatar={user.avatar} />
        {artwork.comments.length === 0 ? (
          <p className="mt-6 text-sm text-ink-mute">{t("artwork.noComments")}</p>
        ) : (
          <CommentList comments={artwork.comments} viewerId={user.id} isAdmin={user.role === "admin"} />
        )}
      </section>
    </article>
  );
}
