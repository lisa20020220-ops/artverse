import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { ensureAvatar } from "@/lib/atelier/data";
import { artworkIdOf, roomById, ROOMS } from "@/lib/atelier/rooms";
import { REACTIONS, type ReactionKind } from "@/lib/atelier/items";
import { artistName, artworkTitle, institutionName, pick } from "@/lib/localize";
import { canShowImage, HIDDEN_IMAGE_SOURCE, PLACEHOLDER_IMAGE_SOURCE } from "@/lib/constants";
import RoomClient from "@/components/atelier/RoomClient";

export const dynamic = "force-dynamic";

export default async function AtelierRoomPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const room = roomById(id);
  if (!room) notFound();
  const user = await requireUser();
  const locale = await getLocale();
  const t = await getTranslations("artwork");
  const avatar = await ensureAvatar(user.id);

  const ids = room.artworks.map((a) => artworkIdOf(a.key));
  const [rows, mine, reactionRows, myReactions, totalEggs] = await Promise.all([
    db.artwork.findMany({
      where: { id: { in: ids } },
      include: {
        institution: true,
        easterEggs: { orderBy: { order: "asc" } },
        stories: { where: { reviewStatus: "approved" }, include: { cards: { orderBy: { order: "asc" }, take: 1 } } },
      },
    }),
    db.discovery.findMany({ where: { userId: user.id }, select: { eggId: true } }),
    db.storyReaction.groupBy({ by: ["artworkId", "kind"], where: { artworkId: { in: ids } }, _count: { _all: true } }),
    db.storyReaction.findMany({ where: { userId: user.id, artworkId: { in: ids } } }),
    db.easterEgg.count(),
  ]);

  const artworks = room.artworks
    .map((cfg) => {
      const a = rows.find((r) => r.id === artworkIdOf(cfg.key));
      if (!a) return null;
      const title = artworkTitle(a, locale).text;
      const story = a.stories.find((s) => s.locale === locale) ?? a.stories.find((s) => s.locale === "ko");
      const card = story?.cards[0];
      const reactions = Object.fromEntries(REACTIONS.map((k) => [k, 0])) as Record<ReactionKind, number>;
      for (const r of reactionRows) if (r.artworkId === a.id) reactions[r.kind as ReactionKind] = r._count._all;
      const show = canShowImage(a.copyrightStatus) && !!a.imageUrl;
      const imageSource =
        a.imageSource === PLACEHOLDER_IMAGE_SOURCE ? t("placeholderSource") : a.imageSource === HIDDEN_IMAGE_SOURCE ? t("hiddenSource") : a.imageSource;
      return {
        id: a.id,
        title,
        artist: artistName(a, locale),
        year: pick(a.year, a.yearEn, locale),
        // 저작권이 있거나 확인 중인 작품은 이미지를 넘기지 않는다
        image: show ? a.imageUrl : null,
        imageSource,
        copyrightStatus: a.copyrightStatus,
        placeholder: a.imageSource === PLACEHOLDER_IMAGE_SOURCE,
        institution: institutionName(a.institution, locale),
        tag: locale === "en" ? cfg.tagEn : cfg.tagKo,
        eggs: a.easterEggs.map((e) => ({
          id: e.id,
          x: e.x,
          y: e.y,
          title: pick(e.titleKo, e.titleEn, locale),
          body: pick(e.bodyKo, e.bodyEn, locale),
          source: e.source,
          isSample: e.isSample,
        })),
        reactions,
        myReactions: myReactions.filter((r) => r.artworkId === a.id).map((r) => r.kind as ReactionKind),
        docentText: card ? `${title}. ${card.title}. ${card.body}` : title,
      };
    })
    .filter((x) => x !== null);

  const name = (r: (typeof ROOMS)[number]) => (locale === "en" ? r.titleEn : r.titleKo);
  return (
    <RoomClient
      room={{ id: room.id, no: room.no, title: name(room) }}
      rooms={ROOMS.map((r) => ({ id: r.id, no: r.no, title: name(r) }))}
      me={{ id: user.id, nickname: user.nickname, color: avatar.color, item: avatar.item }}
      artworks={artworks}
      found={mine.map((d) => d.eggId)}
      totalEggs={totalEggs}
      locale={locale}
    />
  );
}
