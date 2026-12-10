import { getLocale, getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { mixFeed } from "@/lib/feed";
import FeedCard, { type FeedArtwork } from "@/components/FeedCard";
import ThemeStrip from "@/components/ThemeStrip";
import { AtelierBanner } from "@/components/atelier/AtelierBanner";

// 이용자 여정 ① 발견: 스토리 피드로 작품을 처음 만난다
export default async function HomePage() {
  const t = await getTranslations();
  const locale = await getLocale();
  const user = await requireUser();

  const artworks = await db.artwork.findMany({
    include: {
      institution: true,
      _count: { select: { likes: true, comments: true } },
      likes: { where: { userId: user.id }, select: { userId: true } },
      stories: { include: { cards: { orderBy: { order: "asc" }, take: 1 } } },
    },
  });

  // 작품별 방문 후기 수
  const visits = await db.comment.groupBy({ by: ["artworkId"], where: { kind: "visit" }, _count: true });
  const visitCount = new Map(visits.map((v) => [v.artworkId, v._count]));

  const items = artworks.map((a) => {
    // 이용자 언어의 스토리 → 없으면 한국어 스토리
    const story = a.stories.find((s) => s.locale === locale) ?? a.stories.find((s) => s.locale === "ko");
    const card = story?.cards[0];
    const feed: FeedArtwork & { isRegional: boolean; createdAt: Date } = {
      ...a,
      likeCount: a._count.likes,
      commentCount: a._count.comments,
      visitCount: visitCount.get(a.id) ?? 0,
      liked: a.likes.length > 0,
      preview: card ? { title: card.title, body: card.body, fallback: story!.locale !== locale } : null,
      isRegional: a.institution.isRegional,
    };
    return feed;
  });

  const feed = mixFeed(items);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/95 px-5 py-3 backdrop-blur">
        <div className="flex items-baseline justify-between">
          <h1 className="font-serif text-[22px] font-bold tracking-tight">ARTVERSE</h1>
          <span className="text-[10px] font-semibold tracking-[0.25em] text-dan">ART + UNIVERSE</span>
        </div>
      </header>

      <section className="px-5 pb-2 pt-6">
        <p className="font-serif text-[15px] text-ink-soft">{t("common.slogan")}</p>
        <h2 className="mt-1 font-serif text-2xl font-bold">{t("home.title")}</h2>
        <p className="mt-3 rounded-xl bg-hanji/70 px-3.5 py-2.5 text-xs leading-5 text-ink-soft">{t("home.mixNote")}</p>
      </section>

      <AtelierBanner />

      <ThemeStrip />

      <div className="mt-2">
        {feed.map(({ item, slot }) => (
          <FeedCard key={item.id} a={item} slot={slot} />
        ))}
      </div>
    </>
  );
}
