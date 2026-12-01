import Link from "next/link";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { UserPlus, Clock, Sparkles } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { similarUsers } from "@/lib/recommend";
import { artworkTitle } from "@/lib/localize";
import { acceptFriendRequest, removeFriendship, sendFriendRequest } from "@/actions/social";
import PageHeader from "@/components/PageHeader";

// 이용자 여정 ④ 연결: 친구 요청 → 대화, 그리고 취향이 비슷한 사람 발견
export default async function MessagesPage() {
  const me = await requireUser();
  const t = await getTranslations();
  const locale = await getLocale();
  const format = await getFormatter();
  const now = new Date();

  const [requests, friendships, messages, similar] = await Promise.all([
    db.friendship.findMany({ where: { addresseeId: me.id, status: "pending" }, include: { requester: true }, orderBy: { createdAt: "desc" } }),
    db.friendship.findMany({
      where: { status: "accepted", OR: [{ requesterId: me.id }, { addresseeId: me.id }] },
      include: { requester: true, addressee: true },
    }),
    db.message.findMany({ where: { OR: [{ senderId: me.id }, { receiverId: me.id }] }, orderBy: { createdAt: "desc" } }),
    similarUsers(me.id),
  ]);

  // 친구별 마지막 메시지와 안 읽은 수
  const chats = friendships
    .map((f) => {
      const friend = f.requesterId === me.id ? f.addressee : f.requester;
      const thread = messages.filter((m) => m.senderId === friend.id || m.receiverId === friend.id);
      return { friend, last: thread[0], unread: thread.filter((m) => m.receiverId === me.id && !m.readAt).length };
    })
    .sort((a, b) => (b.last?.createdAt.getTime() ?? 0) - (a.last?.createdAt.getTime() ?? 0));

  const maxWeight = Math.max(1, ...similar.map((s) => s.weight));

  return (
    <>
      <PageHeader title={t("nav.messages")} />

      {requests.length > 0 && (
        <section className="px-5 pt-5">
          <h2 className="text-sm font-semibold">
            {t("social.requests")} <span className="text-dan">{requests.length}</span>
          </h2>
          <ul className="mt-3 space-y-2">
            {requests.map((r) => (
              <li key={r.id} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3">
                <Link href={`/users/${r.requester.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={r.requester.avatar} alt="" className="h-10 w-10 rounded-full" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{r.requester.nickname}</p>
                    <p className="truncate text-xs text-ink-mute">{r.requester.bio}</p>
                  </div>
                </Link>
                <form action={acceptFriendRequest.bind(null, r.id)}>
                  <button className="rounded-full bg-dan px-3 py-1.5 text-xs font-semibold text-paper">{t("social.accept")}</button>
                </form>
                <form action={removeFriendship.bind(null, r.id)}>
                  <button className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink-soft">{t("social.decline")}</button>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="px-5 pt-6">
        <h2 className="text-sm font-semibold">
          {t("social.chats")} <span className="font-normal text-ink-mute">· {t("social.friendsList", { count: chats.length })}</span>
        </h2>
        {chats.length === 0 ? (
          <p className="mt-3 rounded-2xl bg-hanji/60 px-4 py-5 text-center text-sm text-ink-mute">{t("social.noFriends")}</p>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {chats.map(({ friend, last, unread }) => (
              <li key={friend.id}>
                <Link href={`/chat/${friend.id}`} className="flex items-center gap-3 py-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={friend.avatar} alt="" className="h-12 w-12 rounded-full" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-semibold">{friend.nickname}</p>
                      {last && <span className="shrink-0 text-[11px] text-ink-mute">{format.relativeTime(last.createdAt, now)}</span>}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <p className={`truncate text-sm ${unread ? "font-semibold text-ink" : "text-ink-mute"}`}>{last ? last.body : t("social.startChat")}</p>
                      {unread > 0 && <span className="shrink-0 rounded-full bg-dan px-1.5 text-[11px] font-bold leading-5 text-paper">{unread}</span>}
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* 이용자–작품 이분 네트워크를 이용자 쪽으로 투영해 만든 추천 (src/lib/recommend.ts 참고) */}
      <section className="px-5 pb-8 pt-8">
        <h2 className="flex items-center gap-1.5 font-serif text-lg font-semibold">
          <Sparkles size={17} className="text-dan" /> {t("social.similar")}
        </h2>
        <p className="mt-1 text-xs text-ink-mute">{t("social.similarDesc")}</p>
        {similar.length === 0 ? (
          <p className="mt-3 rounded-2xl bg-hanji/60 px-4 py-5 text-center text-sm text-ink-mute">{t("social.similarEmpty")}</p>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {similar.map((s) => (
              <li key={s.user.id} className="rounded-2xl border border-line bg-white p-3.5">
                <div className="flex items-center gap-3">
                  <Link href={`/users/${s.user.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.user.avatar} alt="" className="h-11 w-11 rounded-full" />
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 truncate text-sm font-semibold">
                        {s.user.nickname}
                        {s.user.badge && <span className="text-[10px] font-semibold text-dan">{s.user.badge}</span>}
                      </p>
                      <p className="text-xs font-medium text-dan-deep">{t("social.similarWeight", { count: s.weight })}</p>
                    </div>
                  </Link>
                  {s.receivedRequestId ? (
                    <form action={acceptFriendRequest.bind(null, s.receivedRequestId)}>
                      <button className="inline-flex items-center gap-1 rounded-full bg-dan px-3 py-1.5 text-xs font-semibold text-paper">
                        <UserPlus size={13} /> {t("social.accept")}
                      </button>
                    </form>
                  ) : s.requested ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-line px-3 py-1.5 text-xs font-semibold text-ink-mute">
                      <Clock size={13} /> {t("social.requestSent")}
                    </span>
                  ) : (
                    <form action={sendFriendRequest.bind(null, s.user.id)}>
                      <button className="inline-flex items-center gap-1 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-paper">
                        <UserPlus size={13} /> {t("social.friendRequest")}
                      </button>
                    </form>
                  )}
                </div>
                {/* 연결 강도(가중치) 막대 */}
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-hanji">
                  <div className="h-full rounded-full bg-dan" style={{ width: `${(s.weight / maxWeight) * 100}%` }} />
                </div>
                <p className="mt-2 truncate text-[11px] text-ink-mute">{s.shared.map((a) => artworkTitle(a, locale).text).join(" · ")}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
