"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Home, Compass, UsersRound, MessageCircle, UserRound } from "lucide-react";

// 하단 탭: 이용자 여정(발견 → 흥미 → 공유 → 연결 → 방문)을 따라 배치
const TABS = [
  { href: "/", key: "home", Icon: Home },
  { href: "/explore", key: "explore", Icon: Compass },
  { href: "/meetups", key: "meetups", Icon: UsersRound },
  { href: "/messages", key: "messages", Icon: MessageCircle },
  { href: "/me", key: "me", Icon: UserRound },
] as const;

export default function BottomNav({ unread = 0 }: { unread?: number }) {
  const pathname = usePathname();
  const t = useTranslations("nav");
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-phone border-t border-line bg-paper/95 pb-safe backdrop-blur">
      <ul className="grid grid-cols-5">
        {TABS.map(({ href, key, Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
          return (
            <li key={key}>
              <Link
                href={href}
                className={`relative flex flex-col items-center gap-1 py-2.5 text-[11px] ${active ? "text-dan" : "text-ink-mute"}`}
              >
                <Icon size={22} strokeWidth={active ? 2.2 : 1.6} />
                <span className={active ? "font-semibold" : ""}>{t(key)}</span>
                {key === "messages" && unread > 0 && (
                  <span className="absolute right-[26%] top-1.5 h-2 w-2 rounded-full bg-dan" aria-label={`${unread}`} />
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
