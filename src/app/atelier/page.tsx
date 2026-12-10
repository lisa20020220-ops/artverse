import { getLocale } from "next-intl/server";
import { requireUser } from "@/lib/auth";
import { ensureAvatar, getProgress, liveCounts } from "@/lib/atelier/data";
import { ROOMS } from "@/lib/atelier/rooms";
import Lobby from "@/components/atelier/Lobby";
import AtelierNav from "@/components/atelier/AtelierNav";

export const dynamic = "force-dynamic";

export default async function AtelierLobbyPage() {
  const user = await requireUser();
  const locale = await getLocale();
  const [avatar, progress, counts] = await Promise.all([ensureAvatar(user.id), getProgress(user.id), liveCounts()]);
  const issued = new Intl.DateTimeFormat(locale === "en" ? "en-US" : "ko-KR", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(avatar.createdAt);
  return (
    <>
    <Lobby
      nickname={user.nickname}
      ticketNo={avatar.ticketNo}
      issued={issued}
      avatar={{ color: avatar.color, item: avatar.item }}
      unlocked={progress.items}
      counts={counts}
      rooms={ROOMS.map((r) => ({ id: r.id, no: r.no, title: locale === "en" ? r.titleEn : r.titleKo, artworks: r.artworks.length }))}
      progress={{ n: progress.discoveries, total: progress.totalEggs }}
    />
    <AtelierNav active="lobby" />
    </>
  );
}
