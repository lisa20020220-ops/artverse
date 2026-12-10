import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { BookOpen, DoorOpen, Ticket } from "lucide-react";

/** 아틀리에 아래쪽 메뉴: 로비 · 전시실 · 도감 */
export default async function AtelierNav({ active }: { active: "lobby" | "book" }) {
  const t = await getTranslations("atelier.nav");
  const item = (href: string, label: string, Icon: typeof Ticket, on: boolean) => (
    <Link href={href} className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-bold ${on ? "text-atl-coral" : "text-atl-navy/55"}`}>
      <Icon size={20} />
      {label}
    </Link>
  );
  return (
    <nav className="fixed bottom-0 left-1/2 z-40 flex w-full max-w-phone -translate-x-1/2 border-t border-atl-navy/10 bg-atl-cream/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      {item("/atelier", t("lobby"), Ticket, active === "lobby")}
      {item("/atelier/room/genre", t("room"), DoorOpen, false)}
      {item("/atelier/book", t("book"), BookOpen, active === "book")}
    </nav>
  );
}
