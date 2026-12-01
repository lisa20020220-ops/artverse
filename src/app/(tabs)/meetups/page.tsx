import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Plus } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import MeetupCard from "@/components/MeetupCard";
import SafetyNotice from "@/components/SafetyNotice";

// 이용자 여정 ④ 연결 → ⑤ 방문: 같은 작품을 보고 싶은 사람들과 실제로 미술관에 간다
export default async function MeetupsPage() {
  const me = await requireUser();
  const t = await getTranslations("meetup");
  const now = new Date();

  const include = {
    artwork: true,
    institution: true,
    participants: { include: { user: true }, orderBy: { joinedAt: "asc" as const } },
  };
  const [upcoming, past] = await Promise.all([
    db.meetup.findMany({ where: { date: { gte: now } }, include, orderBy: { date: "asc" } }),
    db.meetup.findMany({ where: { date: { lt: now } }, include, orderBy: { date: "desc" }, take: 5 }),
  ]);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line/70 bg-paper/95 px-5 backdrop-blur">
        <h1 className="font-serif text-lg font-semibold">{t("title")}</h1>
        <Link href="/meetups/new" className="inline-flex items-center gap-1 rounded-full bg-dan px-3.5 py-1.5 text-[13px] font-semibold text-paper">
          <Plus size={15} /> {t("create")}
        </Link>
      </header>

      <section className="px-5 pt-6">
        <p className="font-serif text-[22px] font-bold leading-snug">{t("subtitle")}</p>
        <div className="mt-4">
          <SafetyNotice />
        </div>
      </section>

      <section className="px-5 pt-7">
        <h2 className="text-sm font-semibold">
          {t("upcoming")} <span className="text-dan">{upcoming.length}</span>
        </h2>
        {upcoming.length === 0 ? (
          <p className="mt-3 rounded-2xl bg-hanji/60 px-4 py-8 text-center text-sm text-ink-mute">{t("empty")}</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {upcoming.map((m) => (
              <li key={m.id}>
                <MeetupCard m={m} viewerId={me.id} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {past.length > 0 && (
        <section className="px-5 pb-6 pt-8">
          <h2 className="text-sm font-semibold text-ink-mute">{t("past")}</h2>
          <ul className="mt-3 space-y-3">
            {past.map((m) => (
              <li key={m.id}>
                <MeetupCard m={m} viewerId={me.id} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
