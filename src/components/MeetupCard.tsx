import Link from "next/link";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { CalendarDays, MapPin, ImageOff } from "lucide-react";
import { canShowImage } from "@/lib/constants";
import { artworkTitle, institutionName } from "@/lib/localize";

export type MeetupCardData = {
  id: string;
  date: Date;
  capacity: number;
  description: string;
  hostId: string;
  artwork: { titleKo: string; titleEn: string | null; imageUrl: string | null; copyrightStatus: string };
  institution: { nameKo: string; nameEn: string | null; region: string };
  participants: { user: { id: string; avatar: string; nickname: string } }[];
};

export default function MeetupCard({ m, viewerId }: { m: MeetupCardData; viewerId: string }) {
  const t = useTranslations("meetup");
  const f = useFormatter();
  const locale = useLocale();
  const count = m.participants.length;
  const isPast = m.date < new Date();
  const joined = m.participants.some((p) => p.user.id === viewerId);
  const hosting = m.hostId === viewerId;
  const full = count >= m.capacity;

  const status = isPast
    ? { text: t("ended"), cls: "bg-ink/10 text-ink-mute" }
    : hosting
      ? { text: t("hosting"), cls: "bg-ink text-paper" }
      : joined
        ? { text: t("joined"), cls: "bg-src-user text-paper" }
        : full
          ? { text: t("full"), cls: "bg-ink/10 text-ink-soft" }
          : { text: t("open"), cls: "bg-dan text-paper" };

  return (
    <Link href={`/meetups/${m.id}`} className={`flex gap-3.5 rounded-3xl border border-line bg-white p-3 transition hover:border-ink/20 ${isPast ? "opacity-60" : ""}`}>
      <div className="flex h-[104px] w-[84px] shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-hanji">
        {canShowImage(m.artwork.copyrightStatus) && m.artwork.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={m.artwork.imageUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <ImageOff size={20} className="text-ink-mute" strokeWidth={1.5} />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col py-0.5">
        <div className="flex items-center justify-between gap-2">
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${status.cls}`}>{status.text}</span>
          {!isPast && !full && <span className="text-[11px] font-medium text-dan">{t("seatsLeft", { count: m.capacity - count })}</span>}
        </div>
        <p className="mt-1.5 truncate font-serif text-[17px] font-semibold">{artworkTitle(m.artwork, locale).text}</p>
        <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-ink-soft">
          <MapPin size={12} className="shrink-0 text-ink-mute" /> {institutionName(m.institution, locale)}
        </p>
        <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-soft">
          <CalendarDays size={12} className="shrink-0 text-ink-mute" />
          {f.dateTime(m.date, { month: "long", day: "numeric", weekday: "short", hour: "numeric", minute: "2-digit" })}
        </p>
        <div className="mt-auto flex items-center gap-2 pt-2">
          <div className="flex -space-x-2">
            {m.participants.slice(0, 4).map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p.user.id} src={p.user.avatar} alt={p.user.nickname} className="h-6 w-6 rounded-full ring-2 ring-white" />
            ))}
          </div>
          <span className="text-xs font-semibold">{t("members", { count, capacity: m.capacity })}</span>
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-hanji">
            <div className={`h-full rounded-full ${full ? "bg-ink/40" : "bg-dan"}`} style={{ width: `${(count / m.capacity) * 100}%` }} />
          </div>
        </div>
      </div>
    </Link>
  );
}
