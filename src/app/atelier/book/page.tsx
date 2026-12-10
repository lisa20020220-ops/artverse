import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { ArrowLeft, Check, Lock } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getProgress } from "@/lib/atelier/data";
import { artworkIdOf, ROOMS } from "@/lib/atelier/rooms";
import { ITEMS, levelOf } from "@/lib/atelier/items";
import { artworkTitle, pick } from "@/lib/localize";
import { canShowImage } from "@/lib/constants";
import AvatarFace from "@/components/atelier/AvatarFace";
import AtelierNav from "@/components/atelier/AtelierNav";
import QuizCard from "@/components/atelier/QuizCard";
import StoryActions from "@/components/atelier/StoryActions";
import { SampleTag, SourceBadge } from "@/components/badges";
import { REACTIONS, type ReactionKind } from "@/lib/atelier/items";

export const dynamic = "force-dynamic";

/** 한국 시간 기준 오늘 날짜 번호 (매일 퀴즈 순서를 바꾸는 데 쓴다) */
function kstDayIndex() {
  return Math.floor((Date.now() + 9 * 3600_000) / 86_400_000);
}

/** ④ 비하인드 도감 & 미션: 찾은 비밀 모아 보기, 레벨, 보상 장식, 오늘의 퀴즈 */
export default async function AtelierBookPage() {
  const user = await requireUser();
  const locale = await getLocale();
  const t = await getTranslations("atelier");
  const [progress, eggs, mine, quizzes, attempts, avatar] = await Promise.all([
    getProgress(user.id),
    db.easterEgg.findMany({ orderBy: [{ artworkId: "asc" }, { order: "asc" }], include: { artwork: true } }),
    db.discovery.findMany({ where: { userId: user.id }, select: { eggId: true }, orderBy: { createdAt: "desc" } }),
    db.quiz.findMany({ orderBy: { order: "asc" } }),
    db.quizAttempt.findMany({ where: { userId: user.id }, select: { quizId: true } }),
    db.avatar.findUnique({ where: { userId: user.id } }),
  ]);
  const found = new Set(mine.map((d) => d.eggId));
  const level = levelOf(progress.discoveries);
  const pct = progress.totalEggs ? Math.round((progress.discoveries / progress.totalEggs) * 100) : 0;

  // 왼쪽(위) 카드: 가장 최근에 찾은 비밀의 작품 (아직 없으면 〈씨름〉)
  const latestEgg = eggs.find((e) => e.id === mine[0]?.eggId);
  const featuredArt = latestEgg?.artwork ?? eggs.find((e) => e.artworkId === artworkIdOf("ssireum"))?.artwork ?? eggs[0]?.artwork;
  const featuredStory = featuredArt
    ? await db.story.findFirst({ where: { artworkId: featuredArt.id, reviewStatus: "approved", locale: { in: [locale, "ko"] } }, include: { cards: { orderBy: { order: "asc" }, take: 1 } }, orderBy: { locale: locale === "en" ? "asc" : "desc" } })
    : null;
  const [reactionRows, myReactionRows] = featuredArt
    ? await Promise.all([
        db.storyReaction.groupBy({ by: ["kind"], where: { artworkId: featuredArt.id }, _count: { _all: true } }),
        db.storyReaction.findMany({ where: { userId: user.id, artworkId: featuredArt.id } }),
      ])
    : [[], []];
  const reactions = Object.fromEntries(REACTIONS.map((k) => [k, reactionRows.find((r) => r.kind === k)?._count._all ?? 0])) as Record<ReactionKind, number>;
  const featuredCard = featuredStory?.cards[0];
  const featuredTitle = featuredArt ? artworkTitle(featuredArt, locale).text : "";

  // 오늘의 퀴즈: 날짜에 따라 시작 문제를 바꾸고, 이미 푼 문제는 건너뛴다
  const solved = new Set(attempts.map((a) => a.quizId));
  const start = quizzes.length ? kstDayIndex() % quizzes.length : 0;
  const todays = [...quizzes.slice(start), ...quizzes.slice(0, start)].find((q) => !solved.has(q.id)) ?? null;

  // 전시실 순서대로 작품별로 묶는다
  const groups = ROOMS.flatMap((room) =>
    room.artworks.map((cfg) => {
      const list = eggs.filter((e) => e.artworkId === artworkIdOf(cfg.key));
      return { room, art: list[0]?.artwork, eggs: list };
    }),
  ).filter((g) => g.art && g.eggs.length);

  return (
    <div className="px-5 pb-24 pt-4">
      <div className="flex items-center justify-between">
        <Link href="/atelier" className="-ml-2 flex h-10 w-10 items-center justify-center rounded-full" aria-label={t("room.exit")}>
          <ArrowLeft size={20} />
        </Link>
      </div>
      <h1 className="mt-2 font-serif text-[24px] font-bold">{t("book.title")}</h1>

      {/* 비하인드 해설 카드 (md 화면 4 왼쪽 카드) */}
      {featuredArt && (
        <section className="mt-4 rounded-[24px] bg-white p-5 shadow-[0_8px_24px_rgba(35,37,54,0.08)]">
          <p className="text-[11px] font-bold text-atl-coral">{latestEgg ? t("book.latest") : t("book.featured")}</p>
          <p className="mt-1 font-serif text-lg font-bold">{featuredTitle}</p>
          {(latestEgg || featuredCard) && (
            <div className="mt-3 rounded-2xl bg-atl-cream p-4">
              <div className="flex flex-wrap items-center gap-1.5">
                <SourceBadge source={latestEgg ? latestEgg.source : featuredCard!.source} />
                {(latestEgg ? latestEgg.isSample : featuredCard!.title.startsWith("[")) && <SampleTag />}
              </div>
              <p className="mt-2 text-[14px] font-bold">{latestEgg ? pick(latestEgg.titleKo, latestEgg.titleEn, locale) : featuredCard!.title}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-atl-navy/80">{latestEgg ? pick(latestEgg.bodyKo, latestEgg.bodyEn, locale) : featuredCard!.body}</p>
            </div>
          )}
          <StoryActions
            art={{
              id: featuredArt.id,
              reactions,
              myReactions: myReactionRows.map((r) => r.kind as ReactionKind),
              docentText: latestEgg ? `${featuredTitle}. ${pick(latestEgg.titleKo, latestEgg.titleEn, locale)}. ${pick(latestEgg.bodyKo, latestEgg.bodyEn, locale)}` : featuredCard ? `${featuredTitle}. ${featuredCard.title}. ${featuredCard.body}` : featuredTitle,
            }}
            locale={locale}
          />
        </section>
      )}

      {/* 진행도 */}
      <section className="mt-4 rounded-[24px] bg-atl-cream p-5 shadow-[0_8px_24px_rgba(35,37,54,0.08)]">
        <div className="flex items-center gap-4">
          <AvatarFace color={avatar?.color ?? "#FF6B4A"} item={avatar?.item ?? "beret"} size={56} />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-atl-coral">{t("book.level", { level })}</p>
            <p className="font-serif text-lg font-bold">{t("book.progress", { n: progress.discoveries, total: progress.totalEggs })}</p>
            <p className="text-[11px] text-atl-navy/55">{t("book.levelHint")}</p>
          </div>
        </div>
        <div className="mt-4 h-3 overflow-hidden rounded-full bg-atl-navy/10" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full rounded-full bg-gradient-to-r from-atl-coral to-atl-mint" style={{ width: `${pct}%` }} />
        </div>
      </section>

      {/* 오늘의 퀴즈 */}
      <section className="mt-6">
        <h2 className="text-sm font-bold">{t("quiz.title")}</h2>
        <p className="mt-0.5 text-xs text-atl-navy/60">{t("quiz.subtitle")}</p>
        <QuizCard
          quiz={
            todays && {
              id: todays.id,
              question: pick(todays.questionKo, todays.questionEn, locale),
              options: locale === "en" && todays.optionsEn.length ? todays.optionsEn : todays.optionsKo,
              explain: pick(todays.explainKo, todays.explainEn, locale),
              isSample: todays.isSample,
            }
          }
        />
      </section>

      {/* 작품별 비밀 카드 */}
      <section className="mt-6 space-y-3">
        {groups.map(({ room, art, eggs: list }) => {
          const n = list.filter((e) => found.has(e.id)).length;
          const done = n === list.length;
          return (
            <article key={art!.id} className="relative overflow-hidden rounded-[24px] bg-white/70 p-4">
              <div className="flex items-center gap-3">
                {canShowImage(art!.copyrightStatus) && art!.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={art!.imageUrl} alt="" className="h-14 w-14 rounded-2xl object-cover" />
                ) : (
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-atl-navy text-xl">🏛️</span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-serif text-[15px] font-bold">{artworkTitle(art!, locale).text}</p>
                  <p className="text-xs text-atl-navy/60">
                    {n}/{list.length}
                  </p>
                </div>
                {done && (
                  <span className="rotate-[-10deg] rounded-lg border-2 border-atl-coral px-2 py-0.5 text-[12px] font-black text-atl-coral">{t("book.done")}</span>
                )}
              </div>
              <ul className="mt-3 space-y-1.5">
                {list.map((e) => (
                  <li key={e.id} className="flex items-center gap-2 text-[13px]">
                    {found.has(e.id) ? (
                      <>
                        <Check size={14} className="shrink-0 text-atl-mint" strokeWidth={3} />
                        <span className="font-semibold">{pick(e.titleKo, e.titleEn, locale)}</span>
                      </>
                    ) : (
                      <>
                        <Lock size={13} className="shrink-0 text-atl-navy/35" />
                        <span className="text-atl-navy/45">{t("book.unknown")}</span>
                      </>
                    )}
                  </li>
                ))}
              </ul>
              {!done && (
                <Link href={`/atelier/room/${room.id}`} className="mt-3 inline-block text-xs font-bold text-atl-coral">
                  {t("book.goRoom", { room: locale === "en" ? room.titleEn : room.titleKo })} →
                </Link>
              )}
            </article>
          );
        })}
      </section>

      {/* 보상 장식 */}
      <section className="mt-6">
        <h2 className="text-sm font-bold">{t("book.rewards")}</h2>
        <ul className="mt-3 grid grid-cols-4 gap-2">
          {ITEMS.map((it) => {
            const open = progress.items.includes(it);
            return (
              <li key={it} className={`flex flex-col items-center rounded-2xl bg-white/70 p-2 text-center ${open ? "" : "opacity-50"}`}>
                <AvatarFace color={avatar?.color ?? "#FF6B4A"} item={it} size={40} />
                <span className="text-[11px] font-bold">{t(`avatar.items.${it}`)}</span>
                <span className="text-[9px] leading-3 text-atl-navy/55">{open ? "✓" : t(`avatar.unlock.${it}`)}</span>
              </li>
            );
          })}
        </ul>
      </section>
      <AtelierNav active="book" />
    </div>
  );
}
