import Link from "next/link";
import { notFound } from "next/navigation";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Heart, MessageCircle, UserPlus, UserCheck, Clock } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getRelation } from "@/lib/relation";
import { sharedLikes } from "@/lib/recommend";
import { canShowImage } from "@/lib/constants";
import { artworkTitle } from "@/lib/localize";
import { acceptFriendRequest, removeFriendship, sendFriendRequest } from "@/actions/social";
import BackButton from "@/components/BackButton";
import ReportButton from "@/components/ReportButton";
import BlockButton from "@/components/BlockButton";

// 이용자 여정 ④ 연결: 다른 이용자의 취향(좋아요·댓글)을 보고 친구를 맺는다
export default async function UserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const me = await requireUser();
  const t = await getTranslations();
  const locale = await getLocale();
  const format = await getFormatter();

  const user = await db.user.findUnique({
    where: { id },
    include: {
      likes: { include: { artwork: true }, orderBy: { createdAt: "desc" } },
      comments: { include: { artwork: true }, orderBy: { createdAt: "desc" }, take: 10 },
    },
  });
  if (!user) notFound();

  const isMe = user.id === me.id;
  const rel = isMe ? null : await getRelation(me.id, user.id);
  const shared = isMe ? [] : await sharedLikes(me.id, user.id);
  const sharedSet = new Set(shared);
  const hidden = rel?.blockedMe; // 나를 차단한 이용자의 활동은 보여 주지 않는다

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line/70 bg-paper/95 px-4 backdrop-blur">
        <BackButton label={t("common.back")} />
        <p className="truncate font-semibold">{user.nickname}</p>
      </header>

      <section className="px-5 pt-6">
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={user.avatar} alt="" className="h-20 w-20 rounded-full" />
          <div className="min-w-0">
            <h1 className="font-serif text-2xl font-bold">{user.nickname}</h1>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {user.badge && <span className="rounded-full bg-dan-soft px-2 py-0.5 text-[11px] font-semibold text-dan-deep">{user.badge}</span>}
              {isMe && <span className="rounded-full bg-ink px-2 py-0.5 text-[11px] font-semibold text-paper">{t("social.me")}</span>}
            </div>
          </div>
        </div>
        <p className="mt-4 text-[15px] leading-6 text-ink-soft">{user.bio}</p>

        {!isMe && rel && (
          <>
            {shared.length > 0 && !hidden && (
              <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-dan-soft/70 px-3 py-1.5 text-xs font-semibold text-dan-deep">
                <Heart size={13} className="fill-dan text-dan" /> {t("social.sharedLikes", { count: shared.length })}
              </p>
            )}

            {rel.blockedByMe ? (
              <p className="mt-5 rounded-xl bg-hanji px-4 py-3 text-sm text-ink-soft">{t("social.blockedNotice")}</p>
            ) : rel.blockedMe ? (
              <p className="mt-5 rounded-xl bg-hanji px-4 py-3 text-sm text-ink-soft">{t("social.blockedMeNotice")}</p>
            ) : (
              <div className="mt-5 flex gap-2">
                {rel.status === "none" && (
                  <form action={sendFriendRequest.bind(null, user.id)} className="flex-1">
                    <button className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-dan py-2.5 text-sm font-semibold text-paper">
                      <UserPlus size={16} /> {t("social.friendRequest")}
                    </button>
                  </form>
                )}
                {rel.status === "sent" && (
                  <form action={removeFriendship.bind(null, rel.friendship!.id)} className="flex-1">
                    <button className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-line bg-white py-2.5 text-sm font-semibold text-ink-soft">
                      <Clock size={16} /> {t("social.requestSent")} · {t("social.cancelRequest")}
                    </button>
                  </form>
                )}
                {rel.status === "received" && (
                  <>
                    <form action={acceptFriendRequest.bind(null, rel.friendship!.id)} className="flex-1">
                      <button className="w-full rounded-xl bg-dan py-2.5 text-sm font-semibold text-paper">{t("social.accept")}</button>
                    </form>
                    <form action={removeFriendship.bind(null, rel.friendship!.id)} className="flex-1">
                      <button className="w-full rounded-xl border border-line bg-white py-2.5 text-sm font-semibold text-ink-soft">{t("social.decline")}</button>
                    </form>
                  </>
                )}
                {rel.status === "friends" && (
                  <>
                    <span className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-white py-2.5 text-sm font-semibold">
                      <UserCheck size={16} className="text-src-user" /> {t("social.friends")}
                    </span>
                    <Link href={`/chat/${user.id}`} className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-ink py-2.5 text-sm font-semibold text-paper">
                      <MessageCircle size={16} /> {t("social.message")}
                    </Link>
                  </>
                )}
              </div>
            )}

            <div className="mt-3 flex items-center justify-end gap-4">
              {rel.status === "friends" && (
                <form action={removeFriendship.bind(null, rel.friendship!.id)}>
                  <button className="text-xs text-ink-mute hover:text-dan">{t("social.unfriend")}</button>
                </form>
              )}
              <ReportButton targetType="user" targetId={user.id} reasons={["offensive", "spam", "unsafe"]} />
              <BlockButton userId={user.id} name={user.nickname} blocked={rel.blockedByMe} />
            </div>
          </>
        )}
      </section>

      {!hidden && (
        <>
          <section className="pt-8">
            <h2 className="px-5 font-serif text-lg font-semibold">
              {t("social.likedWorks")} <span className="text-sm font-normal text-ink-mute">{user.likes.length}</span>
            </h2>
            {user.likes.length === 0 ? (
              <p className="px-5 pt-3 text-sm text-ink-mute">{t("social.noLikes")}</p>
            ) : (
              <ul className="mt-3 grid grid-cols-3 gap-1 px-5">
                {user.likes.map(({ artwork: a }) => (
                  <li key={a.id}>
                    <Link href={`/artworks/${a.id}`} className="relative block aspect-square overflow-hidden rounded-lg bg-hanji">
                      {canShowImage(a.copyrightStatus) && a.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={a.imageUrl} alt={a.titleKo} className="h-full w-full object-cover" />
                      ) : (
                        <span className="flex h-full items-center justify-center p-2 text-center font-serif text-xs">{artworkTitle(a, locale).text}</span>
                      )}
                      {sharedSet.has(a.id) && (
                        <span className="absolute right-1 top-1 rounded-full bg-paper/90 p-1">
                          <Heart size={11} className="fill-dan text-dan" />
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="px-5 pb-10 pt-8">
            <h2 className="font-serif text-lg font-semibold">{t("social.commentActivity")}</h2>
            {user.comments.length === 0 ? (
              <p className="pt-3 text-sm text-ink-mute">{t("social.noComments")}</p>
            ) : (
              <ul className="mt-3 divide-y divide-line">
                {user.comments.map((c) => (
                  <li key={c.id} className="py-3">
                    <Link href={`/artworks/${c.artworkId}#comments`}>
                      <p className="text-xs text-ink-mute">
                        <span className="font-serif font-semibold text-ink">{artworkTitle(c.artwork, locale).text}</span> · {format.relativeTime(c.createdAt, new Date())}
                      </p>
                      <p className="mt-1 line-clamp-2 text-sm leading-6">{c.body}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  );
}
